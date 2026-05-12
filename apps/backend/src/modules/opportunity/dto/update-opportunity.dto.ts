import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const UpdateOpportunitySchema = z.object({
  title: z.string().max(200).optional(),
  package_id: z.string().uuid().optional(),
  estimated_value: z.number().min(0).optional(),
  probability: z.number().min(0).max(100).optional(),
  close_date_target: z.string().datetime().optional(),
  source: z.string().max(100).optional(),
  sales_id: z.string().uuid().optional(),
  loss_reason: z.string().optional(),
  notes: z.string().optional(),
});

export class UpdateOpportunityDto extends createZodDto(UpdateOpportunitySchema) {}
