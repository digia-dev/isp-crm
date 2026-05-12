import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../database/prisma.service';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class WorkOrderScheduler {
  private readonly logger = new Logger(WorkOrderScheduler.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleOverdueWorkOrders() {
    this.logger.log('Checking for overdue Work Orders...');

    const now = new Date();
    const overdueWOs = await this.prisma.workOrder.findMany({
      where: {
        status: { notIn: ['DONE', 'CANCELLED'] },
        scheduled_date: { lt: now },
      },
      include: {
        assigned_user: true,
        assigned_NOC: true,
      },
    });

    for (const wo of overdueWOs) {
      this.logger.warn(`Work Order ${wo.wo_number} is overdue!`);
      
      const recipientId = wo.assigned_user_id;
      if (recipientId) {
        await this.notificationService.createInAppNotification(
          recipientId,
          'OVERDUE_WORK_ORDER',
          `Work Order ${wo.wo_number} is overdue. Please update the status or reschedule.`,
          wo.id,
        );
      }
    }
  }
}
