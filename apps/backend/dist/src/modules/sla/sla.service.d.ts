import { PrismaService } from '../../database/prisma.service';
import { CreateSlaRuleDto, UpdateSlaRuleDto } from './dto/sla-rule.dto';
import { TicketPriority } from '@prisma/client';
export declare class SlaService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        id: string;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        priority: import(".prisma/client").$Enums.TicketPriority;
        response_time_minutes: number;
        resolution_time_minutes: number;
    }[]>;
    findByPriority(priority: TicketPriority): Promise<{
        id: string;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        priority: import(".prisma/client").$Enums.TicketPriority;
        response_time_minutes: number;
        resolution_time_minutes: number;
    } | null>;
    create(dto: CreateSlaRuleDto): Promise<{
        id: string;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        priority: import(".prisma/client").$Enums.TicketPriority;
        response_time_minutes: number;
        resolution_time_minutes: number;
    }>;
    update(id: string, dto: UpdateSlaRuleDto): Promise<{
        id: string;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        priority: import(".prisma/client").$Enums.TicketPriority;
        response_time_minutes: number;
        resolution_time_minutes: number;
    }>;
    remove(id: string): Promise<{
        id: string;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        priority: import(".prisma/client").$Enums.TicketPriority;
        response_time_minutes: number;
        resolution_time_minutes: number;
    }>;
    computeDueDates(priority: TicketPriority, startAt: Date): Promise<{
        response_due_at: null;
        resolution_due_at: null;
        sla_rule_id?: undefined;
    } | {
        response_due_at: Date;
        resolution_due_at: Date;
        sla_rule_id: string;
    }>;
    private findById;
}
