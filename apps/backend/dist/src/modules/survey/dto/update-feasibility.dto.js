"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateFeasibilityDto = exports.UpdateFeasibilitySchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const z_1 = require("nestjs-zod/z");
exports.UpdateFeasibilitySchema = z_1.z.object({
    feasibility: z_1.z.enum(['FEASIBLE', 'NOT_FEASIBLE', 'CONDITIONAL']),
    technical_notes: z_1.z.string().optional(),
    reviewer_notes: z_1.z.string().optional(),
});
class UpdateFeasibilityDto extends (0, nestjs_zod_1.createZodDto)(exports.UpdateFeasibilitySchema) {
}
exports.UpdateFeasibilityDto = UpdateFeasibilityDto;
//# sourceMappingURL=update-feasibility.dto.js.map