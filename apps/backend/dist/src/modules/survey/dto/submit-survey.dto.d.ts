import { z } from 'zod';
declare const SubmitSurveyDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    building_type: z.ZodString;
    floor_level: z.ZodPreprocess<z.ZodNumber>;
    distance_to_pop: z.ZodPreprocess<z.ZodNumber>;
    power_availability: z.ZodPreprocess<z.ZodBoolean>;
    cable_route_notes: z.ZodOptional<z.ZodString>;
    latitude: z.ZodPreprocess<z.ZodNumber>;
    longitude: z.ZodPreprocess<z.ZodNumber>;
}, z.core.$strip>, false>;
export declare class SubmitSurveyDto extends SubmitSurveyDto_base {
}
export {};
