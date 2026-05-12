"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateContactDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const UpdateContactSchema = zod_1.z.object({
    name: zod_1.z.string().max(200).optional(),
    position: zod_1.z.string().max(100).optional(),
    email: zod_1.z.string().email().max(150).optional().or(zod_1.z.literal('')),
    phone: zod_1.z.string().max(20).optional().or(zod_1.z.literal('')),
    whatsapp: zod_1.z.string().max(20).optional().or(zod_1.z.literal('')),
    is_primary: zod_1.z.boolean().optional(),
    preferred_channel: zod_1.z.enum(['EMAIL', 'WHATSAPP', 'PHONE']).optional(),
    notes: zod_1.z.string().optional(),
});
class UpdateContactDto extends (0, nestjs_zod_1.createZodDto)(UpdateContactSchema) {
}
exports.UpdateContactDto = UpdateContactDto;
//# sourceMappingURL=update-contact.dto.js.map