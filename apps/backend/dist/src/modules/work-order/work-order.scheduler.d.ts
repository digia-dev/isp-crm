import { PrismaService } from '../../database/prisma.service';
import { NotificationService } from '../notification/notification.service';
export declare class WorkOrderScheduler {
    private prisma;
    private notificationService;
    private readonly logger;
    constructor(prisma: PrismaService, notificationService: NotificationService);
    handleOverdueWorkOrders(): Promise<void>;
}
