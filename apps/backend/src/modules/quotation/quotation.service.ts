import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { StorageService } from '../../providers/storage/storage.service';
import * as puppeteer from 'puppeteer';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';
import { DocumentCategory } from '@prisma/client';

import { CreateQuotationDto } from './dto/create-quotation.dto';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class QuotationService {
  private readonly logger = new Logger(QuotationService.name);

  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
    private notificationService: NotificationService,
  ) {}

  async create(dto: CreateQuotationDto, userId: string) {
    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id: dto.opportunity_id },
      include: { customer: true },
    });

    if (!opportunity) {
      throw new NotFoundException('Opportunity not found');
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

  async findAll(filters: { customer_id?: string; opportunity_id?: string }) {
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

  private async generateQuotationNumber() {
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

  async generatePdf(quotationId: string) {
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
      throw new NotFoundException('Quotation not found');
    }

    // Prepare data for template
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

    // Load and compile template
    const templatePath = path.join(__dirname, 'templates', 'quotation.hbs');
    const templateHtml = fs.readFileSync(templatePath, 'utf8');
    const template = handlebars.compile(templateHtml);
    const html = template(templateData);

    // Generate PDF with Puppeteer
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

    // Upload to MinIO
    const uploadResult = await this.storageService.uploadFile(
      `QUO-${quotation.quotation_number}.pdf`,
      Buffer.from(pdfBuffer),
      'application/pdf',
      'quotations',
    );

    // Create Document record
    const document = await this.prisma.document.create({
      data: {
        document_name: `Quotation ${quotation.quotation_number}`,
        category: DocumentCategory.QUOTATION,
        entity_type: 'Quotation',
        entity_id: quotation.id,
        file_path: uploadResult.filePath,
        file_size: uploadResult.fileSize,
        mime_type: 'application/pdf',
        uploaded_by_id: quotation.created_by_id,
      },
    });

    // Link Document to Quotation
    await this.prisma.quotation.update({
      where: { id: quotation.id },
      data: { document_id: document.id },
    });

    return {
      document_id: document.id,
      file_path: uploadResult.filePath,
    };
  }

  async submitForApproval(id: string) {
    const quotation = await this.prisma.quotation.findUnique({ where: { id } });
    if (!quotation) throw new NotFoundException('Quotation not found');
    if (quotation.status !== 'DRAFT') throw new Error('Only DRAFT quotations can be submitted for approval');

    return this.prisma.quotation.update({
      where: { id },
      data: { status: 'PENDING_APPROVAL' },
    });
  }

  async approve(id: string, approverId: string, notes?: string) {
    const quotation = await this.prisma.quotation.findUnique({ where: { id } });
    if (!quotation) throw new NotFoundException('Quotation not found');
    if (quotation.status !== 'PENDING_APPROVAL') throw new Error('Only PENDING_APPROVAL quotations can be approved');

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

  async reject(id: string, approverId: string, notes: string) {
    if (!notes) throw new Error('Rejection notes are mandatory');
    
    const quotation = await this.prisma.quotation.findUnique({ where: { id } });
    if (!quotation) throw new NotFoundException('Quotation not found');
    if (quotation.status !== 'PENDING_APPROVAL') throw new Error('Only PENDING_APPROVAL quotations can be rejected');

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

  private formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  }
}
