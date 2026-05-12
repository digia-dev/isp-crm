"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateOpportunityDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const UpdateOpportunitySchema = zod_1.z.object({
    title: zod_1.z.string().max(200).optional(),
    package_id: zod_1.z.string().uuid().optional(),
    estimated_value: zod_1.z.number().min(0).optional(),
    probability: zod_1.z.number().min(0).max(100).optional(),
    close_date_target: zod_1.z.string().datetime().optional(),
    source: zod_1.z.string().max(100).optional(),
    sales_id: zod_1.z.string().uuid().optional(),
    loss_reason: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
});
class UpdateOpportunityDto extends (0, nestjs_zod_1.createZodDto)(UpdateOpportunitySchema) {
}
exports.UpdateOpportunityDto = UpdateOpportunityDto;
//# sourceMappingURL=update-opportunity.dto.js.map