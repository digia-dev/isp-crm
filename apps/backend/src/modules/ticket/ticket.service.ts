import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { SlaService } from '../sla/sla.service';
import { NotificationService, NOTIFICATION_EVENTS } from '../notification/notification.service';
import {
  CreateTicketDto,
  UpdateTicketDto,
  EscalateTicketDto,
  ResolveTicketDto,
  AddCommentDto,
} from './dto/ticket.dto';
import { TicketStatus, TicketPriority } from '@prisma/client';

/** T-061/T-067: Helpdesk Ticket Service */
@Injectable()
export class TicketService {
  private readonly logger = new Logger(TicketService.name);

  constructor(
    private prisma: PrismaService,
    private slaService: SlaService,
    private notificationService: NotificationService,
  ) {}

  // ─── T-061: Create ────────────────────────────────────────────────────────

  async create(dto: CreateTicketDto, createdById: string) {
    const ticketNumber = await this.generateTicketNumber();
    const priority = dto.priority ?? TicketPriority.MEDIUM;
    const now = new Date();

    // Auto-set SLA due dates based on priority rule
    const slaDates = await this.slaService.computeDueDates(priority, now);

    const ticket = await this.prisma.ticket.create({
      data: {
        ticket_number: ticketNumber,
        customer_id: dto.customer_id,
        subject: dto.subject,
        description: dto.description,
        category: dto.category,
        priority,
        status: TicketStatus.OPEN,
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

    // Notify assignee if specified
    if (ticket.assigned_to) {
      await this.notificationService.send({
        userId: ticket.assigned_to_id!,
        eventType: NOTIFICATION_EVENTS.TICKET_CREATED,
        title: `New Ticket: ${ticket.ticket_number}`,
        message: `Ticket "${ticket.subject}" has been assigned to you.`,
        payload: { ticketId: ticket.id, ticketNumber: ticket.ticket_number },
        email: ticket.assigned_to.email,
        emailSubject: `New Helpdesk Ticket: ${ticket.ticket_number}`,
        emailTemplateName: 'ticket-created',
        emailTemplateContext: {
          assigneeName: ticket.assigned_to.full_name,
          ticketNumber: ticket.ticket_number,
          customerName:
            ticket.customer.company_name ?? ticket.customer.individual_name,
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

  // ─── Queries ──────────────────────────────────────────────────────────────

  async findAll(options: {
    status?: TicketStatus;
    priority?: TicketPriority;
    assignedToId?: string;
    page?: number;
    limit?: number;
  }) {
    const { status, priority, assignedToId, page = 1, limit = 20 } = options;
    const where: any = {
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

  async findOne(id: string) {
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
    if (!ticket) throw new NotFoundException(`Ticket ${id} not found`);
    return ticket;
  }

  /** T-067: Escalated tickets for manager dashboard */
  async findEscalated(managerId: string, page = 1, limit = 20) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.ticket.findMany({
        where: {
          OR: [
            { escalated_to_id: managerId },
            { status: TicketStatus.ESCALATED },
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
            { status: TicketStatus.ESCALATED },
          ],
        },
      }),
    ]);
    return { items, total, page, limit };
  }

  // ─── Mutations ────────────────────────────────────────────────────────────

  async update(id: string, dto: UpdateTicketDto) {
    await this.findOne(id);
    return this.prisma.ticket.update({
      where: { id },
      data: dto,
      include: { customer: true, assigned_to: true, sla_rule: true },
    });
  }

  /** T-067: Escalation workflow */
  async escalate(id: string, dto: EscalateTicketDto, escalatedById: string) {
    const ticket = await this.findOne(id);

    if (ticket.status === TicketStatus.RESOLVED || ticket.status === TicketStatus.CLOSED) {
      throw new BadRequestException('Cannot escalate a resolved or closed ticket');
    }

    const manager = await this.prisma.user.findUnique({
      where: { id: dto.escalated_to_id },
    });
    if (!manager) throw new NotFoundException('Target manager not found');

    const escalatedBy = await this.prisma.user.findUnique({
      where: { id: escalatedById },
      select: { full_name: true },
    });

    const updated = await this.prisma.ticket.update({
      where: { id },
      data: {
        status: TicketStatus.ESCALATED,
        escalated_to_id: dto.escalated_to_id,
        escalated_at: new Date(),
        escalation_reason: dto.reason,
        assigned_to_id: dto.escalated_to_id, // auto-assign to manager
      },
      include: { customer: true, sla_rule: true },
    });

    // Notify manager
    await this.notificationService.send({
      userId: manager.id,
      eventType: NOTIFICATION_EVENTS.TICKET_ESCALATED,
      title: `Escalated Ticket: ${ticket.ticket_number}`,
      message: `Ticket "${ticket.subject}" has been escalated to you. Reason: ${dto.reason}`,
      payload: { ticketId: ticket.id, ticketNumber: ticket.ticket_number, reason: dto.reason },
      email: manager.email,
      emailSubject: `⚠️ Ticket Escalated: ${ticket.ticket_number}`,
      emailTemplateName: 'ticket-escalated',
      emailTemplateContext: {
        managerName: manager.full_name,
        ticketNumber: ticket.ticket_number,
        customerName:
          updated.customer.company_name ?? updated.customer.individual_name,
        subject: ticket.subject,
        reason: dto.reason,
        escalatedBy: escalatedBy?.full_name ?? 'System',
        ticketUrl: `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/tickets/${ticket.id}`,
      },
    });

    return updated;
  }

  async resolve(id: string, dto: ResolveTicketDto) {
    const ticket = await this.findOne(id);
    if (ticket.status === TicketStatus.CLOSED) {
      throw new BadRequestException('Ticket is already closed');
    }

    return this.prisma.ticket.update({
      where: { id },
      data: {
        status: TicketStatus.RESOLVED,
        resolution_notes: dto.resolution_notes,
        resolved_at: new Date(),
        responded_at: ticket.responded_at ?? new Date(),
      },
    });
  }

  async close(id: string) {
    await this.findOne(id);
    return this.prisma.ticket.update({
      where: { id },
      data: { status: TicketStatus.CLOSED, closed_at: new Date() },
    });
  }

  async addComment(ticketId: string, authorId: string, dto: AddCommentDto) {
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

  // ─── SLA Worker helpers ────────────────────────────────────────────────────

  /** Returns open tickets approaching or breaching SLA. Used by the worker. */
  async findSlaAtRisk() {
    const now = new Date();
    return this.prisma.ticket.findMany({
      where: {
        status: { notIn: [TicketStatus.RESOLVED, TicketStatus.CLOSED] },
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

  async recordSlaBreach(
    ticketId: string,
    breachType: 'response' | 'resolution',
    alertsSent: number[],
  ) {
    const data: any = { alerts_sent: alertsSent };
    if (breachType === 'response') data.response_breached = true;
    if (breachType === 'resolution') data.resolution_breached = true;
    return this.prisma.ticket.update({ where: { id: ticketId }, data });
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  private async generateTicketNumber(): Promise<string> {
    const count = await this.prisma.ticket.count();
    const seq = String(count + 1).padStart(5, '0');
    return `TKT-${seq}`;
  }

  private priorityColor(priority: TicketPriority): string {
    const map: Record<TicketPriority, string> = {
      LOW: '#52c41a',
      MEDIUM: '#faad14',
      HIGH: '#fa8c16',
      CRITICAL: '#ff4d4f',
    };
    return map[priority];
  }
}
