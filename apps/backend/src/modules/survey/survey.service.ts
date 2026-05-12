import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { UpdateFeasibilityDto } from './dto/update-feasibility.dto';
import { ScheduleSurveyDto } from './dto/schedule-survey.dto';
import { SubmitSurveyDto } from './dto/submit-survey.dto';
import { FeasibilityStatus } from '@prisma/client';
import { StorageService } from '../../providers/storage/storage.service';
import { NotificationService } from '../notification/notification.service';
import dayjs from 'dayjs';

@Injectable()
export class SurveyService {
  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
    private notification: NotificationService,
  ) {}

  async submit(id: string, dto: SubmitSurveyDto, files: Express.Multer.File[]) {
    const survey = await this.prisma.surveyForm.findUnique({ where: { id } });
    if (!survey) throw new NotFoundException('Survey not found');
    if (survey.status === 'SUBMITTED' || survey.status === 'APPROVED') {
      throw new BadRequestException('Survey already submitted or approved');
    }

    // Process files
    const uploadedDocs = [];
    for (const file of files) {
      const upload = await this.storage.uploadFile(file, 'surveys');
      const doc = await this.prisma.document.create({
        data: {
          document_name: file.originalname,
          category: 'SURVEY',
          entity_type: 'SurveyForm',
          entity_id: id,
          file_path: upload.filePath,
          file_size: upload.fileSize,
          mime_type: file.mimetype,
          uploaded_by_id: survey.surveyor_id,
        },
      });
      uploadedDocs.push(doc);
    }

    return this.prisma.surveyForm.update({
      where: { id },
      data: {
        ...dto,
        status: 'SUBMITTED',
        actual_date: new Date(),
      },
    });
  }

  async schedule(dto: ScheduleSurveyDto) {
    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id: dto.opportunity_id },
    });
    if (!opportunity) throw new NotFoundException('Opportunity not found');

    const surveyNumber = `SRV-${dayjs().format('YYYYMM')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const survey = await this.prisma.surveyForm.create({
      data: {
        survey_number: surveyNumber,
        opportunity_id: dto.opportunity_id,
        customer_id: opportunity.customer_id,
        surveyor_id: dto.surveyor_id,
        scheduled_date: new Date(dto.scheduled_date),
        location_address: dto.location_address,
        status: 'SCHEDULED',
      },
    });

    await this.notification.notifySurveyScheduled(survey.id);

    return survey;
  }

  async updateFeasibility(id: string, dto: UpdateFeasibilityDto) {
    const survey = await this.prisma.surveyForm.findUnique({
      where: { id },
    });

    if (!survey) {
      throw new NotFoundException('Survey not found');
    }

    return this.prisma.surveyForm.update({
      where: { id },
      data: {
        feasibility: dto.feasibility as FeasibilityStatus,
        technical_notes: dto.technical_notes,
        reviewer_notes: dto.reviewer_notes,
        updated_at: new Date(),
      },
    });
  }

  async findOne(id: string) {
    const survey = await this.prisma.surveyForm.findUnique({
      where: { id },
      include: {
        opportunity: true,
        customer: true,
        surveyor: {
          select: {
            id: true,
            full_name: true,
          },
        },
      },
    });

    if (!survey) {
      throw new NotFoundException('Survey not found');
    }

    return survey;
  }

  async approve(id: string, userId: string, notes?: string) {
    const survey = await this.prisma.surveyForm.findUnique({
      where: { id },
      include: { opportunity: true },
    });

    if (!survey) throw new NotFoundException('Survey not found');
    if (survey.status !== 'SUBMITTED') {
      throw new BadRequestException('Only submitted surveys can be approved');
    }

    if (survey.feasibility === 'NOT_FEASIBLE') {
      throw new BadRequestException('Cannot approve a non-feasible survey');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Update survey status
      const updatedSurvey = await tx.surveyForm.update({
        where: { id },
        data: {
          status: 'APPROVED',
          reviewed_by_id: userId,
          reviewed_at: new Date(),
          reviewer_notes: notes,
        },
      });

      // 2. Auto-generate Work Order (T-043)
      const woNumber = `WO-${dayjs().format('YYYY-MM')}-${Math.floor(1000 + Math.random() * 9000)}`;
      await tx.workOrder.create({
        data: {
          wo_number: woNumber,
          opportunity_id: survey.opportunity_id,
          customer_id: survey.customer_id,
          survey_id: id,
          type: 'INSTALLATION',
          status: 'DRAFT',
          priority: 'NORMAL',
          package_id: survey.opportunity.package_id,
          location_address: survey.location_address,
          work_description: `Installation for opportunity ${survey.opportunity.opportunity_number}`,
          created_by_id: userId,
        },
      });

      return updatedSurvey;
    });

    await this.notification.notifySurveyStatus(id, 'APPROVED', notes);

    return result;
  }

  async reject(id: string, userId: string, notes: string) {
    if (!notes) throw new BadRequestException('Rejection notes are required');

    const survey = await this.prisma.surveyForm.update({
      where: { id },
      data: {
        status: 'REJECTED',
        reviewed_by_id: userId,
        reviewed_at: new Date(),
        reviewer_notes: notes,
      },
    });

    await this.notification.notifySurveyStatus(id, 'REJECTED', notes);

    return survey;
  }
}
