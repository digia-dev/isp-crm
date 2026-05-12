"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlaService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
let SlaService = class SlaService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        return this.prisma.slaRule.findMany({ orderBy: { priority: 'asc' } });
    }
    async findByPriority(priority) {
        return this.prisma.slaRule.findUnique({ where: { priority } });
    }
    async create(dto) {
        const existing = await this.prisma.slaRule.findUnique({
            where: { priority: dto.priority },
        });
        if (existing) {
            throw new common_1.ConflictException(`SLA rule for priority ${dto.priority} already exists`);
        }
        return this.prisma.slaRule.create({ data: dto });
    }
    async update(id, dto) {
        await this.findById(id);
        return this.prisma.slaRule.update({ where: { id }, data: dto });
    }
    async remove(id) {
        await this.findById(id);
        return this.prisma.slaRule.delete({ where: { id } });
    }
    async computeDueDates(priority, startAt) {
        const rule = await this.findByPriority(priority);
        if (!rule)
            return { response_due_at: null, resolution_due_at: null };
        const response_due_at = new Date(startAt.getTime() + rule.response_time_minutes * 60_000);
        const resolution_due_at = new Date(startAt.getTime() + rule.resolution_time_minutes * 60_000);
        return { response_due_at, resolution_due_at, sla_rule_id: rule.id };
    }
    async findById(id) {
        const rule = await this.prisma.slaRule.findUnique({ where: { id } });
        if (!rule)
            throw new common_1.NotFoundException(`SLA rule ${id} not found`);
        return rule;
    }
};
exports.SlaService = SlaService;
exports.SlaService = SlaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SlaService);
//# sourceMappingURL=sla.service.js.map