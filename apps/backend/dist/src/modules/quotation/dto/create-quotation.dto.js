"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateQuotationDto = exports.CreateQuotationSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const z_1 = require("nestjs-zod/z");
exports.CreateQuotationSchema = z_1.z.object({
    opportunity_id: z_1.z.string().uuid(),
    package_id: z_1.z.string().uuid(),
    monthly_fee: z_1.z.number().positive(),
    setup_fee: z_1.z.number().nonnegative(),
    discount_percent: z_1.z.number().min(0).max(100).default(0),
    valid_until: z_1.z.string().datetime(),
    terms_notes: z_1.z.string().optional(),
});
class CreateQuotationDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateQuotationSchema) {
}
exports.CreateQuotationDto = CreateQuotationDto;
//# sourceMappingURL=create-quotation.dto.js.map