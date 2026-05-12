import { ReportService } from './report.service';
import { Response } from 'express';
export declare class ReportController {
    private readonly reportService;
    constructor(reportService: ReportService);
    getKpiSummary(): Promise<{
        success: boolean;
        data: {
            total_customers: number;
            active_customers: number;
            new_leads_month: number;
            open_tickets: number;
            pending_work_orders: number;
            conversion_rate: number;
        };
    }>;
    getSalesData(): Promise<{
        success: boolean;
        data: {
            stage: string;
            count: number;
        }[];
    }>;
    getHelpdeskData(): Promise<{
        success: boolean;
        data: {
            compliance_rate: number;
            total_closed_tickets: number;
            compliant_tickets: number;
            priority_breakdown: {
                priority: import(".prisma/client").$Enums.TicketPriority;
                count: number;
            }[];
        };
    }>;
    getOperationalData(): Promise<{
        success: boolean;
        data: {
            work_orders: {
                status: import(".prisma/client").$Enums.WorkOrderStatus;
                count: number;
            }[];
            basts: {
                status: import(".prisma/client").$Enums.BastStatus;
                count: number;
            }[];
        };
    }>;
    exportSalesCsv(res: Response): Promise<Response<any, Record<string, any>>>;
}
