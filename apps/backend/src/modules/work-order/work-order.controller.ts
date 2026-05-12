import { Controller, Get, Post, Body, Param, Patch, UseGuards } from '@nestjs/common';
import { WorkOrderService } from './work-order.service';
import { CreateWorkOrderDto } from './dto/create-work-order.dto';
import { AssignWorkOrderDto } from './dto/assign-work-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('v1/work-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WorkOrderController {
  constructor(private readonly workOrderService: WorkOrderService) {}

  @Post()
  @Permissions('work-order:create')
  async create(@Body() dto: CreateWorkOrderDto, @CurrentUser() user: any) {
    const data = await this.workOrderService.create(dto, user.id);
    return {
      success: true,
      message: 'Work Order created successfully',
      data,
    };
  }

  @Patch(':id/status')
  @Permissions('work-order:update')
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    const data = await this.workOrderService.updateStatus(id, status);
    return {
      success: true,
      message: 'Work Order status updated successfully',
      data,
    };
  }

  @Patch(':id/assign')
  @Permissions('work-order:assign')
  async assign(@Param('id') id: string, @Body() dto: AssignWorkOrderDto) {
    const data = await this.workOrderService.assign(id, dto);
    return {
      success: true,
      message: 'Work Order assigned successfully',
      data,
    };
  }

  @Patch(':id/checklist/:itemId')
  @Permissions('work-order:update')
  async updateChecklist(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Body('is_checked') isChecked: boolean,
    @Body('notes') notes?: string,
  ) {
    const data = await this.workOrderService.updateChecklist(id, itemId, isChecked, notes);
    return {
      success: true,
      message: 'Checklist item updated successfully',
      data,
    };
  }

  @Post(':id/complete')
  @Permissions('work-order:update')
  async complete(@Param('id') id: string, @CurrentUser() user: any) {
    const data = await this.workOrderService.complete(id, user.id);
    return {
      success: true,
      message: 'Work Order completed successfully',
      data,
    };
  }

  @Get()
  @Permissions('work-order:read')
  async findAll() {
    const data = await this.workOrderService.findAll();
    return {
      success: true,
      message: 'Work Orders retrieved successfully',
      data,
    };
  }

  @Get(':id')
  @Permissions('work-order:read')
  async findOne(@Param('id') id: string) {
    const data = await this.workOrderService.findOne(id);
    return {
      success: true,
      message: 'Work Order retrieved successfully',
      data,
    };
  }
}
