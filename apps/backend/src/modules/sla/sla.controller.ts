import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { SlaService } from './sla.service';
import { CreateSlaRuleDto, UpdateSlaRuleDto } from './dto/sla-rule.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('v1/sla-rules')
export class SlaController {
  constructor(private readonly slaService: SlaService) {}

  @Get()
  findAll() {
    return this.slaService.findAll();
  }

  /** Admin/Manager-only: create a new SLA rule. */
  @Post()
  @Roles('Admin', 'Manager')
  create(@Body() dto: CreateSlaRuleDto) {
    return this.slaService.create(dto);
  }

  @Patch(':id')
  @Roles('Admin', 'Manager')
  update(@Param('id') id: string, @Body() dto: UpdateSlaRuleDto) {
    return this.slaService.update(id, dto);
  }

  @Delete(':id')
  @Roles('Admin')
  remove(@Param('id') id: string) {
    return this.slaService.remove(id);
  }
}
