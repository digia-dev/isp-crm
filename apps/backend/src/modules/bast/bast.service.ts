import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { StorageService } from '../../providers/storage/storage.service';
import { NotificationService } from '../notification/notification.service';
import { BastStatus } from '@prisma/client';
import dayjs from 'dayjs';
import * as puppeteer from 'puppeteer';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class BastService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
    private notificationService: NotificationService,
  ) {}

  async createDraft(woId: string, creatorId: string) {
    const wo = await this.prisma.workOrder.findUnique({
      where: { id: woId },
      include: {
        customer: true,
        opportunity: true,
        package: true,
      },
    });

    if (!wo) throw new NotFoundException('Work Order not found');
    if (wo.status !== 'DONE') throw new BadRequestException('Work Order must be DONE to create BAST');

    // Check if BAST already exists for this WO
    const existingBast = await this.prisma.bast.findFirst({
      where: { work_order_id: woId },
    });
    if (existingBast) return existingBast;

    const bastNumber = `BAST-${dayjs().format('YYYYMM')}-${Math.floor(1000 + Math.random() * 9000)}`;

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

  async updateTechnicalDetails(id: string, data: { ip_address: string; speed_test_down: number; speed_test_up: number; test_result_notes?: string }) {
    const bast = await this.findOne(id);
    if (bast.status !== 'DRAFT' && bast.status !== 'REVISION') {
      throw new BadRequestException('Technical details can only be updated in DRAFT or REVISION status');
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

  async submitForReview(id: string) {
    const bast = await this.findOne(id);
    if (bast.status !== 'DRAFT' && bast.status !== 'REVISION') {
      throw new BadRequestException('Can only submit DRAFT or REVISION BAST');
    }

    if (!bast.ip_address || !bast.speed_test_down || !bast.speed_test_up) {
      throw new BadRequestException('Technical details (IP Address, Speed Test) must be completed before submission');
    }

    const updatedBast = await this.prisma.bast.update({
      where: { id },
      data: { status: 'PENDING_REVIEW' },
    });

    await this.notificationService.notifyBastReview(id);
    return updatedBast;
  }

  async approve(id: string, approverId: string) {
    const bast = await this.findOne(id);
    if (bast.status !== 'PENDING_REVIEW') {
      throw new BadRequestException('Can only approve BAST in PENDING_REVIEW');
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

  async reject(id: string, approverId: string, notes: string) {
    const bast = await this.findOne(id);
    if (bast.status !== 'PENDING_REVIEW') {
      throw new BadRequestException('Can only reject BAST in PENDING_REVIEW');
    }

    return this.prisma.bast.update({
      where: { id },
      data: {
        status: 'REVISION',
        test_result_notes: (bast.test_result_notes || '') + `\n\nRevision Notes: ${notes}`,
      },
    });
  }

  async saveSignature(id: string, type: 'CUSTOMER' | 'COMPANY', signatureBase64: string, userId: string) {
    const bast = await this.findOne(id);
    
    if (bast.status !== 'APPROVED' && bast.status !== 'SIGNED') {
       throw new BadRequestException('BAST must be APPROVED before signing');
    }

    const buffer = Buffer.from(signatureBase64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    
    const fileName = `SIG-${type}-${id}.png`;
    const uploadResult = await this.storageService.uploadFile(
      fileName,
      buffer,
      'image/png',
      'signatures',
    );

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

    const updateData: any = {};
    if (type === 'CUSTOMER') {
      updateData.customer_signature_id = doc.id;
      updateData.customer_signature_at = new Date();
    } else {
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

  async complete(id: string, userId: string) {
    const bast = await this.findOne(id);
    if (bast.status !== 'SIGNED') {
      throw new BadRequestException('BAST must be SIGNED before completion');
    }

    const updatedBast = await this.prisma.bast.update({
      where: { id },
      data: { status: 'COMPLETED' },
    });

    // T-057: Activate Customer
    await this.prisma.customer.update({
      where: { id: bast.customer_id },
      data: { status: 'ACTIVE' },
    });

    // Create Audit Log
    await this.prisma.auditLog.create({
      data: {
        user_id: userId,
        action: 'ACTIVATE_CUSTOMER',
        entity: 'Customer',
        new_value: { status: 'ACTIVE', bast_id: id },
      },
    });

    // T-059: Notify Customer
    await this.notificationService.notifyCustomerActivation(bast.customer_id, id);

    await this.generatePdf(id);
    return updatedBast;
  }

  async generatePdf(bastId: string) {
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

    if (!bast) throw new NotFoundException('BAST not found');

    const getBase64Image = async (filePath: string) => {
      if (!filePath) return null;
      try {
        const stream = await this.storageService['minioClient'].getObject(this.storageService['bucketName'], filePath);
        return new Promise<string>((resolve, reject) => {
          const chunks: any[] = [];
          stream.on('data', (chunk: any) => chunks.push(chunk));
          stream.on('end', () => resolve(`data:image/png;base64,${Buffer.concat(chunks).toString('base64')}`));
          stream.on('error', reject);
        });
      } catch (e) {
        return null;
      }
    };

    const templateData = {
      bast_number: bast.bast_number,
      date: dayjs(bast.installation_date || bast.created_at).format('DD MMMM YYYY'),
      customer_name: bast.customer.company_name || bast.customer.individual_name,
      customer_address: bast.customer.address,
      package_name: bast.package?.name || '-',
      installation_date: dayjs(bast.installation_date || bast.created_at).format('DD/MM/YYYY HH:mm'),
      ip_address: bast.ip_address || '-',
      speed_down: bast.speed_test_down?.toString() || '-',
      speed_up: bast.speed_test_up?.toString() || '-',
      notes: bast.test_result_notes || '-',
      company_pic: bast.company_signature_by?.full_name || 'Teknisi ISP',
      customer_signature_date: bast.customer_signature_at ? dayjs(bast.customer_signature_at).format('DD/MM/YYYY HH:mm') : '',
      company_signature_date: bast.company_signature_at ? dayjs(bast.company_signature_at).format('DD/MM/YYYY HH:mm') : '',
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

    const uploadResult = await this.storageService.uploadFile(
      `BAST-${bast.bast_number}.pdf`,
      Buffer.from(pdfBuffer),
      'application/pdf',
      'basts',
    );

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

  async findOne(id: string) {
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
    if (!bast) throw new NotFoundException('BAST not found');
    return bast;
  }
}
