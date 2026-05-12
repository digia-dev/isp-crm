"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateWorkOrderDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const CreateWorkOrderSchema = zod_1.z.object({
    opportunity_id: zod_1.z.string().uuid(),
    type: zod_1.z.nativeEnum(client_1.WorkOrderType).default(client_1.WorkOrderType.INSTALLATION),
    priority: zod_1.z.nativeEnum(client_1.WorkOrderPriority).default(client_1.WorkOrderPriority.NORMAL),
    scheduled_date: zod_1.z.string().datetime().optional(),
    location_address: zod_1.z.string().min(5),
    work_description: zod_1.z.string().optional(),
});
class CreateWorkOrderDto extends (0, nestjs_zod_1.createZodDto)(CreateWorkOrderSchema) {
}
exports.CreateWorkOrderDto = CreateWorkOrderDto;
//# sourceMappingURL=create-work-order.dto.js.map