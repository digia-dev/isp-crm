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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampaignService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const json2csv_1 = require("json2csv");
let CampaignService = class CampaignService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, userId) {
        return this.prisma.campaign.create({
            data: {
                name: dto.name,
                objective: dto.objective,
                target_audience: dto.target_audience,
                start_date: dto.start_date ? new Date(dto.start_date) : null,
                end_date: dto.end_date ? new Date(dto.end_date) : null,
                budget: dto.budget,
                channel: dto.channel,
                status: dto.status,
                content_template: dto.content_template,
                created_by_id: userId,
            },
        });
    }
    async findAll() {
        return this.prisma.campaign.findMany({
            include: {
                created_by: {
                    select: { id: true, full_name: true },
                },
                _count: {
                    select: { opportunities: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });
    }
    async findOne(id) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id },
            include: {
                created_by: {
                    select: { id: true, full_name: true },
                },
                opportunities: {
                    include: {
                        customer: true,
                    },
                },
            },
        });
        if (!campaign) {
            throw new common_1.NotFoundException('Campaign not found');
        }
        return campaign;
    }
    async exportToCsv() {
        const campaigns = await this.prisma.campaign.findMany({
            include: {
                created_by: {
                    select: { full_name: true },
                },
                _count: {
                    select: { opportunities: true },
                },
            },
        });
        const fields = [
            { label: 'Name', value: 'name' },
            { label: 'Channel', value: 'channel' },
            { label: 'Status', value: 'status' },
            { label: 'Start Date', value: (row) => row.start_date ? row.start_date.toISOString().split('T')[0] : '-' },
            { label: 'End Date', value: (row) => row.end_date ? row.end_date.toISOString().split('T')[0] : '-' },
            { label: 'Budget', value: 'budget' },
            { label: 'Leads Generated', value: '_count.opportunities' },
            { label: 'Created By', value: 'created_by.full_name' },
        ];
        const parser = new json2csv_1.Parser({ fields });
        return parser.parse(campaigns);
    }
    async update(id, dto) {
        const campaign = await this.prisma.campaign.findUnique({ where: { id } });
        if (!campaign)
            throw new common_1.NotFoundException('Campaign not found');
        return this.prisma.campaign.update({
            where: { id },
            data: {
                ...dto,
                start_date: dto.start_date ? new Date(dto.start_date) : undefined,
                end_date: dto.end_date ? new Date(dto.end_date) : undefined,
                channel: dto.channel,
                status: dto.status,
            },
        });
    }
    async remove(id) {
        const campaign = await this.prisma.campaign.findUnique({ where: { id } });
        if (!campaign)
            throw new common_1.NotFoundException('Campaign not found');
        return this.prisma.campaign.delete({ where: { id } });
    }
};
exports.CampaignService = CampaignService;
exports.CampaignService = CampaignService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CampaignService);
//# sourceMappingURL=campaign.service.js.map