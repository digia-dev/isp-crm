import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class CustomerService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCustomerDto, creatorId: string) {
    const existing = await this.prisma.customer.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Customer with this email already exists');
    }

    const customerNumber = await this.generateCustomerNumber();

    const { latitude, longitude, ...rest } = dto;

    return this.prisma.customer.create({
      data: {
        ...rest,
        customer_number: customerNumber,
        created_by: creatorId,
        latitude: latitude ? new Prisma.Decimal(latitude) : null,
        longitude: longitude ? new Prisma.Decimal(longitude) : null,
      },
    });
  }

  async findAll(query: {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
  }) {
    const page = Number(query.page) || 1;
    const perPage = Number(query.per_page) || 20;
    const skip = (page - 1) * perPage;

    const where: Prisma.CustomerWhereInput = {
      deleted_at: null,
    };

    if (query.status) {
      where.status = query.status as any;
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

  async findOne(id: string) {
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
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async update(id: string, dto: UpdateCustomerDto) {
    const customer = await this.findOne(id);

    if (dto.email && dto.email !== customer.email) {
      const existing = await this.prisma.customer.findUnique({
        where: { email: dto.email },
      });
      if (existing) {
        throw new ConflictException('Customer with this email already exists');
      }
    }

    const { latitude, longitude, ...rest } = dto;

    return this.prisma.customer.update({
      where: { id },
      data: {
        ...rest,
        latitude: latitude !== undefined ? (latitude ? new Prisma.Decimal(latitude) : null) : undefined,
        longitude: longitude !== undefined ? (longitude ? new Prisma.Decimal(longitude) : null) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.customer.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }

  // --- Contact Person Methods ---

  async createContact(customerId: string, dto: any) {
    await this.findOne(customerId); // Ensure customer exists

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

  async findAllContacts(customerId: string) {
    await this.findOne(customerId);
    return this.prisma.contactPerson.findMany({
      where: { customer_id: customerId },
      orderBy: { is_primary: 'desc' },
    });
  }

  async updateContact(id: string, dto: any) {
    const contact = await this.prisma.contactPerson.findUnique({
      where: { id },
    });

    if (!contact) {
      throw new NotFoundException('Contact person not found');
    }

    if (dto.is_primary) {
      await this.unsetPrimaryContacts(contact.customer_id);
    }

    return this.prisma.contactPerson.update({
      where: { id },
      data: dto,
    });
  }

  async removeContact(id: string) {
    const contact = await this.prisma.contactPerson.findUnique({
      where: { id },
    });

    if (!contact) {
      throw new NotFoundException('Contact person not found');
    }

    return this.prisma.contactPerson.delete({
      where: { id },
    });
  }

  private async unsetPrimaryContacts(customerId: string) {
    await this.prisma.contactPerson.updateMany({
      where: { customer_id: customerId, is_primary: true },
      data: { is_primary: false },
    });
  }

  private async generateCustomerNumber() {
    const date = new Date();
    const yearMonth = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}`;
    
    // Find count of customers created this month to increment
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
}
