import {
  Controller,
  Post,
  Get,
  Param,
  Query,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentService } from './document.service';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/** 50 MB in bytes */
const MAX_FILE_SIZE = 50 * 1024 * 1024;

@UseGuards(JwtAuthGuard)
@Controller('v1/documents')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  /**
   * T-074: Upload a document (multipart/form-data).
   * Field name: "file"
   * Body fields: category, entity_type, entity_id, [parent_document_id]
   *
   * Accepted MIME types: pdf, images, office docs.
   */
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE }),
          new FileTypeValidator({
            fileType:
              /^(application\/pdf|image\/(jpeg|png|webp)|application\/(msword|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet)))$/,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() dto: UploadDocumentDto,
    @Request() req: any,
  ) {
    const doc = await this.documentService.upload(file, dto, req.user.id);
    return { success: true, message: 'Document uploaded', data: doc };
  }

  /**
   * T-075: Get all documents for an entity (latest versions only).
   * GET /v1/documents?entity_type=quotation&entity_id=<uuid>
   */
  @Get()
  async getByEntity(
    @Query('entity_type') entityType: string,
    @Query('entity_id') entityId: string,
  ) {
    const docs = await this.documentService.getByEntity(entityType, entityId);
    return { success: true, data: docs };
  }

  /**
   * T-075: Full version history chain for a document.
   * GET /v1/documents/:id/versions
   */
  @Get(':id/versions')
  async getVersionHistory(@Param('id') id: string) {
    const versions = await this.documentService.getVersionHistory(id);
    return { success: true, data: versions };
  }

  /**
   * T-076: Get a presigned 24-hour download URL.
   * Access denied (403) if user is not associated with the entity.
   * GET /v1/documents/:id/download
   */
  @Get(':id/download')
  async getDownloadUrl(@Param('id') id: string, @Request() req: any) {
    const url = await this.documentService.getDownloadUrl(
      id,
      req.user.id,
      req.user.role?.name ?? '',
    );
    return { success: true, data: { url } };
  }

  /** GET /v1/documents/:id — single document metadata */
  @Get(':id')
  async getOne(@Param('id') id: string) {
    const doc = await this.documentService.findById(id);
    if (!doc) return { success: false, error: { code: 'NOT_FOUND', message: 'Document not found' } };
    return { success: true, data: doc };
  }
}
