import { PrismaService } from '../../database/prisma.service';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
export declare class SettingsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createSettingDto: CreateSettingDto): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        key: string;
        value: import("@prisma/client/runtime/library").JsonValue;
        is_public: boolean;
    }>;
    findAll(isPublicOnly?: boolean): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        key: string;
        value: import("@prisma/client/runtime/library").JsonValue;
        is_public: boolean;
    }[]>;
    findOne(key: string): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        key: string;
        value: import("@prisma/client/runtime/library").JsonValue;
        is_public: boolean;
    }>;
    update(key: string, updateSettingDto: UpdateSettingDto): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        key: string;
        value: import("@prisma/client/runtime/library").JsonValue;
        is_public: boolean;
    }>;
    remove(key: string): Promise<{
        id: string;
        created_at: Date;
        updated_at: Date;
        description: string | null;
        key: string;
        value: import("@prisma/client/runtime/library").JsonValue;
        is_public: boolean;
    }>;
}
