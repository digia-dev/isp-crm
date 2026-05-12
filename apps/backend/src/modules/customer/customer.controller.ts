import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('customers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @Permissions('customer:create')
  async create(@Body() createCustomerDto: CreateCustomerDto, @CurrentUser() user: any) {
    const data = await this.customerService.create(createCustomerDto, user.id);
    return {
      success: true,
      message: 'Customer created successfully',
      data,
    };
  }

  @Get()
  @Permissions('customer:read')
  async findAll(
    @Query('page') page?: number,
    @Query('per_page') per_page?: number,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    const result = await this.customerService.findAll({ page, per_page, search, status });
    return {
      success: true,
      message: 'Customers retrieved successfully',
      ...result,
    };
  }

  @Get(':id')
  @Permissions('customer:read')
  async findOne(@Param('id') id: string) {
    const data = await this.customerService.findOne(id);
    return {
      success: true,
      message: 'Customer retrieved successfully',
      data,
    };
  }

  @Patch(':id')
  @Permissions('customer:update')
  async update(@Param('id') id: string, @Body() updateCustomerDto: UpdateCustomerDto) {
    const data = await this.customerService.update(id, updateCustomerDto);
    return {
      success: true,
      message: 'Customer updated successfully',
      data,
    };
  }

  @Delete(':id')
  @Permissions('customer:delete')
  async remove(@Param('id') id: string) {
    await this.customerService.remove(id);
    return {
      success: true,
      message: 'Customer deleted successfully',
    };
  }

  // --- Contact Person Endpoints ---

  @Post(':id/contacts')
  @Permissions('customer:update')
  async createContact(@Param('id') id: string, @Body() dto: CreateContactDto) {
    const data = await this.customerService.createContact(id, dto);
    return {
      success: true,
      message: 'Contact person created successfully',
      data,
    };
  }

  @Get(':id/contacts')
  @Permissions('customer:read')
  async findAllContacts(@Param('id') id: string) {
    const data = await this.customerService.findAllContacts(id);
    return {
      success: true,
      message: 'Contact persons retrieved successfully',
      data,
    };
  }

  @Patch(':id/contacts/:contactId')
  @Permissions('customer:update')
  async updateContact(
    @Param('id') id: string,
    @Param('contactId') contactId: string,
    @Body() dto: UpdateContactDto,
  ) {
    const data = await this.customerService.updateContact(contactId, dto);
    return {
      success: true,
      message: 'Contact person updated successfully',
      data,
    };
  }

  @Delete(':id/contacts/:contactId')
  @Permissions('customer:update')
  async removeContact(
    @Param('id') id: string,
    @Param('contactId') contactId: string,
  ) {
    await this.customerService.removeContact(contactId);
    return {
      success: true,
      message: 'Contact person deleted successfully',
    };
  }
}
