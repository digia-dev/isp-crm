import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const UpdateOpportunityStageSchema = z.object({
  stage: z.enum(['NEW', 'QUALIFYING', 'PRESALES', 'QUOTED', 'CONFIRMED', 'SUBSCRIBED', 'LOST']),
  loss_reason: z.string().optional(),
});

export class UpdateOpportunityStageDto extends createZodDto(UpdateOpportunityStageSchema) {}
