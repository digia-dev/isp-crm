import { Module } from '@nestjs/common';
import { WorkOrderService } from './work-order.service';
import { WorkOrderController } from './work-order.controller';
import { WorkOrderScheduler } from './work-order.scheduler';
import { PrismaModule } from '../../database/prisma.module';
import { NotificationModule } from '../notification/notification.module';
import { BastModule } from '../bast/bast.module';

@Module({
  imports: [PrismaModule, NotificationModule, BastModule],
  controllers: [WorkOrderController],
  providers: [WorkOrderService, WorkOrderScheduler],
  exports: [WorkOrderService],
})
export class WorkOrderModule {}
