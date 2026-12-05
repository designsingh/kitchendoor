import { Job, JobFilters, JobRole } from './types';

export function filterJobs(jobs: Job[], filters: JobFilters): Job[] {
  return jobs.filter((job) => {
    if (filters.role && job.role !== filters.role) return false;
    if (filters.city && job.location.city !== filters.city) return false;
    if (filters.neighbourhood && job.location.neighbourhood !== filters.neighbourhood) return false;
    if (filters.employmentType && job.employmentType !== filters.employmentType) return false;
    if (filters.payDisclosedOnly && !job.pay) return false;
    return true;
  });
}

const unitShort: Record<string, string> = {
  hour: '/hr',
  year: '/yr',
  week: '/wk',
  month: '/mo',
  day: '/day',
};

function money(n: number): string {
  return Number.isInteger(n) ? `$${n.toLocaleString('en-CA')}` : `$${n.toFixed(2)}`;
}

/** Pay exactly as stated by the source; never estimated. */
export function formatPay(job: Job): string {
  if (!job.pay) return 'Pay not disclosed';
  const { min, max, unit } = job.pay;
  const u = unitShort[unit] ?? '';
  return min === max ? `${money(min)}${u}` : `${money(min)}–${money(max)}${u}`;
}

export function formatEmployment(job: Job): string | null {
  if (job.employmentType === 'full-time') return 'Full-time';
  if (job.employmentType === 'part-time') return 'Part-time';
  return null;
}

export function formatPlace(loc: Job['location']): string {
  return loc.neighbourhood ? `${loc.neighbourhood}, ${loc.city}` : loc.city;
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getUniqueCities(jobs: Job[]): string[] {
  return Array.from(new Set(jobs.map((j) => j.location.city))).sort();
}

export function getUniqueNeighbourhoods(jobs: Job[]): string[] {
  return Array.from(
    new Set(jobs.map((j) => j.location.neighbourhood).filter((n): n is string => !!n))
  ).sort();
}

export const roleLabels: Record<JobRole, string> = {
  dishwasher: 'Dishwasher / Kitchen helper',
  'prep-cook': 'Prep cook',
  'line-cook': 'Cook / Line cook',
  chef: 'Chef / Sous chef',
  server: 'Server',
  bartender: 'Bartender',
  host: 'Host',
  barista: 'Barista',
};
