export type Region = 'US' | 'Europe';

export type SignalStrength = 'High' | 'Medium' | 'Low';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Replied'
  | 'Demo booked'
  | 'Not a fit';

export type EmployeeRange =
  | '50-100'
  | '100-250'
  | '250-500'
  | '500-1000'
  | '1000-2500'
  | '2500-5000';

export interface ScoreBreakdown {
  roles: number;     // 0 - 40
  freshness: number; // 0 - 20
  size: number;      // 0 - 20
  industry: number;  // 0 - 20
}

export interface TargetContact {
  title: string;
  role_focus: string;
  linkedin_search_url: string;
}

export interface EmailStep {
  day: number;
  label: string;
  subject: string;
  body: string;
}

export interface JobPostingLink {
  title: string;
  location: string;
  posted_date: string;
  url: string;
}

export interface Lead {
  id: string;
  company_name: string;
  website: string;
  logo: {
    initials: string;
    color: string;
  };
  industry: string;
  country: string;
  region: Region;
  employee_range: EmployeeRange;
  open_sales_roles: number;
  role_titles: string[];
  newest_posting_date: string; // YYYY-MM-DD
  oldest_posting_date: string; // YYYY-MM-DD
  job_link: string;
  all_job_links: JobPostingLink[];
  hiring_velocity: number; // roles per week
  signal_strength: SignalStrength;
  score: number; // 0-100
  score_breakdown: ScoreBreakdown;
  target_contacts: TargetContact[];
  why_now: string;
  pain_hypothesis: string;
  draft_opener: string;
  opener_variant_index?: number;
  email_sequence: EmailStep[];
  status: LeadStatus;
  notes: string;
  is_sample?: boolean;
}

export interface LeadsDataset {
  meta: {
    is_sample: boolean;
    generated_at: string;
    source: string;
    actor?: string;
    total_raw_jobs?: number;
    total_leads: number;
  };
  leads: Lead[];
}

export interface FilterPreset {
  id: string;
  name: string;
  filters: LeadFilters;
}

export interface LeadFilters {
  search: string;
  region: Region | 'All';
  country: string; // 'All' or country name
  signal: SignalStrength | 'All';
  industry: string; // 'All' or industry
  employeeRange: EmployeeRange | 'All';
  status: LeadStatus | 'All';
  postedWithin: 7 | 14 | 30;
  minOpenRoles: number;
}

export interface AppSettings {
  assumedDealSize: number; // default 25000
  demoMode: boolean;
  theme: 'dark' | 'light';
  dataMode: 'sample' | 'live';
  llmApiKey: string;
}

export type PageId = 'overview' | 'leads' | 'pipeline' | 'map' | 'playbook' | 'settings';
