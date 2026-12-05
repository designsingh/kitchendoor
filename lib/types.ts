export type JobRole =
  | 'dishwasher'
  | 'prep-cook'
  | 'line-cook'
  | 'chef'
  | 'server'
  | 'bartender'
  | 'host'
  | 'barista';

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
  /** Which ingest feed produced it, e.g. workable:joey-restaurants-1 (absent on Job Bank rows). */
  feed?: string;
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

export type ReviewRole = Exclude<JobRole, 'barista'> | 'other-boh' | 'other-foh';

export type WorkAgain = 'yes' | 'maybe' | 'no';

/** A published (moderated) review. There are none yet: nothing here is ever invented. */
export type Review = {
  id: string;
  venueId: string | null;
  venueName?: string;
  role: ReviewRole;
  /** when they worked there: 'now' | 'under-1y' | '1-3y' */
  when?: string;
  overall: number;
  /** each 1-5, omitted when skipped; tips may be 'none' (no tips at this place) */
  pay?: number;
  tips?: number | 'none';
  scheduling?: number;
  management?: number;
  safety?: number;
  again: WorkAgain;
  text?: string;
  /** YYYY-MM: month only, never a precise time */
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
  /** true = no longer in current postings; kept because people reviewed it (lib/generated/reviewed-venues.json) */
  archived?: boolean;
  /** a worker-suggested place that a moderator confirmed exists */
  userAdded?: boolean;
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
