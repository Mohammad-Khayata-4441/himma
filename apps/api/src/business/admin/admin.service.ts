import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { CaseStatus } from 'src/generated/prisma';
import {
  AdminUserQueryDto,
  AdminUpdateUserDto,
  AdminAuthorityQueryDto,
  AdminVerifyAuthorityDto,
  AdminCaseQueryDto,
  AdminAuditLogQueryDto,
} from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async listUsers(params: AdminUserQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (params.search) {
      where.OR = [
        { fullName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.role) where.role = params.role;
    if (params.isActive !== undefined) where.isActive = params.isActive;

    const [users, total] = await Promise.all([
      this.db.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          city: { select: { id: true, name: true } },
          neighborhood: { select: { id: true, name: true } },
          authorityMemberships: {
            include: {
              authority: { select: { id: true, name: true, type: true } },
            },
          },
          _count: { select: { createdCases: true, initiativeParticipations: true } },
        },
      }),
      this.db.user.count({ where }),
    ]);

    return {
      data: users.map((u: Record<string, unknown>) => ({
        ...this.formatUser(u),
        caseCount: ((u._count as Record<string, number>)?.createdCases ?? 0),
        participationCount: ((u._count as Record<string, number>)?.initiativeParticipations ?? 0),
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getUserDetail(userId: bigint) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: {
        city: { select: { id: true, name: true } },
        neighborhood: { select: { id: true, name: true } },
        authorityMemberships: {
          include: {
            authority: { select: { id: true, name: true, type: true, isVerified: true } },
          },
        },
        _count: {
          select: {
            createdCases: true,
            initiativeParticipations: true,
            contributionsAsUser: true,
            caseVerifications: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      ...this.formatUser(user),
      caseCount: ((user as Record<string, unknown>)._count as Record<string, number>)?.createdCases ?? 0,
      participationCount: ((user as Record<string, unknown>)._count as Record<string, number>)?.initiativeParticipations ?? 0,
      contributionCount: ((user as Record<string, unknown>)._count as Record<string, number>)?.contributionsAsUser ?? 0,
      verificationCount: ((user as Record<string, unknown>)._count as Record<string, number>)?.caseVerifications ?? 0,
    };
  }

  async updateUser(userId: bigint, data: AdminUpdateUserDto) {
    const user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updateData: Record<string, unknown> = {};
    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    const updated = await this.db.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        city: { select: { id: true, name: true } },
        neighborhood: { select: { id: true, name: true } },
        authorityMemberships: {
          include: {
            authority: { select: { id: true, name: true, type: true, isVerified: true } },
          },
        },
      },
    });

    return this.formatUser(updated);
  }

  async suspendUser(userId: bigint) {
    return this.updateUser(userId, { isActive: false });
  }

  async activateUser(userId: bigint) {
    return this.updateUser(userId, { isActive: true });
  }

  async listAuthorities(params: AdminAuthorityQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.type) where.type = params.type;
    if (params.isVerified !== undefined) where.isVerified = params.isVerified;

    const [authorities, total] = await Promise.all([
      this.db.authority.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          city: { select: { id: true, name: true } },
          _count: { select: { members: true, cases: true } },
        },
      }),
      this.db.authority.count({ where }),
    ]);

    return {
      data: authorities.map((a: Record<string, unknown>) => ({
        ...this.formatAuthority(a),
        memberCount: ((a._count as Record<string, number>)?.members ?? 0),
        caseCount: ((a._count as Record<string, number>)?.cases ?? 0),
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async verifyAuthority(authorityId: bigint, data: AdminVerifyAuthorityDto) {
    const authority = await this.db.authority.findUnique({ where: { id: authorityId } });
    if (!authority) {
      throw new NotFoundException('Authority not found');
    }

    const isVerified = data.isVerified ?? true;
    const updated = await this.db.authority.update({
      where: { id: authorityId },
      data: {
        isVerified,
        verifiedAt: isVerified ? new Date() : null,
      },
    });

    return this.formatAuthority(updated);
  }

  async listCases(params: AdminCaseQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (params.status) where.status = params.status;
    if (params.type) where.type = params.type;
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [cases, total] = await Promise.all([
      this.db.case.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdByUser: { select: { id: true, fullName: true, email: true } },
          authority: { select: { id: true, name: true, type: true } },
          city: { select: { id: true, name: true } },
          neighborhood: { select: { id: true, name: true } },
          _count: { select: { verifications: true, updates: true, initiatives: true } },
        },
      }),
      this.db.case.count({ where }),
    ]);

    return {
      data: cases.map((c: Record<string, unknown>) => ({
        ...this.formatCase(c),
        verificationCount: ((c._count as Record<string, number>)?.verifications ?? 0),
        updateCount: ((c._count as Record<string, number>)?.updates ?? 0),
        initiativeCount: ((c._count as Record<string, number>)?.initiatives ?? 0),
        createdByUser: (c as Record<string, unknown>).createdByUser,
        authority: (c as Record<string, unknown>).authority,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getStats() {
    const [
      totalUsers,
      activeUsers,
      totalAuthorities,
      verifiedAuthorities,
      totalCases,
      openCases,
      verifiedCases,
      totalInitiatives,
      activeInitiatives,
      totalContributions,
    ] = await Promise.all([
      this.db.user.count(),
      this.db.user.count({ where: { isActive: true } }),
      this.db.authority.count(),
      this.db.authority.count({ where: { isVerified: true } }),
      this.db.case.count(),
      this.db.case.count({ where: { status: CaseStatus.open } }),
      this.db.case.count({ where: { status: CaseStatus.verified } }),
      this.db.initiative.count(),
      this.db.initiative.count({ where: { status: { in: ['active', 'planning'] } } }),
      this.db.contribution.count(),
    ]);

    return {
      users: { total: totalUsers, active: activeUsers },
      authorities: { total: totalAuthorities, verified: verifiedAuthorities },
      cases: { total: totalCases, open: openCases, verified: verifiedCases },
      initiatives: { total: totalInitiatives, active: activeInitiatives },
      contributions: { total: totalContributions },
    };
  }

  async getAuditLogs(params: AdminAuditLogQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (params.action) where.action = params.action;
    if (params.entityType) where.entityType = params.entityType;
    if (params.actorId) where.actorId = BigInt(params.actorId);
    if (params.fromDate || params.toDate) {
      const dateFilter: Record<string, unknown> = {};
      if (params.fromDate) dateFilter.gte = new Date(params.fromDate);
      if (params.toDate) dateFilter.lte = new Date(params.toDate);
      where.createdAt = dateFilter;
    }

    const [logs, total] = await Promise.all([
      this.db.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.db.auditLog.count({ where }),
    ]);

    return {
      data: logs.map((log: Record<string, unknown>) => ({
        id: (log.id as bigint).toString(),
        actorId: log.actorId ? (log.actorId as bigint).toString() : null,
        actorRole: (log.actorRole as string) ?? null,
        authorityId: log.authorityId ? (log.authorityId as bigint).toString() : null,
        action: log.action as string,
        entityType: log.entityType as string,
        entityId: log.entityId ? (log.entityId as bigint).toString() : null,
        previousState: (log.previousState as string) ?? null,
        newState: (log.newState as string) ?? null,
        ipAddress: (log.ipAddress as string) ?? null,
        createdAt: (log.createdAt as Date).toISOString(),
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async createAuditLog(data: {
    actorId?: bigint;
    actorRole?: string;
    authorityId?: bigint;
    action: string;
    entityType: string;
    entityId?: bigint;
    previousState?: string;
    newState?: string;
    ipAddress?: string;
  }) {
    const log = await this.db.auditLog.create({
      data: {
        actorId: data.actorId,
        actorRole: data.actorRole,
        authorityId: data.authorityId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        previousState: data.previousState,
        newState: data.newState,
        ipAddress: data.ipAddress,
      },
    });

    return {
      id: (log.id as bigint).toString(),
      action: log.action,
      entityType: log.entityType,
      createdAt: (log.createdAt as Date).toISOString(),
    };
  }

  private formatUser(u: Record<string, unknown>) {
    const { passwordHash, ...safeUser } = u as Record<string, unknown> & { passwordHash?: unknown };
    return {
      ...safeUser,
      id: (safeUser.id as bigint).toString(),
      cityId: safeUser.cityId ? (safeUser.cityId as bigint).toString() : null,
      neighborhoodId: safeUser.neighborhoodId ? (safeUser.neighborhoodId as bigint).toString() : null,
      emailVerifiedAt: safeUser.emailVerifiedAt ? (safeUser.emailVerifiedAt as Date).toISOString() : null,
    };
  }

  private formatAuthority(a: Record<string, unknown>) {
    return {
      id: (a.id as bigint).toString(),
      name: a.name as string,
      type: a.type as string,
      description: (a.description as string) ?? null,
      contactEmail: (a.contactEmail as string) ?? null,
      contactPhone: (a.contactPhone as string) ?? null,
      cityId: a.cityId ? (a.cityId as bigint).toString() : null,
      neighborhoodId: a.neighborhoodId ? (a.neighborhoodId as bigint).toString() : null,
      logoUrl: (a.logoUrl as string) ?? null,
      websiteUrl: (a.websiteUrl as string) ?? null,
      isVerified: a.isVerified as boolean,
      verifiedAt: a.verifiedAt ? (a.verifiedAt as Date).toISOString() : null,
      createdAt: (a.createdAt as Date).toISOString(),
      updatedAt: (a.updatedAt as Date).toISOString(),
    };
  }

  private formatCase(c: Record<string, unknown>) {
    return {
      id: (c.id as bigint).toString(),
      title: c.title as string,
      description: (c.description as string) ?? null,
      type: c.type as string,
      status: c.status as string,
      priority: c.priority as string,
      createdByUserId: (c.createdByUserId as bigint).toString(),
      authorityId: c.authorityId ? (c.authorityId as bigint).toString() : null,
      cityId: (c.cityId as bigint).toString(),
      neighborhoodId: c.neighborhoodId ? (c.neighborhoodId as bigint).toString() : null,
      reviewedByUserId: c.reviewedByUserId ? (c.reviewedByUserId as bigint).toString() : null,
      isPublic: c.isPublic as boolean,
      createdAt: (c.createdAt as Date).toISOString(),
      updatedAt: (c.updatedAt as Date).toISOString(),
    };
  }
}