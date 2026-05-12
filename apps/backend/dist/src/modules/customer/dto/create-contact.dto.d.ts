import { z } from 'zod';
declare const CreateContactDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    name: z.ZodString;
    position: z.ZodOptional<z.ZodString>;
    email: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    phone: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    whatsapp: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    is_primary: z.ZodDefault<z.ZodBoolean>;
    preferred_channel: z.ZodDefault<z.ZodEnum<{
        EMAIL: "EMAIL";
        WHATSAPP: "WHATSAPP";
        PHONE: "PHONE";
    }>>;
    notes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, false>;
export declare class CreateContactDto extends CreateContactDto_base {
}
export {};
