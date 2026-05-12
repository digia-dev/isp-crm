import {
  Controller,
  Get,
  Patch,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NotificationType } from '@prisma/client';
import { IsArray, IsBoolean, IsEnum, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class PreferenceItemDto {
  @IsString() event_type: string;
  @IsEnum(NotificationType) channel: NotificationType;
  @IsBoolean() is_enabled: boolean;
}

class BulkPreferenceDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PreferenceItemDto)
  preferences: PreferenceItemDto[];
}

@UseGuards(JwtAuthGuard)
@Controller('v1/notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  /** T-068/T-069: List notifications for current user */
  @Get()
  getMyNotifications(
    @Request() req: any,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.notificationService.getForUser(
      req.user.id,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  /** T-069: Unread count for badge */
  @Get('unread-count')
  getUnreadCount(@Request() req: any) {
    return this.notificationService.getUnreadCount(req.user.id);
  }

  /** T-068: Mark single notification as read */
  @Patch(':id/read')
  markRead(@Param('id') id: string, @Request() req: any) {
    return this.notificationService.markRead(id, req.user.id);
  }

  /** T-069: Mark all as read */
  @Patch('read-all')
  markAllRead(@Request() req: any) {
    return this.notificationService.markAllRead(req.user.id);
  }

  /** T-072: Get user notification preferences */
  @Get('preferences')
  getPreferences(@Request() req: any) {
    return this.notificationService.getUserPreferences(req.user.id);
  }

  /** T-072: Bulk upsert user notification preferences */
  @Post('preferences')
  upsertPreferences(@Request() req: any, @Body() dto: BulkPreferenceDto) {
    return this.notificationService.bulkUpsertPreferences(
      req.user.id,
      dto.preferences,
    );
  }
}
