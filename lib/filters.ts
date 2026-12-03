import { Job, JobRole, ShiftType, EmploymentType, JobFilters } from './types';

export function filterJobs(jobs: Job[], filters: JobFilters): Job[] {
  return jobs.filter((job) => {
    if (filters.role && job.role !== filters.role) {
      return false;
    }
    
    if (filters.city && job.location.city !== filters.city) {
      return false;
    }
    
    if (filters.neighbourhood && job.location.neighbourhood !== filters.neighbourhood) {
      return false;
    }
    
    if (filters.employmentType && job.employmentType !== filters.employmentType) {
      return false;
    }
    
    if (filters.shift && !job.shifts.includes(filters.shift)) {
      return false;
    }
    
    if (filters.minPay || filters.maxPay) {
      const jobMinPay = job.payInfo.hourlyWage?.min || 
                       (job.payInfo.salary ? job.payInfo.salary.min / 2080 : 0);
      
      if (filters.minPay && jobMinPay < filters.minPay) {
        return false;
      }
      
      if (filters.maxPay && jobMinPay > filters.maxPay) {
        return false;
      }
    }
    
    return true;
  });
}

export function formatPay(job: Job): string {
  if (job.payInfo.hourlyWage) {
    const { min, max } = job.payInfo.hourlyWage;
    return min === max ? `$${min}/hr` : `$${min}-$${max}/hr`;
  }
  
  if (job.payInfo.salary) {
    const { min, max } = job.payInfo.salary;
    return `$${(min / 1000).toFixed(0)}-${(max / 1000).toFixed(0)}k/year`;
  }
  
  return 'Pay not disclosed';
}

export function formatTips(job: Job): string | null {
  if (!job.payInfo.tipsApply) {
    return null;
  }
  
  if (job.payInfo.estimatedTips) {
    const { min, max } = job.payInfo.estimatedTips;
    return `$${min}-$${max}/shift in tips`;
  }
  
  return 'Tips apply';
}

export function getUniqueValues<T>(items: T[], key: keyof T): string[] {
  const values: string[] = [];
  items.forEach(item => {
    const value = item[key];
    if (typeof value === 'string' && value !== '') {
      values.push(value);
    }
  });
  
  return Array.from(new Set(values)).sort();
}

export function getUniqueCities(jobs: Job[]): string[] {
  return Array.from(new Set(jobs.map(j => j.location.city))).sort();
}

export function getUniqueNeighbourhoods(jobs: Job[]): string[] {
  return Array.from(new Set(
    jobs.map(j => j.location.neighbourhood).filter((n): n is string => n !== undefined)
  )).sort();
}

export const roleLabels: Record<JobRole, string> = {
  'dishwasher': 'Dishwasher',
  'prep-cook': 'Prep Cook',
  'line-cook': 'Line Cook',
  'sous-chef': 'Sous Chef',
  'server': 'Server',
  'bartender': 'Bartender',
  'host': 'Host',
  'barback': 'Barback',
};

export const shiftLabels: Record<ShiftType, string> = {
  'days': 'Days',
  'nights': 'Nights',
  'weekends': 'Weekends',
  'flexible': 'Flexible',
};
