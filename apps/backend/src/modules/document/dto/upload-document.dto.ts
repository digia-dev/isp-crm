import { IsEnum, IsString, IsOptional, IsUUID } from 'class-validator';
import { DocumentCategory } from '@prisma/client';

export class UploadDocumentDto {
  @IsEnum(DocumentCategory)
  category: DocumentCategory;

  /** Entity this document belongs to, e.g. "quotation", "survey", "bast" */
  @IsString()
  entity_type: string;

  /** UUID of the related entity */
  @IsUUID()
  entity_id: string;

  /**
   * When provided, this upload creates a new version chained to the parent.
   * The parent's status is set to ARCHIVED automatically.
   */
  @IsOptional()
  @IsUUID()
  parent_document_id?: string;
}
