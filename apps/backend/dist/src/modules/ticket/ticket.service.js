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
var TicketService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const sla_service_1 = require("../sla/sla.service");
const notification_service_1 = require("../notification/notification.service");
const client_1 = require("@prisma/client");
let TicketService = TicketService_1 = class TicketService {
    prisma;
    slaService;
    notificationService;
    logger = new common_1.Logger(TicketService_1.name);
    constructor(prisma, slaService, notificationService) {
        this.prisma = prisma;
        this.slaService = slaService;
        this.notificationService = notificationService;
    }
    async create(dto, createdById) {
        const ticketNumber = await this.generateTicketNumber();
        const priority = dto.priority ?? client_1.TicketPriority.MEDIUM;
        const now = new Date();
        const slaDates = await this.slaService.computeDueDates(priority, now);
        const ticket = await this.prisma.ticket.create({
            data: {
                ticket_number: ticketNumber,
                customer_id: dto.customer_id,
                subject: dto.subject,
                description: dto.description,
                category: dto.category,
                priority,
                status: client_1.TicketStatus.OPEN,
                ...slaDates,
                assigned_to_id: dto.assigned_to_id,
                created_by_id: createdById,
            },
            include: {
                customer: true,
                assigned_to: true,
                sla_rule: true,
            },
        });
        if (ticket.assigned_to) {
            await this.notificationService.send({
                userId: ticket.assigned_to_id,
                eventType: notification_service_1.NOTIFICATION_EVENTS.TICKET_CREATED,
                title: `New Ticket: ${ticket.ticket_number}`,
                message: `Ticket "${ticket.subject}" has been assigned to you.`,
                payload: { ticketId: ticket.id, ticketNumber: ticket.ticket_number },
                email: ticket.assigned_to.email,
                emailSubject: `New Helpdesk Ticket: ${ticket.ticket_number}`,
                emailTemplateName: 'ticket-created',
                emailTemplateContext: {
                    assigneeName: ticket.assigned_to.full_name,
                    ticketNumber: ticket.ticket_number,
                    customerName: ticket.customer.company_name ?? ticket.customer.individual_name,
                    subject: ticket.subject,
                    priority: ticket.priority,
                    priorityColor: this.priorityColor(ticket.priority),
                    description: ticket.description,
                    responseDue: ticket.response_due_at?.toLocaleString('id-ID') ?? '—',
                    resolutionDue: ticket.resolution_due_at?.toLocaleString('id-ID') ?? '—',
                    ticketUrl: `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/tickets/${ticket.id}`,
                },
            });
        }
        return ticket;
    }
    async findAll(options) {
        const { status, priority, assignedToId, page = 1, limit = 20 } = options;
        const where = {
            ...(status && { status }),
            ...(priority && { priority }),
            ...(assignedToId && { assigned_to_id: assignedToId }),
        };
        const [items, total] = await this.prisma.$transaction([
            this.prisma.ticket.findMany({
                where,
                include: {
                    customer: { select: { id: true, company_name: true, individual_name: true } },
                    assigned_to: { select: { id: true, full_name: true } },
                    escalated_to: { select: { id: true, full_name: true } },
                    sla_rule: true,
                },
                orderBy: { created_at: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            this.prisma.ticket.count({ where }),
        ]);
        return { items, total, page, limit };
    }
    async findOne(id) {
        const ticket = await this.prisma.ticket.findUnique({
            where: { id },
            include: {
                customer: true,
                assigned_to: { select: { id: true, full_name: true, email: true } },
                escalated_to: { select: { id: true, full_name: true, email: true } },
                created_by: { select: { id: true, full_name: true } },
                sla_rule: true,
                comments: {
                    orderBy: { created_at: 'asc' },
                },
            },
        });
        if (!ticket)
            throw new common_1.NotFoundException(`Ticket ${id} not found`);
        return ticket;
    }
    async findEscalated(managerId, page = 1, limit = 20) {
        const [items, total] = await this.prisma.$transaction([
            this.prisma.ticket.findMany({
                where: {
                    OR: [
                        { escalated_to_id: managerId },
                        { status: client_1.TicketStatus.ESCALATED },
                    ],
                },
                include: {
                    customer: { select: { id: true, company_name: true, individual_name: true } },
                    assigned_to: { select: { id: true, full_name: true } },
                    sla_rule: true,
                },
                orderBy: { escalated_at: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            this.prisma.ticket.count({
                where: {
                    OR: [
                        { escalated_to_id: managerId },
                        { status: client_1.TicketStatus.ESCALATED },
                    ],
                },
            }),
        ]);
        return { items, total, page, limit };
    }
    async update(id, dto) {
        await this.findOne(id);
        return this.prisma.ticket.update({
            where: { id },
            data: dto,
            include: { customer: true, assigned_to: true, sla_rule: true },
        });
    }
    async escalate(id, dto, escalatedById) {
        const ticket = await this.findOne(id);
        if (ticket.status === client_1.TicketStatus.RESOLVED || ticket.status === client_1.TicketStatus.CLOSED) {
            throw new common_1.BadRequestException('Cannot escalate a resolved or closed ticket');
        }
        const manager = await this.prisma.user.findUnique({
            where: { id: dto.escalated_to_id },
        });
        if (!manager)
            throw new common_1.NotFoundException('Target manager not found');
        const escalatedBy = await this.prisma.user.findUnique({
            where: { id: escalatedById },
            select: { full_name: true },
        });
        const updated = await this.prisma.ticket.update({
            where: { id },
            data: {
                status: client_1.TicketStatus.ESCALATED,
                escalated_to_id: dto.escalated_to_id,
                escalated_at: new Date(),
                escalation_reason: dto.reason,
                assigned_to_id: dto.escalated_to_id,
            },
            include: { customer: true, sla_rule: true },
        });
        await this.notificationService.send({
            userId: manager.id,
            eventType: notification_service_1.NOTIFICATION_EVENTS.TICKET_ESCALATED,
            title: `Escalated Ticket: ${ticket.ticket_number}`,
            message: `Ticket "${ticket.subject}" has been escalated to you. Reason: ${dto.reason}`,
            payload: { ticketId: ticket.id, ticketNumber: ticket.ticket_number, reason: dto.reason },
            email: manager.email,
            emailSubject: `⚠️ Ticket Escalated: ${ticket.ticket_number}`,
            emailTemplateName: 'ticket-escalated',
            emailTemplateContext: {
                managerName: manager.full_name,
                ticketNumber: ticket.ticket_number,
                customerName: updated.customer.company_name ?? updated.customer.individual_name,
                subject: ticket.subject,
                reason: dto.reason,
                escalatedBy: escalatedBy?.full_name ?? 'System',
                ticketUrl: `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/tickets/${ticket.id}`,
            },
        });
        return updated;
    }
    async resolve(id, dto) {
        const ticket = await this.findOne(id);
        if (ticket.status === client_1.TicketStatus.CLOSED) {
            throw new common_1.BadRequestException('Ticket is already closed');
        }
        return this.prisma.ticket.update({
            where: { id },
            data: {
                status: client_1.TicketStatus.RESOLVED,
                resolution_notes: dto.resolution_notes,
                resolved_at: new Date(),
                responded_at: ticket.responded_at ?? new Date(),
            },
        });
    }
    async close(id) {
        await this.findOne(id);
        return this.prisma.ticket.update({
            where: { id },
            data: { status: client_1.TicketStatus.CLOSED, closed_at: new Date() },
        });
    }
    async addComment(ticketId, authorId, dto) {
        await this.findOne(ticketId);
        return this.prisma.ticketComment.create({
            data: {
                ticket_id: ticketId,
                author_id: authorId,
                content: dto.content,
                is_internal: dto.is_internal ?? false,
            },
        });
    }
    async findSlaAtRisk() {
        const now = new Date();
        return this.prisma.ticket.findMany({
            where: {
                status: { notIn: [client_1.TicketStatus.RESOLVED, client_1.TicketStatus.CLOSED] },
                resolution_due_at: { not: null },
            },
            include: {
                customer: { select: { company_name: true, individual_name: true } },
                assigned_to: { select: { id: true, full_name: true, email: true } },
                escalated_to: { select: { id: true, full_name: true, email: true } },
                sla_rule: true,
            },
        });
    }
    async recordSlaBreach(ticketId, breachType, alertsSent) {
        const data = { alerts_sent: alertsSent };
        if (breachType === 'response')
            data.response_breached = true;
        if (breachType === 'resolution')
            data.resolution_breached = true;
        return this.prisma.ticket.update({ where: { id: ticketId }, data });
    }
    async generateTicketNumber() {
        const count = await this.prisma.ticket.count();
        const seq = String(count + 1).padStart(5, '0');
        return `TKT-${seq}`;
    }
    priorityColor(priority) {
        const map = {
            LOW: '#52c41a',
            MEDIUM: '#faad14',
            HIGH: '#fa8c16',
            CRITICAL: '#ff4d4f',
        };
        return map[priority];
    }
};
exports.TicketService = TicketService;
exports.TicketService = TicketService = TicketService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        sla_service_1.SlaService,
        notification_service_1.NotificationService])
], TicketService);
//# sourceMappingURL=ticket.service.js.map