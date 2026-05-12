import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const UpdateSettingSchema = z.object({
  value: z.any().optional(),
  is_public: z.boolean().optional(),
});

export class UpdateSettingDto extends createZodDto(UpdateSettingSchema) {}
