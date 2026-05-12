import { 
  Controller, 
  Post, 
  Body, 
  Get, 
  Param, 
  Patch, 
  UseGuards, 
  UseInterceptors, 
  UploadedFiles 
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { SurveyService } from './survey.service';
import { ScheduleSurveyDto } from './dto/schedule-survey.dto';
import { SubmitSurveyDto } from './dto/submit-survey.dto';
import { UpdateFeasibilityDto } from './dto/update-feasibility.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('v1/surveys')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SurveyController {
  constructor(private readonly surveyService: SurveyService) {}

  @Post('schedule')
  @Permissions('survey:create')
  async schedule(@Body() dto: ScheduleSurveyDto) {
    const data = await this.surveyService.schedule(dto);
    return {
      success: true,
      message: 'Survey scheduled successfully',
      data,
    };
  }

  @Post(':id/submit')
  @Permissions('survey:update')
  @UseInterceptors(FilesInterceptor('photos', 5, {
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  }))
  async submit(
    @Param('id') id: string,
    @Body() dto: SubmitSurveyDto,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    const data = await this.surveyService.submit(id, dto, files);
    return {
      success: true,
      message: 'Survey submitted successfully',
      data,
    };
  }

  @Get(':id')
  @Permissions('survey:read')
  async findOne(@Param('id') id: string) {
    const data = await this.surveyService.findOne(id);
    return {
      success: true,
      message: 'Survey retrieved successfully',
      data,
    };
  }

  @Post(':id/approve')
  @Permissions('survey:approve')
  async approve(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body('notes') notes?: string
  ) {
    const data = await this.surveyService.approve(id, user.id, notes);
    return {
      success: true,
      message: 'Survey approved and Work Order generated',
      data,
    };
  }

  @Post(':id/reject')
  @Permissions('survey:approve')
  async reject(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body('notes') notes: string
  ) {
    const data = await this.surveyService.reject(id, user.id, notes);
    return {
      success: true,
      message: 'Survey rejected',
      data,
    };
  }

  @Patch(':id/feasibility')
  @Permissions('survey:update')
  async updateFeasibility(@Param('id') id: string, @Body() dto: UpdateFeasibilityDto) {
    const data = await this.surveyService.updateFeasibility(id, dto);
    return {
      success: true,
      message: 'Survey feasibility updated successfully',
      data,
    };
  }
}
