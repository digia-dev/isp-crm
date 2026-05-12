import { createZodDto } from 'nestjs-zod';
import { z } from 'nestjs-zod/z';

export const UpdateFeasibilitySchema = z.object({
  feasibility: z.enum(['FEASIBLE', 'NOT_FEASIBLE', 'CONDITIONAL']),
  technical_notes: z.string().optional(),
  reviewer_notes: z.string().optional(),
});

export class UpdateFeasibilityDto extends createZodDto(UpdateFeasibilitySchema) {}
