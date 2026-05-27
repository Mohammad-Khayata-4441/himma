import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async findById(id: bigint) {
    const user = await this.db.user.findUnique({
      where: { id },
      include: {
        city: { select: { id: true, name: true, slug: true } },
        neighborhood: { select: { id: true, name: true, slug: true } },
        authorityMemberships: {
          include: {
            authority: {
              select: { id: true, name: true, type: true, isVerified: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.formatUser(user);
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    isActive?: boolean;
  }) {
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

    if (params.role) {
      where.role = params.role;
    }

    if (params.isActive !== undefined) {
      where.isActive = params.isActive;
    }

    const [users, total] = await Promise.all([
      this.db.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          city: { select: { id: true, name: true, slug: true } },
          neighborhood: { select: { id: true, name: true, slug: true } },
        },
      }),
      this.db.user.count({ where }),
    ]);

    return {
      data: users.map((user: Record<string, unknown>) => this.formatUser(user)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateProfile(userId: bigint, data: {
    fullName?: string;
    phone?: string;
    cityId?: number;
    neighborhoodId?: number;
  }) {
    const updateData: Record<string, unknown> = {};

    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.phone !== undefined) updateData.phone = data.phone;

    if (data.cityId !== undefined) {
      const cityId = BigInt(data.cityId);
      const city = await this.db.city.findUnique({ where: { id: cityId } });
      if (!city) {
        throw new BadRequestException('City not found');
      }
      updateData.cityId = cityId;
    }

    if (data.neighborhoodId !== undefined) {
      const neighborhoodId = BigInt(data.neighborhoodId);
      const neighborhood = await this.db.neighborhood.findUnique({
        where: { id: neighborhoodId },
      });
      if (!neighborhood) {
        throw new BadRequestException('Neighborhood not found');
      }
      updateData.neighborhoodId = neighborhoodId;
    }

    const user = await this.db.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        city: { select: { id: true, name: true, slug: true } },
        neighborhood: { select: { id: true, name: true, slug: true } },
        authorityMemberships: {
          include: {
            authority: {
              select: { id: true, name: true, type: true, isVerified: true },
            },
          },
        },
      },
    });

    return this.formatUser(user);
  }

  async updateRole(userId: bigint, role: 'admin' | 'user') {
    const user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === role) {
      throw new ConflictException(`User already has role: ${role}`);
    }

    const updated = await this.db.user.update({
      where: { id: userId },
      data: { role },
    });

    return this.formatUser(updated);
  }

  async setUserActive(userId: bigint, isActive: boolean) {
    const user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updated = await this.db.user.update({
      where: { id: userId },
      data: { isActive },
    });

    return this.formatUser(updated);
  }

  async deleteAvatar(userId: bigint) {
    await this.db.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
    });
  }

  private formatUser(user: Record<string, unknown>) {
    const { passwordHash, ...safeUser } = user as Record<string, unknown> & { passwordHash?: unknown };
    return {
      ...safeUser,
      id: (safeUser.id as bigint).toString(),
      cityId: safeUser.cityId ? (safeUser.cityId as bigint).toString() : null,
      neighborhoodId: safeUser.neighborhoodId ? (safeUser.neighborhoodId as bigint).toString() : null,
      emailVerifiedAt: safeUser.emailVerifiedAt
        ? (safeUser.emailVerifiedAt as Date).toISOString()
        : null,
    };
  }
}