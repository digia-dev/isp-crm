import { z } from 'zod';
declare const CreateOpportunityDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    customer_id: z.ZodString;
    title: z.ZodString;
    package_id: z.ZodOptional<z.ZodString>;
    estimated_value: z.ZodNumber;
    probability: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    close_date_target: z.ZodOptional<z.ZodString>;
    source: z.ZodOptional<z.ZodString>;
    sales_id: z.ZodString;
    campaign_id: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, false>;
export declare class CreateOpportunityDto extends CreateOpportunityDto_base {
}
export {};
