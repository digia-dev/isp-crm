import { z } from 'zod';
declare const UpdateOpportunityDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    package_id: z.ZodOptional<z.ZodString>;
    estimated_value: z.ZodOptional<z.ZodNumber>;
    probability: z.ZodOptional<z.ZodNumber>;
    close_date_target: z.ZodOptional<z.ZodString>;
    source: z.ZodOptional<z.ZodString>;
    sales_id: z.ZodOptional<z.ZodString>;
    loss_reason: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, false>;
export declare class UpdateOpportunityDto extends UpdateOpportunityDto_base {
}
export {};
