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
var NotificationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = exports.NOTIFICATION_EVENTS = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const mail_service_1 = require("../../providers/mail/mail.service");
const mail_template_service_1 = require("../../providers/mail/mail-template.service");
const whatsapp_service_1 = require("../../providers/whatsapp/whatsapp.service");
const notification_gateway_1 = require("./notification.gateway");
const client_1 = require("@prisma/client");
exports.NOTIFICATION_EVENTS = {
    TICKET_CREATED: 'TICKET_CREATED',
    TICKET_ESCALATED: 'TICKET_ESCALATED',
    SLA_ALERT: 'SLA_ALERT',
    SLA_BREACH: 'SLA_BREACH',
    BAST_REVIEW: 'BAST_REVIEW',
    SURVEY_SCHEDULED: 'SURVEY_SCHEDULED',
    SURVEY_STATUS: 'SURVEY_STATUS',
    QUOTATION_STATUS: 'QUOTATION_STATUS',
    CUSTOMER_ACTIVATED: 'CUSTOMER_ACTIVATED',
};
let NotificationService = NotificationService_1 = class NotificationService {
    prisma;
    mailService;
    mailTemplate;
    whatsapp;
    gateway;
    logger = new common_1.Logger(NotificationService_1.name);
    constructor(prisma, mailService, mailTemplate, whatsapp, gateway) {
        this.prisma = prisma;
        this.mailService = mailService;
        this.mailTemplate = mailTemplate;
        this.whatsapp = whatsapp;
        this.gateway = gateway;
    }
    async send(opts) {
        const notification = await this.prisma.notification.create({
            data: {
                user_id: opts.userId,
                type: client_1.NotificationType.IN_APP,
                event_type: opts.eventType,
                title: opts.title,
                message: opts.message,
                payload: opts.payload ?? {},
                status: client_1.NotificationStatus.UNREAD,
                is_read: false,
            },
        });
        this.gateway.pushToUser(opts.userId, {
            id: notification.id,
            type: notification.type,
            event_type: notification.event_type,
            title: notification.title,
            message: notification.message,
            payload: notification.payload,
            created_at: notification.created_at,
        });
        const prefs = await this.getUserPreferences(opts.userId, opts.eventType);
        const emailEnabled = this.isChannelEnabled(prefs, client_1.NotificationType.EMAIL, opts.eventType);
        const waEnabled = this.isChannelEnabled(prefs, client_1.NotificationType.WHATSAPP, opts.eventType);
        if (emailEnabled && opts.email) {
            const html = opts.emailTemplateName
                ? this.mailTemplate.render(opts.emailTemplateName, opts.emailTemplateContext ?? {})
                : `<p>${opts.message}</p>`;
            await this.mailService.sendMail(opts.email, opts.emailSubject ?? opts.title, html);
        }
        if (waEnabled && opts.phone && opts.whatsappBody) {
            const result = await this.whatsapp.sendMessage({
                to: opts.phone,
                body: opts.whatsappBody,
            });
            if (!result.success && emailEnabled && opts.email) {
                this.logger.warn(`WhatsApp failed for user ${opts.userId} — falling back to email`);
                await this.mailService.sendMail(opts.email, opts.emailSubject ?? opts.title, `<p>${opts.whatsappBody}</p>`);
            }
        }
        return notification;
    }
    async getForUser(userId, page = 1, limit = 20) {
        const [items, total] = await this.prisma.$transaction([
            this.prisma.notification.findMany({
                where: { user_id: userId },
                orderBy: { created_at: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
            }),
            this.prisma.notification.count({ where: { user_id: userId } }),
        ]);
        return { items, total, page, limit };
    }
    async getUnreadCount(userId) {
        return this.prisma.notification.count({
            where: { user_id: userId, status: client_1.NotificationStatus.UNREAD },
        });
    }
    async markRead(id, userId) {
        return this.prisma.notification.updateMany({
            where: { id, user_id: userId },
            data: {
                status: client_1.NotificationStatus.READ,
                is_read: true,
                read_at: new Date(),
            },
        });
    }
    async markAllRead(userId) {
        return this.prisma.notification.updateMany({
            where: { user_id: userId, status: client_1.NotificationStatus.UNREAD },
            data: {
                status: client_1.NotificationStatus.READ,
                is_read: true,
                read_at: new Date(),
            },
        });
    }
    async getUserPreferences(userId, eventType) {
        return this.prisma.userNotificationPreference.findMany({
            where: { user_id: userId, ...(eventType ? { event_type: eventType } : {}) },
        });
    }
    async upsertPreference(userId, eventType, channel, isEnabled) {
        return this.prisma.userNotificationPreference.upsert({
            where: {
                user_id_event_type_channel: { user_id: userId, event_type: eventType, channel },
            },
            create: { user_id: userId, event_type: eventType, channel, is_enabled: isEnabled },
            update: { is_enabled: isEnabled },
        });
    }
    async bulkUpsertPreferences(userId, preferences) {
        return Promise.all(preferences.map((p) => this.upsertPreference(userId, p.event_type, p.channel, p.is_enabled)));
    }
    async notifyQuotationStatus(quotationId, status, notes) {
        const quotation = await this.prisma.quotation.findUnique({
            where: { id: quotationId },
            include: { customer: true, created_by: true },
        });
        if (!quotation)
            return;
        return this.send({
            userId: quotation.created_by_id,
            eventType: exports.NOTIFICATION_EVENTS.QUOTATION_STATUS,
            title: `Quotation ${quotation.quotation_number} — ${status}`,
            message: `Quotation ${quotation.quotation_number} has been ${status.toLowerCase()}.`,
            payload: { quotationId, status, notes },
            email: quotation.created_by.email,
            emailSubject: `Quotation ${quotation.quotation_number} — ${status}`,
            emailTemplateContext: {
                createdByName: quotation.created_by.full_name,
                quotationNumber: quotation.quotation_number,
                customerName: quotation.customer.company_name ?? quotation.customer.individual_name,
                status,
                notes,
            },
        });
    }
    async notifySurveyScheduled(surveyId) {
        const survey = await this.prisma.surveyForm.findUnique({
            where: { id: surveyId },
            include: { customer: true, surveyor: true },
        });
        if (!survey)
            return;
        return this.send({
            userId: survey.surveyor_id,
            eventType: exports.NOTIFICATION_EVENTS.SURVEY_SCHEDULED,
            title: 'New Survey Assigned',
            message: `You have been assigned to survey ${survey.survey_number} on ${survey.scheduled_date?.toDateString()}.`,
            payload: { surveyId, survey_number: survey.survey_number },
            email: survey.surveyor.email,
            emailSubject: `Survey Scheduled: ${survey.survey_number}`,
        });
    }
    async notifySurveyStatus(surveyId, status, notes) {
        const survey = await this.prisma.surveyForm.findUnique({
            where: { id: surveyId },
            include: { surveyor: true },
        });
        if (!survey)
            return;
        return this.send({
            userId: survey.surveyor_id,
            eventType: exports.NOTIFICATION_EVENTS.SURVEY_STATUS,
            title: `Survey ${status}`,
            message: `Your survey ${survey.survey_number} has been ${status.toLowerCase()}. ${notes ? `Reason: ${notes}` : ''}`,
            payload: { surveyId, status, notes },
            email: survey.surveyor.email,
            emailSubject: `Survey ${survey.survey_number} — ${status}`,
        });
    }
    async notifyBastReview(bastId) {
        const bast = await this.prisma.bast.findUnique({
            where: { id: bastId },
            include: { work_order: true },
        });
        if (!bast)
            return;
        const managers = await this.prisma.user.findMany({
            where: { role: { name: { contains: 'Manager', mode: 'insensitive' } } },
        });
        for (const manager of managers) {
            await this.send({
                userId: manager.id,
                eventType: exports.NOTIFICATION_EVENTS.BAST_REVIEW,
                title: 'BAST Pending Review',
                message: `BAST ${bast.bast_number} from WO ${bast.work_order?.wo_number ?? '-'} is ready for review.`,
                payload: { bastId, bastNumber: bast.bast_number },
                email: manager.email,
                emailSubject: `Action Required: Review BAST ${bast.bast_number}`,
            });
        }
    }
    async notifyCustomerActivation(customerId, bastId) {
        const customer = await this.prisma.customer.findUnique({ where: { id: customerId } });
        const bast = await this.prisma.bast.findUnique({ where: { id: bastId }, include: { package: true } });
        if (!customer || !bast)
            return;
        if (customer.email) {
            await this.mailService.sendMail(customer.email, `Service Activated: ${bast.package?.name ?? 'Internet Service'}`, `<h3>Your service is now active!</h3><p>IP: ${bast.ip_address ?? 'Dynamic'}</p>`);
        }
    }
    isChannelEnabled(prefs, channel, eventType) {
        const pref = prefs.find((p) => p.channel === channel && p.event_type === eventType);
        return pref ? pref.is_enabled : true;
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = NotificationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        mail_service_1.MailService,
        mail_template_service_1.MailTemplateService,
        whatsapp_service_1.WhatsappService,
        notification_gateway_1.NotificationGateway])
], NotificationService);
//# sourceMappingURL=notification.service.js.map