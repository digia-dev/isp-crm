import { SlaService } from './sla.service';
import { CreateSlaRuleDto, UpdateSlaRuleDto } from './dto/sla-rule.dto';
export declare class SlaController {
    private readonly slaService;
    constructor(slaService: SlaService);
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
}
