import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateSettingSchema = z.object({
  key: z.string().min(1, 'Key is required'),
  value: z.any(),
  description: z.string().optional(),
  is_public: z.boolean().optional(),
});

export class CreateSettingDto extends createZodDto(CreateSettingSchema) {}
