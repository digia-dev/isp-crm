import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ReportService } from './report.service';
import { MailService } from '../../providers/mail/mail.service';
import { PrismaService } from '../../database/prisma.service';
import * as puppeteer from 'puppeteer';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ReportSchedulerService {
  private readonly logger = new Logger(ReportSchedulerService.name);

  constructor(
    private reportService: ReportService,
    private mailService: MailService,
    private prisma: PrismaService,
  ) {}

  /**
   * T-079: Scheduled report generator (cron job).
   * Sends weekly KPI report to all managers every Monday at 08:00 AM.
   */
  @Cron(CronExpression.EVERY_WEEK)
  async sendWeeklyManagerReport() {
    this.logger.log('Starting weekly manager report generation...');

    try {
      const kpiData = await this.reportService.getKpiSummary();
      const salesData = await this.reportService.getSalesPipelineData();
      const helpdeskData = await this.reportService.getHelpdeskSlaCompliance();

      // Generate PDF
      const pdfBuffer = await this.generateKpiPdf({
        kpi: kpiData,
        sales: salesData,
        helpdesk: helpdeskData,
        date: new Date().toLocaleDateString(),
      });

      // Find all managers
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
      
      // Log entry created
      await this.prisma.auditLog.create({
        data: {
          user_id: 'SYSTEM',
          action: 'SCHEDULED_REPORT',
          entity: 'Report',
          details: { type: 'WEEKLY_KPI', sent_to_count: managers.length },
        },
      });

    } catch (error) {
      this.logger.error('Failed to generate/send weekly report', error);
    }
  }

  private async generateKpiPdf(data: any): Promise<Buffer> {
    const templatePath = path.join(__dirname, 'templates', 'kpi-report.hbs');
    
    // Create template dir if not exists
    if (!fs.existsSync(path.dirname(templatePath))) {
      fs.mkdirSync(path.dirname(templatePath), { recursive: true });
    }

    // Default template if file missing
    let templateSource = '';
    if (fs.existsSync(templatePath)) {
      templateSource = fs.readFileSync(templatePath, 'utf8');
    } else {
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
}
