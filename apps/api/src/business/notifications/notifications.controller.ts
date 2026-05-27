import { Controller, Get, Patch, Query, Param, Request, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user notifications' })
  async findMine(
    @Request() req: { user: { sub: string } },
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('unreadOnly') unreadOnly?: boolean,
  ) {
    return this.notificationsService.findByUser(BigInt(req.user.sub), {
      page,
      limit,
      unreadOnly: unreadOnly === true || unreadOnly === undefined ? undefined : unreadOnly,
    });
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count' })
  async getUnreadCount(@Request() req: { user: { sub: string } }) {
    const count = await this.notificationsService.getUnreadCount(BigInt(req.user.sub));
    return { count };
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  async markAsRead(
    @Request() req: { user: { sub: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.notificationsService.markAsRead(BigInt(id), BigInt(req.user.sub));
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  async markAllAsRead(@Request() req: { user: { sub: string } }) {
    await this.notificationsService.markAllAsRead(BigInt(req.user.sub));
    return { success: true };
  }
}