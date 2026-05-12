import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const CreateContactSchema = z.object({
  name: z.string().max(200),
  position: z.string().max(100).optional(),
  email: z.string().email().max(150).optional().or(z.literal('')),
  phone: z.string().max(20).optional().or(z.literal('')),
  whatsapp: z.string().max(20).optional().or(z.literal('')),
  is_primary: z.boolean().default(false),
  preferred_channel: z.enum(['EMAIL', 'WHATSAPP', 'PHONE']).default('WHATSAPP'),
  notes: z.string().optional(),
});

export class CreateContactDto extends createZodDto(CreateContactSchema) {}
