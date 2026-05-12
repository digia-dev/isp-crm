import { Module } from '@nestjs/common';
import { ReportService } from './report.service';
import { ReportController } from './report.controller';
import { ReportSchedulerService } from './report-scheduler.service';
import { PrismaModule } from '../../database/prisma.module';
import { MailModule } from '../../providers/mail/mail.module';

@Module({
  imports: [PrismaModule, MailModule],
  controllers: [ReportController],
  providers: [ReportService, ReportSchedulerService],
  exports: [ReportService],
})
export class ReportModule {}
