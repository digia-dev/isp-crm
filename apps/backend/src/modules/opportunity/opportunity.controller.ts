import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  Query, 
  UseGuards 
} from '@nestjs/common';
import { OpportunityService } from './opportunity.service';
import { CreateOpportunityDto } from './dto/create-opportunity.dto';
import { UpdateOpportunityDto } from './dto/update-opportunity.dto';
import { UpdateOpportunityStageDto } from './dto/update-opportunity-stage.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { OpportunityStage } from '@prisma/client';

@Controller('v1/opportunities')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OpportunityController {
  constructor(private readonly opportunityService: OpportunityService) {}

  @Get('analytics')
  @Permissions('opportunity:read')
  async getAnalytics() {
    const data = await this.opportunityService.getAnalytics();
    return {
      success: true,
      message: 'Pipeline analytics retrieved successfully',
      data,
    };
  }

  @Post()
  @Permissions('opportunity:create')
  async create(@Body() dto: CreateOpportunityDto, @CurrentUser() user: any) {
    const data = await this.opportunityService.create(dto, user.id);
    return {
      success: true,
      message: 'Opportunity created successfully',
      data,
    };
  }

  @Get()
  @Permissions('opportunity:read')
  async findAll(
    @Query('customer_id') customer_id?: string,
    @Query('sales_id') sales_id?: string,
    @Query('stage') stage?: OpportunityStage,
  ) {
    const data = await this.opportunityService.findAll({ customer_id, sales_id, stage });
    return {
      success: true,
      message: 'Opportunities retrieved successfully',
      data,
    };
  }

  @Get(':id')
  @Permissions('opportunity:read')
  async findOne(@Param('id') id: string) {
    const data = await this.opportunityService.findOne(id);
    return {
      success: true,
      message: 'Opportunity details retrieved successfully',
      data,
    };
  }

  @Patch(':id')
  @Permissions('opportunity:update')
  async update(@Param('id') id: string, @Body() dto: UpdateOpportunityDto) {
    const data = await this.opportunityService.update(id, dto);
    return {
      success: true,
      message: 'Opportunity updated successfully',
      data,
    };
  }

  @Patch(':id/stage')
  @Permissions('opportunity:update_stage')
  async updateStage(@Param('id') id: string, @Body() dto: UpdateOpportunityStageDto) {
    const data = await this.opportunityService.updateStage(id, dto);
    return {
      success: true,
      message: 'Opportunity stage updated successfully',
      data,
    };
  }

  @Delete(':id')
  @Permissions('opportunity:delete')
  async remove(@Param('id') id: string) {
    await this.opportunityService.remove(id);
    return {
      success: true,
      message: 'Opportunity deleted successfully',
    };
  }
}
