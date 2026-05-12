export type OpportunityStage = 'NEW' | 'QUALIFYING' | 'PRESALES' | 'QUOTED' | 'CONFIRMED' | 'SUBSCRIBED' | 'LOST';

export interface Opportunity {
  id: string;
  opportunity_number: string;
  customer_id: string;
  customer: {
    id: string;
    company_name?: string;
    individual_name?: string;
  };
  title: string;
  stage: OpportunityStage;
  package_id?: string;
  package?: {
    id: string;
    name: string;
  };
  estimated_value: number;
  probability: number;
  close_date_target?: string;
  source?: string;
  sales_id: string;
  sales_pic: {
    id: string;
    full_name: string;
  };
  loss_reason?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface OpportunityListResponse {
  success: boolean;
  message: string;
  data: Opportunity[];
}
