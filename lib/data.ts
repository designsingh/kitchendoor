import generated from './generated/jobs.json';
import reviewedVenues from './generated/reviewed-venues.json';
import jobsArchiveJson from './generated/jobs-archive.json';
import venuesArchiveJson from './generated/venues-archive.json';
import venueRedirectsJson from './generated/venue-redirects.json';
import { directoryStatic } from './directory';
import { Job, SourceStatus, Venue } from './types';

/**
 * All data here comes from scripts/ingest-jobs/ingest.py, which pulls real,
 * current postings from public sources (Job Bank, employer careers sites).
 * Nothing is invented. Rerun the script to refresh.
 *
 * Retired URLs: jobs and venues that left the live feed stay reachable via
 * lib/generated/*-archive.json (and venue→place 301s in venue-redirects.json).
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

const liveJobIds = new Set(data.jobs.map((j) => j.id));
const archiveJobs = Object.values(
  (jobsArchiveJson as { jobs?: Record<string, Job> }).jobs ?? {}
).filter((j) => !liveJobIds.has(j.id));

/** Live postings plus every previously ingested job (expired / closed). */
export const jobs: Job[] = [...data.jobs, ...archiveJobs];

/** Only the postings in the latest refresh, i.e. currently open jobs. Use this for any "open jobs" count:
 *  `jobs` also holds retired archived postings that are kept so their old URLs still resolve. */
export const currentJobs: Job[] = data.jobs;

/** Retired /venues/<id>/ → /place/<id>/ 301 targets (Cloudflare Pages _redirects). */
export const venueRedirects: Record<string, string> =
  (venueRedirectsJson as { redirects?: Record<string, string> }).redirects ?? {};

const liveIds = new Set(data.venues.map((v) => v.id));
const reviewed = reviewedVenues as unknown as Venue[];
const reviewedIds = new Set(reviewed.map((v) => v.id));

/** Archived venues that do not 301 to a DineSafe /place/ page (those are redirects only). */
const archivedVenues: Venue[] = Object.values(
  (venuesArchiveJson as { venues?: Record<string, Venue> }).venues ?? {}
)
  .filter((v) => !liveIds.has(v.id) && !reviewedIds.has(v.id) && !venueRedirects[v.id])
  .map((v) => ({ ...v, jobCount: 0, archived: true }));

/** Venues in current postings, reviewed archives, and lightweight retired venue pages. */
export const venues: Venue[] = [
  ...data.venues,
  ...reviewed.filter((v) => !liveIds.has(v.id)).map((v) => ({ ...v, jobCount: 0, archived: true })),
  ...archivedVenues,
].map(withDineSafeAddress);

/** Employer-site postings carry no street address. When the venue was matched to its City of Toronto DineSafe record
 *  (scripts/build-directory.mjs), fill in the street and postal code from that record so the page shows one real address. */
function withDineSafeAddress(v: Venue): Venue {
  const rec = directoryStatic[v.id];
  if (!rec || (v.location.street && v.location.postalCode)) return v;
  return { ...v, location: { ...v.location, street: v.location.street || rec.st, postalCode: v.location.postalCode || rec.p || null } };
}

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
