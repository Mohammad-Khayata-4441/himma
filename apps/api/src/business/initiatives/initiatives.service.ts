import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { CaseStatus, InitiativeStatus, ParticipantStatus, UpdateType } from 'src/generated/prisma';
import { CreateInitiativeDto, UpdateInitiativeDto, InitiativeQueryDto, JoinInitiativeDto } from './dto/initiative.dto';
import { canTransitionTo } from '@business/cases/case-status-machine';
import {
  EVENT_INITIATIVE_CREATED,
  EVENT_INITIATIVE_PUBLISHED,
  EVENT_PARTICIPANT_JOINED,
} from '@shared/events/event-tokens';

@Injectable()
export class InitiativesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private get db() {
    return this.prismaService.client;
  }

  async create(dto: CreateInitiativeDto, userId: bigint) {
    const caseId = BigInt(dto.caseId);
    const caseRecord = await this.db.case.findUnique({ where: { id: caseId } });

    if (!caseRecord) {
      throw new NotFoundException('Case not found');
    }

    if ((caseRecord as Record<string, unknown>).status !== CaseStatus.verified && (caseRecord as Record<string, unknown>).status !== CaseStatus.planned) {
      throw new BadRequestException('Initiative can only be created for verified or planned cases');
    }

    if (dto.startAt && dto.scheduledAt && new Date(dto.startAt) < new Date(dto.scheduledAt)) {
      throw new BadRequestException('Start date must be after scheduled date');
    }

    if (dto.endAt && dto.startAt && new Date(dto.endAt) < new Date(dto.startAt)) {
      throw new BadRequestException('End date must be after start date');
    }

    const data: Record<string, unknown> = {
      caseId,
      title: dto.title,
      description: dto.description,
      status: dto.status ?? InitiativeStatus.planning,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
      startAt: dto.startAt ? new Date(dto.startAt) : null,
      endAt: dto.endAt ? new Date(dto.endAt) : null,
      targetParticipants: dto.targetParticipants,
      meetingPoint: dto.meetingPoint,
      requiredBudget: dto.requiredBudget?.toString(),
      currencyCode: dto.currencyCode,
      createdByUserId: userId,
      createdByAuthorityId: dto.createdByAuthorityId ? BigInt(dto.createdByAuthorityId) : null,
    };

    const initiative = await this.db.initiative.create({ data: data as any });

    await this.db.caseUpdate.create({
      data: {
        caseId,
        userId,
        updateType: UpdateType.initiative_created,
        content: `Initiative "${dto.title}" created`,
        newStatus: CaseStatus.planned,
      },
    });

    if ((caseRecord as Record<string, unknown>).status === CaseStatus.verified) {
      await this.db.case.update({
        where: { id: caseId },
        data: { status: CaseStatus.planned },
      });
    }

    this.eventEmitter.emit(EVENT_INITIATIVE_CREATED, {
      initiativeId: initiative.id,
      userId,
      title: dto.title,
      caseId: BigInt(dto.caseId),
    });

    return this.findById(initiative.id);
  }

  async findAll(params: InitiativeQueryDto) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (params.status) where.status = params.status;
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [initiatives, total] = await Promise.all([
      this.db.initiative.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          case: { select: { id: true, title: true, status: true } },
          createdByUser: { select: { id: true, fullName: true, avatarUrl: true } },
          createdByAuthority: { select: { id: true, name: true, type: true } },
          _count: { select: { participants: true } },
        },
      }),
      this.db.initiative.count({ where }),
    ]);

    return {
      data: initiatives.map((i: Record<string, unknown>) => ({
        ...this.formatInitiative(i),
        participantCount: (i._count as Record<string, number>)?.participants ?? 0,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findPublic(params: InitiativeQueryDto) {
    const where: Record<string, unknown> = {
      status: { in: [InitiativeStatus.active, InitiativeStatus.planning] },
    };
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const [initiatives, total] = await Promise.all([
      this.db.initiative.findMany({
        where,
        skip,
        take: limit,
        orderBy: { scheduledAt: 'asc' },
        include: {
          case: { select: { id: true, title: true, type: true } },
          createdByUser: { select: { id: true, fullName: true, avatarUrl: true } },
          createdByAuthority: { select: { id: true, name: true, type: true, logoUrl: true } },
          authorities: { include: { authority: { select: { id: true, name: true, logoUrl: true } } } },
          _count: { select: { participants: true } },
        },
      }),
      this.db.initiative.count({ where }),
    ]);

    return {
      data: initiatives.map((i: Record<string, unknown>) => ({
        ...this.formatInitiative(i),
        participantCount: (i._count as Record<string, number>)?.participants ?? 0,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: bigint) {
    const initiative = await this.db.initiative.findUnique({
      where: { id },
      include: {
        case: { select: { id: true, title: true, status: true, type: true } },
        createdByUser: { select: { id: true, fullName: true, avatarUrl: true } },
        createdByAuthority: { select: { id: true, name: true, type: true, logoUrl: true } },
        participants: {
          include: { user: { select: { id: true, fullName: true, avatarUrl: true } } },
        },
        authorities: {
          include: { authority: { select: { id: true, name: true, type: true, logoUrl: true } } },
        },
        contributions: {
          where: { status: { in: ['pledged', 'approved'] } },
        },
        geoFeatures: {
          include: { geoFeature: true },
        },
        fileLinks: {
          include: { file: true },
          orderBy: { sortOrder: 'asc' },
        },
        _count: { select: { participants: true } },
      },
    });

    if (!initiative) {
      throw new NotFoundException('Initiative not found');
    }

    return {
      ...this.formatInitiative(initiative),
      case: (initiative as Record<string, unknown>).case,
      participants: ((initiative as Record<string, unknown>).participants as Record<string, unknown>[]).map((p: Record<string, unknown>) => ({
        id: (p.id as bigint).toString(),
        userId: (p.userId as bigint).toString(),
        status: p.status as string,
        joinedAt: p.joinedAt ? (p.joinedAt as Date).toISOString() : null,
        confirmedAt: p.confirmedAt ? (p.confirmedAt as Date).toISOString() : null,
        notes: (p.notes as string) ?? null,
        user: p.user,
      })),
      authorities: ((initiative as Record<string, unknown>).authorities as Record<string, unknown>[]).map((a: Record<string, unknown>) => ({
        id: (a.id as bigint).toString(),
        authorityId: (a.authorityId as bigint).toString(),
        role: (a.role as string) ?? null,
        authority: a.authority,
      })),
      contributions: ((initiative as Record<string, unknown>).contributions as Record<string, unknown>[])?.map((c: Record<string, unknown>) => ({
        id: (c.id as bigint).toString(),
        contributionType: c.contributionType as string,
        status: c.status as string,
        quantity: c.quantity?.toString() ?? null,
        amount: c.amount?.toString() ?? null,
      })) ?? [],
      geoFeatures: ((initiative as Record<string, unknown>).geoFeatures as Record<string, unknown>[])?.map((gf: Record<string, unknown>) => ({
        geoFeatureId: (gf.geoFeatureId as bigint).toString(),
        status: gf.status as string,
        notes: (gf.notes as string) ?? null,
        geometryType: ((gf.geoFeature as Record<string, unknown>)?.geometryType as string) ?? null,
        geometryJson: ((gf.geoFeature as Record<string, unknown>)?.geometryJson as string) ?? null,
      })) ?? [],
      participantCount: ((initiative as Record<string, unknown>)._count as Record<string, number>)?.participants ?? 0,
    };
  }

  async update(id: bigint, data: UpdateInitiativeDto) {
    const initiative = await this.db.initiative.findUnique({ where: { id } });
    if (!initiative) {
      throw new NotFoundException('Initiative not found');
    }

    const updateData: Record<string, unknown> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.scheduledAt !== undefined) updateData.scheduledAt = new Date(data.scheduledAt);
    if (data.startAt !== undefined) updateData.startAt = new Date(data.startAt);
    if (data.endAt !== undefined) updateData.endAt = new Date(data.endAt);
    if (data.targetParticipants !== undefined) updateData.targetParticipants = data.targetParticipants;
    if (data.meetingPoint !== undefined) updateData.meetingPoint = data.meetingPoint;
    if (data.requiredBudget !== undefined) updateData.requiredBudget = data.requiredBudget?.toString();
    if (data.currencyCode !== undefined) updateData.currencyCode = data.currencyCode;

    const updated = await this.db.initiative.update({
      where: { id },
      data: updateData as any,
    });

    if (data.status === InitiativeStatus.active) {
      this.eventEmitter.emit(EVENT_INITIATIVE_PUBLISHED, {
        initiativeId: id,
        userId: (updated as Record<string, unknown>).createdByUserId as bigint,
        title: (updated as Record<string, unknown>).title as string,
      });
    }

    return this.formatInitiative(updated);
  }

  async join(id: bigint, userId: bigint, dto: JoinInitiativeDto) {
    const initiative = await this.db.initiative.findUnique({ where: { id } });
    if (!initiative) {
      throw new NotFoundException('Initiative not found');
    }

    if ((initiative as Record<string, unknown>).status !== InitiativeStatus.active && (initiative as Record<string, unknown>).status !== InitiativeStatus.planning) {
      throw new BadRequestException('Can only join active or planning initiatives');
    }

    const existing = await this.db.initiativeParticipant.findUnique({
      where: { initiativeId_userId: { initiativeId: id, userId } },
    });

    if (existing) {
      throw new ConflictException('Already joined this initiative');
    }

    const participant = await this.db.initiativeParticipant.create({
      data: {
        initiativeId: id,
        userId,
        status: ParticipantStatus.joined,
        notes: dto.notes,
      },
      include: {
        user: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    const result = {
      id: participant.id.toString(),
      initiativeId: participant.initiativeId.toString(),
      userId: participant.userId.toString(),
      status: participant.status,
      joinedAt: participant.joinedAt?.toISOString() ?? null,
      notes: participant.notes,
      user: participant.user,
    };

    this.eventEmitter.emit(EVENT_PARTICIPANT_JOINED, {
      initiativeId: id,
      userId,
      participantId: participant.id,
    });

    return result;
  }

  async leave(id: bigint, userId: bigint) {
    const existing = await this.db.initiativeParticipant.findUnique({
      where: { initiativeId_userId: { initiativeId: id, userId } },
    });

    if (!existing) {
      throw new NotFoundException('Not a participant');
    }

    await this.db.initiativeParticipant.update({
      where: { initiativeId_userId: { initiativeId: id, userId } },
      data: { status: ParticipantStatus.cancelled },
    });

    return { success: true };
  }

  async getParticipants(id: bigint) {
    const participants = await this.db.initiativeParticipant.findMany({
      where: { initiativeId: id, status: { not: ParticipantStatus.cancelled } },
      include: {
        user: { select: { id: true, fullName: true, avatarUrl: true } },
      },
      orderBy: { joinedAt: 'asc' },
    });

    return participants.map((p: Record<string, unknown>) => ({
      id: (p.id as bigint).toString(),
      initiativeId: (p.initiativeId as bigint).toString(),
      userId: (p.userId as bigint).toString(),
      status: p.status as string,
      joinedAt: p.joinedAt ? (p.joinedAt as Date).toISOString() : null,
      confirmedAt: p.confirmedAt ? (p.confirmedAt as Date).toISOString() : null,
      notes: (p.notes as string) ?? null,
      user: p.user,
    }));
  }

  private formatInitiative(i: Record<string, unknown>) {
    return {
      id: (i.id as bigint).toString(),
      caseId: (i.caseId as bigint).toString(),
      title: i.title as string,
      description: (i.description as string) ?? null,
      status: i.status as string,
      scheduledAt: i.scheduledAt ? (i.scheduledAt as Date).toISOString() : null,
      startAt: i.startAt ? (i.startAt as Date).toISOString() : null,
      endAt: i.endAt ? (i.endAt as Date).toISOString() : null,
      targetParticipants: i.targetParticipants as number | null,
      meetingPoint: (i.meetingPoint as string) ?? null,
      requiredBudget: i.requiredBudget?.toString() ?? null,
      currencyCode: (i.currencyCode as string) ?? null,
      createdByUserId: (i.createdByUserId as bigint).toString(),
      createdByAuthorityId: i.createdByAuthorityId ? (i.createdByAuthorityId as bigint).toString() : null,
      createdAt: (i.createdAt as Date).toISOString(),
      updatedAt: (i.updatedAt as Date).toISOString(),
    };
  }
}