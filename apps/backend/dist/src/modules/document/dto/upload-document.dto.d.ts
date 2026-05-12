import { DocumentCategory } from '@prisma/client';
export declare class UploadDocumentDto {
    category: DocumentCategory;
    entity_type: string;
    entity_id: string;
    parent_document_id?: string;
}
