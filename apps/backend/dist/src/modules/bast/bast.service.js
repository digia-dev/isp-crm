"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BastService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const storage_service_1 = require("../../providers/storage/storage.service");
const notification_service_1 = require("../notification/notification.service");
const dayjs_1 = __importDefault(require("dayjs"));
const puppeteer = __importStar(require("puppeteer"));
const handlebars = __importStar(require("handlebars"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let BastService = class BastService {
    prisma;
    storageService;
    notificationService;
    constructor(prisma, storageService, notificationService) {
        this.prisma = prisma;
        this.storageService = storageService;
        this.notificationService = notificationService;
    }
    async createDraft(woId, creatorId) {
        const wo = await this.prisma.workOrder.findUnique({
            where: { id: woId },
            include: {
                customer: true,
                opportunity: true,
                package: true,
            },
        });
        if (!wo)
            throw new common_1.NotFoundException('Work Order not found');
        if (wo.status !== 'DONE')
            throw new common_1.BadRequestException('Work Order must be DONE to create BAST');
        const existingBast = await this.prisma.bast.findFirst({
            where: { work_order_id: woId },
        });
        if (existingBast)
            return existingBast;
        const bastNumber = `BAST-${(0, dayjs_1.default)().format('YYYYMM')}-${Math.floor(1000 + Math.random() * 9000)}`;
        return this.prisma.bast.create({
            data: {
                bast_number: bastNumber,
                work_order_id: woId,
                customer_id: wo.customer_id,
                package_id: wo.package_id,
                installation_date: wo.actual_end,
                status: 'DRAFT',
                created_by_id: creatorId,
            },
        });
    }
    async updateTechnicalDetails(id, data) {
        const bast = await this.findOne(id);
        if (bast.status !== 'DRAFT' && bast.status !== 'REVISION') {
            throw new common_1.BadRequestException('Technical details can only be updated in DRAFT or REVISION status');
        }
        return this.prisma.bast.update({
            where: { id },
            data: {
                ip_address: data.ip_address,
                speed_test_down: data.speed_test_down,
                speed_test_up: data.speed_test_up,
                test_result_notes: data.test_result_notes,
            },
        });
    }
    async submitForReview(id) {
        const bast = await this.findOne(id);
        if (bast.status !== 'DRAFT' && bast.status !== 'REVISION') {
            throw new common_1.BadRequestException('Can only submit DRAFT or REVISION BAST');
        }
        if (!bast.ip_address || !bast.speed_test_down || !bast.speed_test_up) {
            throw new common_1.BadRequestException('Technical details (IP Address, Speed Test) must be completed before submission');
        }
        const updatedBast = await this.prisma.bast.update({
            where: { id },
            data: { status: 'PENDING_REVIEW' },
        });
        await this.notificationService.notifyBastReview(id);
        return updatedBast;
    }
    async approve(id, approverId) {
        const bast = await this.findOne(id);
        if (bast.status !== 'PENDING_REVIEW') {
            throw new common_1.BadRequestException('Can only approve BAST in PENDING_REVIEW');
        }
        return this.prisma.bast.update({
            where: { id },
            data: {
                status: 'APPROVED',
                approved_by_id: approverId,
                approved_at: new Date(),
            },
        });
    }
    async reject(id, approverId, notes) {
        const bast = await this.findOne(id);
        if (bast.status !== 'PENDING_REVIEW') {
            throw new common_1.BadRequestException('Can only reject BAST in PENDING_REVIEW');
        }
        return this.prisma.bast.update({
            where: { id },
            data: {
                status: 'REVISION',
                test_result_notes: (bast.test_result_notes || '') + `\n\nRevision Notes: ${notes}`,
            },
        });
    }
    async saveSignature(id, type, signatureBase64, userId) {
        const bast = await this.findOne(id);
        if (bast.status !== 'APPROVED' && bast.status !== 'SIGNED') {
            throw new common_1.BadRequestException('BAST must be APPROVED before signing');
        }
        const buffer = Buffer.from(signatureBase64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
        const fileName = `SIG-${type}-${id}.png`;
        const uploadResult = await this.storageService.uploadFile(fileName, buffer, 'image/png', 'signatures');
        const doc = await this.prisma.document.create({
            data: {
                document_name: `Signature ${type} - ${bast.bast_number}`,
                category: 'SIGNATURE',
                entity_type: 'Bast',
                entity_id: id,
                file_path: uploadResult.filePath,
                file_size: uploadResult.fileSize,
                mime_type: 'image/png',
                uploaded_by_id: userId,
            },
        });
        const updateData = {};
        if (type === 'CUSTOMER') {
            updateData.customer_signature_id = doc.id;
            updateData.customer_signature_at = new Date();
        }
        else {
            updateData.company_signature_id = doc.id;
            updateData.company_signature_at = new Date();
            updateData.company_signature_by_id = userId;
        }
        const updatedBast = await this.prisma.bast.update({
            where: { id },
            data: updateData,
            include: {
                customer_signature: true,
                company_signature: true,
            }
        });
        if (updatedBast.customer_signature_id && updatedBast.company_signature_id) {
            await this.prisma.bast.update({
                where: { id },
                data: { status: 'SIGNED' }
            });
        }
        return updatedBast;
    }
    async complete(id, userId) {
        const bast = await this.findOne(id);
        if (bast.status !== 'SIGNED') {
            throw new common_1.BadRequestException('BAST must be SIGNED before completion');
        }
        const updatedBast = await this.prisma.bast.update({
            where: { id },
            data: { status: 'COMPLETED' },
        });
        await this.prisma.customer.update({
            where: { id: bast.customer_id },
            data: { status: 'ACTIVE' },
        });
        await this.prisma.auditLog.create({
            data: {
                user_id: userId,
                action: 'ACTIVATE_CUSTOMER',
                entity: 'Customer',
                new_value: { status: 'ACTIVE', bast_id: id },
            },
        });
        await this.notificationService.notifyCustomerActivation(bast.customer_id, id);
        await this.generatePdf(id);
        return updatedBast;
    }
    async generatePdf(bastId) {
        const bast = await this.prisma.bast.findUnique({
            where: { id: bastId },
            include: {
                customer: true,
                package: true,
                work_order: true,
                customer_signature: true,
                company_signature: true,
                company_signature_by: true,
            },
        });
        if (!bast)
            throw new common_1.NotFoundException('BAST not found');
        const getBase64Image = async (filePath) => {
            if (!filePath)
                return null;
            try {
                const stream = await this.storageService['minioClient'].getObject(this.storageService['bucketName'], filePath);
                return new Promise((resolve, reject) => {
                    const chunks = [];
                    stream.on('data', (chunk) => chunks.push(chunk));
                    stream.on('end', () => resolve(`data:image/png;base64,${Buffer.concat(chunks).toString('base64')}`));
                    stream.on('error', reject);
                });
            }
            catch (e) {
                return null;
            }
        };
        const templateData = {
            bast_number: bast.bast_number,
            date: (0, dayjs_1.default)(bast.installation_date || bast.created_at).format('DD MMMM YYYY'),
            customer_name: bast.customer.company_name || bast.customer.individual_name,
            customer_address: bast.customer.address,
            package_name: bast.package?.name || '-',
            installation_date: (0, dayjs_1.default)(bast.installation_date || bast.created_at).format('DD/MM/YYYY HH:mm'),
            ip_address: bast.ip_address || '-',
            speed_down: bast.speed_test_down?.toString() || '-',
            speed_up: bast.speed_test_up?.toString() || '-',
            notes: bast.test_result_notes || '-',
            company_pic: bast.company_signature_by?.full_name || 'Teknisi ISP',
            customer_signature_date: bast.customer_signature_at ? (0, dayjs_1.default)(bast.customer_signature_at).format('DD/MM/YYYY HH:mm') : '',
            company_signature_date: bast.company_signature_at ? (0, dayjs_1.default)(bast.company_signature_at).format('DD/MM/YYYY HH:mm') : '',
            customer_signature: await getBase64Image(bast.customer_signature?.file_path),
            company_signature: await getBase64Image(bast.company_signature?.file_path),
        };
        const templatePath = path.join(__dirname, 'templates', 'bast.hbs');
        const templateHtml = fs.readFileSync(templatePath, 'utf8');
        const template = handlebars.compile(templateHtml);
        const html = template(templateData);
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        const pdfBuffer = await page.pdf({
            format: 'A4',
            margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
        });
        await browser.close();
        const uploadResult = await this.storageService.uploadFile(`BAST-${bast.bast_number}.pdf`, Buffer.from(pdfBuffer), 'application/pdf', 'basts');
        const document = await this.prisma.document.create({
            data: {
                document_name: `BAST Final - ${bast.bast_number}`,
                category: 'BAST',
                entity_type: 'Bast',
                entity_id: bast.id,
                file_path: uploadResult.filePath,
                file_size: uploadResult.fileSize,
                mime_type: 'application/pdf',
                uploaded_by_id: bast.created_by_id,
            },
        });
        await this.prisma.bast.update({
            where: { id: bast.id },
            data: { document_id: document.id },
        });
        return { document_id: document.id, file_path: uploadResult.filePath };
    }
    async findAll() {
        return this.prisma.bast.findMany({
            include: {
                customer: { select: { company_name: true, individual_name: true } },
                work_order: { select: { wo_number: true } },
            },
            orderBy: { created_at: 'desc' },
        });
    }
    async findOne(id) {
        const bast = await this.prisma.bast.findUnique({
            where: { id },
            include: {
                customer: true,
                work_order: true,
                package: true,
                company_signature_by: true,
                approved_by: true,
                document: true,
            },
        });
        if (!bast)
            throw new common_1.NotFoundException('BAST not found');
        return bast;
    }
};
exports.BastService = BastService;
exports.BastService = BastService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        storage_service_1.StorageService,
        notification_service_1.NotificationService])
], BastService);
//# sourceMappingURL=bast.service.js.map