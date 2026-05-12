"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssignWorkOrderDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const AssignWorkOrderSchema = zod_1.z.object({
    assigned_to_type: zod_1.z.nativeEnum(client_1.AssignedToType),
    assigned_user_id: zod_1.z.string().uuid().optional(),
    assigned_NOC_id: zod_1.z.string().uuid().optional(),
    assigned_technician_id: zod_1.z.string().uuid().optional(),
});
class AssignWorkOrderDto extends (0, nestjs_zod_1.createZodDto)(AssignWorkOrderSchema) {
}
exports.AssignWorkOrderDto = AssignWorkOrderDto;
//# sourceMappingURL=assign-work-order.dto.js.map