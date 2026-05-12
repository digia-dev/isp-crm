import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateWorkOrderDto } from './dto/create-work-order.dto';
import { AssignWorkOrderDto } from './dto/assign-work-order.dto';
import dayjs from 'dayjs';
import { BastService } from '../bast/bast.service';

@Injectable()
export class WorkOrderService {
  constructor(
    private prisma: PrismaService,
    private bastService: BastService,
  ) {}

  async create(dto: CreateWorkOrderDto, creatorId: string) {
    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id: dto.opportunity_id },
    });
    if (!opportunity) throw new NotFoundException('Opportunity not found');

    const woNumber = `WO-${dayjs().format('YYYY-MM')}-${Math.floor(1000 + Math.random() * 9000)}`;

    return this.prisma.$transaction(async (tx) => {
      const wo = await tx.workOrder.create({
        data: {
          wo_number: woNumber,
          opportunity_id: dto.opportunity_id,
          customer_id: opportunity.customer_id,
          type: dto.type,
          priority: dto.priority,
          scheduled_date: dto.scheduled_date ? new Date(dto.scheduled_date) : null,
          location_address: dto.location_address,
          work_description: dto.work_description,
          created_by_id: creatorId,
          status: 'DRAFT',
        },
      });

      // Populate checklist from templates
      const templates = await tx.workOrderChecklistTemplate.findMany({
        where: { work_type: dto.type },
      });

      if (templates.length > 0) {
        await tx.workOrderChecklist.createMany({
          data: templates.map((t) => ({
            work_order_id: wo.id,
            item_name: t.item_name,
            is_required: t.is_required,
            is_checked: false,
          })),
        });
      }

      return wo;
    });
  }

  async updateChecklist(id: string, itemId: string, isChecked: boolean, notes?: string) {
    return this.prisma.workOrderChecklist.update({
      where: { id: itemId, work_order_id: id },
      data: { is_checked: isChecked, notes },
    });
  }

  async complete(id: string, userId: string) {
    const wo = await this.prisma.workOrder.findUnique({
      where: { id },
      include: { checklist: true },
    });

    if (!wo) throw new NotFoundException('Work Order not found');

    const incompleteRequired = wo.checklist.filter((item) => item.is_required && !item.is_checked);
    if (incompleteRequired.length > 0) {
      throw new BadRequestException(
        `Cannot complete Work Order. The following required items are not checked: ${incompleteRequired
          .map((i) => i.item_name)
          .join(', ')}`,
      );
    }

    const updatedWo = await this.prisma.workOrder.update({
      where: { id },
      data: {
        status: 'DONE',
        actual_end: new Date(),
      },
    });

    // Generate BAST Draft
    await this.bastService.createDraft(id, userId);

    return updatedWo;
  }

  async assign(id: string, dto: AssignWorkOrderDto) {
    const wo = await this.prisma.workOrder.findUnique({ where: { id } });
    if (!wo) throw new NotFoundException('Work Order not found');

    const data: any = {
      assigned_to_type: dto.assigned_to_type,
      status: 'ASSIGNED',
    };

    if (dto.assigned_to_type === 'INTERNAL') {
      if (!dto.assigned_user_id) throw new BadRequestException('assigned_user_id is required for INTERNAL');
      data.assigned_user_id = dto.assigned_user_id;
      data.assigned_NOC_id = null;
      data.assigned_technician_id = null;
    } else {
      if (!dto.assigned_NOC_id) throw new BadRequestException('assigned_NOC_id is required for NOC');
      data.assigned_NOC_id = dto.assigned_NOC_id;
      data.assigned_technician_id = dto.assigned_technician_id || null;
      data.assigned_user_id = null;
    }

    return this.prisma.workOrder.update({
      where: { id },
      data,
    });
  }

  async updateStatus(id: string, status: string) {
    const wo = await this.prisma.workOrder.findUnique({ where: { id } });
    if (!wo) throw new NotFoundException('Work Order not found');

    return this.prisma.workOrder.update({
      where: { id },
      data: { status: status as any },
    });
  }

  async findAll() {
    return this.prisma.workOrder.findMany({
      include: {
        customer: {
          select: {
            individual_name: true,
            company_name: true,
          }
        },
        opportunity: {
          select: {
            opportunity_number: true,
          }
        },
        assigned_user: { select: { full_name: true } },
        assigned_NOC: { select: { company_name: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: string) {
    const wo = await this.prisma.workOrder.findUnique({
      where: { id },
      include: {
        customer: true,
        opportunity: true,
        survey: true,
        assigned_user: true,
        assigned_NOC: true,
        assigned_technician: true,
      },
    });
    if (!wo) throw new NotFoundException('Work Order not found');
    return wo;
  }
}
