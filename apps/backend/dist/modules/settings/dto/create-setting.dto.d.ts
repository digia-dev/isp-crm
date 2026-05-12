import { z } from 'zod';
declare const CreateSettingDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    key: z.ZodString;
    value: z.ZodAny;
    description: z.ZodOptional<z.ZodString>;
    is_public: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>, false>;
export declare class CreateSettingDto extends CreateSettingDto_base {
}
export {};
