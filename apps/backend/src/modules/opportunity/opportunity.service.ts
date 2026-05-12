import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { OpportunityStage, QuotationStatus, Prisma } from '@prisma/client';
import { CreateOpportunityDto } from './dto/create-opportunity.dto';
import { UpdateOpportunityDto } from './dto/update-opportunity.dto';
import { UpdateOpportunityStageDto } from './dto/update-opportunity-stage.dto';

@Injectable()
export class OpportunityService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateOpportunityDto, userId: string) {
    const opportunityNumber = await this.generateOpportunityNumber();

    return this.prisma.opportunity.create({
      data: {
        ...dto,
        opportunity_number: opportunityNumber,
        estimated_value: new Prisma.Decimal(dto.estimated_value),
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

  async findAll(query: {
    customer_id?: string;
    sales_id?: string;
    stage?: OpportunityStage;
  }) {
    const where: Prisma.OpportunityWhereInput = {};

    if (query.customer_id) where.customer_id = query.customer_id;
    if (query.sales_id) where.sales_id = query.sales_id;
    if (query.stage) where.stage = query.stage;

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

  async findOne(id: string) {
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
    if (!data) throw new NotFoundException('Opportunity not found');
    return data;
  }

  async update(id: string, dto: UpdateOpportunityDto) {
    await this.findOne(id);

    const { estimated_value, close_date_target, ...rest } = dto;

    return this.prisma.opportunity.update({
      where: { id },
      data: {
        ...rest,
        estimated_value: estimated_value !== undefined ? new Prisma.Decimal(estimated_value) : undefined,
        close_date_target: close_date_target !== undefined ? (close_date_target ? new Date(close_date_target) : null) : undefined,
      },
    });
  }

  async updateStage(id: string, dto: UpdateOpportunityStageDto) {
    await this.validateTransition(id, dto.stage);

    return this.prisma.opportunity.update({
      where: { id },
      data: { 
        stage: dto.stage,
        loss_reason: dto.stage === OpportunityStage.LOST ? dto.loss_reason : undefined,
      },
    });
  }

  async remove(id: string) {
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

    const statsByStage = Object.values(OpportunityStage).map((stage) => {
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

    const wonCount = allOpportunities.filter(o => o.stage === OpportunityStage.SUBSCRIBED).length;
    const lostCount = allOpportunities.filter(o => o.stage === OpportunityStage.LOST).length;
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

  private async generateOpportunityNumber() {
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

  async validateTransition(opportunityId: string, nextStage: OpportunityStage) {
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
      throw new NotFoundException('Opportunity not found');
    }

    const currentStage = opportunity.stage;

    // No-op if stage is the same
    if (currentStage === nextStage) return;

    switch (nextStage) {
      case OpportunityStage.PRESALES:
        // Rule: Must have at least one primary contact person
        const hasPrimaryContact = opportunity.customer.contact_persons.some(cp => cp.is_primary);
        if (!hasPrimaryContact) {
          throw new BadRequestException('Cannot move to PRESALES: Customer must have a primary contact person');
        }
        break;

      case OpportunityStage.QUOTED:
        // Rule: Must have an approved quotation
        const hasApprovedQuotation = opportunity.quotations.some(q => q.status === QuotationStatus.APPROVED || q.status === QuotationStatus.SENT);
        if (!hasApprovedQuotation) {
          throw new BadRequestException('Cannot move to QUOTED: Must have at least one APPROVED or SENT quotation');
        }
        break;

      case OpportunityStage.CONFIRMED:
        // Rule: Must have an accepted quotation
        const hasAcceptedQuotation = opportunity.quotations.some(q => q.status === QuotationStatus.ACCEPTED);
        if (!hasAcceptedQuotation) {
          throw new BadRequestException('Cannot move to CONFIRMED: Customer must accept the quotation first');
        }
        break;

      case OpportunityStage.SUBSCRIBED:
        // Rule: Must be CONFIRMED first (usually)
        if (currentStage !== OpportunityStage.CONFIRMED) {
          throw new BadRequestException('Cannot move to SUBSCRIBED: Must be CONFIRMED first');
        }
        break;
    }
  }
}
