import { z } from 'zod';
declare const CreateWorkOrderDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    opportunity_id: z.ZodString;
    type: z.ZodDefault<z.ZodEnum<{
        INSTALLATION: "INSTALLATION";
        MAINTENANCE: "MAINTENANCE";
        UPGRADE: "UPGRADE";
        RELOCATION: "RELOCATION";
    }>>;
    priority: z.ZodDefault<z.ZodEnum<{
        NORMAL: "NORMAL";
        HIGH: "HIGH";
        URGENT: "URGENT";
    }>>;
    scheduled_date: z.ZodOptional<z.ZodString>;
    location_address: z.ZodString;
    work_description: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, false>;
export declare class CreateWorkOrderDto extends CreateWorkOrderDto_base {
}
export {};
