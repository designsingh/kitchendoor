export type JobRole =
  | 'dishwasher'
  | 'prep-cook'
  | 'line-cook'
  | 'chef'
  | 'server'
  | 'bartender'
  | 'host';

export type EmploymentType = 'full-time' | 'part-time';

export type Location = {
  city: string;
  neighbourhood?: string | null;
  street?: string | null;
  postalCode?: string | null;
  region?: string;
};

/** Pay exactly as stated in the source posting. null = not disclosed. */
export type StatedPay = {
  min: number;
  max: number;
  unit: 'hour' | 'year' | 'week' | 'month' | 'day';
  text: string;
};

export type Job = {
  id: string;
  venueId: string | null;
  source: 'Job Bank' | 'Employer site';
  sourceLabel: string;
  sourceUrl: string;
  title: string;
  role: JobRole;
  employer: string;
  location: Location;
  employmentType: EmploymentType | null;
  employmentTypeText: string | null;
  pay: StatedPay | null;
  workHours: string | null;
  postedDate: string;
  validThrough: string | null;
  summary: string | null;
  vacancies: number | null;
  employerSite: string | null;
};

export type Review = {
  id: string;
  venueId: string | null;
  role: JobRole;
  employmentDuration: string;
  ratings: {
    kitchenConditions: number;
    staffTreatment: number;
    payAccuracy: number;
    scheduling: number;
    workLifeBalance: number;
  };
  pros: string;
  cons: string;
  advice?: string;
  postedDate: string;
};

/** A real employer location that appears in at least one real posting. */
export type Venue = {
  id: string;
  name: string;
  location: Location;
  officialSite: string | null;
  sources: string[];
  jobCount: number;
};

export type SourceStatus = {
  name: string;
  url: string;
  ok: boolean;
  error: string;
  count?: number;
};

export type JobFilters = {
  role?: JobRole;
  city?: string;
  neighbourhood?: string;
  employmentType?: EmploymentType;
  payDisclosedOnly?: boolean;
};
