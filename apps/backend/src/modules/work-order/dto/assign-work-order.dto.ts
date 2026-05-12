import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AssignedToType } from '@prisma/client';

const AssignWorkOrderSchema = z.object({
  assigned_to_type: z.nativeEnum(AssignedToType),
  assigned_user_id: z.string().uuid().optional(),
  assigned_NOC_id: z.string().uuid().optional(),
  assigned_technician_id: z.string().uuid().optional(),
});

export class AssignWorkOrderDto extends createZodDto(AssignWorkOrderSchema) {}
