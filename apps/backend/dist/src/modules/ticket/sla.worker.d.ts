import { TicketService } from '../ticket/ticket.service';
import { NotificationService } from '../notification/notification.service';
export declare class SlaWorker {
    private ticketService;
    private notificationService;
    private readonly logger;
    constructor(ticketService: TicketService, notificationService: NotificationService);
    checkSlaCompliance(): Promise<void>;
    private sendSlaAlert;
}
