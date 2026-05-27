import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';
import { UpdateType } from 'src/generated/prisma';

@Injectable()
export class CaseUpdatesService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async findByCaseId(caseId: bigint) {
    const updates = await this.db.caseUpdate.findMany({
      where: { caseId },
      orderBy: { createdAt: 'asc' },
      include: {
        user: { select: { id: true, fullName: true, avatarUrl: true } },
        authority: { select: { id: true, name: true } },
      },
    });

    return updates.map((u: Record<string, unknown>) => ({
      id: (u.id as bigint).toString(),
      caseId: (u.caseId as bigint).toString(),
      userId: u.userId ? (u.userId as bigint).toString() : null,
      authorityId: u.authorityId ? (u.authorityId as bigint).toString() : null,
      updateType: u.updateType as string,
      content: (u.content as string) ?? null,
      oldStatus: (u.oldStatus as string) ?? null,
      newStatus: (u.newStatus as string) ?? null,
      createdAt: (u.createdAt as Date).toISOString(),
      user: u.user,
      authority: u.authority,
    }));
  }

  async create(data: {
    caseId: bigint;
    userId?: bigint;
    authorityId?: bigint;
    updateType: UpdateType | string;
    content?: string;
    oldStatus?: string;
    newStatus?: string;
  }) {
    const update = await this.db.caseUpdate.create({
      data: {
        caseId: data.caseId,
        userId: data.userId,
        authorityId: data.authorityId,
        updateType: data.updateType as any,
        content: data.content,
        oldStatus: data.oldStatus as any,
        newStatus: data.newStatus as any,
      },
    });

    return {
      id: update.id.toString(),
      caseId: update.caseId.toString(),
      userId: update.userId?.toString() ?? null,
      authorityId: update.authorityId?.toString() ?? null,
      updateType: update.updateType,
      content: update.content,
      oldStatus: update.oldStatus,
      newStatus: update.newStatus,
      createdAt: update.createdAt.toISOString(),
    };
  }
}