// THE indexing rule for venue pages, shared by the build script (scripts/build-directory.mjs) and the app (lib/seo.ts)
// so the two can never drift:
//   a venue (/venues/<id>/ or /place/<id>/) is indexable only if it has at least one APPROVED review
//   (lib/generated/review-stats.json, written by scripts/sync-reviewed-venues.mjs) or at least one OPEN job posting.
// Everything else stays reachable, searchable and reviewable, but is noindex,follow and out of the sitemap.
// Recomputed on every build; the daily routine syncs reviews and jobs right before it builds.

/** Today (America/Toronto) as YYYY-MM-DD. SEO_TODAY overrides it for tests. */
export const todayToronto = () => process.env.SEO_TODAY || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });

export const jobIsOpen = (job, today = todayToronto()) => !(job.validThrough && job.validThrough < today);

/** @returns {Set<string>} ids of venues that may be indexed */
export function indexableVenueIds(jobs, reviewStats, today = todayToronto()) {
  const ids = new Set();
  for (const j of jobs) if (j.venueId && jobIsOpen(j, today)) ids.add(j.venueId);
  for (const [id, s] of Object.entries(reviewStats)) if ((s?.n ?? 0) > 0) ids.add(id);
  return ids;
}
