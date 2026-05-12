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
var SlaWorker_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlaWorker = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const ticket_service_1 = require("../ticket/ticket.service");
const notification_service_1 = require("../notification/notification.service");
const SLA_THRESHOLDS = [50, 80];
let SlaWorker = SlaWorker_1 = class SlaWorker {
    ticketService;
    notificationService;
    logger = new common_1.Logger(SlaWorker_1.name);
    constructor(ticketService, notificationService) {
        this.ticketService = ticketService;
        this.notificationService = notificationService;
    }
    async checkSlaCompliance() {
        this.logger.debug('Running SLA compliance check…');
        const tickets = await this.ticketService.findSlaAtRisk();
        const now = Date.now();
        for (const ticket of tickets) {
            if (!ticket.resolution_due_at || !ticket.created_at)
                continue;
            const totalMs = ticket.resolution_due_at.getTime() - ticket.created_at.getTime();
            const elapsedMs = now - ticket.created_at.getTime();
            const elapsedPct = Math.min((elapsedMs / totalMs) * 100, 100);
            const alertsSent = Array.isArray(ticket.alerts_sent)
                ? ticket.alerts_sent
                : [];
            for (const threshold of SLA_THRESHOLDS) {
                if (elapsedPct >= threshold && !alertsSent.includes(threshold)) {
                    await this.sendSlaAlert(ticket, threshold, elapsedPct);
                    alertsSent.push(threshold);
                }
            }
            const isBreached = elapsedMs > totalMs;
            if (isBreached && !ticket.resolution_breached) {
                this.logger.warn(`SLA BREACH — ticket ${ticket.ticket_number}`);
                await this.ticketService.recordSlaBreach(ticket.id, 'resolution', alertsSent);
                if (ticket.assigned_to) {
                    await this.notificationService.send({
                        userId: ticket.assigned_to.id,
                        eventType: notification_service_1.NOTIFICATION_EVENTS.SLA_BREACH,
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
                            customerName: ticket.customer.company_name ?? ticket.customer.individual_name,
                            subject: ticket.subject,
                            priority: ticket.priority,
                            resolutionDue: ticket.resolution_due_at.toLocaleString('id-ID'),
                            ticketUrl: `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/tickets/${ticket.id}`,
                        },
                    });
                }
            }
            else if (alertsSent.length > ticket.alerts_sent.length) {
                await this.ticketService.recordSlaBreach(ticket.id, 'resolution', alertsSent);
            }
        }
        this.logger.debug(`SLA check done — evaluated ${tickets.length} ticket(s).`);
    }
    async sendSlaAlert(ticket, threshold, _pct) {
        const recipient = ticket.escalated_to ?? ticket.assigned_to;
        if (!recipient)
            return;
        this.logger.warn(`SLA ${threshold}% alert — ticket ${ticket.ticket_number} (assigned: ${recipient.full_name})`);
        await this.notificationService.send({
            userId: recipient.id,
            eventType: notification_service_1.NOTIFICATION_EVENTS.SLA_ALERT,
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
                customerName: ticket.customer.company_name ?? ticket.customer.individual_name,
                subject: ticket.subject,
                priority: ticket.priority,
                resolutionDue: ticket.resolution_due_at?.toLocaleString('id-ID') ?? '—',
                ticketUrl: `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/tickets/${ticket.id}`,
            },
        });
    }
};
exports.SlaWorker = SlaWorker;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_MINUTE),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SlaWorker.prototype, "checkSlaCompliance", null);
exports.SlaWorker = SlaWorker = SlaWorker_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [ticket_service_1.TicketService,
        notification_service_1.NotificationService])
], SlaWorker);
//# sourceMappingURL=sla.worker.js.map