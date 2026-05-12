import { DocumentService } from './document.service';
import { UploadDocumentDto } from './dto/upload-document.dto';
export declare class DocumentController {
    private readonly documentService;
    constructor(documentService: DocumentService);
    upload(file: Express.Multer.File, dto: UploadDocumentDto, req: any): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    getByEntity(entityType: string, entityId: string): Promise<{
        success: boolean;
        data: ({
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
        })[];
    }>;
    getVersionHistory(id: string): Promise<{
        success: boolean;
        data: ({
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
        })[];
    }>;
    getDownloadUrl(id: string, req: any): Promise<{
        success: boolean;
        data: {
            url: string;
        };
    }>;
    getOne(id: string): Promise<{
        success: boolean;
        error: {
            code: string;
            message: string;
        };
        data?: undefined;
    } | {
        success: boolean;
        data: {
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
        };
        error?: undefined;
    }>;
}
