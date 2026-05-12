import { z } from 'zod';
declare const UpdateContactDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    position: z.ZodOptional<z.ZodString>;
    email: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    phone: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    whatsapp: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    is_primary: z.ZodOptional<z.ZodBoolean>;
    preferred_channel: z.ZodOptional<z.ZodEnum<{
        EMAIL: "EMAIL";
        WHATSAPP: "WHATSAPP";
        PHONE: "PHONE";
    }>>;
    notes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, false>;
export declare class UpdateContactDto extends UpdateContactDto_base {
}
export {};
