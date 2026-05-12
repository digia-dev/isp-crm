import { PrismaService } from '../../database/prisma.service';
import { StorageService } from '../../providers/storage/storage.service';
import { UploadDocumentDto } from './dto/upload-document.dto';
export declare class DocumentService {
    private prisma;
    private storage;
    private readonly logger;
    constructor(prisma: PrismaService, storage: StorageService);
    upload(file: Express.Multer.File, dto: UploadDocumentDto, uploadedById: string): Promise<{
        uploaded_by: {
            id: string;
            full_name: string;
        };
    } & {
        id: string;
        created_at: Date;
        status: import(".prisma/client").$Enums.DocumentStatus;
        version: number;
        document_name: string;
        category: import(".prisma/client").$Enums.DocumentCategory;
        entity_type: string;
        entity_id: string;
        file_path: string;
        file_size: number;
        mime_type: string;
        uploaded_at: Date;
        parent_document_id: string | null;
        uploaded_by_id: string;
    }>;
    getVersionHistory(documentId: string): Promise<({
        uploaded_by: {
            id: string;
            full_name: string;
        };
    } & {
        id: string;
        created_at: Date;
        status: import(".prisma/client").$Enums.DocumentStatus;
        version: number;
        document_name: string;
        category: import(".prisma/client").$Enums.DocumentCategory;
        entity_type: string;
        entity_id: string;
        file_path: string;
        file_size: number;
        mime_type: string;
        uploaded_at: Date;
        parent_document_id: string | null;
        uploaded_by_id: string;
    })[]>;
    getByEntity(entityType: string, entityId: string): Promise<({
        uploaded_by: {
            id: string;
            full_name: string;
        };
    } & {
        id: string;
        created_at: Date;
        status: import(".prisma/client").$Enums.DocumentStatus;
        version: number;
        document_name: string;
        category: import(".prisma/client").$Enums.DocumentCategory;
        entity_type: string;
        entity_id: string;
        file_path: string;
        file_size: number;
        mime_type: string;
        uploaded_at: Date;
        parent_document_id: string | null;
        uploaded_by_id: string;
    })[]>;
    getDownloadUrl(documentId: string, requestingUserId: string, userRole: string): Promise<string>;
    findById(id: string): Promise<({
        uploaded_by: {
            id: string;
            full_name: string;
        };
    } & {
        id: string;
        created_at: Date;
        status: import(".prisma/client").$Enums.DocumentStatus;
        version: number;
        document_name: string;
        category: import(".prisma/client").$Enums.DocumentCategory;
        entity_type: string;
        entity_id: string;
        file_path: string;
        file_size: number;
        mime_type: string;
        uploaded_at: Date;
        parent_document_id: string | null;
        uploaded_by_id: string;
    }) | null>;
    private _findRootDocument;
    private _checkEntityAccess;
}
