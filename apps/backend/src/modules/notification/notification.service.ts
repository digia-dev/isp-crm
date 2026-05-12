import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { MailService } from '../../providers/mail/mail.service';
import { MailTemplateService } from '../../providers/mail/mail-template.service';
import { WhatsappService } from '../../providers/whatsapp/whatsapp.service';
import { NotificationGateway } from './notification.gateway';
import {
  NotificationType,
  NotificationStatus,
  UserNotificationPreference,
} from '@prisma/client';

/** Semantic event labels — used for user preference lookups (T-072). */
export const NOTIFICATION_EVENTS = {
  TICKET_CREATED: 'TICKET_CREATED',
  TICKET_ESCALATED: 'TICKET_ESCALATED',
  SLA_ALERT: 'SLA_ALERT',
  SLA_BREACH: 'SLA_BREACH',
  BAST_REVIEW: 'BAST_REVIEW',
  SURVEY_SCHEDULED: 'SURVEY_SCHEDULED',
  SURVEY_STATUS: 'SURVEY_STATUS',
  QUOTATION_STATUS: 'QUOTATION_STATUS',
  CUSTOMER_ACTIVATED: 'CUSTOMER_ACTIVATED',
} as const;

export type NotificationEvent =
  (typeof NOTIFICATION_EVENTS)[keyof typeof NOTIFICATION_EVENTS];

interface SendOptions {
  userId: string;
  eventType: NotificationEvent;
  title: string;
  message: string;
  payload?: Record<string, unknown>;
  /** For email dispatch */
  email?: string;
  emailSubject?: string;
  emailTemplateName?: string;
  emailTemplateContext?: Record<string, unknown>;
  /** For WhatsApp dispatch */
  phone?: string;
  whatsappBody?: string;
}

/**
 * Unified notification dispatcher (T-068/T-070/T-071/T-072).
 * Respects per-user channel preferences before dispatching.
 */
@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
    private mailTemplate: MailTemplateService,
    private whatsapp: WhatsappService,
    private gateway: NotificationGateway,
  ) {}

  // ─── Core send method ───────────────────────────────────────────────────────

  /**
   * Create an in-app notification record, then conditionally dispatch
   * email and/or WhatsApp based on user preferences (T-072).
   */
  async send(opts: SendOptions) {
    // 1. Always persist in-app notification (T-068)
    const notification = await this.prisma.notification.create({
      data: {
        user_id: opts.userId,
        type: NotificationType.IN_APP,
        event_type: opts.eventType,
        title: opts.title,
        message: opts.message,
        payload: opts.payload ?? {},
        status: NotificationStatus.UNREAD,
        is_read: false,
      },
    });

    // 2. Push real-time via Socket.IO (T-069)
    this.gateway.pushToUser(opts.userId, {
      id: notification.id,
      type: notification.type,
      event_type: notification.event_type,
      title: notification.title,
      message: notification.message,
      payload: notification.payload,
      created_at: notification.created_at,
    });

    // 3. Fetch user preferences for email/WA channels (T-072)
    const prefs = await this.getUserPreferences(
      opts.userId,
      opts.eventType,
    );

    const emailEnabled = this.isChannelEnabled(
      prefs,
      NotificationType.EMAIL,
      opts.eventType,
    );
    const waEnabled = this.isChannelEnabled(
      prefs,
      NotificationType.WHATSAPP,
      opts.eventType,
    );

    // 4. Email (T-070) — Handlebars template
    if (emailEnabled && opts.email) {
      const html = opts.emailTemplateName
        ? this.mailTemplate.render(
            opts.emailTemplateName,
            opts.emailTemplateContext ?? {},
          )
        : `<p>${opts.message}</p>`;
      await this.mailService.sendMail(
        opts.email,
        opts.emailSubject ?? opts.title,
        html,
      );
    }

    // 5. WhatsApp (T-071) — fallback to email on failure
    if (waEnabled && opts.phone && opts.whatsappBody) {
      const result = await this.whatsapp.sendMessage({
        to: opts.phone,
        body: opts.whatsappBody,
      });

      if (!result.success && emailEnabled && opts.email) {
        this.logger.warn(
          `WhatsApp failed for user ${opts.userId} — falling back to email`,
        );
        await this.mailService.sendMail(
          opts.email,
          opts.emailSubject ?? opts.title,
          `<p>${opts.whatsappBody}</p>`,
        );
      }
    }

    return notification;
  }

  // ─── T-068: Read / status management ────────────────────────────────────────

  async getForUser(userId: string, page = 1, limit = 20) {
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

  async getUnreadCount(userId: string) {
    return this.prisma.notification.count({
      where: { user_id: userId, status: NotificationStatus.UNREAD },
    });
  }

  async markRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id, user_id: userId },
      data: {
        status: NotificationStatus.READ,
        is_read: true,
        read_at: new Date(),
      },
    });
  }

  async markAllRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { user_id: userId, status: NotificationStatus.UNREAD },
      data: {
        status: NotificationStatus.READ,
        is_read: true,
        read_at: new Date(),
      },
    });
  }

  // ─── T-072: Preference management ────────────────────────────────────────────

  async getUserPreferences(userId: string, eventType?: string) {
    return this.prisma.userNotificationPreference.findMany({
      where: { user_id: userId, ...(eventType ? { event_type: eventType } : {}) },
    });
  }

  async upsertPreference(
    userId: string,
    eventType: string,
    channel: NotificationType,
    isEnabled: boolean,
  ) {
    return this.prisma.userNotificationPreference.upsert({
      where: {
        user_id_event_type_channel: { user_id: userId, event_type: eventType, channel },
      },
      create: { user_id: userId, event_type: eventType, channel, is_enabled: isEnabled },
      update: { is_enabled: isEnabled },
    });
  }

  async bulkUpsertPreferences(
    userId: string,
    preferences: Array<{ event_type: string; channel: NotificationType; is_enabled: boolean }>,
  ) {
    return Promise.all(
      preferences.map((p) =>
        this.upsertPreference(userId, p.event_type, p.channel, p.is_enabled),
      ),
    );
  }

  // ─── Legacy helpers (backward-compat with existing callers) ──────────────────

  async notifyQuotationStatus(quotationId: string, status: string, notes?: string) {
    const quotation = await this.prisma.quotation.findUnique({
      where: { id: quotationId },
      include: { customer: true, created_by: true },
    });
    if (!quotation) return;

    return this.send({
      userId: quotation.created_by_id,
      eventType: NOTIFICATION_EVENTS.QUOTATION_STATUS,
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

  async notifySurveyScheduled(surveyId: string) {
    const survey = await this.prisma.surveyForm.findUnique({
      where: { id: surveyId },
      include: { customer: true, surveyor: true },
    });
    if (!survey) return;

    return this.send({
      userId: survey.surveyor_id,
      eventType: NOTIFICATION_EVENTS.SURVEY_SCHEDULED,
      title: 'New Survey Assigned',
      message: `You have been assigned to survey ${survey.survey_number} on ${survey.scheduled_date?.toDateString()}.`,
      payload: { surveyId, survey_number: survey.survey_number },
      email: survey.surveyor.email,
      emailSubject: `Survey Scheduled: ${survey.survey_number}`,
    });
  }

  async notifySurveyStatus(surveyId: string, status: string, notes?: string) {
    const survey = await this.prisma.surveyForm.findUnique({
      where: { id: surveyId },
      include: { surveyor: true },
    });
    if (!survey) return;

    return this.send({
      userId: survey.surveyor_id,
      eventType: NOTIFICATION_EVENTS.SURVEY_STATUS,
      title: `Survey ${status}`,
      message: `Your survey ${survey.survey_number} has been ${status.toLowerCase()}. ${notes ? `Reason: ${notes}` : ''}`,
      payload: { surveyId, status, notes },
      email: survey.surveyor.email,
      emailSubject: `Survey ${survey.survey_number} — ${status}`,
    });
  }

  async notifyBastReview(bastId: string) {
    const bast = await this.prisma.bast.findUnique({
      where: { id: bastId },
      include: { work_order: true },
    });
    if (!bast) return;

    const managers = await this.prisma.user.findMany({
      where: { role: { name: { contains: 'Manager', mode: 'insensitive' } } },
    });

    for (const manager of managers) {
      await this.send({
        userId: manager.id,
        eventType: NOTIFICATION_EVENTS.BAST_REVIEW,
        title: 'BAST Pending Review',
        message: `BAST ${bast.bast_number} from WO ${bast.work_order?.wo_number ?? '-'} is ready for review.`,
        payload: { bastId, bastNumber: bast.bast_number },
        email: manager.email,
        emailSubject: `Action Required: Review BAST ${bast.bast_number}`,
      });
    }
  }

  async notifyCustomerActivation(customerId: string, bastId: string) {
    const customer = await this.prisma.customer.findUnique({ where: { id: customerId } });
    const bast = await this.prisma.bast.findUnique({ where: { id: bastId }, include: { package: true } });
    if (!customer || !bast) return;

    if (customer.email) {
      await this.mailService.sendMail(
        customer.email,
        `Service Activated: ${bast.package?.name ?? 'Internet Service'}`,
        `<h3>Your service is now active!</h3><p>IP: ${bast.ip_address ?? 'Dynamic'}</p>`,
      );
    }
  }

  // ─── Private helpers ──────────────────────────────────────────────────────────

  /**
   * Check if a channel is enabled for a given event type.
   * Defaults to true if no explicit preference record exists.
   */
  private isChannelEnabled(
    prefs: UserNotificationPreference[],
    channel: NotificationType,
    eventType: string,
  ): boolean {
    const pref = prefs.find(
      (p) => p.channel === channel && p.event_type === eventType,
    );
    return pref ? pref.is_enabled : true; // default ON
  }
}
