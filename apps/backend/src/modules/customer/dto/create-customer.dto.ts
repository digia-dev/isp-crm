import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateCustomerSchema = z.object({
  customer_type: z.enum(['B2B', 'B2C']),
  company_name: z.string().max(200).optional(),
  individual_name: z.string().max(200).optional(),
  npwp: z.string().max(30).optional(),
  ktp_number: z.string().max(20).optional(),
  email: z.string().email().max(150),
  phone: z.string().max(20),
  address: z.string(),
  province: z.string().max(100),
  city: z.string().max(100),
  district: z.string().max(100),
  village: z.string().max(100),
  postal_code: z.string().max(10),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  source: z.string().max(100).optional(),
  assigned_sales_id: z.string().uuid(),
}).refine((data) => {
  if (data.customer_type === 'B2B' && !data.company_name) return false;
  if (data.customer_type === 'B2C' && !data.individual_name) return false;
  return true;
}, {
  message: "company_name is required for B2B, individual_name is required for B2C",
  path: ["company_name", "individual_name"],
});

export class CreateCustomerDto extends createZodDto(CreateCustomerSchema) {}
