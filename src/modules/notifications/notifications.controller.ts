import { Controller, Get, Post, Param, Query, UseGuards, BadRequestException, Inject } from '@nestjs/common';
import { ClerkAuthGuard } from '../../common/guards/clerk-auth.guard.js';
import { AuthId } from '../../common/decorators/auth-id.decorator.js';
import { NotificationsService } from './notifications.service.js';

@Controller('notifications')
export class NotificationsController {
  constructor(@Inject(NotificationsService) private notificationsService: NotificationsService) {}

  @Get()
  @UseGuards(ClerkAuthGuard)
  async getMyNotifications(@AuthId() userId: string, @Query('page') page = '1', @Query('limit') limit = '20') {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.notificationsService.getForUser(userId, parseInt(page), parseInt(limit));
  }

  @Post(':id/read')
  @UseGuards(ClerkAuthGuard)
  async markRead(@Param('id') id: string, @AuthId() userId: string) {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.notificationsService.markRead(id, userId);
  }

  @Post('read-all')
  @UseGuards(ClerkAuthGuard)
  async markAllRead(@AuthId() userId: string) {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.notificationsService.markAllRead(userId);
  }
}
