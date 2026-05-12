import { z } from 'zod';
declare const UpdateOpportunityStageDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    stage: z.ZodEnum<{
        NEW: "NEW";
        QUALIFYING: "QUALIFYING";
        PRESALES: "PRESALES";
        QUOTED: "QUOTED";
        CONFIRMED: "CONFIRMED";
        SUBSCRIBED: "SUBSCRIBED";
        LOST: "LOST";
    }>;
    loss_reason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, false>;
export declare class UpdateOpportunityStageDto extends UpdateOpportunityStageDto_base {
}
export {};
