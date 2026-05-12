import { Controller, Get, UseGuards, Res } from '@nestjs/common';
import { ReportService } from './report.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Response } from 'express';
import { Parser } from 'json2csv';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('v1/reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('kpi')
  @Roles('Admin', 'Manager', 'Director')
  async getKpiSummary() {
    const data = await this.reportService.getKpiSummary();
    return { success: true, data };
  }

  @Get('sales')
  @Roles('Admin', 'Manager', 'Director', 'Sales')
  async getSalesData() {
    const data = await this.reportService.getSalesPipelineData();
    return { success: true, data };
  }

  @Get('helpdesk')
  @Roles('Admin', 'Manager', 'Director', 'Helpdesk')
  async getHelpdeskData() {
    const data = await this.reportService.getHelpdeskSlaCompliance();
    return { success: true, data };
  }

  @Get('operational')
  @Roles('Admin', 'Manager', 'Director')
  async getOperationalData() {
    const data = await this.reportService.getOperationalMetrics();
    return { success: true, data };
  }

  @Get('export/sales/csv')
  @Roles('Admin', 'Manager', 'Director')
  async exportSalesCsv(@Res() res: Response) {
    const data = await this.reportService.getSalesPipelineData();
    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('sales-pipeline-report.csv');
    return res.send(csv);
  }
}
