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
var QuotationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuotationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const storage_service_1 = require("../../providers/storage/storage.service");
const puppeteer = __importStar(require("puppeteer"));
const handlebars = __importStar(require("handlebars"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const client_1 = require("@prisma/client");
const notification_service_1 = require("../notification/notification.service");
let QuotationService = QuotationService_1 = class QuotationService {
    prisma;
    storageService;
    notificationService;
    logger = new common_1.Logger(QuotationService_1.name);
    constructor(prisma, storageService, notificationService) {
        this.prisma = prisma;
        this.storageService = storageService;
        this.notificationService = notificationService;
    }
    async create(dto, userId) {
        const opportunity = await this.prisma.opportunity.findUnique({
            where: { id: dto.opportunity_id },
            include: { customer: true },
        });
        if (!opportunity) {
            throw new common_1.NotFoundException('Opportunity not found');
        }
        const quotationNumber = await this.generateQuotationNumber();
        return this.prisma.quotation.create({
            data: {
                quotation_number: quotationNumber,
                opportunity_id: dto.opportunity_id,
                customer_id: opportunity.customer_id,
                package_id: dto.package_id,
                monthly_fee: dto.monthly_fee,
                setup_fee: dto.setup_fee,
                discount_percent: dto.discount_percent,
                valid_until: new Date(dto.valid_until),
                terms_notes: dto.terms_notes,
                created_by_id: userId,
                status: 'DRAFT',
            },
        });
    }
    async findAll(filters) {
        return this.prisma.quotation.findMany({
            where: {
                customer_id: filters.customer_id,
                opportunity_id: filters.opportunity_id,
            },
            include: {
                customer: true,
                package: true,
                created_by: {
                    select: { id: true, full_name: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });
    }
    async generateQuotationNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const prefix = `QUO-${year}${month}`;
        const count = await this.prisma.quotation.count({
            where: {
                quotation_number: {
                    startsWith: prefix,
                },
            },
        });
        const nextId = (count + 1).toString().padStart(4, '0');
        return `${prefix}-${nextId}`;
    }
    async generatePdf(quotationId) {
        const quotation = await this.prisma.quotation.findUnique({
            where: { id: quotationId },
            include: {
                customer: true,
                package: true,
                opportunity: true,
                created_by: true,
            },
        });
        if (!quotation) {
            throw new common_1.NotFoundException('Quotation not found');
        }
        const templateData = {
            quotation_number: quotation.quotation_number,
            date: new Date(quotation.created_at).toLocaleDateString('id-ID'),
            company_name: quotation.customer.company_name || quotation.customer.individual_name,
            customer_address: quotation.customer.address,
            pic_name: quotation.customer.individual_name || 'N/A',
            sales_name: quotation.created_by.full_name,
            valid_until: new Date(quotation.valid_until).toLocaleDateString('id-ID'),
            package_name: quotation.package.name,
            monthly_fee: this.formatCurrency(Number(quotation.monthly_fee)),
            setup_fee: this.formatCurrency(Number(quotation.setup_fee)),
            subtotal: this.formatCurrency(Number(quotation.monthly_fee) + Number(quotation.setup_fee)),
            discount: Number(quotation.discount_percent) > 0,
            discount_percent: quotation.discount_percent,
            discount_amount: this.formatCurrency((Number(quotation.monthly_fee) + Number(quotation.setup_fee)) * (Number(quotation.discount_percent) / 100)),
            total: this.formatCurrency((Number(quotation.monthly_fee) + Number(quotation.setup_fee)) * (1 - Number(quotation.discount_percent) / 100)),
            terms_notes: quotation.terms_notes || 'Standard terms apply.',
        };
        const templatePath = path.join(__dirname, 'templates', 'quotation.hbs');
        const templateHtml = fs.readFileSync(templatePath, 'utf8');
        const template = handlebars.compile(templateHtml);
        const html = template(templateData);
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
        const page = await browser.newPage();
        await page.setContent(html);
        const pdfBuffer = await page.pdf({
            format: 'A4',
            margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
        });
        await browser.close();
        const uploadResult = await this.storageService.uploadFile(`QUO-${quotation.quotation_number}.pdf`, Buffer.from(pdfBuffer), 'application/pdf', 'quotations');
        const document = await this.prisma.document.create({
            data: {
                document_name: `Quotation ${quotation.quotation_number}`,
                category: client_1.DocumentCategory.QUOTATION,
                entity_type: 'Quotation',
                entity_id: quotation.id,
                file_path: uploadResult.filePath,
                file_size: uploadResult.fileSize,
                mime_type: 'application/pdf',
                uploaded_by_id: quotation.created_by_id,
            },
        });
        await this.prisma.quotation.update({
            where: { id: quotation.id },
            data: { document_id: document.id },
        });
        return {
            document_id: document.id,
            file_path: uploadResult.filePath,
        };
    }
    async submitForApproval(id) {
        const quotation = await this.prisma.quotation.findUnique({ where: { id } });
        if (!quotation)
            throw new common_1.NotFoundException('Quotation not found');
        if (quotation.status !== 'DRAFT')
            throw new Error('Only DRAFT quotations can be submitted for approval');
        return this.prisma.quotation.update({
            where: { id },
            data: { status: 'PENDING_APPROVAL' },
        });
    }
    async approve(id, approverId, notes) {
        const quotation = await this.prisma.quotation.findUnique({ where: { id } });
        if (!quotation)
            throw new common_1.NotFoundException('Quotation not found');
        if (quotation.status !== 'PENDING_APPROVAL')
            throw new Error('Only PENDING_APPROVAL quotations can be approved');
        const updated = await this.prisma.quotation.update({
            where: { id },
            data: {
                status: 'APPROVED',
                approved_by_id: approverId,
                approved_at: new Date(),
                status_notes: notes,
            },
        });
        await this.notificationService.notifyQuotationStatus(id, 'APPROVED', notes);
        return updated;
    }
    async reject(id, approverId, notes) {
        if (!notes)
            throw new Error('Rejection notes are mandatory');
        const quotation = await this.prisma.quotation.findUnique({ where: { id } });
        if (!quotation)
            throw new common_1.NotFoundException('Quotation not found');
        if (quotation.status !== 'PENDING_APPROVAL')
            throw new Error('Only PENDING_APPROVAL quotations can be rejected');
        const updated = await this.prisma.quotation.update({
            where: { id },
            data: {
                status: 'REJECTED',
                approved_by_id: approverId,
                approved_at: new Date(),
                status_notes: notes,
            },
        });
        await this.notificationService.notifyQuotationStatus(id, 'REJECTED', notes);
        return updated;
    }
    formatCurrency(value) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value);
    }
};
exports.QuotationService = QuotationService;
exports.QuotationService = QuotationService = QuotationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        storage_service_1.StorageService,
        notification_service_1.NotificationService])
], QuotationService);
//# sourceMappingURL=quotation.service.js.map