"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateContactDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const CreateContactSchema = zod_1.z.object({
    name: zod_1.z.string().max(200),
    position: zod_1.z.string().max(100).optional(),
    email: zod_1.z.string().email().max(150).optional().or(zod_1.z.literal('')),
    phone: zod_1.z.string().max(20).optional().or(zod_1.z.literal('')),
    whatsapp: zod_1.z.string().max(20).optional().or(zod_1.z.literal('')),
    is_primary: zod_1.z.boolean().default(false),
    preferred_channel: zod_1.z.enum(['EMAIL', 'WHATSAPP', 'PHONE']).default('WHATSAPP'),
    notes: zod_1.z.string().optional(),
});
class CreateContactDto extends (0, nestjs_zod_1.createZodDto)(CreateContactSchema) {
}
exports.CreateContactDto = CreateContactDto;
//# sourceMappingURL=create-contact.dto.js.map