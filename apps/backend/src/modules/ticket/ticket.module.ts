import { Module } from '@nestjs/common';
import { TicketService } from './ticket.service';
import { TicketController } from './ticket.controller';
import { SlaWorker } from './sla.worker';
import { PrismaModule } from '../../database/prisma.module';
import { SlaModule } from '../sla/sla.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [PrismaModule, SlaModule, NotificationModule],
  providers: [TicketService, SlaWorker],
  controllers: [TicketController],
  exports: [TicketService],
})
export class TicketModule {}
