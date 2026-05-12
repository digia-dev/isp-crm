import { Controller, Get, Post, Body, Param, Patch, UseGuards } from '@nestjs/common';
import { BastService } from './bast.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('v1/basts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BastController {
  constructor(private readonly bastService: BastService) {}

  @Post('from-wo/:woId')
  @Permissions('bast:create')
  async createFromWo(@Param('woId') woId: string, @CurrentUser() user: any) {
    const data = await this.bastService.createDraft(woId, user.id);
    return {
      success: true,
      message: 'BAST draft created successfully',
      data,
    };
  }

  @Patch(':id/submit')
  @Permissions('bast:update')
  async submit(@Param('id') id: string) {
    const data = await this.bastService.submitForReview(id);
    return { success: true, message: 'BAST submitted for review', data };
  }

  @Patch(':id/technical-details')
  @Permissions('bast:update')
  async updateTechnicalDetails(
    @Param('id') id: string,
    @Body() body: { ip_address: string; speed_test_down: number; speed_test_up: number; test_result_notes?: string }
  ) {
    const data = await this.bastService.updateTechnicalDetails(id, body);
    return { success: true, message: 'Technical details updated', data };
  }

  @Patch(':id/approve')
  @Permissions('bast:approve')
  async approve(@Param('id') id: string, @CurrentUser() user: any) {
    const data = await this.bastService.approve(id, user.id);
    return { success: true, message: 'BAST approved', data };
  }

  @Patch(':id/reject')
  @Permissions('bast:approve')
  async reject(@Param('id') id: string, @CurrentUser() user: any, @Body('notes') notes: string) {
    const data = await this.bastService.reject(id, user.id, notes);
    return { success: true, message: 'BAST rejected for revision', data };
  }

  @Post(':id/signature')
  @Permissions('bast:update')
  async saveSignature(
    @Param('id') id: string,
    @Body('type') type: 'CUSTOMER' | 'COMPANY',
    @Body('signature') signature: string,
    @CurrentUser() user: any,
  ) {
    const data = await this.bastService.saveSignature(id, type, signature, user.id);
    return { success: true, message: 'Signature saved successfully', data };
  }

  @Patch(':id/complete')
  @Permissions('bast:update')
  async complete(@Param('id') id: string, @CurrentUser() user: any) {
    const data = await this.bastService.complete(id, user.id);
    return { success: true, message: 'BAST completed and Customer activated', data };
  }

  @Get()
  @Permissions('bast:read')
  async findAll() {
    const data = await this.bastService.findAll();
    return {
      success: true,
      message: 'BASTs retrieved successfully',
      data,
    };
  }

  @Get(':id')
  @Permissions('bast:read')
  async findOne(@Param('id') id: string) {
    const data = await this.bastService.findOne(id);
    return {
      success: true,
      message: 'BAST retrieved successfully',
      data,
    };
  }
}
