import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const UpdateCustomerSchema = z.object({
  customer_type: z.enum(['B2B', 'B2C']).optional(),
  company_name: z.string().max(200).optional(),
  individual_name: z.string().max(200).optional(),
  npwp: z.string().max(30).optional(),
  ktp_number: z.string().max(20).optional(),
  email: z.string().email().max(150).optional(),
  phone: z.string().max(20).optional(),
  address: z.string().optional(),
  province: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  village: z.string().max(100).optional(),
  postal_code: z.string().max(10).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  status: z.enum(['PROSPECT', 'ACTIVE', 'SUSPENDED', 'CHURN']).optional(),
  source: z.string().max(100).optional(),
  assigned_sales_id: z.string().uuid().optional(),
});

export class UpdateCustomerDto extends createZodDto(UpdateCustomerSchema) {}
