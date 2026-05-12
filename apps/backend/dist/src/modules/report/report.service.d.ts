import { PrismaService } from '../../database/prisma.service';
export declare class ReportService {
    private prisma;
    constructor(prisma: PrismaService);
    getKpiSummary(): Promise<{
        total_customers: number;
        active_customers: number;
        new_leads_month: number;
        open_tickets: number;
        pending_work_orders: number;
        conversion_rate: number;
    }>;
    getSalesPipelineData(): Promise<{
        stage: string;
        count: number;
    }[]>;
    getHelpdeskSlaCompliance(): Promise<{
        compliance_rate: number;
        total_closed_tickets: number;
        compliant_tickets: number;
        priority_breakdown: {
            priority: import(".prisma/client").$Enums.TicketPriority;
            count: number;
        }[];
    }>;
    getOperationalMetrics(): Promise<{
        work_orders: {
            status: import(".prisma/client").$Enums.WorkOrderStatus;
            count: number;
        }[];
        basts: {
            status: import(".prisma/client").$Enums.BastStatus;
            count: number;
        }[];
    }>;
    private calculateConversionRate;
}
