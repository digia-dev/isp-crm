import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
export declare class CustomerController {
    private readonly customerService;
    constructor(customerService: CustomerService);
    create(createCustomerDto: CreateCustomerDto, user: any): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            email: string;
            created_at: Date;
            updated_at: Date;
            deleted_at: Date | null;
            customer_number: string;
            customer_type: import(".prisma/client").$Enums.CustomerType;
            company_name: string | null;
            individual_name: string | null;
            npwp: string | null;
            ktp_number: string | null;
            phone: string;
            address: string;
            province: string;
            city: string;
            district: string;
            village: string;
            postal_code: string;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            status: import(".prisma/client").$Enums.CustomerStatus;
            source: string | null;
            assigned_sales_id: string;
            created_by: string;
        };
    }>;
    findAll(page?: number, per_page?: number, search?: string, status?: string): Promise<{
        data: ({
            assigned_sales: {
                id: string;
                email: string;
                full_name: string;
            };
        } & {
            id: string;
            email: string;
            created_at: Date;
            updated_at: Date;
            deleted_at: Date | null;
            customer_number: string;
            customer_type: import(".prisma/client").$Enums.CustomerType;
            company_name: string | null;
            individual_name: string | null;
            npwp: string | null;
            ktp_number: string | null;
            phone: string;
            address: string;
            province: string;
            city: string;
            district: string;
            village: string;
            postal_code: string;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            status: import(".prisma/client").$Enums.CustomerStatus;
            source: string | null;
            assigned_sales_id: string;
            created_by: string;
        })[];
        meta: {
            total: number;
            page: number;
            per_page: number;
            total_pages: number;
        };
        success: boolean;
        message: string;
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            assigned_sales: {
                id: string;
                email: string;
                full_name: string;
            };
            contact_persons: {
                id: string;
                email: string | null;
                created_at: Date;
                updated_at: Date;
                name: string;
                phone: string | null;
                position: string | null;
                whatsapp: string | null;
                is_primary: boolean;
                preferred_channel: import(".prisma/client").$Enums.PreferredChannel;
                notes: string | null;
                customer_id: string;
            }[];
        } & {
            id: string;
            email: string;
            created_at: Date;
            updated_at: Date;
            deleted_at: Date | null;
            customer_number: string;
            customer_type: import(".prisma/client").$Enums.CustomerType;
            company_name: string | null;
            individual_name: string | null;
            npwp: string | null;
            ktp_number: string | null;
            phone: string;
            address: string;
            province: string;
            city: string;
            district: string;
            village: string;
            postal_code: string;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            status: import(".prisma/client").$Enums.CustomerStatus;
            source: string | null;
            assigned_sales_id: string;
            created_by: string;
        };
    }>;
    update(id: string, updateCustomerDto: UpdateCustomerDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            email: string;
            created_at: Date;
            updated_at: Date;
            deleted_at: Date | null;
            customer_number: string;
            customer_type: import(".prisma/client").$Enums.CustomerType;
            company_name: string | null;
            individual_name: string | null;
            npwp: string | null;
            ktp_number: string | null;
            phone: string;
            address: string;
            province: string;
            city: string;
            district: string;
            village: string;
            postal_code: string;
            latitude: import("@prisma/client/runtime/library").Decimal | null;
            longitude: import("@prisma/client/runtime/library").Decimal | null;
            status: import(".prisma/client").$Enums.CustomerStatus;
            source: string | null;
            assigned_sales_id: string;
            created_by: string;
        };
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createContact(id: string, dto: CreateContactDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            email: string | null;
            created_at: Date;
            updated_at: Date;
            name: string;
            phone: string | null;
            position: string | null;
            whatsapp: string | null;
            is_primary: boolean;
            preferred_channel: import(".prisma/client").$Enums.PreferredChannel;
            notes: string | null;
            customer_id: string;
        };
    }>;
    findAllContacts(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            email: string | null;
            created_at: Date;
            updated_at: Date;
            name: string;
            phone: string | null;
            position: string | null;
            whatsapp: string | null;
            is_primary: boolean;
            preferred_channel: import(".prisma/client").$Enums.PreferredChannel;
            notes: string | null;
            customer_id: string;
        }[];
    }>;
    updateContact(id: string, contactId: string, dto: UpdateContactDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            email: string | null;
            created_at: Date;
            updated_at: Date;
            name: string;
            phone: string | null;
            position: string | null;
            whatsapp: string | null;
            is_primary: boolean;
            preferred_channel: import(".prisma/client").$Enums.PreferredChannel;
            notes: string | null;
            customer_id: string;
        };
    }>;
    removeContact(id: string, contactId: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
