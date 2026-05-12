import { z } from 'zod';
declare const UpdateCustomerDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    customer_type: z.ZodOptional<z.ZodEnum<{
        B2B: "B2B";
        B2C: "B2C";
    }>>;
    company_name: z.ZodOptional<z.ZodString>;
    individual_name: z.ZodOptional<z.ZodString>;
    npwp: z.ZodOptional<z.ZodString>;
    ktp_number: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodString>;
    province: z.ZodOptional<z.ZodString>;
    city: z.ZodOptional<z.ZodString>;
    district: z.ZodOptional<z.ZodString>;
    village: z.ZodOptional<z.ZodString>;
    postal_code: z.ZodOptional<z.ZodString>;
    latitude: z.ZodOptional<z.ZodNumber>;
    longitude: z.ZodOptional<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<{
        PROSPECT: "PROSPECT";
        ACTIVE: "ACTIVE";
        SUSPENDED: "SUSPENDED";
        CHURN: "CHURN";
    }>>;
    source: z.ZodOptional<z.ZodString>;
    assigned_sales_id: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, false>;
export declare class UpdateCustomerDto extends UpdateCustomerDto_base {
}
export {};
