import { SettingsService } from './settings.service';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
export declare class SettingsController {
    private readonly settingsService;
    constructor(settingsService: SettingsService);
    create(createSettingDto: CreateSettingDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            created_at: Date;
            updated_at: Date;
            description: string | null;
            key: string;
            value: import("@prisma/client/runtime/library").JsonValue;
            is_public: boolean;
        };
    }>;
    findAll(isPublic: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            created_at: Date;
            updated_at: Date;
            description: string | null;
            key: string;
            value: import("@prisma/client/runtime/library").JsonValue;
            is_public: boolean;
        }[];
        meta: {
            total: number;
            page: number;
        };
    }>;
    findOne(key: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            created_at: Date;
            updated_at: Date;
            description: string | null;
            key: string;
            value: import("@prisma/client/runtime/library").JsonValue;
            is_public: boolean;
        };
    }>;
    update(key: string, updateSettingDto: UpdateSettingDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            created_at: Date;
            updated_at: Date;
            description: string | null;
            key: string;
            value: import("@prisma/client/runtime/library").JsonValue;
            is_public: boolean;
        };
    }>;
    remove(key: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            created_at: Date;
            updated_at: Date;
            description: string | null;
            key: string;
            value: import("@prisma/client/runtime/library").JsonValue;
            is_public: boolean;
        };
    }>;
}
