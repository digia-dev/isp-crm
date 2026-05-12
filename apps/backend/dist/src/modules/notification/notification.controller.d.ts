import { NotificationService } from './notification.service';
import { NotificationType } from '@prisma/client';
declare class PreferenceItemDto {
    event_type: string;
    channel: NotificationType;
    is_enabled: boolean;
}
declare class BulkPreferenceDto {
    preferences: PreferenceItemDto[];
}
export declare class NotificationController {
    private readonly notificationService;
    constructor(notificationService: NotificationService);
    getMyNotifications(req: any, page?: string, limit?: string): Promise<{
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
    getUnreadCount(req: any): Promise<number>;
    markRead(id: string, req: any): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllRead(req: any): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getPreferences(req: any): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        event_type: string;
        user_id: string;
        channel: import(".prisma/client").$Enums.NotificationType;
        is_enabled: boolean;
    }[]>;
    upsertPreferences(req: any, dto: BulkPreferenceDto): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        event_type: string;
        user_id: string;
        channel: import(".prisma/client").$Enums.NotificationType;
        is_enabled: boolean;
    }[]>;
}
export {};
