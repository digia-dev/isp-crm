import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateOpportunitySchema = z.object({
  customer_id: z.string().uuid(),
  title: z.string().max(200),
  package_id: z.string().uuid().optional(),
  estimated_value: z.number().min(0),
  probability: z.number().min(0).max(100).optional().default(0),
  close_date_target: z.string().datetime().optional(),
  source: z.string().max(100).optional(),
  sales_id: z.string().uuid(),
  campaign_id: z.string().uuid().optional(),
  notes: z.string().optional(),
});

export class CreateOpportunityDto extends createZodDto(CreateOpportunitySchema) {}
