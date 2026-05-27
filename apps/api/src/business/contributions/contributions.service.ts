import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { ContributionStatus, ContributorType, ContributionType } from 'src/generated/prisma';
import { CreateContributionDto, UpdateContributionDto, ApproveContributionDto, CreateDeliveryDto, ContributionQueryDto } from './dto/contribution.dto';
import { EVENT_CONTRIBUTION_APPROVED, EVENT_CONTRIBUTION_DELIVERED } from '@shared/events/event-tokens';

@Injectable()
export class ContributionsService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private get db() {
    return this.prismaService.client;
  }

  async create(dto: CreateContributionDto, userId: bigint) {
    const initiativeId = BigInt(dto.initiativeId);
    const initiative = await this.db.initiative.findUnique({ where: { id: initiativeId } });
    if (!initiative) {
      throw new NotFoundException('Initiative not found');
    }

    if (dto.contributorType === ContributorType.user) {
      if (!dto.contributorUserId && !userId) {
        throw new BadRequestException('User contributor ID is required for user contributions');
      }
    } else if (dto.contributorType === ContributorType.authority) {
      if (!dto.contributorAuthorityId) {
        throw new BadRequestException('Authority contributor ID is required for authority contributions');
      }
    }

    if (dto.contributionType === ContributionType.resource && !dto.resourceId) {
      throw new BadRequestException('Resource ID is required for resource contributions');
    }

    if (dto.contributionType === ContributionType.financial && !dto.amount) {
      throw new BadRequestException('Amount is required for financial contributions');
    }

    const data: Record<string, unknown> = {
      initiativeId,
      contributorType: dto.contributorType,
      contributorUserId: dto.contributorUserId ? BigInt(dto.contributorUserId) : userId,
      contributorAuthorityId: dto.contributorAuthorityId ? BigInt(dto.contributorAuthorityId) : null,
      contributionType: dto.contributionType,
      resourceId: dto.resourceId ? BigInt(dto.resourceId) : null,
      quantity: dto.quantity?.toString(),
      amount: dto.amount?.toString(),
      currencyCode: dto.currencyCode,
      status: ContributionStatus.pledged,
      notes: dto.notes,
    };

    const contribution = await this.db.contribution.create({ data: data as any });
    return this.findById(contribution.id);
  }

  async findByInitiative(initiativeId: bigint, params: ContributionQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { initiativeId };
    if (params.status) where.status = params.status;
    if (params.contributionType) where.contributionType = params.contributionType;

    const [contributions, total] = await Promise.all([
      this.db.contribution.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          contributorUser: { select: { id: true, fullName: true, avatarUrl: true } },
          contributorAuthority: { select: { id: true, name: true, logoUrl: true } },
          resource: { select: { id: true, name: true, unit: true } },
          currency: { select: { code: true, name: true, symbol: true } },
          _count: { select: { deliveries: true } },
        },
      }),
      this.db.contribution.count({ where }),
    ]);

    return {
      data: contributions.map((c: Record<string, unknown>) => ({
        ...this.formatContribution(c),
        deliveryCount: (c._count as Record<string, number>)?.deliveries ?? 0,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: bigint) {
    const contribution = await this.db.contribution.findUnique({
      where: { id },
      include: {
        initiative: { select: { id: true, title: true, status: true } },
        contributorUser: { select: { id: true, fullName: true, avatarUrl: true } },
        contributorAuthority: { select: { id: true, name: true, logoUrl: true } },
        resource: { select: { id: true, name: true, unit: true } },
        currency: { select: { code: true, name: true, symbol: true } },
        approvedByUser: { select: { id: true, fullName: true } },
        deliveries: {
          include: {
            currency: { select: { code: true, name: true, symbol: true } },
            receivedByUser: { select: { id: true, fullName: true } },
          },
          orderBy: { deliveredAt: 'desc' },
        },
        fileLinks: {
          include: { file: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!contribution) {
      throw new NotFoundException('Contribution not found');
    }

    return {
      ...this.formatContribution(contribution),
      initiative: (contribution as Record<string, unknown>).initiative,
      approvedByUser: (contribution as Record<string, unknown>).approvedByUser,
      deliveries: ((contribution as Record<string, unknown>).deliveries as Record<string, unknown>[])?.map((d: Record<string, unknown>) => ({
        id: (d.id as bigint).toString(),
        deliveredQuantity: d.deliveredQuantity?.toString() ?? null,
        deliveredAmount: d.deliveredAmount?.toString() ?? null,
        currencyCode: (d.currencyCode as string) ?? null,
        deliveredAt: (d.deliveredAt as Date).toISOString(),
        receivedByUserId: d.receivedByUserId ? (d.receivedByUserId as bigint).toString() : null,
        notes: (d.notes as string) ?? null,
        currency: d.currency,
        receivedByUser: d.receivedByUser,
      })) ?? [],
    };
  }

  async update(id: bigint, dto: UpdateContributionDto) {
    const contribution = await this.db.contribution.findUnique({ where: { id } });
    if (!contribution) {
      throw new NotFoundException('Contribution not found');
    }

    const updateData: Record<string, unknown> = {};
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.quantity !== undefined) updateData.quantity = dto.quantity.toString();
    if (dto.amount !== undefined) updateData.amount = dto.amount.toString();
    if (dto.currencyCode !== undefined) updateData.currencyCode = dto.currencyCode;
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    const updated = await this.db.contribution.update({
      where: { id },
      data: updateData as any,
    });

    return this.formatContribution(updated);
  }

  async approve(id: bigint, userId: bigint, dto: ApproveContributionDto) {
    const contribution = await this.db.contribution.findUnique({ where: { id } });
    if (!contribution) {
      throw new NotFoundException('Contribution not found');
    }

    if ((contribution as Record<string, unknown>).status !== ContributionStatus.pledged) {
      throw new BadRequestException('Only pledged contributions can be approved or rejected');
    }

    if (dto.rejectedReason) {
      const updated = await this.db.contribution.update({
        where: { id },
        data: {
          status: ContributionStatus.rejected,
          rejectedReason: dto.rejectedReason,
          approvedByUserId: userId,
          approvedAt: new Date(),
        },
      });
      this.eventEmitter.emit(EVENT_CONTRIBUTION_APPROVED, {
        contributionId: id,
        initiativeId: (contribution as Record<string, unknown>).initiativeId as bigint,
        userId,
        contributorUserId: (contribution as Record<string, unknown>).contributorUserId as bigint | null,
        contributorAuthorityId: (contribution as Record<string, unknown>).contributorAuthorityId as bigint | null,
      });

      return this.formatContribution(updated);
    }

    const updated = await this.db.contribution.update({
      where: { id },
      data: {
        status: ContributionStatus.approved,
        approvedByUserId: userId,
        approvedAt: new Date(),
      },
    });

    this.eventEmitter.emit(EVENT_CONTRIBUTION_APPROVED, {
      contributionId: id,
      initiativeId: (contribution as Record<string, unknown>).initiativeId as bigint,
      userId,
      contributorUserId: (contribution as Record<string, unknown>).contributorUserId as bigint | null,
      contributorAuthorityId: (contribution as Record<string, unknown>).contributorAuthorityId as bigint | null,
    });

    return this.formatContribution(updated);
  }

  async cancel(id: bigint, userId: bigint) {
    const contribution = await this.db.contribution.findUnique({ where: { id } });
    if (!contribution) {
      throw new NotFoundException('Contribution not found');
    }

    const currentStatus = (contribution as Record<string, unknown>).status as string;
    if (currentStatus !== ContributionStatus.pledged && currentStatus !== ContributionStatus.approved) {
      throw new BadRequestException('Can only cancel pledged or approved contributions');
    }

    const updated = await this.db.contribution.update({
      where: { id },
      data: { status: ContributionStatus.cancelled },
    });

    return this.formatContribution(updated);
  }

  async addDelivery(contributionId: bigint, dto: CreateDeliveryDto, receivedByUserId: bigint) {
    const contribution = await this.db.contribution.findUnique({ where: { id: contributionId } });
    if (!contribution) {
      throw new NotFoundException('Contribution not found');
    }

    const currentStatus = (contribution as Record<string, unknown>).status as string;
    if (currentStatus !== ContributionStatus.approved && currentStatus !== ContributionStatus.partially_delivered) {
      throw new BadRequestException('Can only add deliveries to approved or partially delivered contributions');
    }

    const delivery = await this.db.contributionDelivery.create({
      data: {
        contributionId,
        deliveredQuantity: dto.deliveredQuantity?.toString(),
        deliveredAmount: dto.deliveredAmount?.toString(),
        currencyCode: dto.currencyCode,
        deliveredAt: new Date(dto.deliveredAt),
        receivedByUserId,
        notes: dto.notes,
      },
      include: {
        currency: { select: { code: true, name: true, symbol: true } },
        receivedByUser: { select: { id: true, fullName: true } },
      },
    });

    const newStatus = currentStatus === ContributionStatus.approved
      ? ContributionStatus.partially_delivered
      : ContributionStatus.partially_delivered;

    await this.db.contribution.update({
      where: { id: contributionId },
      data: { status: newStatus },
    });

    return {
      id: delivery.id.toString(),
      contributionId: delivery.contributionId.toString(),
      deliveredQuantity: delivery.deliveredQuantity?.toString() ?? null,
      deliveredAmount: delivery.deliveredAmount?.toString() ?? null,
      currencyCode: delivery.currencyCode,
      deliveredAt: delivery.deliveredAt.toISOString(),
      receivedByUserId: delivery.receivedByUserId?.toString() ?? null,
      notes: delivery.notes,
      currency: delivery.currency,
      receivedByUser: delivery.receivedByUser,
    };
  }

  async getDeliveries(contributionId: bigint) {
    const deliveries = await this.db.contributionDelivery.findMany({
      where: { contributionId },
      orderBy: { deliveredAt: 'desc' },
      include: {
        currency: { select: { code: true, name: true, symbol: true } },
        receivedByUser: { select: { id: true, fullName: true } },
      },
    });

    return deliveries.map((d: Record<string, unknown>) => ({
      id: (d.id as bigint).toString(),
      contributionId: (d.contributionId as bigint).toString(),
      deliveredQuantity: d.deliveredQuantity?.toString() ?? null,
      deliveredAmount: d.deliveredAmount?.toString() ?? null,
      currencyCode: (d.currencyCode as string) ?? null,
      deliveredAt: (d.deliveredAt as Date).toISOString(),
      receivedByUserId: d.receivedByUserId ? (d.receivedByUserId as bigint).toString() : null,
      notes: (d.notes as string) ?? null,
      currency: d.currency,
      receivedByUser: d.receivedByUser,
    }));
  }

  async findByUser(userId: bigint, params: ContributionQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { contributorUserId: userId };
    if (params.status) where.status = params.status;
    if (params.contributionType) where.contributionType = params.contributionType;

    const [contributions, total] = await Promise.all([
      this.db.contribution.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          initiative: { select: { id: true, title: true } },
          resource: { select: { id: true, name: true, unit: true } },
        },
      }),
      this.db.contribution.count({ where }),
    ]);

    return {
      data: contributions.map((c: Record<string, unknown>) => ({
        ...this.formatContribution(c),
        initiative: (c as Record<string, unknown>).initiative,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  private formatContribution(c: Record<string, unknown>) {
    return {
      id: (c.id as bigint).toString(),
      initiativeId: (c.initiativeId as bigint).toString(),
      contributorType: c.contributorType as string,
      contributorUserId: c.contributorUserId ? (c.contributorUserId as bigint).toString() : null,
      contributorAuthorityId: c.contributorAuthorityId ? (c.contributorAuthorityId as bigint).toString() : null,
      contributionType: c.contributionType as string,
      resourceId: c.resourceId ? (c.resourceId as bigint).toString() : null,
      quantity: c.quantity?.toString() ?? null,
      amount: c.amount?.toString() ?? null,
      currencyCode: (c.currencyCode as string) ?? null,
      status: c.status as string,
      notes: (c.notes as string) ?? null,
      approvedByUserId: c.approvedByUserId ? (c.approvedByUserId as bigint).toString() : null,
      approvedAt: c.approvedAt ? (c.approvedAt as Date).toISOString() : null,
      rejectedReason: (c.rejectedReason as string) ?? null,
      createdAt: (c.createdAt as Date).toISOString(),
      updatedAt: (c.updatedAt as Date).toISOString(),
    };
  }
}