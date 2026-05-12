import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const SubmitSurveySchema = z.object({
  building_type: z.string().max(100),
  floor_level: z.preprocess((val) => Number(val), z.number().int()),
  distance_to_pop: z.preprocess((val) => Number(val), z.number()),
  power_availability: z.preprocess((val) => val === 'true' || val === true, z.boolean()),
  cable_route_notes: z.string().optional(),
  latitude: z.preprocess((val) => Number(val), z.number()),
  longitude: z.preprocess((val) => Number(val), z.number()),
});

export class SubmitSurveyDto extends createZodDto(SubmitSurveySchema) {}
