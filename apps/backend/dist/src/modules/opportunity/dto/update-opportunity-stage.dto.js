"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateOpportunityStageDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const UpdateOpportunityStageSchema = zod_1.z.object({
    stage: zod_1.z.enum(['NEW', 'QUALIFYING', 'PRESALES', 'QUOTED', 'CONFIRMED', 'SUBSCRIBED', 'LOST']),
    loss_reason: zod_1.z.string().optional(),
});
class UpdateOpportunityStageDto extends (0, nestjs_zod_1.createZodDto)(UpdateOpportunityStageSchema) {
}
exports.UpdateOpportunityStageDto = UpdateOpportunityStageDto;
//# sourceMappingURL=update-opportunity-stage.dto.js.map