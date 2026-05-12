import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Res, Header } from '@nestjs/common';
import { Response } from 'express';
import { CampaignService } from './campaign.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('campaigns')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CampaignController {
  constructor(private readonly campaignService: CampaignService) {}

  @Post()
  @Permissions('campaign:create')
  async create(@Body() dto: CreateCampaignDto, @CurrentUser() user: any) {
    const campaign = await this.campaignService.create(dto, user.id);
    return {
      success: true,
      message: 'Campaign created successfully',
      data: campaign,
    };
  }

  @Get()
  @Permissions('campaign:read')
  async findAll() {
    const campaigns = await this.campaignService.findAll();
    return {
      success: true,
      message: 'Campaigns retrieved successfully',
      data: campaigns,
    };
  }

  @Get('export')
  @Permissions('campaign:read')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="campaign-report.csv"')
  async export(@Res() res: Response) {
    const csv = await this.campaignService.exportToCsv();
    return res.send(csv);
  }

  @Get(':id')
  @Permissions('campaign:read')
  async findOne(@Param('id') id: string) {
    const campaign = await this.campaignService.findOne(id);
    return {
      success: true,
      message: 'Campaign retrieved successfully',
      data: campaign,
    };
  }

  @Patch(':id')
  @Permissions('campaign:update')
  async update(@Param('id') id: string, @Body() dto: Partial<CreateCampaignDto>) {
    const campaign = await this.campaignService.update(id, dto);
    return {
      success: true,
      message: 'Campaign updated successfully',
      data: campaign,
    };
  }

  @Delete(':id')
  @Permissions('campaign:delete')
  async remove(@Param('id') id: string) {
    await this.campaignService.remove(id);
    return {
      success: true,
      message: 'Campaign deleted successfully',
    };
  }
}
