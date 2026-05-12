import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TicketService } from '../ticket/ticket.service';
import { NotificationService, NOTIFICATION_EVENTS } from '../notification/notification.service';

const SLA_THRESHOLDS = [50, 80] as const; // % elapsed thresholds for alerts

/**
 * T-062: SLA Monitoring Background Worker.
 * Runs every minute, evaluates open tickets, and fires alerts at
 * 50% and 80% SLA elapsed time. Marks tickets as breached at 100%.
 */
@Injectable()
export class SlaWorker {
  private readonly logger = new Logger(SlaWorker.name);

  constructor(
    private ticketService: TicketService,
    private notificationService: NotificationService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async checkSlaCompliance() {
    this.logger.debug('Running SLA compliance check…');

    const tickets = await this.ticketService.findSlaAtRisk();
    const now = Date.now();

    for (const ticket of tickets) {
      if (!ticket.resolution_due_at || !ticket.created_at) continue;

      const totalMs = ticket.resolution_due_at.getTime() - ticket.created_at.getTime();
      const elapsedMs = now - ticket.created_at.getTime();
      const elapsedPct = Math.min((elapsedMs / totalMs) * 100, 100);

      const alertsSent: number[] = Array.isArray(ticket.alerts_sent)
        ? (ticket.alerts_sent as number[])
        : [];

      for (const threshold of SLA_THRESHOLDS) {
        if (elapsedPct >= threshold && !alertsSent.includes(threshold)) {
          await this.sendSlaAlert(ticket, threshold, elapsedPct);
          alertsSent.push(threshold);
        }
      }

      // Mark as breached once past resolution deadline
      const isBreached = elapsedMs > totalMs;
      if (isBreached && !ticket.resolution_breached) {
        this.logger.warn(`SLA BREACH — ticket ${ticket.ticket_number}`);
        await this.ticketService.recordSlaBreach(ticket.id, 'resolution', alertsSent);

        if (ticket.assigned_to) {
          await this.notificationService.send({
            userId: ticket.assigned_to.id,
            eventType: NOTIFICATION_EVENTS.SLA_BREACH,
            title: `SLA Breached: ${ticket.ticket_number}`,
            message: `Ticket "${ticket.subject}" has breached its SLA resolution deadline.`,
            payload: { ticketId: ticket.id, ticketNumber: ticket.ticket_number },
            email: ticket.assigned_to.email,
            emailSubject: `🔴 SLA Breached: ${ticket.ticket_number}`,
            emailTemplateName: 'sla-alert',
            emailTemplateContext: {
              recipientName: ticket.assigned_to.full_name,
              thresholdPercent: 100,
              ticketNumber: ticket.ticket_number,
              customerName:
                ticket.customer.company_name ?? ticket.customer.individual_name,
              subject: ticket.subject,
              priority: ticket.priority,
              resolutionDue: ticket.resolution_due_at.toLocaleString('id-ID'),
              ticketUrl: `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/tickets/${ticket.id}`,
            },
          });
        }
      } else if (alertsSent.length > (ticket.alerts_sent as number[]).length) {
        // Persist updated alerts_sent array
        await this.ticketService.recordSlaBreach(ticket.id, 'resolution', alertsSent);
      }
    }

    this.logger.debug(
      `SLA check done — evaluated ${tickets.length} ticket(s).`,
    );
  }

  private async sendSlaAlert(ticket: any, threshold: number, _pct: number) {
    const recipient = ticket.escalated_to ?? ticket.assigned_to;
    if (!recipient) return;

    this.logger.warn(
      `SLA ${threshold}% alert — ticket ${ticket.ticket_number} (assigned: ${recipient.full_name})`,
    );

    await this.notificationService.send({
      userId: recipient.id,
      eventType: NOTIFICATION_EVENTS.SLA_ALERT,
      title: `SLA ${threshold}% Alert: ${ticket.ticket_number}`,
      message: `Ticket "${ticket.subject}" has used ${threshold}% of its SLA window.`,
      payload: {
        ticketId: ticket.id,
        ticketNumber: ticket.ticket_number,
        thresholdPercent: threshold,
      },
      email: recipient.email,
      emailSubject: `⚠️ SLA ${threshold}% Alert: ${ticket.ticket_number}`,
      emailTemplateName: 'sla-alert',
      emailTemplateContext: {
        recipientName: recipient.full_name,
        thresholdPercent: threshold,
        ticketNumber: ticket.ticket_number,
        customerName:
          ticket.customer.company_name ?? ticket.customer.individual_name,
        subject: ticket.subject,
        priority: ticket.priority,
        resolutionDue: ticket.resolution_due_at?.toLocaleString('id-ID') ?? '—',
        ticketUrl: `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/tickets/${ticket.id}`,
      },
    });
  }
}
