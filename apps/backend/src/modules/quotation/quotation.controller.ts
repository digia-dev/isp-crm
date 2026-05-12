import { Controller, Post, Get, Param, Body, UseGuards, Res, Patch, Query } from '@nestjs/common';
import { QuotationService } from './quotation.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ApproveQuotationDto, RejectQuotationDto } from './dto/approval.dto';
import { CreateQuotationDto } from './dto/create-quotation.dto';

@Controller('quotations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QuotationController {
  constructor(private readonly quotationService: QuotationService) {}

  @Post()
  @Permissions('quotation:create')
  async create(
    @Body() dto: CreateQuotationDto,
    @CurrentUser() user: any,
  ) {
    const quotation = await this.quotationService.create(dto, user.id);
    return {
      success: true,
      message: 'Quotation created successfully',
      data: quotation,
    };
  }

  @Get()
  @Permissions('quotation:read')
  async findAll(
    @Query('customer_id') customer_id?: string,
    @Query('opportunity_id') opportunity_id?: string,
  ) {
    const quotations = await this.quotationService.findAll({ customer_id, opportunity_id });
    return {
      success: true,
      message: 'Quotations retrieved successfully',
      data: quotations,
    };
  }

  @Post(':id/generate')
  @Permissions('quotation:generate')
  async generatePdf(@Param('id') id: string) {
    const result = await this.quotationService.generatePdf(id);
    return {
      success: true,
      message: 'Quotation PDF generated and stored successfully',
      data: result,
    };
  }

  @Patch(':id/submit')
  @Permissions('quotation:update')
  async submit(@Param('id') id: string) {
    const quotation = await this.quotationService.submitForApproval(id);
    return {
      success: true,
      message: 'Quotation submitted for approval',
      data: quotation,
    };
  }

  @Patch(':id/approve')
  @Permissions('quotation:approve')
  async approve(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: ApproveQuotationDto,
  ) {
    const quotation = await this.quotationService.approve(id, user.id, dto.notes);
    return {
      success: true,
      message: 'Quotation approved',
      data: quotation,
    };
  }

  @Patch(':id/reject')
  @Permissions('quotation:approve')
  async reject(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: RejectQuotationDto,
  ) {
    const quotation = await this.quotationService.reject(id, user.id, dto.notes);
    return {
      success: true,
      message: 'Quotation rejected',
      data: quotation,
    };
  }
}
