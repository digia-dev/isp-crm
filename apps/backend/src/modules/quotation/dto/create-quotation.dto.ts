import { createZodDto } from 'nestjs-zod';
import { z } from 'nestjs-zod/z';

export const CreateQuotationSchema = z.object({
  opportunity_id: z.string().uuid(),
  package_id: z.string().uuid(),
  monthly_fee: z.number().positive(),
  setup_fee: z.number().nonnegative(),
  discount_percent: z.number().min(0).max(100).default(0),
  valid_until: z.string().datetime(),
  terms_notes: z.string().optional(),
});

export class CreateQuotationDto extends createZodDto(CreateQuotationSchema) {}
