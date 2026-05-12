import { z } from 'zod';
declare const AssignWorkOrderDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    assigned_to_type: z.ZodEnum<{
        INTERNAL: "INTERNAL";
        NOC: "NOC";
    }>;
    assigned_user_id: z.ZodOptional<z.ZodString>;
    assigned_NOC_id: z.ZodOptional<z.ZodString>;
    assigned_technician_id: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, false>;
export declare class AssignWorkOrderDto extends AssignWorkOrderDto_base {
}
export {};
