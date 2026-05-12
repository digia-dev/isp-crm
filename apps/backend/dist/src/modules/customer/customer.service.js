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
exports.CustomerService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const client_1 = require("@prisma/client");
let CustomerService = class CustomerService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto, creatorId) {
        const existing = await this.prisma.customer.findUnique({
            where: { email: dto.email },
        });
        if (existing) {
            throw new common_1.ConflictException('Customer with this email already exists');
        }
        const customerNumber = await this.generateCustomerNumber();
        const { latitude, longitude, ...rest } = dto;
        return this.prisma.customer.create({
            data: {
                ...rest,
                customer_number: customerNumber,
                created_by: creatorId,
                latitude: latitude ? new client_1.Prisma.Decimal(latitude) : null,
                longitude: longitude ? new client_1.Prisma.Decimal(longitude) : null,
            },
        });
    }
    async findAll(query) {
        const page = Number(query.page) || 1;
        const perPage = Number(query.per_page) || 20;
        const skip = (page - 1) * perPage;
        const where = {
            deleted_at: null,
        };
        if (query.status) {
            where.status = query.status;
        }
        if (query.search) {
            where.OR = [
                { company_name: { contains: query.search, mode: 'insensitive' } },
                { individual_name: { contains: query.search, mode: 'insensitive' } },
                { email: { contains: query.search, mode: 'insensitive' } },
                { customer_number: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [data, total] = await Promise.all([
            this.prisma.customer.findMany({
                where,
                skip,
                take: perPage,
                orderBy: { created_at: 'desc' },
                include: {
                    assigned_sales: {
                        select: { id: true, full_name: true, email: true },
                    },
                },
            }),
            this.prisma.customer.count({ where }),
        ]);
        return {
            data,
            meta: {
                total,
                page,
                per_page: perPage,
                total_pages: Math.ceil(total / perPage),
            },
        };
    }
    async findOne(id) {
        const customer = await this.prisma.customer.findFirst({
            where: { id, deleted_at: null },
            include: {
                assigned_sales: {
                    select: { id: true, full_name: true, email: true },
                },
                contact_persons: true,
            },
        });
        if (!customer) {
            throw new common_1.NotFoundException('Customer not found');
        }
        return customer;
    }
    async update(id, dto) {
        const customer = await this.findOne(id);
        if (dto.email && dto.email !== customer.email) {
            const existing = await this.prisma.customer.findUnique({
                where: { email: dto.email },
            });
            if (existing) {
                throw new common_1.ConflictException('Customer with this email already exists');
            }
        }
        const { latitude, longitude, ...rest } = dto;
        return this.prisma.customer.update({
            where: { id },
            data: {
                ...rest,
                latitude: latitude !== undefined ? (latitude ? new client_1.Prisma.Decimal(latitude) : null) : undefined,
                longitude: longitude !== undefined ? (longitude ? new client_1.Prisma.Decimal(longitude) : null) : undefined,
            },
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.customer.update({
            where: { id },
            data: { deleted_at: new Date() },
        });
    }
    async createContact(customerId, dto) {
        await this.findOne(customerId);
        if (dto.is_primary) {
            await this.unsetPrimaryContacts(customerId);
        }
        return this.prisma.contactPerson.create({
            data: {
                ...dto,
                customer_id: customerId,
            },
        });
    }
    async findAllContacts(customerId) {
        await this.findOne(customerId);
        return this.prisma.contactPerson.findMany({
            where: { customer_id: customerId },
            orderBy: { is_primary: 'desc' },
        });
    }
    async updateContact(id, dto) {
        const contact = await this.prisma.contactPerson.findUnique({
            where: { id },
        });
        if (!contact) {
            throw new common_1.NotFoundException('Contact person not found');
        }
        if (dto.is_primary) {
            await this.unsetPrimaryContacts(contact.customer_id);
        }
        return this.prisma.contactPerson.update({
            where: { id },
            data: dto,
        });
    }
    async removeContact(id) {
        const contact = await this.prisma.contactPerson.findUnique({
            where: { id },
        });
        if (!contact) {
            throw new common_1.NotFoundException('Contact person not found');
        }
        return this.prisma.contactPerson.delete({
            where: { id },
        });
    }
    async unsetPrimaryContacts(customerId) {
        await this.prisma.contactPerson.updateMany({
            where: { customer_id: customerId, is_primary: true },
            data: { is_primary: false },
        });
    }
    async generateCustomerNumber() {
        const date = new Date();
        const yearMonth = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        const count = await this.prisma.customer.count({
            where: {
                customer_number: {
                    startsWith: `CUST-${yearMonth}`,
                },
            },
        });
        const nextId = (count + 1).toString().padStart(4, '0');
        return `CUST-${yearMonth}-${nextId}`;
    }
};
exports.CustomerService = CustomerService;
exports.CustomerService = CustomerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CustomerService);
//# sourceMappingURL=customer.service.js.map