import { ReportService } from './report.service';
import { MailService } from '../../providers/mail/mail.service';
import { PrismaService } from '../../database/prisma.service';
export declare class ReportSchedulerService {
    private reportService;
    private mailService;
    private prisma;
    private readonly logger;
    constructor(reportService: ReportService, mailService: MailService, prisma: PrismaService);
    sendWeeklyManagerReport(): Promise<void>;
    private generateKpiPdf;
}
