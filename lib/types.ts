export type JobRole = 
  | 'dishwasher' 
  | 'prep-cook' 
  | 'line-cook' 
  | 'sous-chef' 
  | 'server' 
  | 'bartender' 
  | 'host' 
  | 'barback';

export type ShiftType = 'days' | 'nights' | 'weekends' | 'flexible';
export type EmploymentType = 'full-time' | 'part-time';

export type Location = {
  neighbourhood?: string;
  city: string;
};

export type PayInfo = {
  hourlyWage?: { min: number; max: number };
  salary?: { min: number; max: number };
  tipsApply: boolean;
  estimatedTips?: { min: number; max: number };
  tipPoolPolicy?: string;
  shiftMeal: boolean;
  schedulingNotice?: string;
};

export type Job = {
  id: string;
  venueId: string;
  title: string;
  role: JobRole;
  location: Location;
  employmentType: EmploymentType;
  shifts: ShiftType[];
  payInfo: PayInfo;
  description: string;
  requirements: string[];
  postedDate: string;
  hasFullPayDisclosure: boolean;
};

export type Review = {
  id: string;
  venueId: string;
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

export type Venue = {
  id: string;
  name: string;
  type: string;
  location: Location;
  overallRating: number;
  reviewCount: number;
  description?: string;
};

export type JobFilters = {
  role?: JobRole;
  city?: string;
  neighbourhood?: string;
  minPay?: number;
  maxPay?: number;
  employmentType?: EmploymentType;
  shift?: ShiftType;
};
