import { z } from 'zod';
declare const ScheduleSurveyDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    opportunity_id: z.ZodString;
    surveyor_id: z.ZodString;
    scheduled_date: z.ZodString;
    location_address: z.ZodString;
}, z.core.$strip>, false>;
export declare class ScheduleSurveyDto extends ScheduleSurveyDto_base {
}
export {};
