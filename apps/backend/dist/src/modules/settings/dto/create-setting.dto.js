"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateSettingDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const CreateSettingSchema = zod_1.z.object({
    key: zod_1.z.string().min(1, 'Key is required'),
    value: zod_1.z.any(),
    description: zod_1.z.string().optional(),
    is_public: zod_1.z.boolean().optional(),
});
class CreateSettingDto extends (0, nestjs_zod_1.createZodDto)(CreateSettingSchema) {
}
exports.CreateSettingDto = CreateSettingDto;
//# sourceMappingURL=create-setting.dto.js.map