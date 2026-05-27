import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { CreateAuthorityDto, AuthorityQueryDto } from './dto/authority.dto';

@Injectable()
export class AuthoritiesService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async create(dto: CreateAuthorityDto) {
    const data: Record<string, unknown> = {
      name: dto.name,
      type: dto.type,
      description: dto.description,
      contactEmail: dto.contactEmail,
      contactPhone: dto.contactPhone,
      websiteUrl: dto.websiteUrl,
      isVerified: false,
    };

    if (dto.cityId) {
      const cityId = BigInt(dto.cityId);
      const city = await this.db.city.findUnique({ where: { id: cityId } });
      if (!city) throw new NotFoundException('City not found');
      data.cityId = cityId;
    }

    if (dto.neighborhoodId) {
      const neighborhoodId = BigInt(dto.neighborhoodId);
      const neighborhood = await this.db.neighborhood.findUnique({ where: { id: neighborhoodId } });
      if (!neighborhood) throw new NotFoundException('Neighborhood not found');
      data.neighborhoodId = neighborhoodId;
    }

    const authority = await this.db.authority.create({ data: data as any });
    return this.formatAuthority(authority);
  }

  async findAll(params: AuthorityQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (params.type) where.type = params.type;
    if (params.isVerified !== undefined) where.isVerified = params.isVerified;
    if (params.cityId) where.cityId = BigInt(params.cityId);
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [authorities, total] = await Promise.all([
      this.db.authority.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          city: { select: { id: true, name: true, slug: true } },
          neighborhood: { select: { id: true, name: true, slug: true } },
          _count: { select: { members: true, cases: true } },
        },
      }),
      this.db.authority.count({ where }),
    ]);

    return {
      data: authorities.map((a: Record<string, unknown>) => ({
        ...this.formatAuthority(a),
        memberCount: (a._count as Record<string, number>)?.members ?? 0,
        caseCount: (a._count as Record<string, number>)?.cases ?? 0,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: bigint) {
    const authority = await this.db.authority.findUnique({
      where: { id },
      include: {
        city: { select: { id: true, name: true, slug: true } },
        neighborhood: { select: { id: true, name: true, slug: true } },
        members: {
          include: {
            user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
          },
        },
      },
    });

    if (!authority) {
      throw new NotFoundException('Authority not found');
    }

    return {
      ...this.formatAuthority(authority),
      members: (authority.members as Record<string, unknown>[]).map((m: Record<string, unknown>) => ({
        id: (m.id as bigint).toString(),
        userId: (m.userId as bigint).toString(),
        memberRole: m.memberRole as string,
        createdAt: (m.createdAt as Date).toISOString(),
        user: m.user,
      })),
    };
  }

  async update(id: bigint, data: Record<string, unknown>) {
    const authority = await this.db.authority.findUnique({ where: { id } });
    if (!authority) {
      throw new NotFoundException('Authority not found');
    }

    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.contactEmail !== undefined) updateData.contactEmail = data.contactEmail;
    if (data.contactPhone !== undefined) updateData.contactPhone = data.contactPhone;
    if (data.websiteUrl !== undefined) updateData.websiteUrl = data.websiteUrl;
    if (data.logoUrl !== undefined) updateData.logoUrl = data.logoUrl;
    if (data.cityId !== undefined) updateData.cityId = BigInt(data.cityId as number);
    if (data.neighborhoodId !== undefined) updateData.neighborhoodId = BigInt(data.neighborhoodId as number);

    const updated = await this.db.authority.update({
      where: { id },
      data: updateData,
      include: {
        city: { select: { id: true, name: true, slug: true } },
        neighborhood: { select: { id: true, name: true, slug: true } },
      },
    });

    return this.formatAuthority(updated);
  }

  async verify(id: bigint, isVerified: boolean) {
    const authority = await this.db.authority.findUnique({ where: { id } });
    if (!authority) {
      throw new NotFoundException('Authority not found');
    }

    const updated = await this.db.authority.update({
      where: { id },
      data: {
        isVerified,
        verifiedAt: isVerified ? new Date() : null,
      },
    });

    return this.formatAuthority(updated);
  }

  async addMember(authorityId: bigint, userId: bigint, memberRole: 'admin' | 'manager' | 'member') {
    const existing = await this.db.authorityMember.findUnique({
      where: { authorityId_userId: { authorityId, userId } },
    });

    if (existing) {
      throw new ConflictException('User is already a member of this authority');
    }

    const member = await this.db.authorityMember.create({
      data: {
        authorityId,
        userId,
        memberRole,
      },
      include: {
        user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
      },
    });

    return {
      id: member.id.toString(),
      authorityId: member.authorityId.toString(),
      userId: member.userId.toString(),
      memberRole: member.memberRole,
      createdAt: member.createdAt.toISOString(),
      user: member.user,
    };
  }

  async removeMember(authorityId: bigint, userId: bigint) {
    const member = await this.db.authorityMember.findUnique({
      where: { authorityId_userId: { authorityId, userId } },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    await this.db.authorityMember.delete({
      where: { authorityId_userId: { authorityId, userId } },
    });
  }

  async updateMemberRole(authorityId: bigint, userId: bigint, memberRole: 'admin' | 'manager' | 'member') {
    const member = await this.db.authorityMember.findUnique({
      where: { authorityId_userId: { authorityId, userId } },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    const updated = await this.db.authorityMember.update({
      where: { authorityId_userId: { authorityId, userId } },
      data: { memberRole },
      include: {
        user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
      },
    });

    return {
      id: updated.id.toString(),
      authorityId: updated.authorityId.toString(),
      userId: updated.userId.toString(),
      memberRole: updated.memberRole,
      createdAt: updated.createdAt.toISOString(),
      user: updated.user,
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
      logoUrl: (a.logoUrl as string) ?? null,
      websiteUrl: (a.websiteUrl as string) ?? null,
      isVerified: a.isVerified as boolean,
      verifiedAt: a.verifiedAt ? (a.verifiedAt as Date).toISOString() : null,
      cityId: a.cityId ? (a.cityId as bigint).toString() : null,
      neighborhoodId: a.neighborhoodId ? (a.neighborhoodId as bigint).toString() : null,
      createdAt: (a.createdAt as Date).toISOString(),
      updatedAt: (a.updatedAt as Date).toISOString(),
      city: a.city ?? null,
      neighborhood: a.neighborhood ?? null,
    };
  }
}