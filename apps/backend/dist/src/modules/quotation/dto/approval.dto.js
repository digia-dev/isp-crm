"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RejectQuotationDto = exports.ApproveQuotationDto = exports.RejectQuotationSchema = exports.ApproveQuotationSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const z_1 = require("nestjs-zod/z");
exports.ApproveQuotationSchema = z_1.z.object({
    notes: z_1.z.string().optional(),
});
exports.RejectQuotationSchema = z_1.z.object({
    notes: z_1.z.string().min(5, 'Rejection notes must be at least 5 characters long'),
});
class ApproveQuotationDto extends (0, nestjs_zod_1.createZodDto)(exports.ApproveQuotationSchema) {
}
exports.ApproveQuotationDto = ApproveQuotationDto;
class RejectQuotationDto extends (0, nestjs_zod_1.createZodDto)(exports.RejectQuotationSchema) {
}
exports.RejectQuotationDto = RejectQuotationDto;
//# sourceMappingURL=approval.dto.js.map