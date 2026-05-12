"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateOpportunityDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const CreateOpportunitySchema = zod_1.z.object({
    customer_id: zod_1.z.string().uuid(),
    title: zod_1.z.string().max(200),
    package_id: zod_1.z.string().uuid().optional(),
    estimated_value: zod_1.z.number().min(0),
    probability: zod_1.z.number().min(0).max(100).optional().default(0),
    close_date_target: zod_1.z.string().datetime().optional(),
    source: zod_1.z.string().max(100).optional(),
    sales_id: zod_1.z.string().uuid(),
    campaign_id: zod_1.z.string().uuid().optional(),
    notes: zod_1.z.string().optional(),
});
class CreateOpportunityDto extends (0, nestjs_zod_1.createZodDto)(CreateOpportunitySchema) {
}
exports.CreateOpportunityDto = CreateOpportunityDto;
//# sourceMappingURL=create-opportunity.dto.js.map