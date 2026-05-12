import { TicketCategory, TicketPriority } from '@prisma/client';
export declare class CreateTicketDto {
    customer_id: string;
    subject: string;
    description: string;
    category?: TicketCategory;
    priority?: TicketPriority;
    assigned_to_id?: string;
}
export declare class UpdateTicketDto {
    subject?: string;
    description?: string;
    category?: TicketCategory;
    priority?: TicketPriority;
    assigned_to_id?: string;
}
export declare class EscalateTicketDto {
    escalated_to_id: string;
    reason: string;
}
export declare class ResolveTicketDto {
    resolution_notes: string;
}
export declare class AddCommentDto {
    content: string;
    is_internal?: boolean;
}
