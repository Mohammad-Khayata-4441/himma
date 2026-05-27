import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { CaseStatus, CaseType, CasePriority, UpdateType } from 'src/generated/prisma';
import { CreateCaseDto, CaseQueryDto } from './dto/case.dto';
import { canTransitionTo } from './case-status-machine';
import {
  EVENT_CASE_CREATED,
  EVENT_CASE_STATUS_CHANGED,
  EVENT_CASE_VERIFIED,
  EVENT_CASE_REJECTED,
} from '@shared/events/event-tokens';

@Injectable()
export class CasesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private get db() {
    return this.prismaService.client;
  }

  async create(dto: CreateCaseDto, userId: bigint) {
    const cityId = BigInt(dto.cityId);
    const city = await this.db.city.findUnique({ where: { id: cityId } });
    if (!city) {
      throw new BadRequestException('City not found');
    }

    if (dto.neighborhoodId) {
      const neighborhoodId = BigInt(dto.neighborhoodId);
      const neighborhood = await this.db.neighborhood.findUnique({
        where: { id: neighborhoodId },
      });
      if (!neighborhood) {
        throw new BadRequestException('Neighborhood not found');
      }
      if (neighborhood.cityId !== cityId) {
        throw new BadRequestException('Neighborhood does not belong to the specified city');
      }
    }

    const caseData = await this.db.case.create({
      data: {
        title: dto.title,
        description: dto.description,
        type: dto.type as CaseType,
        status: CaseStatus.open,
        priority: (dto.priority as CasePriority) ?? CasePriority.medium,
        isPublic: dto.isPublic ?? true,
        createdByUserId: userId,
        cityId,
        neighborhoodId: dto.neighborhoodId ? BigInt(dto.neighborhoodId) : null,
        updates: {
          create: {
            userId,
            updateType: UpdateType.created,
            content: 'Case created',
            newStatus: CaseStatus.open,
          },
        },
      },
      include: {
        city: { select: { id: true, name: true, slug: true } },
        neighborhood: { select: { id: true, name: true, slug: true } },
        createdByUser: { select: { id: true, fullName: true, avatarUrl: true } },
        authority: { select: { id: true, name: true, type: true } },
      },
    });

    if (dto.geoFeatures && dto.geoFeatures.length > 0) {
      for (const gf of dto.geoFeatures) {
        const geoFeature = await this.db.geoFeature.create({
          data: {
            geometryType: gf.geometryType as any,
            geometryJson: gf.geometryJson,
            centerLat: gf.centerLat?.toString() ?? null,
            centerLng: gf.centerLng?.toString() ?? null,
          },
        });

        await this.db.caseGeoFeature.create({
          data: {
            caseId: caseData.id,
            geoFeatureId: geoFeature.id,
            status: 'pending' as any,
          },
        });
      }
    }

    const result = this.formatCase(caseData);

    this.eventEmitter.emit(EVENT_CASE_CREATED, {
      caseId: caseData.id,
      userId,
      title: dto.title,
    });

    return result;
  }

  async findAll(params: CaseQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (params.type) where.type = params.type;
    if (params.status) where.status = params.status;
    if (params.priority) where.priority = params.priority;
    if (params.cityId) where.cityId = BigInt(params.cityId);
    if (params.neighborhoodId) where.neighborhoodId = BigInt(params.neighborhoodId);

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
        orderBy: [
          { priority: 'desc' },
          { createdAt: 'desc' },
        ],
        include: {
          city: { select: { id: true, name: true, slug: true } },
          neighborhood: { select: { id: true, name: true, slug: true } },
          createdByUser: { select: { id: true, fullName: true, avatarUrl: true } },
          authority: { select: { id: true, name: true, type: true } },
        },
      }),
      this.db.case.count({ where }),
    ]);

    return {
      data: cases.map((c: Record<string, unknown>) => this.formatCase(c)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: bigint, includeDetails = false) {
    const includeObj: Record<string, unknown> = {
      city: { select: { id: true, name: true, slug: true } },
      neighborhood: { select: { id: true, name: true, slug: true } },
      createdByUser: { select: { id: true, fullName: true, avatarUrl: true } },
      authority: { select: { id: true, name: true, type: true } },
      reviewedByUser: { select: { id: true, fullName: true } },
    };

    if (includeDetails) {
      includeObj.geoFeatures = {
        include: { geoFeature: true },
      };
      includeObj.updates = {
        orderBy: { createdAt: 'asc' as const },
        include: {
          user: { select: { id: true, fullName: true, avatarUrl: true } },
          authority: { select: { id: true, name: true } },
        },
      };
      includeObj.analyses = {
        where: { isLatest: true },
        take: 1,
      };
      includeObj.verifications = {
        orderBy: { createdAt: 'desc' as const },
        take: 5,
        include: {
          reviewedByUser: { select: { id: true, fullName: true } },
        },
      };
      includeObj.requirements = {
        include: {
          resource: true,
        },
      };
      includeObj.initiatives = {
        take: 5,
        orderBy: { createdAt: 'desc' as const },
        select: { id: true, title: true, status: true },
      };
      includeObj.fileLinks = {
        include: { file: true },
        orderBy: { sortOrder: 'asc' as const },
      };
    }

    const caseRecord = await this.db.case.findUnique({
      where: { id },
      include: includeObj,
    });

    if (!caseRecord) {
      throw new NotFoundException('Case not found');
    }

    return this.formatCaseDetailed(caseRecord);
  }

  async findByUser(userId: bigint, params: CaseQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      createdByUserId: userId,
    };

    if (params.status) where.status = params.status;
    if (params.type) where.type = params.type;

    const [cases, total] = await Promise.all([
      this.db.case.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          city: { select: { id: true, name: true, slug: true } },
          neighborhood: { select: { id: true, name: true, slug: true } },
        },
      }),
      this.db.case.count({ where }),
    ]);

    return {
      data: cases.map((c: Record<string, unknown>) => this.formatCase(c)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findPublicCases(params: CaseQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      isPublic: true,
    };

    if (params.type) where.type = params.type;
    if (params.status) where.status = params.status;
    if (params.cityId) where.cityId = BigInt(params.cityId);
    if (params.neighborhoodId) where.neighborhoodId = BigInt(params.neighborhoodId);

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
          city: { select: { id: true, name: true, slug: true } },
          neighborhood: { select: { id: true, name: true, slug: true } },
          createdByUser: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      }),
      this.db.case.count({ where }),
    ]);

    return {
      data: cases.map((c: Record<string, unknown>) => this.formatCase(c)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async update(id: bigint, userId: bigint, data: { title?: string; description?: string; priority?: string; isPublic?: boolean; neighborhoodId?: number }) {
    const caseRecord = await this.db.case.findUnique({ where: { id } });
    if (!caseRecord) {
      throw new NotFoundException('Case not found');
    }

    if (caseRecord.status !== 'open') {
      throw new BadRequestException('Cannot edit a case that is not in open status');
    }

    if (caseRecord.createdByUserId !== userId) {
      throw new ForbiddenException('You can only edit your own cases');
    }

    const updateData: Record<string, unknown> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.isPublic !== undefined) updateData.isPublic = data.isPublic;
    if (data.neighborhoodId !== undefined) updateData.neighborhoodId = BigInt(data.neighborhoodId);

    const updated = await this.db.case.update({
      where: { id },
      data: updateData,
      include: {
        city: { select: { id: true, name: true, slug: true } },
        neighborhood: { select: { id: true, name: true, slug: true } },
        createdByUser: { select: { id: true, fullName: true, avatarUrl: true } },
        authority: { select: { id: true, name: true, type: true } },
      },
    });

    return this.formatCase(updated);
  }

  async changeStatus(id: bigint, userId: bigint, authorityId: bigint | null, newStatus: CaseStatus, content?: string, rejectionReason?: string) {
    const caseRecord = await this.db.case.findUnique({ where: { id } });
    if (!caseRecord) {
      throw new NotFoundException('Case not found');
    }

    if (!canTransitionTo(caseRecord.status as CaseStatus, newStatus)) {
      throw new BadRequestException(
        `Cannot transition case from ${caseRecord.status} to ${newStatus}`,
      );
    }

    if (newStatus === CaseStatus.rejected && !rejectionReason) {
      throw new BadRequestException('Rejection reason is required when rejecting a case');
    }

    const updateData: Record<string, unknown> = {
      status: newStatus,
    };

    if (newStatus === CaseStatus.under_review) {
      updateData.reviewedByUserId = userId;
      updateData.reviewedAt = new Date();
    }
    if (newStatus === CaseStatus.verified) {
      updateData.verifiedAt = new Date();
    }
    if (newStatus === CaseStatus.resolved) {
      updateData.resolvedAt = new Date();
    }
    if (newStatus === CaseStatus.archived) {
      updateData.archivedAt = new Date();
    }
    if (newStatus === CaseStatus.rejected) {
      updateData.rejectionReason = rejectionReason;
    }
    if (newStatus === CaseStatus.open && caseRecord.status === CaseStatus.rejected) {
      updateData.rejectionReason = null;
    }

    const updated = await this.db.case.update({
      where: { id },
      data: updateData,
    });

    await this.db.caseUpdate.create({
      data: {
        caseId: id,
        userId,
        authorityId,
        updateType: UpdateType.status_changed,
        content: content ?? `Status changed from ${caseRecord.status} to ${newStatus}`,
        oldStatus: caseRecord.status as CaseStatus,
        newStatus,
      },
    });

    this.eventEmitter.emit(EVENT_CASE_STATUS_CHANGED, {
      caseId: id,
      userId: (updated as Record<string, unknown>).createdByUserId as bigint,
      oldStatus: caseRecord.status as string,
      newStatus: newStatus as string,
    });

    if (newStatus === CaseStatus.verified) {
      this.eventEmitter.emit(EVENT_CASE_VERIFIED, {
        caseId: id,
        userId: (updated as Record<string, unknown>).createdByUserId as bigint,
      });
    }

    if (newStatus === CaseStatus.rejected) {
      this.eventEmitter.emit(EVENT_CASE_REJECTED, {
        caseId: id,
        userId: (updated as Record<string, unknown>).createdByUserId as bigint,
      });
    }

    return this.formatCase(updated);
  }

  async findAuthorityQueue(authorityId: bigint, params: CaseQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const authority = await this.db.authority.findUnique({
      where: { id: authorityId },
      select: { cityId: true, neighborhoodId: true },
    });

    if (!authority) {
      throw new NotFoundException('Authority not found');
    }

    const where: Record<string, unknown> = {
      authorityId,
    };

    if (params.status) {
      where.status = params.status;
    } else {
      where.status = { in: [CaseStatus.open, CaseStatus.under_review] };
    }

    if (params.type) where.type = params.type;
    if (params.priority) where.priority = params.priority;
    if (params.cityId) where.cityId = BigInt(params.cityId);

    const [cases, total] = await Promise.all([
      this.db.case.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { priority: 'desc' },
          { createdAt: 'asc' },
        ],
        include: {
          city: { select: { id: true, name: true, slug: true } },
          neighborhood: { select: { id: true, name: true, slug: true } },
          createdByUser: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      }),
      this.db.case.count({ where }),
    ]);

    return {
      data: cases.map((c: Record<string, unknown>) => this.formatCase(c)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async assignAuthority(id: bigint, authorityId: bigint) {
    const caseRecord = await this.db.case.findUnique({ where: { id } });
    if (!caseRecord) {
      throw new NotFoundException('Case not found');
    }

    const updated = await this.db.case.update({
      where: { id },
      data: { authorityId },
      include: {
        city: { select: { id: true, name: true, slug: true } },
        neighborhood: { select: { id: true, name: true, slug: true } },
        authority: { select: { id: true, name: true, type: true } },
      },
    });

    return this.formatCase(updated);
  }

  private formatCase(c: Record<string, unknown>) {
    return {
      id: (c.id as bigint).toString(),
      title: c.title as string,
      description: c.description as string,
      type: c.type as string,
      status: c.status as string,
      priority: c.priority as string,
      isPublic: c.isPublic as boolean,
      rejectionReason: (c.rejectionReason as string) ?? null,
      createdByUserId: (c.createdByUserId as bigint).toString(),
      authorityId: c.authorityId ? (c.authorityId as bigint).toString() : null,
      cityId: (c.cityId as bigint).toString(),
      neighborhoodId: c.neighborhoodId ? (c.neighborhoodId as bigint).toString() : null,
      reviewedByUserId: c.reviewedByUserId ? (c.reviewedByUserId as bigint).toString() : null,
      reviewedAt: c.reviewedAt ? (c.reviewedAt as Date).toISOString() : null,
      verifiedAt: c.verifiedAt ? (c.verifiedAt as Date).toISOString() : null,
      resolvedAt: c.resolvedAt ? (c.resolvedAt as Date).toISOString() : null,
      archivedAt: c.archivedAt ? (c.archivedAt as Date).toISOString() : null,
      createdAt: (c.createdAt as Date).toISOString(),
      updatedAt: (c.updatedAt as Date).toISOString(),
      city: c.city ?? null,
      neighborhood: c.neighborhood ?? null,
      createdByUser: c.createdByUser ?? null,
      authority: c.authority ?? null,
    };
  }

  private formatCaseDetailed(c: Record<string, unknown>) {
    const base = this.formatCase(c);
    return {
      ...base,
      geoFeatures: Array.isArray(c.geoFeatures)
        ? (c.geoFeatures as Record<string, unknown>[]).map((gf: Record<string, unknown>) => ({
            geoFeatureId: (gf.geoFeatureId as bigint).toString(),
            status: gf.status as string,
            notes: (gf.notes as string) ?? null,
            geometryType: (gf.geoFeature as Record<string, unknown>)?.geometryType as string,
            geometryJson: (gf.geoFeature as Record<string, unknown>)?.geometryJson as string,
            centerLat: ((gf.geoFeature as Record<string, unknown>)?.centerLat as string) ?? null,
            centerLng: ((gf.geoFeature as Record<string, unknown>)?.centerLng as string) ?? null,
          }))
        : [],
      updates: Array.isArray(c.updates)
        ? (c.updates as Record<string, unknown>[]).map((u: Record<string, unknown>) => ({
            id: (u.id as bigint).toString(),
            caseId: (u.caseId as bigint).toString(),
            userId: u.userId ? (u.userId as bigint).toString() : null,
            authorityId: u.authorityId ? (u.authorityId as bigint).toString() : null,
            updateType: u.updateType as string,
            content: (u.content as string) ?? null,
            oldStatus: (u.oldStatus as string) ?? null,
            newStatus: (u.newStatus as string) ?? null,
            createdAt: (u.createdAt as Date).toISOString(),
          }))
        : [],
      analyses: Array.isArray(c.analyses) ? c.analyses : [],
      verifications: Array.isArray(c.verifications) ? c.verifications : [],
      requirements: Array.isArray(c.requirements) ? c.requirements : [],
      initiatives: Array.isArray(c.initiatives) ? c.initiatives : [],
      fileLinks: Array.isArray(c.fileLinks) ? c.fileLinks : [],
    };
  }
}