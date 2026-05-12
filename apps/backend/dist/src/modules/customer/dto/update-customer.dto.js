"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCustomerDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const UpdateCustomerSchema = zod_1.z.object({
    customer_type: zod_1.z.enum(['B2B', 'B2C']).optional(),
    company_name: zod_1.z.string().max(200).optional(),
    individual_name: zod_1.z.string().max(200).optional(),
    npwp: zod_1.z.string().max(30).optional(),
    ktp_number: zod_1.z.string().max(20).optional(),
    email: zod_1.z.string().email().max(150).optional(),
    phone: zod_1.z.string().max(20).optional(),
    address: zod_1.z.string().optional(),
    province: zod_1.z.string().max(100).optional(),
    city: zod_1.z.string().max(100).optional(),
    district: zod_1.z.string().max(100).optional(),
    village: zod_1.z.string().max(100).optional(),
    postal_code: zod_1.z.string().max(10).optional(),
    latitude: zod_1.z.number().optional(),
    longitude: zod_1.z.number().optional(),
    status: zod_1.z.enum(['PROSPECT', 'ACTIVE', 'SUSPENDED', 'CHURN']).optional(),
    source: zod_1.z.string().max(100).optional(),
    assigned_sales_id: zod_1.z.string().uuid().optional(),
});
class UpdateCustomerDto extends (0, nestjs_zod_1.createZodDto)(UpdateCustomerSchema) {
}
exports.UpdateCustomerDto = UpdateCustomerDto;
//# sourceMappingURL=update-customer.dto.js.map