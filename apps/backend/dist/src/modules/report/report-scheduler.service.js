"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ReportSchedulerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportSchedulerService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const report_service_1 = require("./report.service");
const mail_service_1 = require("../../providers/mail/mail.service");
const prisma_service_1 = require("../../database/prisma.service");
const puppeteer = __importStar(require("puppeteer"));
const handlebars = __importStar(require("handlebars"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let ReportSchedulerService = ReportSchedulerService_1 = class ReportSchedulerService {
    reportService;
    mailService;
    prisma;
    logger = new common_1.Logger(ReportSchedulerService_1.name);
    constructor(reportService, mailService, prisma) {
        this.reportService = reportService;
        this.mailService = mailService;
        this.prisma = prisma;
    }
    async sendWeeklyManagerReport() {
        this.logger.log('Starting weekly manager report generation...');
        try {
            const kpiData = await this.reportService.getKpiSummary();
            const salesData = await this.reportService.getSalesPipelineData();
            const helpdeskData = await this.reportService.getHelpdeskSlaCompliance();
            const pdfBuffer = await this.generateKpiPdf({
                kpi: kpiData,
                sales: salesData,
                helpdesk: helpdeskData,
                date: new Date().toLocaleDateString(),
            });
            const managers = await this.prisma.user.findMany({
                where: {
                    role: {
                        name: { in: ['Manager', 'Director', 'Admin'] },
                    },
                },
            });
            for (const manager of managers) {
                await this.mailService.sendMail({
                    to: manager.email,
                    subject: `Weekly KPI Report - ${new Date().toLocaleDateString()}`,
                    text: 'Attached is the weekly KPI report for ISP-CRM.',
                    attachments: [
                        {
                            content: pdfBuffer.toString('base64'),
                            filename: `weekly-report-${new Date().toISOString().split('T')[0]}.pdf`,
                            type: 'application/pdf',
                            disposition: 'attachment',
                        },
                    ],
                });
            }
            this.logger.log(`Weekly report sent to ${managers.length} managers.`);
            await this.prisma.auditLog.create({
                data: {
                    user_id: 'SYSTEM',
                    action: 'SCHEDULED_REPORT',
                    entity: 'Report',
                    details: { type: 'WEEKLY_KPI', sent_to_count: managers.length },
                },
            });
        }
        catch (error) {
            this.logger.error('Failed to generate/send weekly report', error);
        }
    }
    async generateKpiPdf(data) {
        const templatePath = path.join(__dirname, 'templates', 'kpi-report.hbs');
        if (!fs.existsSync(path.dirname(templatePath))) {
            fs.mkdirSync(path.dirname(templatePath), { recursive: true });
        }
        let templateSource = '';
        if (fs.existsSync(templatePath)) {
            templateSource = fs.readFileSync(templatePath, 'utf8');
        }
        else {
            templateSource = `
        <html>
          <head>
            <style>
              body { font-family: sans-serif; padding: 40px; }
              h1 { color: #1d4ed8; }
              .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
              .stat-card { border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; }
              .value { font-size: 24px; font-weight: bold; color: #111827; }
              .label { font-size: 14px; color: #6b7280; }
            </style>
          </head>
          <body>
            <h1>Weekly KPI Report</h1>
            <p>Date: {{date}}</p>
            
            <div class="stat-grid">
              <div class="stat-card">
                <div class="label">Total Customers</div>
                <div class="value">{{kpi.total_customers}}</div>
              </div>
              <div class="stat-card">
                <div class="label">Conversion Rate</div>
                <div class="value">{{kpi.conversion_rate}}%</div>
              </div>
              <div class="stat-card">
                <div class="label">SLA Compliance</div>
                <div class="value">{{helpdesk.compliance_rate}}%</div>
              </div>
              <div class="stat-card">
                <div class="label">Open Tickets</div>
                <div class="value">{{kpi.open_tickets}}</div>
              </div>
            </div>
          </body>
        </html>
      `;
        }
        const template = handlebars.compile(templateSource);
        const html = template(data);
        const browser = await puppeteer.launch({
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
        const page = await browser.newPage();
        await page.setContent(html);
        const pdf = await page.pdf({ format: 'A4' });
        await browser.close();
        return Buffer.from(pdf);
    }
};
exports.ReportSchedulerService = ReportSchedulerService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_WEEK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportSchedulerService.prototype, "sendWeeklyManagerReport", null);
exports.ReportSchedulerService = ReportSchedulerService = ReportSchedulerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [report_service_1.ReportService,
        mail_service_1.MailService,
        prisma_service_1.PrismaService])
], ReportSchedulerService);
//# sourceMappingURL=report-scheduler.service.js.map