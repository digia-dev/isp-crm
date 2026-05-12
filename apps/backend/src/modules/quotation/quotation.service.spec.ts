import { Test, TestingModule } from '@nestjs/testing';
import { QuotationService } from './quotation.service';
import { PrismaService } from '../../database/prisma.service';
import { StorageService } from '../../providers/storage/storage.service';
import { NotificationService } from '../notification/notification.service';
import { NotFoundException } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import * as fs from 'fs';

jest.mock('puppeteer', () => ({
  launch: jest.fn().mockResolvedValue({
    newPage: jest.fn().mockResolvedValue({
      setContent: jest.fn(),
      pdf: jest.fn().mockResolvedValue(Buffer.from('pdf-content')),
    }),
    close: jest.fn(),
  }),
}));
jest.mock('fs');

describe('QuotationService', () => {
  let service: QuotationService;
  let prisma: PrismaService;
  let storage: StorageService;
  let notification: NotificationService;

  const mockPrisma = {
    quotation: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
      findMany: jest.fn(),
    },
    opportunity: {
      findUnique: jest.fn(),
    },
    document: {
      create: jest.fn(),
    },
  };

  const mockStorage = {
    uploadFile: jest.fn(),
  };

  const mockNotification = {
    notifyQuotationStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuotationService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: StorageService, useValue: mockStorage },
        { provide: NotificationService, useValue: mockNotification },
      ],
    }).compile();

    service = module.get<QuotationService>(QuotationService);
    prisma = module.get<PrismaService>(PrismaService);
    storage = module.get<StorageService>(StorageService);
    notification = module.get<NotificationService>(NotificationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a quotation successfully', async () => {
      const dto = {
        opportunity_id: 'opp-1',
        package_id: 'pkg-1',
        monthly_fee: 100000,
        setup_fee: 50000,
        discount_percent: 10,
        valid_until: new Date().toISOString(),
      };

      mockPrisma.opportunity.findUnique.mockResolvedValue({
        id: 'opp-1',
        customer_id: 'cust-1',
      });
      mockPrisma.quotation.count.mockResolvedValue(0);
      mockPrisma.quotation.create.mockResolvedValue({ id: 'quo-1', ...dto });

      const result = await service.create(dto, 'user-1');

      expect(result.id).toBe('quo-1');
      expect(mockPrisma.quotation.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if opportunity does not exist', async () => {
      mockPrisma.opportunity.findUnique.mockResolvedValue(null);
      await expect(service.create({} as any, 'user-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('generatePdf', () => {
    it('should generate and store PDF successfully', async () => {
      const mockQuotation = {
        id: 'quo-1',
        quotation_number: 'QUO-001',
        created_at: new Date(),
        valid_until: new Date(),
        monthly_fee: 100000,
        setup_fee: 50000,
        discount_percent: 0,
        created_by_id: 'user-1',
        customer: { company_name: 'Test Corp', address: 'Addr' },
        package: { name: 'Basic' },
        opportunity: { id: 'opp-1' },
        created_by: { full_name: 'Sales' },
      };

      mockPrisma.quotation.findUnique.mockResolvedValue(mockQuotation);
      (fs.readFileSync as jest.Mock).mockReturnValue('<html>{{quotation_number}}</html>');
      
      mockStorage.uploadFile.mockResolvedValue({ filePath: 'path/to/pdf', fileSize: 123 });
      mockPrisma.document.create.mockResolvedValue({ id: 'doc-1' });

      const result = await service.generatePdf('quo-1');

      expect(result.document_id).toBe('doc-1');
      expect(puppeteer.launch).toHaveBeenCalled();
      expect(mockStorage.uploadFile).toHaveBeenCalled();
      expect(mockPrisma.quotation.update).toHaveBeenCalledWith({
        where: { id: 'quo-1' },
        data: { document_id: 'doc-1' },
      });
    });
  });

  describe('approval workflow', () => {
    it('should approve a quotation and send notification', async () => {
      mockPrisma.quotation.findUnique.mockResolvedValue({ id: 'quo-1', status: 'PENDING_APPROVAL' });
      mockPrisma.quotation.update.mockResolvedValue({ id: 'quo-1', status: 'APPROVED' });

      const result = await service.approve('quo-1', 'admin-1', 'Looks good');

      expect(result.status).toBe('APPROVED');
      expect(notification.notifyQuotationStatus).toHaveBeenCalledWith('quo-1', 'APPROVED', 'Looks good');
    });

    it('should reject a quotation and send notification', async () => {
      mockPrisma.quotation.findUnique.mockResolvedValue({ id: 'quo-1', status: 'PENDING_APPROVAL' });
      mockPrisma.quotation.update.mockResolvedValue({ id: 'quo-1', status: 'REJECTED' });

      const result = await service.reject('quo-1', 'admin-1', 'Too low');

      expect(result.status).toBe('REJECTED');
      expect(notification.notifyQuotationStatus).toHaveBeenCalledWith('quo-1', 'REJECTED', 'Too low');
    });

    it('should throw error if rejection notes are missing', async () => {
      await expect(service.reject('quo-1', 'admin-1', '')).rejects.toThrow('Rejection notes are mandatory');
    });
  });
});
