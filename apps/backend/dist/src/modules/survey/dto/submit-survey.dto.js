"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmitSurveyDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const SubmitSurveySchema = zod_1.z.object({
    building_type: zod_1.z.string().max(100),
    floor_level: zod_1.z.preprocess((val) => Number(val), zod_1.z.number().int()),
    distance_to_pop: zod_1.z.preprocess((val) => Number(val), zod_1.z.number()),
    power_availability: zod_1.z.preprocess((val) => val === 'true' || val === true, zod_1.z.boolean()),
    cable_route_notes: zod_1.z.string().optional(),
    latitude: zod_1.z.preprocess((val) => Number(val), zod_1.z.number()),
    longitude: zod_1.z.preprocess((val) => Number(val), zod_1.z.number()),
});
class SubmitSurveyDto extends (0, nestjs_zod_1.createZodDto)(SubmitSurveySchema) {
}
exports.SubmitSurveyDto = SubmitSurveyDto;
//# sourceMappingURL=submit-survey.dto.js.map