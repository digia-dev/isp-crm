"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const schedule_1 = require("@nestjs/schedule");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const nestjs_prometheus_1 = require("@willsoto/nestjs-prometheus");
const nestjs_pino_1 = require("nestjs-pino");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./modules/auth/auth.module");
const roles_module_1 = require("./modules/roles/roles.module");
const settings_module_1 = require("./modules/settings/settings.module");
const customer_module_1 = require("./modules/customer/customer.module");
const opportunity_module_1 = require("./modules/opportunity/opportunity.module");
const survey_module_1 = require("./modules/survey/survey.module");
const quotation_module_1 = require("./modules/quotation/quotation.module");
const campaign_module_1 = require("./modules/campaign/campaign.module");
const work_order_module_1 = require("./modules/work-order/work-order.module");
const bast_module_1 = require("./modules/bast/bast.module");
const notification_module_1 = require("./modules/notification/notification.module");
const sla_module_1 = require("./modules/sla/sla.module");
const ticket_module_1 = require("./modules/ticket/ticket.module");
const document_module_1 = require("./modules/document/document.module");
const report_module_1 = require("./modules/report/report.module");
const prisma_module_1 = require("./database/prisma.module");
const audit_log_interceptor_1 = require("./common/interceptors/audit-log.interceptor");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            schedule_1.ScheduleModule.forRoot(),
            throttler_1.ThrottlerModule.forRoot([{
                    ttl: 60000,
                    limit: 100,
                }]),
            nestjs_prometheus_1.PrometheusModule.register({ path: '/metrics' }),
            nestjs_pino_1.LoggerModule.forRoot({
                pinoHttp: {
                    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
                },
            }),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            roles_module_1.RolesModule,
            settings_module_1.SettingsModule,
            customer_module_1.CustomerModule,
            opportunity_module_1.OpportunityModule,
            survey_module_1.SurveyModule,
            quotation_module_1.QuotationModule,
            campaign_module_1.CampaignModule,
            work_order_module_1.WorkOrderModule,
            bast_module_1.BastModule,
            notification_module_1.NotificationModule,
            sla_module_1.SlaModule,
            ticket_module_1.TicketModule,
            document_module_1.DocumentModule,
            report_module_1.ReportModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: audit_log_interceptor_1.AuditLogInterceptor,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map