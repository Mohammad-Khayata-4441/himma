import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/database/prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prismaService: PrismaService) {}

  private get db() {
    return this.prismaService.client;
  }

  async create(data: {
    userId: bigint;
    type: string;
    title: string;
    body?: string;
    entityType?: string;
    entityId?: bigint;
  }) {
    return this.db.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        body: data.body,
        entityType: data.entityType,
        entityId: data.entityId,
      },
    });
  }

  async findByUser(userId: bigint, params: { page?: number; limit?: number; unreadOnly?: boolean }) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { userId };
    if (params.unreadOnly) {
      where.readAt = null;
    }

    const [notifications, total] = await Promise.all([
      this.db.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.db.notification.count({ where }),
    ]);

    return {
      data: notifications.map((n: Record<string, unknown>) => ({
        id: (n.id as bigint).toString(),
        userId: (n.userId as bigint).toString(),
        type: n.type as string,
        title: n.title as string,
        body: (n.body as string) ?? null,
        entityType: (n.entityType as string) ?? null,
        entityId: n.entityId ? (n.entityId as bigint).toString() : null,
        readAt: n.readAt ? (n.readAt as Date).toISOString() : null,
        createdAt: (n.createdAt as Date).toISOString(),
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async markAsRead(notificationId: bigint, userId: bigint) {
    const notification = await this.db.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) return null;
    if ((notification as Record<string, unknown>).userId !== userId) return null;

    return this.db.notification.update({
      where: { id: notificationId },
      data: { readAt: new Date() },
    });
  }

  async markAllAsRead(userId: bigint) {
    return this.db.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
  }

  async getUnreadCount(userId: bigint) {
    return this.db.notification.count({
      where: { userId, readAt: null },
    });
  }
}