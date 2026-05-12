"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateCustomerDto = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
const CreateCustomerSchema = zod_1.z.object({
    customer_type: zod_1.z.enum(['B2B', 'B2C']),
    company_name: zod_1.z.string().max(200).optional(),
    individual_name: zod_1.z.string().max(200).optional(),
    npwp: zod_1.z.string().max(30).optional(),
    ktp_number: zod_1.z.string().max(20).optional(),
    email: zod_1.z.string().email().max(150),
    phone: zod_1.z.string().max(20),
    address: zod_1.z.string(),
    province: zod_1.z.string().max(100),
    city: zod_1.z.string().max(100),
    district: zod_1.z.string().max(100),
    village: zod_1.z.string().max(100),
    postal_code: zod_1.z.string().max(10),
    latitude: zod_1.z.number().optional(),
    longitude: zod_1.z.number().optional(),
    source: zod_1.z.string().max(100).optional(),
    assigned_sales_id: zod_1.z.string().uuid(),
}).refine((data) => {
    if (data.customer_type === 'B2B' && !data.company_name)
        return false;
    if (data.customer_type === 'B2C' && !data.individual_name)
        return false;
    return true;
}, {
    message: "company_name is required for B2B, individual_name is required for B2C",
    path: ["company_name", "individual_name"],
});
class CreateCustomerDto extends (0, nestjs_zod_1.createZodDto)(CreateCustomerSchema) {
}
exports.CreateCustomerDto = CreateCustomerDto;
//# sourceMappingURL=create-customer.dto.js.map