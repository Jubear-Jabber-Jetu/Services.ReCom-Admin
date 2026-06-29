export type SortKey = 'id' | 'name' | 'company' | 'submittedAt' | 'services';

export interface ReComLeadListItem {
  id: number;
  name: string;
  company: string;
  companySize: string;
  phone: string;
  email?: string;
  submittedAt: string;
  serviceCount: number;
  serviceNames: string[];
}

export interface ReComLeadService {
  id: number;
  serviceName: string;
}

export interface ReComLead {
  id: number;
  name: string;
  company: string;
  companySize: string;
  phone: string;
  email?: string;
  details?: string;
  submittedAt: string;
  services: ReComLeadService[];
}

export interface PaginatedReComLeads {
  items: ReComLeadListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ServiceStat {
  serviceName: string;
  count: number;
}

export interface ReComSummaryStats {
  totalLeads: number;
  leadsThisMonth: number;
  latestSubmittedAt?: string;
  earliestSubmittedAt?: string;
  leadsByService: ServiceStat[];
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  email: string;
}

export const SERVICE_OPTIONS = ['All', 'Provident Fund', 'Payroll Management', 'HRMS'] as const;
