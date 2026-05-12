export type CustomerType = 'B2B' | 'B2C';
export type CustomerStatus = 'PROSPECT' | 'ACTIVE' | 'SUSPENDED' | 'CHURN';

export interface ContactPerson {
  id: string;
  customer_id: string;
  name: string;
  position?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  is_primary: boolean;
  preferred_channel: 'EMAIL' | 'WHATSAPP' | 'PHONE';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  customer_number: string;
  customer_type: CustomerType;
  company_name?: string;
  individual_name?: string;
  npwp?: string;
  ktp_number?: string;
  email: string;
  phone: string;
  address: string;
  province: string;
  city: string;
  district: string;
  village: string;
  postal_code: string;
  latitude?: number;
  longitude?: number;
  status: CustomerStatus;
  source?: string;
  created_at: string;
  updated_at: string;
  assigned_sales?: {
    id: string;
    full_name: string;
    email: string;
  };
  contact_persons?: ContactPerson[];
}

export interface CustomerListResponse {
  success: boolean;
  data: Customer[];
  meta: {
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  };
}
