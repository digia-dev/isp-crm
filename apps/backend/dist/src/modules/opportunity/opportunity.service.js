"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpportunityService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const client_1 = require("@prisma/client");
let OpportunityService = class OpportunityService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, userId) {
        const opportunityNumber = await this.generateOpportunityNumber();
        return this.prisma.opportunity.create({
            data: {
                ...dto,
                opportunity_number: opportunityNumber,
                estimated_value: new client_1.Prisma.Decimal(dto.estimated_value),
                close_date_target: dto.close_date_target ? new Date(dto.close_date_target) : null,
                created_by_id: userId,
            },
            include: {
                customer: true,
                sales_pic: {
                    select: { id: true, full_name: true },
                },
            },
        });
    }
    async findAll(query) {
        const where = {};
        if (query.customer_id)
            where.customer_id = query.customer_id;
        if (query.sales_id)
            where.sales_id = query.sales_id;
        if (query.stage)
            where.stage = query.stage;
        return this.prisma.opportunity.findMany({
            where,
            include: {
                customer: true,
                package: true,
                sales_pic: {
                    select: { id: true, full_name: true },
                },
            },
            orderBy: { updated_at: 'desc' },
        });
    }
    async findOne(id) {
        const data = await this.prisma.opportunity.findUnique({
            where: { id },
            include: {
                customer: true,
                package: true,
                sales_pic: {
                    select: { id: true, full_name: true },
                },
                quotations: {
                    orderBy: { version: 'desc' },
                },
            },
        });
        if (!data)
            throw new common_1.NotFoundException('Opportunity not found');
        return data;
    }
    async update(id, dto) {
        await this.findOne(id);
        const { estimated_value, close_date_target, ...rest } = dto;
        return this.prisma.opportunity.update({
            where: { id },
            data: {
                ...rest,
                estimated_value: estimated_value !== undefined ? new client_1.Prisma.Decimal(estimated_value) : undefined,
                close_date_target: close_date_target !== undefined ? (close_date_target ? new Date(close_date_target) : null) : undefined,
            },
        });
    }
    async updateStage(id, dto) {
        await this.validateTransition(id, dto.stage);
        return this.prisma.opportunity.update({
            where: { id },
            data: {
                stage: dto.stage,
                loss_reason: dto.stage === client_1.OpportunityStage.LOST ? dto.loss_reason : undefined,
            },
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.opportunity.delete({ where: { id } });
    }
    async getAnalytics() {
        const allOpportunities = await this.prisma.opportunity.findMany({
            select: {
                stage: true,
                estimated_value: true,
            },
        });
        const totalCount = allOpportunities.length;
        const totalValue = allOpportunities.reduce((sum, opp) => sum + Number(opp.estimated_value), 0);
        const statsByStage = Object.values(client_1.OpportunityStage).map((stage) => {
            const stageOpps = allOpportunities.filter((opp) => opp.stage === stage);
            const count = stageOpps.length;
            const value = stageOpps.reduce((sum, opp) => sum + Number(opp.estimated_value), 0);
            return {
                stage,
                count,
                value,
                percentage: totalCount > 0 ? (count / totalCount) * 100 : 0,
            };
        });
        const wonCount = allOpportunities.filter(o => o.stage === client_1.OpportunityStage.SUBSCRIBED).length;
        const lostCount = allOpportunities.filter(o => o.stage === client_1.OpportunityStage.LOST).length;
        const activeCount = totalCount - wonCount - lostCount;
        return {
            summary: {
                total_count: totalCount,
                total_value: totalValue,
                active_count: activeCount,
                won_count: wonCount,
                lost_count: lostCount,
                conversion_rate: totalCount > 0 ? (wonCount / totalCount) * 100 : 0,
            },
            stages: statsByStage,
        };
    }
    async generateOpportunityNumber() {
        const date = new Date();
        const yearMonth = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        const count = await this.prisma.opportunity.count({
            where: {
                opportunity_number: {
                    startsWith: `OPP-${yearMonth}`,
                },
            },
        });
        const nextId = (count + 1).toString().padStart(4, '0');
        return `OPP-${yearMonth}-${nextId}`;
    }
    async validateTransition(opportunityId, nextStage) {
        const opportunity = await this.prisma.opportunity.findUnique({
            where: { id: opportunityId },
            include: {
                customer: {
                    include: {
                        contact_persons: true,
                    },
                },
                quotations: true,
            },
        });
        if (!opportunity) {
            throw new common_1.NotFoundException('Opportunity not found');
        }
        const currentStage = opportunity.stage;
        if (currentStage === nextStage)
            return;
        switch (nextStage) {
            case client_1.OpportunityStage.PRESALES:
                const hasPrimaryContact = opportunity.customer.contact_persons.some(cp => cp.is_primary);
                if (!hasPrimaryContact) {
                    throw new common_1.BadRequestException('Cannot move to PRESALES: Customer must have a primary contact person');
                }
                break;
            case client_1.OpportunityStage.QUOTED:
                const hasApprovedQuotation = opportunity.quotations.some(q => q.status === client_1.QuotationStatus.APPROVED || q.status === client_1.QuotationStatus.SENT);
                if (!hasApprovedQuotation) {
                    throw new common_1.BadRequestException('Cannot move to QUOTED: Must have at least one APPROVED or SENT quotation');
                }
                break;
            case client_1.OpportunityStage.CONFIRMED:
                const hasAcceptedQuotation = opportunity.quotations.some(q => q.status === client_1.QuotationStatus.ACCEPTED);
                if (!hasAcceptedQuotation) {
                    throw new common_1.BadRequestException('Cannot move to CONFIRMED: Customer must accept the quotation first');
                }
                break;
            case client_1.OpportunityStage.SUBSCRIBED:
                if (currentStage !== client_1.OpportunityStage.CONFIRMED) {
                    throw new common_1.BadRequestException('Cannot move to SUBSCRIBED: Must be CONFIRMED first');
                }
                break;
        }
    }
};
exports.OpportunityService = OpportunityService;
exports.OpportunityService = OpportunityService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OpportunityService);
//# sourceMappingURL=opportunity.service.js.map