import { z } from 'zod';
declare const CreateCustomerDto_base: import("nestjs-zod").ZodDto<z.ZodObject<{
    customer_type: z.ZodEnum<{
        B2B: "B2B";
        B2C: "B2C";
    }>;
    company_name: z.ZodOptional<z.ZodString>;
    individual_name: z.ZodOptional<z.ZodString>;
    npwp: z.ZodOptional<z.ZodString>;
    ktp_number: z.ZodOptional<z.ZodString>;
    email: z.ZodString;
    phone: z.ZodString;
    address: z.ZodString;
    province: z.ZodString;
    city: z.ZodString;
    district: z.ZodString;
    village: z.ZodString;
    postal_code: z.ZodString;
    latitude: z.ZodOptional<z.ZodNumber>;
    longitude: z.ZodOptional<z.ZodNumber>;
    source: z.ZodOptional<z.ZodString>;
    assigned_sales_id: z.ZodString;
}, z.core.$strip>, false>;
export declare class CreateCustomerDto extends CreateCustomerDto_base {
}
export {};
