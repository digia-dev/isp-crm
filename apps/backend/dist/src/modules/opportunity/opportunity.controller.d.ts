import { OpportunityService } from './opportunity.service';
import { CreateOpportunityDto } from './dto/create-opportunity.dto';
import { UpdateOpportunityDto } from './dto/update-opportunity.dto';
import { UpdateOpportunityStageDto } from './dto/update-opportunity-stage.dto';
import { OpportunityStage } from '@prisma/client';
export declare class OpportunityController {
    private readonly opportunityService;
    constructor(opportunityService: OpportunityService);
    getAnalytics(): Promise<{
        success: boolean;
        message: string;
        data: {
            summary: {
                total_count: number;
                total_value: number;
                active_count: number;
                won_count: number;
                lost_count: number;
                conversion_rate: number;
            };
            stages: {
                stage: "NEW" | "QUALIFYING" | "PRESALES" | "QUOTED" | "CONFIRMED" | "SUBSCRIBED" | "LOST";
                count: number;
                value: number;
                percentage: number;
            }[];
        };
    }>;
    create(dto: CreateOpportunityDto, user: any): Promise<{
        success: boolean;
        message: string;
        data: {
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
            sales_pic: {
                id: string;
                full_name: string;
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
        };
    }>;
    findAll(customer_id?: string, sales_id?: string, stage?: OpportunityStage): Promise<{
        success: boolean;
        message: string;
        data: ({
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
            package: {
                id: string;
                is_active: boolean;
                created_at: Date;
                updated_at: Date;
                name: string;
                type: import(".prisma/client").$Enums.ServiceType;
                description: string | null;
                monthly_fee: import("@prisma/client/runtime/library").Decimal;
                setup_fee: import("@prisma/client/runtime/library").Decimal;
                bandwidth_down: number;
                bandwidth_up: number;
                contract_period_months: number;
                sla_uptime: import("@prisma/client/runtime/library").Decimal;
            } | null;
            sales_pic: {
                id: string;
                full_name: string;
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
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            quotations: {
                id: string;
                created_at: Date;
                updated_at: Date;
                status: import(".prisma/client").$Enums.QuotationStatus;
                version: number;
                customer_id: string;
                package_id: string;
                created_by_id: string;
                quotation_number: string;
                opportunity_id: string;
                monthly_fee: import("@prisma/client/runtime/library").Decimal;
                setup_fee: import("@prisma/client/runtime/library").Decimal;
                discount_percent: import("@prisma/client/runtime/library").Decimal;
                valid_until: Date;
                terms_notes: string | null;
                status_notes: string | null;
                document_id: string | null;
                approved_by_id: string | null;
                approved_at: Date | null;
                sent_at: Date | null;
            }[];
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
            package: {
                id: string;
                is_active: boolean;
                created_at: Date;
                updated_at: Date;
                name: string;
                type: import(".prisma/client").$Enums.ServiceType;
                description: string | null;
                monthly_fee: import("@prisma/client/runtime/library").Decimal;
                setup_fee: import("@prisma/client/runtime/library").Decimal;
                bandwidth_down: number;
                bandwidth_up: number;
                contract_period_months: number;
                sla_uptime: import("@prisma/client/runtime/library").Decimal;
            } | null;
            sales_pic: {
                id: string;
                full_name: string;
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
        };
    }>;
    update(id: string, dto: UpdateOpportunityDto): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    updateStage(id: string, dto: UpdateOpportunityStageDto): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
