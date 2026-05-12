import { createZodDto } from 'nestjs-zod';
import { z } from 'nestjs-zod/z';

export const ApproveQuotationSchema = z.object({
  notes: z.string().optional(),
});

export const RejectQuotationSchema = z.object({
  notes: z.string().min(5, 'Rejection notes must be at least 5 characters long'),
});

export class ApproveQuotationDto extends createZodDto(ApproveQuotationSchema) {}
export class RejectQuotationDto extends createZodDto(RejectQuotationSchema) {}
