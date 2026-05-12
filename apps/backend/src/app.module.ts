import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { RolesModule } from './modules/roles/roles.module';
import { SettingsModule } from './modules/settings/settings.module';
import { CustomerModule } from './modules/customer/customer.module';
import { OpportunityModule } from './modules/opportunity/opportunity.module';
import { SurveyModule } from './modules/survey/survey.module';
import { QuotationModule } from './modules/quotation/quotation.module';
import { CampaignModule } from './modules/campaign/campaign.module';
import { WorkOrderModule } from './modules/work-order/work-order.module';
import { BastModule } from './modules/bast/bast.module';
import { NotificationModule } from './modules/notification/notification.module';
import { SlaModule } from './modules/sla/sla.module';
import { TicketModule } from './modules/ticket/ticket.module';
import { DocumentModule } from './modules/document/document.module';
import { ReportModule } from './modules/report/report.module';
import { PrismaModule } from './database/prisma.module';
import { AuditLogInterceptor } from './common/interceptors/audit-log.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),
    PrometheusModule.register({ path: '/metrics' }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      },
    }),
    PrismaModule,
    AuthModule,
    RolesModule,
    SettingsModule,
    CustomerModule,
    OpportunityModule,
    SurveyModule,
    QuotationModule,
    CampaignModule,
    WorkOrderModule,
    BastModule,
    NotificationModule,
    SlaModule,
    TicketModule,
    DocumentModule,
    ReportModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditLogInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
