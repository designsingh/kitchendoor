// prebuild: turns data/dinesafe/directory.json (scripts/ingest-dinesafe/ingest.py) into
//   public/data/ds/idx.json            compact search index (lazy-loaded by the search box)      [gitignored]
//   public/data/ds/s/<xx>.json         256 shards with full records, read by /place/<id> + review API [gitignored]
//   public/data/ds/a/<fsa>.json        venue lists per postal area, read by /places/<fsa>             [gitignored]
//   lib/generated/directory-static.json  inspections for venues that get a static page (jobs/reviews)  [committed, small]
//   lib/generated/directory-meta.json    counts + source/licence + which postal areas are indexable                    [committed, small]
// Without directory.json (fresh clone, ingest failed on the very first run) it writes empty outputs and the site
// still builds: the directory just isn't there.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { shardOf } from '../lib/dshash.mjs';
import { indexableVenueIds } from '../lib/indexable.mjs';

const RAW = 'data/dinesafe/directory.json';
const jobs = JSON.parse(readFileSync('lib/generated/jobs.json', 'utf8'));
const reviewed = existsSync('lib/generated/reviewed-venues.json') ? JSON.parse(readFileSync('lib/generated/reviewed-venues.json', 'utf8')) : [];
const reviewStats = existsSync('lib/generated/review-stats.json') ? JSON.parse(readFileSync('lib/generated/review-stats.json', 'utf8')) : {};
const venuesArchive = existsSync('lib/generated/venues-archive.json')
  ? JSON.parse(readFileSync('lib/generated/venues-archive.json', 'utf8'))
  : { venues: {} };
const prevVenueRedirects = existsSync('lib/generated/venue-redirects.json')
  ? JSON.parse(readFileSync('lib/generated/venue-redirects.json', 'utf8')).redirects ?? {}
  : {};
// THE indexing rule (lib/indexable.mjs): an approved review or an open job. Nothing else is indexed or in the sitemap.
const indexableIds = indexableVenueIds(jobs.jobs, reviewStats);
const liveVenueIds = new Set(jobs.venues.map((v) => v.id));
const reviewedIds = new Set(reviewed.map((r) => r.id));

const raw = existsSync(RAW) ? JSON.parse(readFileSync(RAW, 'utf8')) : null;
const dsVenues = raw?.venues ?? [];

/* ───────── fuzzy match job/review venues to DineSafe places ───────── */
const STOP = new Set(['inc', 'ltd', 'limited', 'incorporated', 'corp', 'restaurant', 'restaurants', 'the', 'and', 'toronto', 'cafe', 'bar', 'grill', 'kitchen', 'house', 'of', 'at', 'on', 'a']);
const tok = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const core = (s) => {
  const t = tok(s);
  const k = t.filter((w) => !STOP.has(w));
  return new Set(k.length ? k : t);
};
const jaccard = (a, b) => {
  let i = 0;
  for (const x of a) if (b.has(x)) i++;
  return i / (a.size + b.size - i || 1);
};
const streetNo = (s) => (s || '').match(/^\s*(?:\S+\s*-\s*)?(\d+)/)?.[1] ?? null;
const fsaOf = (p) => (p || '').replace(/\s/g, '').slice(0, 3).toUpperCase();

const byFsa = new Map();
for (const v of dsVenues) {
  v._core = core(v.name);
  if (v.postal) {
    const f = fsaOf(v.postal);
    (byFsa.get(f) ?? byFsa.set(f, []).get(f)).push(v);
  }
}

const aliasFile = JSON.parse(readFileSync('lib/venue-aliases.json', 'utf8'));

/** Match one venue record to a DineSafe place (name + postal / street #, or hand alias). Returns the place id or null. */
function matchPlaceId(sv) {
  const hand = aliasFile.matches[sv.id];
  if (hand) {
    const d = dsVenues.find((x) => x.estId === hand.estId);
    if (d) return d.id;
  }
  const postal = (sv.location.postalCode || '').replace(/\s/g, '').toUpperCase();
  if (!postal) return null;
  const c = core(sv.name);
  const num = streetNo(sv.location.street);
  let best = null;
  for (const d of byFsa.get(postal.slice(0, 3)) ?? []) {
    const samePostal = d.postal && d.postal.replace(/\s/g, '') === postal;
    const sameNo = num && streetNo(d.street) === num;
    const sim = jaccard(c, d._core);
    const contains = c.size && d._core.size && ([...c].every((w) => d._core.has(w)) || [...d._core].every((w) => c.has(w)));
    const ok = (sim >= 0.67 || (contains && sim >= 0.5)) && (samePostal || sameNo);
    if (ok && (!best || sim > best.sim)) best = { d, sim };
  }
  if (best) return best.d.id;
  const same = (byFsa.get(postal.slice(0, 3)) ?? []).filter((d) => jaccard(c, d._core) === 1);
  if (same.length === 1) return same[0].id;
  return null;
}

/* Retired job venues → /place/ 301s when a DineSafe page exists (name + postal). Keep prior redirects if
 * directory.json is missing this run, and drop redirects for venues that are live again. */
const venueRedirects = { ...prevVenueRedirects };
for (const id of Object.keys(venueRedirects)) {
  if (liveVenueIds.has(id) || reviewedIds.has(id)) delete venueRedirects[id];
}
if (dsVenues.length) {
  for (const sv of Object.values(venuesArchive.venues ?? {})) {
    if (liveVenueIds.has(sv.id) || reviewedIds.has(sv.id)) continue;
    const placeId = matchPlaceId(sv);
    if (placeId) venueRedirects[sv.id] = placeId;
  }
}
const redirectedIds = new Set(Object.keys(venueRedirects));

const staticVenues = [
  ...jobs.venues,
  ...reviewed.filter((r) => !liveVenueIds.has(r.id)),
  ...Object.values(venuesArchive.venues ?? {}).filter((v) => !liveVenueIds.has(v.id) && !reviewedIds.has(v.id) && !redirectedIds.has(v.id)),
];

const staticIds = new Set(staticVenues.map((v) => v.id));
const alias = new Set(); // directory estIds already matched to a static venue
const matches = [];
// old directory id -> static venue id, so /place/<old-id>/ can 301 to the one canonical /venues/<id>/ page
const placeAliases = {};
const claim = (d, sv, how, sim) => {
  alias.add(d.estId);
  placeAliases[d.id] = sv.id;
  matches.push({ jobVenue: sv.name, ds: d.name, dsAddress: `${d.street}, ${d.postal ?? ''}`.trim(), how, sim });
  d.id = sv.id;
};

/* 1) Hand-checked matches (lib/venue-aliases.json): employer-site venues carry no address, so a person verified each
      against the employer's own location page. The DineSafe estId, the address and the evidence URL are recorded. */
for (const [venueId, a] of Object.entries(aliasFile.matches)) {
  const sv = staticVenues.find((v) => v.id === venueId);
  const d = dsVenues.find((x) => x.estId === a.estId);
  if (!sv || !d) { console.warn(`  alias skipped (venue or DineSafe record not found): ${venueId} -> ${a.estId}`); continue; }
  if (dsVenues.some((x) => x.id === sv.id)) continue;
  claim(d, sv, 'verified-address', 1);
}
for (const sv of staticVenues) {
  if (dsVenues.some((d) => d.id === sv.id)) continue; // already a directory id (reviewed directory venue) or matched by hand above
  const postal = (sv.location.postalCode || '').replace(/\s/g, '').toUpperCase();
  if (!postal) continue;
  const c = core(sv.name);
  const num = streetNo(sv.location.street);
  let best = null;
  for (const d of byFsa.get(postal.slice(0, 3)) ?? []) {
    if (alias.has(d.estId) || staticIds.has(d.id)) continue;
    const samePostal = d.postal && d.postal.replace(/\s/g, '') === postal;
    const sameNo = num && streetNo(d.street) === num;
    const sim = jaccard(c, d._core);
    const contains = c.size && d._core.size && ([...c].every((w) => d._core.has(w)) || [...d._core].every((w) => c.has(w)));
    // names must agree; location must agree at least to postal code or street number
    const ok = (sim >= 0.67 || (contains && sim >= 0.5)) && (samePostal || sameNo);
    if (ok && (!best || sim > best.sim)) best = { d, sim };
  }
  if (best) claim(best.d, sv, samePostalOrNo(best.d, postal, num), Math.round(best.sim * 100) / 100);
}

/* 3) Same postal AREA (first 3 characters) plus an identical normalised name, and exactly one such record in that area:
      Job Bank gives the employer's mailing postal code, which is often a neighbouring code on the same block. */
for (const sv of staticVenues) {
  if (sv.id !== undefined && dsVenues.some((d) => d.id === sv.id)) continue; // already matched
  const postal = (sv.location.postalCode || '').replace(/\s/g, '').toUpperCase();
  if (!postal) continue;
  const c = core(sv.name);
  const same = (byFsa.get(postal.slice(0, 3)) ?? []).filter((d) => !alias.has(d.estId) && !staticIds.has(d.id) && jaccard(c, d._core) === 1);
  if (same.length === 1) claim(same[0], sv, 'same-area-exact-name', 1);
}
function samePostalOrNo(d, postal, num) {
  return d.postal && d.postal.replace(/\s/g, '') === postal ? 'postal+name' : num && streetNo(d.street) === num ? 'street-no+name' : 'name';
}
const isStatic = (d) => staticIds.has(d.id);

/* ───────── outputs ───────── */
const KIND_CODE = ['restaurant', 'takeout', 'cafe', 'bakery', 'bar', 'banquet', 'caterer', 'foodcourt', 'club', 'icecream', 'truck', 'boat', 'other'];
const kc = (k) => KIND_CODE.indexOf(k);

const DS = 'public/data/ds';
rmSync(DS, { recursive: true, force: true });
mkdirSync(`${DS}/s`, { recursive: true });
mkdirSync(`${DS}/a`, { recursive: true });

const compactInsp = (i) => ({ d: i.d, s: i.s, ...(i.inf.length ? { i: i.inf.map((x) => (x.v ? [x.t, x.v] : [x.t])) } : {}), ...(i.o ? { o: i.o } : {}) });
const record = (v) => ({
  id: v.id, n: v.name, st: v.street, ...(v.unit ? { u: v.unit } : {}), ...(v.postal ? { p: v.postal } : {}),
  k: v.kind, t: v.type, ...(v.typeSource ? { ts: v.typeSource } : {}),
  ...(isStatic(v) ? { a: 1 } : {}),
  i: v.insp.map(compactInsp),
});

const shards = {};
const areas = {};
const idx = [];
const indexableFsas = new Set();
for (const v of dsVenues) {
  (shards[shardOf(v.id)] ??= {})[v.id] = record(v);
  const f = fsaOf(v.postal);
  idx.push([v.id, v.name, v.street, f, kc(v.kind)]);
  // 0 = dynamic /place/ page (never indexed), 1 = static /venues/ page, 2 = static page that is indexable (approved review or open job)
  const flag = isStatic(v) ? (indexableIds.has(v.id) ? 2 : 1) : 0;
  if (f) (areas[f] ??= []).push([v.id, v.name, v.street, kc(v.kind), flag]);
  if (f && flag === 2) indexableFsas.add(f);
}
for (const [k, o] of Object.entries(shards)) writeFileSync(`${DS}/s/${k}.json`, JSON.stringify(o));
for (const [f, list] of Object.entries(areas)) writeFileSync(`${DS}/a/${f}.json`, JSON.stringify(list.sort((a, b) => a[1].localeCompare(b[1]))));
idx.sort((a, b) => a[1].localeCompare(b[1]));
writeFileSync(`${DS}/idx.json`, JSON.stringify({ kinds: KIND_CODE, v: idx }));

// static pages: matched/archived/reviewed venues get their inspections baked into the page
const stat = {};
for (const v of dsVenues) if (isStatic(v)) stat[v.id] = record(v);
mkdirSync('lib/generated', { recursive: true });
writeFileSync('lib/generated/directory-static.json', JSON.stringify(stat, null, 1) + '\n');

const byKind = {};
for (const v of dsVenues) byKind[v.kind] = (byKind[v.kind] ?? 0) + 1;
const meta = {
  generatedAt: raw?.generatedAt ?? null,
  latestInspection: raw?.latestInspection ?? null,
  source: raw?.source ?? null,
  total: dsVenues.length,
  withStaticPage: Object.keys(stat).length,
  indexableVenues: [...staticVenues].filter((v) => indexableIds.has(v.id)).length,
  indexableFsas: [...indexableFsas].sort(),
  byKind,
  fsaCounts: Object.fromEntries(Object.entries(areas).map(([f, l]) => [f, l.length]).sort()),
};
writeFileSync('lib/generated/directory-meta.json', JSON.stringify(meta, null, 1) + '\n');
console.log(`directory: ${dsVenues.length} venues (${Object.keys(shards).length} shards, ${Object.keys(areas).length} postal areas); ${matches.length} job/review venues matched to DineSafe; ${Object.keys(stat).length} static pages carry inspections; ${indexableIds.size} venue pages indexable (approved review or open job), ${indexableFsas.size} postal areas indexable`);
writeFileSync('lib/generated/place-aliases.json', JSON.stringify(placeAliases, null, 1) + '\n');
writeFileSync('lib/generated/venue-matches.json', JSON.stringify(matches, null, 1) + '\n');
writeFileSync(
  'lib/generated/venue-redirects.json',
  JSON.stringify(
    {
      _about:
        'Retired /venues/<id>/ → /place/<id>/ 301s when a DineSafe match exists (name + postal, or hand alias). Consumed by postbuild _redirects.',
      redirects: Object.fromEntries(Object.entries(venueRedirects).sort(([a], [b]) => a.localeCompare(b))),
    },
    null,
    1
  ) + '\n'
);
console.log(`venue-redirects: ${Object.keys(venueRedirects).length} retired /venues/ → /place/`);
for (const m of matches) console.log(`  match [${m.how}]: ${m.jobVenue}  <->  ${m.ds}, ${m.dsAddress}  (${m.sim})`);
