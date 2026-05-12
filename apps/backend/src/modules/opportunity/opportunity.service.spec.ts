import { Test, TestingModule } from '@nestjs/testing';
import { OpportunityService } from './opportunity.service';
import { PrismaService } from '../../database/prisma.service';
import { OpportunityStage, QuotationStatus } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

const mockPrisma = {
  opportunity: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
};

describe('OpportunityService', () => {
  let service: OpportunityService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OpportunityService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<OpportunityService>(OpportunityService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validateTransition', () => {
    it('should throw NotFoundException if opportunity does not exist', async () => {
      mockPrisma.opportunity.findUnique.mockResolvedValue(null);
      await expect(service.validateTransition('id', OpportunityStage.PRESALES)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for PRESALES if no primary contact exists', async () => {
      mockPrisma.opportunity.findUnique.mockResolvedValue({
        id: '1',
        stage: OpportunityStage.NEW,
        customer: {
          contact_persons: [{ is_primary: false }],
        },
        quotations: [],
      });

      await expect(service.validateTransition('1', OpportunityStage.PRESALES))
        .rejects.toThrow(BadRequestException);
    });

    it('should allow PRESALES if primary contact exists', async () => {
      mockPrisma.opportunity.findUnique.mockResolvedValue({
        id: '1',
        stage: OpportunityStage.NEW,
        customer: {
          contact_persons: [{ is_primary: true }],
        },
        quotations: [],
      });

      await expect(service.validateTransition('1', OpportunityStage.PRESALES)).resolves.not.toThrow();
    });

    it('should throw BadRequestException for QUOTED if no approved quotation exists', async () => {
      mockPrisma.opportunity.findUnique.mockResolvedValue({
        id: '1',
        stage: OpportunityStage.PRESALES,
        customer: { contact_persons: [{ is_primary: true }] },
        quotations: [{ status: QuotationStatus.DRAFT }],
      });

      await expect(service.validateTransition('1', OpportunityStage.QUOTED))
        .rejects.toThrow(BadRequestException);
    });

    it('should allow QUOTED if approved quotation exists', async () => {
      mockPrisma.opportunity.findUnique.mockResolvedValue({
        id: '1',
        stage: OpportunityStage.PRESALES,
        customer: { contact_persons: [{ is_primary: true }] },
        quotations: [{ status: QuotationStatus.APPROVED }],
      });

      await expect(service.validateTransition('1', OpportunityStage.QUOTED)).resolves.not.toThrow();
    });

    it('should throw BadRequestException for CONFIRMED if no accepted quotation exists', async () => {
      mockPrisma.opportunity.findUnique.mockResolvedValue({
        id: '1',
        stage: OpportunityStage.QUOTED,
        customer: { contact_persons: [{ is_primary: true }] },
        quotations: [{ status: QuotationStatus.SENT }],
      });

      await expect(service.validateTransition('1', OpportunityStage.CONFIRMED))
        .rejects.toThrow(BadRequestException);
    });

    it('should allow CONFIRMED if accepted quotation exists', async () => {
      mockPrisma.opportunity.findUnique.mockResolvedValue({
        id: '1',
        stage: OpportunityStage.QUOTED,
        customer: { contact_persons: [{ is_primary: true }] },
        quotations: [{ status: QuotationStatus.ACCEPTED }],
      });

      await expect(service.validateTransition('1', OpportunityStage.CONFIRMED)).resolves.not.toThrow();
    });
  });

  describe('getAnalytics', () => {
    it('should calculate summary and stage stats correctly', async () => {
      mockPrisma.opportunity.findMany.mockResolvedValue([
        { stage: OpportunityStage.NEW, estimated_value: 1000 },
        { stage: OpportunityStage.SUBSCRIBED, estimated_value: 2000 },
        { stage: OpportunityStage.LOST, estimated_value: 500 },
      ]);

      const result = await service.getAnalytics();

      expect(result.summary.total_count).toBe(3);
      expect(result.summary.total_value).toBe(3500);
      expect(result.summary.won_count).toBe(1);
      expect(result.summary.conversion_rate).toBeCloseTo(33.33, 1);
      
      const newStage = result.stages.find(s => s.stage === OpportunityStage.NEW);
      expect(newStage?.count).toBe(1);
      expect(newStage?.value).toBe(1000);
    });
  });
});
