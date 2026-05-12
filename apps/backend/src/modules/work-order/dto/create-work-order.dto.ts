import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { WorkOrderType, WorkOrderPriority } from '@prisma/client';

const CreateWorkOrderSchema = z.object({
  opportunity_id: z.string().uuid(),
  type: z.nativeEnum(WorkOrderType).default(WorkOrderType.INSTALLATION),
  priority: z.nativeEnum(WorkOrderPriority).default(WorkOrderPriority.NORMAL),
  scheduled_date: z.string().datetime().optional(),
  location_address: z.string().min(5),
  work_description: z.string().optional(),
});

export class CreateWorkOrderDto extends createZodDto(CreateWorkOrderSchema) {}
