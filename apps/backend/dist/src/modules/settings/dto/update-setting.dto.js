"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateSettingDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const UpdateSettingSchema = zod_1.z.object({
    value: zod_1.z.any().optional(),
    is_public: zod_1.z.boolean().optional(),
});
class UpdateSettingDto extends (0, nestjs_zod_1.createZodDto)(UpdateSettingSchema) {
}
exports.UpdateSettingDto = UpdateSettingDto;
//# sourceMappingURL=update-setting.dto.js.map