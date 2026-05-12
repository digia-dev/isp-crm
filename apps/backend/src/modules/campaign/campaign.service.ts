import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { CampaignStatus, CampaignChannel } from '@prisma/client';
import { Parser } from 'json2csv';

@Injectable()
export class CampaignService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCampaignDto, userId: string) {
    return this.prisma.campaign.create({
      data: {
        name: dto.name,
        objective: dto.objective,
        target_audience: dto.target_audience,
        start_date: dto.start_date ? new Date(dto.start_date) : null,
        end_date: dto.end_date ? new Date(dto.end_date) : null,
        budget: dto.budget,
        channel: dto.channel as CampaignChannel,
        status: dto.status as CampaignStatus,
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

  async findOne(id: string) {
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
      throw new NotFoundException('Campaign not found');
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
      { label: 'Start Date', value: (row: any) => row.start_date ? row.start_date.toISOString().split('T')[0] : '-' },
      { label: 'End Date', value: (row: any) => row.end_date ? row.end_date.toISOString().split('T')[0] : '-' },
      { label: 'Budget', value: 'budget' },
      { label: 'Leads Generated', value: '_count.opportunities' },
      { label: 'Created By', value: 'created_by.full_name' },
    ];

    const parser = new Parser({ fields });
    return parser.parse(campaigns);
  }

  async update(id: string, dto: Partial<CreateCampaignDto>) {
    const campaign = await this.prisma.campaign.findUnique({ where: { id } });
    if (!campaign) throw new NotFoundException('Campaign not found');

    return this.prisma.campaign.update({
      where: { id },
      data: {
        ...dto,
        start_date: dto.start_date ? new Date(dto.start_date) : undefined,
        end_date: dto.end_date ? new Date(dto.end_date) : undefined,
        channel: dto.channel as CampaignChannel,
        status: dto.status as CampaignStatus,
      },
    });
  }

  async remove(id: string) {
    const campaign = await this.prisma.campaign.findUnique({ where: { id } });
    if (!campaign) throw new NotFoundException('Campaign not found');

    return this.prisma.campaign.delete({ where: { id } });
  }
}
