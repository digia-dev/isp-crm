import { TicketPriority } from '@prisma/client';
export declare class CreateSlaRuleDto {
    priority: TicketPriority;
    response_time_minutes: number;
    resolution_time_minutes: number;
    description?: string;
}
export declare class UpdateSlaRuleDto {
    response_time_minutes?: number;
    resolution_time_minutes?: number;
    description?: string;
    is_active?: boolean;
}
