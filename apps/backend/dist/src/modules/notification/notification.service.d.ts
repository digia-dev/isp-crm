import { PrismaService } from '../../database/prisma.service';
import { MailService } from '../../providers/mail/mail.service';
import { MailTemplateService } from '../../providers/mail/mail-template.service';
import { WhatsappService } from '../../providers/whatsapp/whatsapp.service';
import { NotificationGateway } from './notification.gateway';
import { NotificationType } from '@prisma/client';
export declare const NOTIFICATION_EVENTS: {
    readonly TICKET_CREATED: "TICKET_CREATED";
    readonly TICKET_ESCALATED: "TICKET_ESCALATED";
    readonly SLA_ALERT: "SLA_ALERT";
    readonly SLA_BREACH: "SLA_BREACH";
    readonly BAST_REVIEW: "BAST_REVIEW";
    readonly SURVEY_SCHEDULED: "SURVEY_SCHEDULED";
    readonly SURVEY_STATUS: "SURVEY_STATUS";
    readonly QUOTATION_STATUS: "QUOTATION_STATUS";
    readonly CUSTOMER_ACTIVATED: "CUSTOMER_ACTIVATED";
};
export type NotificationEvent = (typeof NOTIFICATION_EVENTS)[keyof typeof NOTIFICATION_EVENTS];
interface SendOptions {
    userId: string;
    eventType: NotificationEvent;
    title: string;
    message: string;
    payload?: Record<string, unknown>;
    email?: string;
    emailSubject?: string;
    emailTemplateName?: string;
    emailTemplateContext?: Record<string, unknown>;
    phone?: string;
    whatsappBody?: string;
}
export declare class NotificationService {
    private prisma;
    private mailService;
    private mailTemplate;
    private whatsapp;
    private gateway;
    private readonly logger;
    constructor(prisma: PrismaService, mailService: MailService, mailTemplate: MailTemplateService, whatsapp: WhatsappService, gateway: NotificationGateway);
    send(opts: SendOptions): Promise<{
        id: string;
        created_at: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        type: import(".prisma/client").$Enums.NotificationType;
        message: string;
        title: string;
        event_type: string;
        payload: import("@prisma/client/runtime/library").JsonValue | null;
        is_read: boolean;
        read_at: Date | null;
        user_id: string;
    }>;
    getForUser(userId: string, page?: number, limit?: number): Promise<{
        items: {
            id: string;
            created_at: Date;
            status: import(".prisma/client").$Enums.NotificationStatus;
            type: import(".prisma/client").$Enums.NotificationType;
            message: string;
            title: string;
            event_type: string;
            payload: import("@prisma/client/runtime/library").JsonValue | null;
            is_read: boolean;
            read_at: Date | null;
            user_id: string;
        }[];
        total: number;
        page: number;
        limit: number;
    }>;
    getUnreadCount(userId: string): Promise<number>;
    markRead(id: string, userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getUserPreferences(userId: string, eventType?: string): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        event_type: string;
        user_id: string;
        channel: import(".prisma/client").$Enums.NotificationType;
        is_enabled: boolean;
    }[]>;
    upsertPreference(userId: string, eventType: string, channel: NotificationType, isEnabled: boolean): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        event_type: string;
        user_id: string;
        channel: import(".prisma/client").$Enums.NotificationType;
        is_enabled: boolean;
    }>;
    bulkUpsertPreferences(userId: string, preferences: Array<{
        event_type: string;
        channel: NotificationType;
        is_enabled: boolean;
    }>): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        event_type: string;
        user_id: string;
        channel: import(".prisma/client").$Enums.NotificationType;
        is_enabled: boolean;
    }[]>;
    notifyQuotationStatus(quotationId: string, status: string, notes?: string): Promise<{
        id: string;
        created_at: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        type: import(".prisma/client").$Enums.NotificationType;
        message: string;
        title: string;
        event_type: string;
        payload: import("@prisma/client/runtime/library").JsonValue | null;
        is_read: boolean;
        read_at: Date | null;
        user_id: string;
    } | undefined>;
    notifySurveyScheduled(surveyId: string): Promise<{
        id: string;
        created_at: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        type: import(".prisma/client").$Enums.NotificationType;
        message: string;
        title: string;
        event_type: string;
        payload: import("@prisma/client/runtime/library").JsonValue | null;
        is_read: boolean;
        read_at: Date | null;
        user_id: string;
    } | undefined>;
    notifySurveyStatus(surveyId: string, status: string, notes?: string): Promise<{
        id: string;
        created_at: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        type: import(".prisma/client").$Enums.NotificationType;
        message: string;
        title: string;
        event_type: string;
        payload: import("@prisma/client/runtime/library").JsonValue | null;
        is_read: boolean;
        read_at: Date | null;
        user_id: string;
    } | undefined>;
    notifyBastReview(bastId: string): Promise<void>;
    notifyCustomerActivation(customerId: string, bastId: string): Promise<void>;
    private isChannelEnabled;
}
export {};
