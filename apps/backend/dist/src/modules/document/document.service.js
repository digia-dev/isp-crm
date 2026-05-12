"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var DocumentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const storage_service_1 = require("../../providers/storage/storage.service");
const client_1 = require("@prisma/client");
const PRIVILEGED_ROLES = ['Admin', 'Manager', 'Director'];
let DocumentService = DocumentService_1 = class DocumentService {
    prisma;
    storage;
    logger = new common_1.Logger(DocumentService_1.name);
    constructor(prisma, storage) {
        this.prisma = prisma;
        this.storage = storage;
    }
    async upload(file, dto, uploadedById) {
        const { filePath, fileSize } = await this.storage.uploadFile(file.originalname, file.buffer, file.mimetype, dto.category.toLowerCase());
        let version = 1;
        if (dto.parent_document_id) {
            const parent = await this.prisma.document.findUnique({
                where: { id: dto.parent_document_id },
                select: { version: true },
            });
            if (!parent)
                throw new common_1.NotFoundException('Parent document not found');
            version = parent.version + 1;
            await this.prisma.document.update({
                where: { id: dto.parent_document_id },
                data: { status: client_1.DocumentStatus.ARCHIVED },
            });
        }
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
                status: client_1.DocumentStatus.ACTIVE,
                uploaded_by_id: uploadedById,
            },
            include: { uploaded_by: { select: { id: true, full_name: true } } },
        });
        this.logger.log(`Document uploaded: ${doc.id} v${version} (entity: ${dto.entity_type}/${dto.entity_id})`);
        return doc;
    }
    async getVersionHistory(documentId) {
        const root = await this._findRootDocument(documentId);
        const all = await this.prisma.document.findMany({
            where: {
                OR: [
                    { id: root.id },
                    { parent_document_id: root.id },
                ],
            },
            include: { uploaded_by: { select: { id: true, full_name: true } } },
            orderBy: { version: 'desc' },
        });
        return all;
    }
    async getByEntity(entityType, entityId) {
        return this.prisma.document.findMany({
            where: {
                entity_type: entityType,
                entity_id: entityId,
                status: client_1.DocumentStatus.ACTIVE,
            },
            include: { uploaded_by: { select: { id: true, full_name: true } } },
            orderBy: { uploaded_at: 'desc' },
        });
    }
    async getDownloadUrl(documentId, requestingUserId, userRole) {
        const doc = await this.prisma.document.findUnique({
            where: { id: documentId },
        });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        const allowed = await this._checkEntityAccess(doc, requestingUserId, userRole);
        if (!allowed) {
            throw new common_1.ForbiddenException('You do not have permission to access this document');
        }
        return this.storage.getFileUrl(doc.file_path);
    }
    async findById(id) {
        return this.prisma.document.findUnique({
            where: { id },
            include: { uploaded_by: { select: { id: true, full_name: true } } },
        });
    }
    async _findRootDocument(documentId) {
        let doc = await this.prisma.document.findUnique({ where: { id: documentId } });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        while (doc.parent_document_id) {
            doc = await this.prisma.document.findUnique({
                where: { id: doc.parent_document_id },
            });
            if (!doc)
                break;
        }
        return doc;
    }
    async _checkEntityAccess(doc, userId, userRole) {
        if (PRIVILEGED_ROLES.some((r) => userRole.toLowerCase().includes(r.toLowerCase()))) {
            return true;
        }
        if (doc.uploaded_by_id === userId)
            return true;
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
                return false;
        }
    }
};
exports.DocumentService = DocumentService;
exports.DocumentService = DocumentService = DocumentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        storage_service_1.StorageService])
], DocumentService);
//# sourceMappingURL=document.service.js.map