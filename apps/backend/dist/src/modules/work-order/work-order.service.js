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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkOrderService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const dayjs_1 = __importDefault(require("dayjs"));
const bast_service_1 = require("../bast/bast.service");
let WorkOrderService = class WorkOrderService {
    prisma;
    bastService;
    constructor(prisma, bastService) {
        this.prisma = prisma;
        this.bastService = bastService;
    }
    async create(dto, creatorId) {
        const opportunity = await this.prisma.opportunity.findUnique({
            where: { id: dto.opportunity_id },
        });
        if (!opportunity)
            throw new common_1.NotFoundException('Opportunity not found');
        const woNumber = `WO-${(0, dayjs_1.default)().format('YYYY-MM')}-${Math.floor(1000 + Math.random() * 9000)}`;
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
    async updateChecklist(id, itemId, isChecked, notes) {
        return this.prisma.workOrderChecklist.update({
            where: { id: itemId, work_order_id: id },
            data: { is_checked: isChecked, notes },
        });
    }
    async complete(id, userId) {
        const wo = await this.prisma.workOrder.findUnique({
            where: { id },
            include: { checklist: true },
        });
        if (!wo)
            throw new common_1.NotFoundException('Work Order not found');
        const incompleteRequired = wo.checklist.filter((item) => item.is_required && !item.is_checked);
        if (incompleteRequired.length > 0) {
            throw new common_1.BadRequestException(`Cannot complete Work Order. The following required items are not checked: ${incompleteRequired
                .map((i) => i.item_name)
                .join(', ')}`);
        }
        const updatedWo = await this.prisma.workOrder.update({
            where: { id },
            data: {
                status: 'DONE',
                actual_end: new Date(),
            },
        });
        await this.bastService.createDraft(id, userId);
        return updatedWo;
    }
    async assign(id, dto) {
        const wo = await this.prisma.workOrder.findUnique({ where: { id } });
        if (!wo)
            throw new common_1.NotFoundException('Work Order not found');
        const data = {
            assigned_to_type: dto.assigned_to_type,
            status: 'ASSIGNED',
        };
        if (dto.assigned_to_type === 'INTERNAL') {
            if (!dto.assigned_user_id)
                throw new common_1.BadRequestException('assigned_user_id is required for INTERNAL');
            data.assigned_user_id = dto.assigned_user_id;
            data.assigned_NOC_id = null;
            data.assigned_technician_id = null;
        }
        else {
            if (!dto.assigned_NOC_id)
                throw new common_1.BadRequestException('assigned_NOC_id is required for NOC');
            data.assigned_NOC_id = dto.assigned_NOC_id;
            data.assigned_technician_id = dto.assigned_technician_id || null;
            data.assigned_user_id = null;
        }
        return this.prisma.workOrder.update({
            where: { id },
            data,
        });
    }
    async updateStatus(id, status) {
        const wo = await this.prisma.workOrder.findUnique({ where: { id } });
        if (!wo)
            throw new common_1.NotFoundException('Work Order not found');
        return this.prisma.workOrder.update({
            where: { id },
            data: { status: status },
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
    async findOne(id) {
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
        if (!wo)
            throw new common_1.NotFoundException('Work Order not found');
        return wo;
    }
};
exports.WorkOrderService = WorkOrderService;
exports.WorkOrderService = WorkOrderService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        bast_service_1.BastService])
], WorkOrderService);
//# sourceMappingURL=work-order.service.js.map