import { createZodDto } from 'nestjs-zod';
import { z } from 'nestjs-zod/z';

export const CreateCampaignSchema = z.object({
  name: z.string().min(3).max(200),
  objective: z.string().optional(),
  target_audience: z.any().optional(),
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
  budget: z.number().nonnegative().optional(),
  channel: z.enum(['EMAIL', 'WHATSAPP', 'SOCIAL_MEDIA', 'EVENT', 'REFERRAL', 'OTHER']).default('EMAIL'),
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED']).default('DRAFT'),
  content_template: z.string().optional(),
});

export class CreateCampaignDto extends createZodDto(CreateCampaignSchema) {}
