import { PrismaService } from '../../database/prisma.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
export declare class CampaignService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateCampaignDto, userId: string): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        created_by_id: string;
        channel: import(".prisma/client").$Enums.CampaignChannel;
        objective: string | null;
        target_audience: import("@prisma/client/runtime/library").JsonValue | null;
        start_date: Date | null;
        end_date: Date | null;
        budget: import("@prisma/client/runtime/library").Decimal | null;
        content_template: string | null;
    }>;
    findAll(): Promise<({
        _count: {
            opportunities: number;
        };
        created_by: {
            id: string;
            full_name: string;
        };
    } & {
        id: string;
        created_at: Date;
        updated_at: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        created_by_id: string;
        channel: import(".prisma/client").$Enums.CampaignChannel;
        objective: string | null;
        target_audience: import("@prisma/client/runtime/library").JsonValue | null;
        start_date: Date | null;
        end_date: Date | null;
        budget: import("@prisma/client/runtime/library").Decimal | null;
        content_template: string | null;
    })[]>;
    findOne(id: string): Promise<{
        opportunities: ({
            customer: {
                id: string;
                email: string;
                created_at: Date;
                updated_at: Date;
                deleted_at: Date | null;
                customer_number: string;
                customer_type: import(".prisma/client").$Enums.CustomerType;
                company_name: string | null;
                individual_name: string | null;
                npwp: string | null;
                ktp_number: string | null;
                phone: string;
                address: string;
                province: string;
                city: string;
                district: string;
                village: string;
                postal_code: string;
                latitude: import("@prisma/client/runtime/library").Decimal | null;
                longitude: import("@prisma/client/runtime/library").Decimal | null;
                status: import(".prisma/client").$Enums.CustomerStatus;
                source: string | null;
                assigned_sales_id: string;
                created_by: string;
            };
        } & {
            id: string;
            created_at: Date;
            updated_at: Date;
            source: string | null;
            notes: string | null;
            customer_id: string;
            title: string;
            package_id: string | null;
            estimated_value: import("@prisma/client/runtime/library").Decimal;
            probability: number;
            close_date_target: Date | null;
            sales_id: string;
            campaign_id: string | null;
            loss_reason: string | null;
            stage: import(".prisma/client").$Enums.OpportunityStage;
            opportunity_number: string;
            created_by_id: string;
        })[];
        created_by: {
            id: string;
            full_name: string;
        };
    } & {
        id: string;
        created_at: Date;
        updated_at: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        created_by_id: string;
        channel: import(".prisma/client").$Enums.CampaignChannel;
        objective: string | null;
        target_audience: import("@prisma/client/runtime/library").JsonValue | null;
        start_date: Date | null;
        end_date: Date | null;
        budget: import("@prisma/client/runtime/library").Decimal | null;
        content_template: string | null;
    }>;
    exportToCsv(): Promise<string>;
    update(id: string, dto: Partial<CreateCampaignDto>): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        created_by_id: string;
        channel: import(".prisma/client").$Enums.CampaignChannel;
        objective: string | null;
        target_audience: import("@prisma/client/runtime/library").JsonValue | null;
        start_date: Date | null;
        end_date: Date | null;
        budget: import("@prisma/client/runtime/library").Decimal | null;
        content_template: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        name: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        created_by_id: string;
        channel: import(".prisma/client").$Enums.CampaignChannel;
        objective: string | null;
        target_audience: import("@prisma/client/runtime/library").JsonValue | null;
        start_date: Date | null;
        end_date: Date | null;
        budget: import("@prisma/client/runtime/library").Decimal | null;
        content_template: string | null;
    }>;
}
