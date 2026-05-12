import { z } from 'zod';
declare const UpdateSettingDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    value: z.ZodOptional<z.ZodAny>;
    is_public: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>, false>;
export declare class UpdateSettingDto extends UpdateSettingDto_base {
}
export {};
