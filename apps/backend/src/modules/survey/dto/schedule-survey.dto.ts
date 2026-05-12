import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const ScheduleSurveySchema = z.object({
  opportunity_id: z.string().uuid(),
  surveyor_id: z.string().uuid(),
  scheduled_date: z.string().datetime().refine((date) => {
    return new Date(date) >= new Date();
  }, { message: "Scheduled date cannot be in the past" }),
  location_address: z.string().min(5),
});

export class ScheduleSurveyDto extends createZodDto(ScheduleSurveySchema) {}
