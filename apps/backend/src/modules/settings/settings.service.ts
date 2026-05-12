import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async create(createSettingDto: CreateSettingDto) {
    return this.prisma.setting.create({
      data: createSettingDto,
    });
  }

  async findAll(isPublicOnly: boolean = false) {
    const where = isPublicOnly ? { is_public: true } : {};
    return this.prisma.setting.findMany({ where });
  }

  async findOne(key: string) {
    const setting = await this.prisma.setting.findUnique({
      where: { key },
    });
    if (!setting) {
      throw new NotFoundException(`Setting with key ${key} not found`);
    }
    return setting;
  }

  async update(key: string, updateSettingDto: UpdateSettingDto) {
    await this.findOne(key);

    return this.prisma.setting.update({
      where: { key },
      data: updateSettingDto,
    });
  }

  async remove(key: string) {
    await this.findOne(key);
    
    return this.prisma.setting.delete({
      where: { key },
    });
  }
}
