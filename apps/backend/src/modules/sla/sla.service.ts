import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateSlaRuleDto, UpdateSlaRuleDto } from './dto/sla-rule.dto';
import { TicketPriority } from '@prisma/client';

@Injectable()
export class SlaService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.slaRule.findMany({ orderBy: { priority: 'asc' } });
  }

  async findByPriority(priority: TicketPriority) {
    return this.prisma.slaRule.findUnique({ where: { priority } });
  }

  async create(dto: CreateSlaRuleDto) {
    const existing = await this.prisma.slaRule.findUnique({
      where: { priority: dto.priority },
    });
    if (existing) {
      throw new ConflictException(
        `SLA rule for priority ${dto.priority} already exists`,
      );
    }
    return this.prisma.slaRule.create({ data: dto });
  }

  async update(id: string, dto: UpdateSlaRuleDto) {
    await this.findById(id);
    return this.prisma.slaRule.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.slaRule.delete({ where: { id } });
  }

  /** Compute SLA due timestamps from a given start time and priority. */
  async computeDueDates(priority: TicketPriority, startAt: Date) {
    const rule = await this.findByPriority(priority);
    if (!rule) return { response_due_at: null, resolution_due_at: null };

    const response_due_at = new Date(
      startAt.getTime() + rule.response_time_minutes * 60_000,
    );
    const resolution_due_at = new Date(
      startAt.getTime() + rule.resolution_time_minutes * 60_000,
    );
    return { response_due_at, resolution_due_at, sla_rule_id: rule.id };
  }

  private async findById(id: string) {
    const rule = await this.prisma.slaRule.findUnique({ where: { id } });
    if (!rule) throw new NotFoundException(`SLA rule ${id} not found`);
    return rule;
  }
}
