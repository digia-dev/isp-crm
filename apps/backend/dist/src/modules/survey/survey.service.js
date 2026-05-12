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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SurveyService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const storage_service_1 = require("../../providers/storage/storage.service");
const notification_service_1 = require("../notification/notification.service");
const dayjs_1 = __importDefault(require("dayjs"));
let SurveyService = class SurveyService {
    prisma;
    storage;
    notification;
    constructor(prisma, storage, notification) {
        this.prisma = prisma;
        this.storage = storage;
        this.notification = notification;
    }
    async submit(id, dto, files) {
        const survey = await this.prisma.surveyForm.findUnique({ where: { id } });
        if (!survey)
            throw new common_1.NotFoundException('Survey not found');
        if (survey.status === 'SUBMITTED' || survey.status === 'APPROVED') {
            throw new common_1.BadRequestException('Survey already submitted or approved');
        }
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
    async schedule(dto) {
        const opportunity = await this.prisma.opportunity.findUnique({
            where: { id: dto.opportunity_id },
        });
        if (!opportunity)
            throw new common_1.NotFoundException('Opportunity not found');
        const surveyNumber = `SRV-${(0, dayjs_1.default)().format('YYYYMM')}-${Math.floor(1000 + Math.random() * 9000)}`;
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
    async updateFeasibility(id, dto) {
        const survey = await this.prisma.surveyForm.findUnique({
            where: { id },
        });
        if (!survey) {
            throw new common_1.NotFoundException('Survey not found');
        }
        return this.prisma.surveyForm.update({
            where: { id },
            data: {
                feasibility: dto.feasibility,
                technical_notes: dto.technical_notes,
                reviewer_notes: dto.reviewer_notes,
                updated_at: new Date(),
            },
        });
    }
    async findOne(id) {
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
            throw new common_1.NotFoundException('Survey not found');
        }
        return survey;
    }
    async approve(id, userId, notes) {
        const survey = await this.prisma.surveyForm.findUnique({
            where: { id },
            include: { opportunity: true },
        });
        if (!survey)
            throw new common_1.NotFoundException('Survey not found');
        if (survey.status !== 'SUBMITTED') {
            throw new common_1.BadRequestException('Only submitted surveys can be approved');
        }
        if (survey.feasibility === 'NOT_FEASIBLE') {
            throw new common_1.BadRequestException('Cannot approve a non-feasible survey');
        }
        const result = await this.prisma.$transaction(async (tx) => {
            const updatedSurvey = await tx.surveyForm.update({
                where: { id },
                data: {
                    status: 'APPROVED',
                    reviewed_by_id: userId,
                    reviewed_at: new Date(),
                    reviewer_notes: notes,
                },
            });
            const woNumber = `WO-${(0, dayjs_1.default)().format('YYYY-MM')}-${Math.floor(1000 + Math.random() * 9000)}`;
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
    async reject(id, userId, notes) {
        if (!notes)
            throw new common_1.BadRequestException('Rejection notes are required');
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
};
exports.SurveyService = SurveyService;
exports.SurveyService = SurveyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        storage_service_1.StorageService,
        notification_service_1.NotificationService])
], SurveyService);
//# sourceMappingURL=survey.service.js.map