#!/usr/bin/env node
// Keeps lib/generated/reviewed-venues.json = every listed venue that has any pending or approved review,
// plus every worker-suggested place a moderator approved, so their pages and review forms survive
// (and exist) regardless of jobs.json.
// Run AFTER ingest and BEFORE `npm run build` in the daily routine. Needs CLOUDFLARE_API_TOKEN and
// CLOUDFLARE_ACCOUNT_ID in the environment (never printed). If D1 is unreachable it keeps the existing
// archive and exits 0 with a warning, so a Cloudflare hiccup never blocks the job refresh.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const jobs = JSON.parse(readFileSync('lib/generated/jobs.json', 'utf8'));
const archivePath = 'lib/generated/reviewed-venues.json';
const archive = new Map(JSON.parse(readFileSync(archivePath, 'utf8')).map((v) => [v.id, v]));
const live = new Map(jobs.venues.map((v) => [v.id, v]));

let rows, sugg, stats;
const d1 = (sql) => JSON.parse(execFileSync('npx', ['wrangler', 'd1', 'execute', '86list', '--remote', '--json', '--command', sql], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: process.env }))[0].results;
try {
  rows = d1("SELECT venue_slug, venue_name, MAX(venue_snapshot) AS snap FROM reviews WHERE venue_slug IS NOT NULL AND status IN ('pending','approved') GROUP BY venue_slug");
  stats = d1("SELECT venue_slug, COUNT(*) AS n, AVG(overall) AS avg FROM reviews WHERE status = 'approved' AND venue_slug IS NOT NULL GROUP BY venue_slug");
  sugg = d1("SELECT id, name, area, address, slug FROM venue_suggestions WHERE status = 'approved' AND slug IS NOT NULL");
} catch {
  console.warn('sync-reviewed-venues: could not read D1, keeping the existing archive.');
  process.exit(0);
}

let added = 0, refreshed = 0, missing = [];
const keep = new Set();
for (const r of rows) {
  keep.add(r.venue_slug);
  const liveV = live.get(r.venue_slug);
  if (liveV) { archive.set(r.venue_slug, { ...liveV, jobCount: 0 }); refreshed++; continue; }
  if (archive.has(r.venue_slug)) continue;
  try {
    const snap = JSON.parse(r.snap);
    archive.set(r.venue_slug, { id: snap.id, name: snap.name, location: snap.location, officialSite: snap.officialSite ?? null, sources: snap.sources ?? [], jobCount: 0 });
    added++;
  } catch { missing.push(r.venue_slug); }
}
for (const g of sugg) {
  keep.add(g.slug);
  archive.set(g.slug, { id: g.slug, name: g.name, location: { city: g.area, neighbourhood: null, street: g.address ?? null, postalCode: null }, officialSite: null, sources: ['Added by workers, confirmed by 86list'], jobCount: 0, userAdded: true });
}
// drop archive entries with no remaining pending/approved reviews (e.g. all rejected or deleted)
for (const id of [...archive.keys()]) if (!keep.has(id)) archive.delete(id);

writeFileSync(archivePath, JSON.stringify([...archive.values()].sort((a, b) => a.id.localeCompare(b.id)), null, 2) + '\n');
console.log(`reviewed venues: ${archive.size} archived (${sugg.length} approved suggestions, ${added} added, ${refreshed} refreshed from live postings, ${missing.length} unrecoverable)`);
if (missing.length) console.warn('no snapshot for:', missing.join(', '));

// Aggregate approved-review stats per venue (count + mean overall). Used at build time for AggregateRating JSON-LD
// and page descriptions. Real approved reviews only; empty object when there are none.
const statsOut = Object.fromEntries(stats.map((r) => [r.venue_slug, { n: r.n, avg: Math.round(r.avg * 100) / 100 }]));
writeFileSync('lib/generated/review-stats.json', JSON.stringify(statsOut, null, 2) + '\n');
console.log(`review stats: ${stats.length} venues with approved reviews`);
