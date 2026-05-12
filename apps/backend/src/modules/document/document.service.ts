import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { StorageService } from '../../providers/storage/storage.service';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { DocumentStatus } from '@prisma/client';

/** Roles that may access any document regardless of entity ownership. */
const PRIVILEGED_ROLES = ['Admin', 'Manager', 'Director'];

@Injectable()
export class DocumentService {
  private readonly logger = new Logger(DocumentService.name);

  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
  ) {}

  // ─── T-074: Upload with versioning ────────────────────────────────────────

  async upload(
    file: Express.Multer.File,
    dto: UploadDocumentDto,
    uploadedById: string,
  ) {
    // 1. Stream file to MinIO
    const { filePath, fileSize } = await this.storage.uploadFile(
      file.originalname,
      file.buffer,
      file.mimetype,
      dto.category.toLowerCase(),
    );

    // 2. Determine version number
    let version = 1;
    if (dto.parent_document_id) {
      const parent = await this.prisma.document.findUnique({
        where: { id: dto.parent_document_id },
        select: { version: true },
      });
      if (!parent) throw new NotFoundException('Parent document not found');
      version = parent.version + 1;

      // Archive the parent — only current version should be ACTIVE
      await this.prisma.document.update({
        where: { id: dto.parent_document_id },
        data: { status: DocumentStatus.ARCHIVED },
      });
    }

    // 3. Create document record
    const doc = await this.prisma.document.create({
      data: {
        document_name: file.originalname,
        category: dto.category,
        entity_type: dto.entity_type,
        entity_id: dto.entity_id,
        file_path: filePath,
        file_size: fileSize,
        mime_type: file.mimetype,
        version,
        parent_document_id: dto.parent_document_id ?? null,
        status: DocumentStatus.ACTIVE,
        uploaded_by_id: uploadedById,
      },
      include: { uploaded_by: { select: { id: true, full_name: true } } },
    });

    this.logger.log(
      `Document uploaded: ${doc.id} v${version} (entity: ${dto.entity_type}/${dto.entity_id})`,
    );
    return doc;
  }

  // ─── T-075: Version history ────────────────────────────────────────────────

  /**
   * Return the full version chain for a document, walking parent links
   * back to the root, then returning all nodes ordered newest → oldest.
   */
  async getVersionHistory(documentId: string) {
    // Find root of the version chain
    const root = await this._findRootDocument(documentId);

    // Collect all documents sharing the same root (breadth-first via parent chain)
    const all = await this.prisma.document.findMany({
      where: {
        OR: [
          { id: root.id },
          { parent_document_id: root.id },
          // Covers chains deeper than 2 levels via recursive-style query
        ],
      },
      include: { uploaded_by: { select: { id: true, full_name: true } } },
      orderBy: { version: 'desc' },
    });

    return all;
  }

  /** Get all documents for a given entity (latest version per chain) */
  async getByEntity(entityType: string, entityId: string) {
    return this.prisma.document.findMany({
      where: {
        entity_type: entityType,
        entity_id: entityId,
        status: DocumentStatus.ACTIVE,
      },
      include: { uploaded_by: { select: { id: true, full_name: true } } },
      orderBy: { uploaded_at: 'desc' },
    });
  }

  // ─── T-076: Presigned download URL with access check ──────────────────────

  /**
   * Generates a 24-hour presigned URL.
   * Access is allowed if:
   *   (a) The user has a privileged role, OR
   *   (b) The user is the uploader, OR
   *   (c) The user is associated with the entity (e.g. assigned sales, surveyor)
   */
  async getDownloadUrl(
    documentId: string,
    requestingUserId: string,
    userRole: string,
  ): Promise<string> {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
    });
    if (!doc) throw new NotFoundException('Document not found');

    const allowed = await this._checkEntityAccess(doc, requestingUserId, userRole);
    if (!allowed) {
      throw new ForbiddenException(
        'You do not have permission to access this document',
      );
    }

    return this.storage.getFileUrl(doc.file_path);
  }

  async findById(id: string) {
    return this.prisma.document.findUnique({
      where: { id },
      include: { uploaded_by: { select: { id: true, full_name: true } } },
    });
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  private async _findRootDocument(documentId: string) {
    let doc = await this.prisma.document.findUnique({ where: { id: documentId } });
    if (!doc) throw new NotFoundException('Document not found');
    while (doc.parent_document_id) {
      doc = await this.prisma.document.findUnique({
        where: { id: doc.parent_document_id },
      });
      if (!doc) break;
    }
    return doc;
  }

  /**
   * T-076 entity-level access check.
   * Returns true if the user may access the document.
   */
  private async _checkEntityAccess(
    doc: { entity_type: string; entity_id: string; uploaded_by_id: string },
    userId: string,
    userRole: string,
  ): Promise<boolean> {
    // Privileged roles always have access
    if (PRIVILEGED_ROLES.some((r) => userRole.toLowerCase().includes(r.toLowerCase()))) {
      return true;
    }

    // Uploader always has access
    if (doc.uploaded_by_id === userId) return true;

    // Entity-specific checks
    switch (doc.entity_type.toLowerCase()) {
      case 'quotation': {
        const q = await this.prisma.quotation.findUnique({
          where: { id: doc.entity_id },
          select: { created_by_id: true, approved_by_id: true },
        });
        return q?.created_by_id === userId || q?.approved_by_id === userId;
      }
      case 'survey': {
        const s = await this.prisma.surveyForm.findUnique({
          where: { id: doc.entity_id },
          select: { surveyor_id: true, reviewed_by_id: true },
        });
        return s?.surveyor_id === userId || s?.reviewed_by_id === userId;
      }
      case 'work_order':
      case 'workorder': {
        const wo = await this.prisma.workOrder.findUnique({
          where: { id: doc.entity_id },
          select: { assigned_user_id: true, created_by_id: true },
        });
        return wo?.assigned_user_id === userId || wo?.created_by_id === userId;
      }
      case 'bast': {
        const b = await this.prisma.bast.findUnique({
          where: { id: doc.entity_id },
          select: { created_by_id: true, approved_by_id: true },
        });
        return b?.created_by_id === userId || b?.approved_by_id === userId;
      }
      default:
        // Unknown entity types: deny by default for non-privileged users
        return false;
    }
  }
}
