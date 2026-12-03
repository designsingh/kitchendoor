import generated from './generated/jobs.json';
import { Job, Review, SourceStatus, Venue } from './types';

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
export const venues: Venue[] = data.venues;

/** Reviews start empty: only real, submitted reviews will ever appear here. */
export const reviews: Review[] = [];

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
