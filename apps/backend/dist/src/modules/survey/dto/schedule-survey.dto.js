"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleSurveyDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const ScheduleSurveySchema = zod_1.z.object({
    opportunity_id: zod_1.z.string().uuid(),
    surveyor_id: zod_1.z.string().uuid(),
    scheduled_date: zod_1.z.string().datetime().refine((date) => {
        return new Date(date) >= new Date();
    }, { message: "Scheduled date cannot be in the past" }),
    location_address: zod_1.z.string().min(5),
});
class ScheduleSurveyDto extends (0, nestjs_zod_1.createZodDto)(ScheduleSurveySchema) {
}
exports.ScheduleSurveyDto = ScheduleSurveyDto;
//# sourceMappingURL=schedule-survey.dto.js.map