import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Post()
  @Permissions('*')
  async create(@Body() createSettingDto: CreateSettingDto) {
    const data = await this.settingsService.create(createSettingDto);
    return {
      success: true,
      message: 'Setting created successfully',
      data,
    };
  }

  @Get()
  @Permissions('*')
  async findAll(@Query('public') isPublic: string) {
    const isPublicOnly = isPublic === 'true';
    const data = await this.settingsService.findAll(isPublicOnly);
    return {
      success: true,
      message: 'Settings retrieved successfully',
      data,
      meta: { total: data.length, page: 1 }
    };
  }

  @Get(':key')
  @Permissions('*')
  async findOne(@Param('key') key: string) {
    const data = await this.settingsService.findOne(key);
    return {
      success: true,
      message: 'Setting retrieved successfully',
      data,
    };
  }

  @Patch(':key')
  @Permissions('*')
  async update(@Param('key') key: string, @Body() updateSettingDto: UpdateSettingDto) {
    const data = await this.settingsService.update(key, updateSettingDto);
    return {
      success: true,
      message: 'Setting updated successfully',
      data,
    };
  }

  @Delete(':key')
  @Permissions('*')
  async remove(@Param('key') key: string) {
    const data = await this.settingsService.remove(key);
    return {
      success: true,
      message: 'Setting deleted successfully',
      data,
    };
  }
}
