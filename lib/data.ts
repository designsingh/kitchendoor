import generated from './generated/jobs.json';
import reviewedVenues from './generated/reviewed-venues.json';
import { Job, SourceStatus, Venue } from './types';

/**
 * All data here comes from scripts/ingest-jobs/ingest.py, which pulls real,
 * current postings from public sources (Job Bank, employer careers sites).
 * Nothing is invented. Rerun the script to refresh.
 */
type Generated = {
  generatedAt: string;
  maxAgeDays: number;
  sources: SourceStatus[];
  jobs: Job[];
  venues: Venue[];
};

const data = generated as unknown as Generated;

export const generatedAt: string = data.generatedAt;
export const maxAgeDays: number = data.maxAgeDays;
export const sources: SourceStatus[] = data.sources;
export const jobs: Job[] = data.jobs;
const liveIds = new Set(data.venues.map((v) => v.id));
/** Venues in current postings, plus archived ones that have reviews (so their pages and review forms survive). */
export const venues: Venue[] = [
  ...data.venues,
  ...(reviewedVenues as unknown as Venue[])
    .filter((v) => !liveIds.has(v.id))
    .map((v) => ({ ...v, jobCount: 0, archived: true })),
];

/** Reviews live in Cloudflare D1 and are fetched client-side (lib/reviews-api.ts); approved ones only. */

export function formatUpdated(iso: string = generatedAt): string {
  const d = new Date(iso);
  return d.toLocaleString('en-CA', {
    timeZone: 'America/Toronto',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  });
}
