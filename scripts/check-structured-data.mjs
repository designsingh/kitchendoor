// Local structured-data + indexing check over the static export in out/. Run after `npm run build`.
//   node scripts/check-structured-data.mjs            (exit 1 on any error)
// Checks JobPosting against Google's required/recommended fields, LocalBusiness/AggregateRating sanity,
// that expired postings carry no JobPosting and no sitemap entry, and that every sitemap URL is indexable + canonical.
import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join } from 'path';

const OUT = 'out';
const SITE = 'https://86list.ca';
const errors = [], warnings = [];
const err = (p, m) => errors.push(`${p}: ${m}`);
const warn = (p, m) => warnings.push(`${p}: ${m}`);

const pages = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f === 'index.html') pages.push(p);
  }
})(OUT);

const urlOf = (file) => `${SITE}${file.slice(OUT.length).replace(/index\.html$/, '')}`;
const ldOf = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1].replace(/\\u003c/g, '<')));
const metaRobots = (html) => (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] ?? '';
const canonical = (html) => (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/;
const EMPLOYMENT = new Set(['FULL_TIME', 'PART_TIME', 'CONTRACTOR', 'TEMPORARY', 'INTERN', 'VOLUNTEER', 'PER_DIEM', 'OTHER']);
const UNITS = new Set(['HOUR', 'DAY', 'WEEK', 'MONTH', 'YEAR']);

let jobPostings = 0, venues = 0, rated = 0, jobPagesNoLd = 0;
const withJobPosting = new Set();

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const url = urlOf(file);
  let lds;
  try { lds = ldOf(html); } catch (e) { err(url, `JSON-LD does not parse: ${e.message}`); continue; }

  for (const ld of lds) {
    if (ld['@type'] === 'JobPosting') {
      jobPostings++; withJobPosting.add(url);
      for (const k of ['title', 'description', 'datePosted']) if (!ld[k] || typeof ld[k] !== 'string') err(url, `JobPosting missing required "${k}"`);
      if (!ld.hiringOrganization?.name) err(url, 'JobPosting missing hiringOrganization.name');
      const a = ld.jobLocation?.address;
      if (!a) err(url, 'JobPosting missing jobLocation.address');
      else {
        if (!a.addressCountry) err(url, 'address missing addressCountry (required)');
        if (!a.addressLocality) err(url, 'address missing addressLocality');
        if (!a.addressRegion) warn(url, 'address missing addressRegion (recommended)');
      }
      if (ld.datePosted && !ISO_DATE.test(ld.datePosted) && !ISO_DT.test(ld.datePosted)) err(url, `datePosted not ISO 8601: ${ld.datePosted}`);
      if (ld.validThrough) {
        if (!ISO_DT.test(ld.validThrough)) err(url, `validThrough not ISO 8601 datetime: ${ld.validThrough}`);
        else if (ld.datePosted && ld.validThrough.slice(0, 10) < ld.datePosted) err(url, 'validThrough is before datePosted');
      } else if (/jobbank\.gc\.ca/.test(ld.sameAs || '')) warn(url, 'no validThrough (recommended)'); // employer boards have no expiry: the posting drops when it leaves the board
      if (ld.employmentType && !EMPLOYMENT.has(ld.employmentType)) err(url, `bad employmentType ${ld.employmentType}`);
      if (!ld.employmentType) warn(url, 'no employmentType (recommended)');
      if (ld.baseSalary) {
        const b = ld.baseSalary, v = b.value ?? {};
        if (b['@type'] !== 'MonetaryAmount' || b.currency !== 'CAD') err(url, 'baseSalary must be MonetaryAmount in CAD');
        if (!UNITS.has(v.unitText)) err(url, `baseSalary unitText invalid: ${v.unitText}`);
        const has = v.value != null || (v.minValue != null && v.maxValue != null);
        if (!has) err(url, 'baseSalary has no value/minValue+maxValue');
        if (v.minValue != null && v.minValue > v.maxValue) err(url, 'baseSalary min > max');
        if (v.unitText === 'HOUR' && (v.minValue ?? v.value) < 10) err(url, 'implausible hourly salary');
      }
      if (ld.directApply !== false) err(url, 'directApply must be false (apply happens at the source)');
      if (!/^https:\/\//.test(ld.sameAs || '')) err(url, 'sameAs should link the original posting (Job Bank or the employer careers page)');
      if (ld.url !== url) err(url, `JobPosting url ${ld.url} != page url`);
      if (!ld.identifier?.value) warn(url, 'no identifier');
      if (/<script|javascript:/i.test(ld.description)) err(url, 'description contains script');
    } else if (ld['@type'] === 'LocalBusiness') {
      venues++;
      if (!ld.name) err(url, 'LocalBusiness missing name');
      if (!ld.address?.addressLocality || !ld.address?.addressCountry) err(url, 'LocalBusiness address incomplete');
      if (ld.aggregateRating) {
        rated++;
        const r = ld.aggregateRating;
        if (!(r.ratingValue >= 1 && r.ratingValue <= 5) || !(r.ratingCount >= 1)) err(url, 'AggregateRating out of range');
      }
    } else if (ld['@type'] === 'BreadcrumbList') {
      if (!ld.itemListElement?.length) err(url, 'empty BreadcrumbList');
    }
  }

  if (/\/jobs\/(jb|wk|gh|bz)-/.test(url)) {
    const noindex = /noindex/.test(metaRobots(html));
    if (!lds.some((l) => l['@type'] === 'JobPosting')) {
      jobPagesNoLd++;
      if (!/This posting has closed|This posting has expired|expired|closed/.test(html)) err(url, 'job page has no JobPosting and is not marked expired');
      if (!noindex && !/noindex/.test(readFileSync(join(OUT, 'robots.txt'), 'utf8') + metaRobots(html))) err(url, 'expired job page is indexable');
    }
  }
}

// sitemap + indexing consistency
// /sitemap.xml is a sitemap INDEX (scripts/write-sitemaps.mjs); expand it into the child sitemaps' page URLs.
const smIndex = readFileSync(join(OUT, 'sitemap.xml'), 'utf8');
const sm = [...smIndex.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => readFileSync(join(OUT, m[1].replace(SITE, '').replace(/\/$/, '')), 'utf8')).join('\n');
const smUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const launched = !/Disallow: \/\s*$/m.test(readFileSync(join(OUT, 'robots.txt'), 'utf8'));
for (const u of smUrls) {
  if (/\/places\/[A-Z]\d[A-Z]\/$/.test(u)) continue; // postal-area pages are rendered by a Pages Function (functions/places/[fsa].ts), not built
  const f = join(OUT, u.replace(SITE, ''), 'index.html');
  if (!existsSync(f)) { err(u, 'in sitemap but no page built'); continue; }
  const html = readFileSync(f, 'utf8');
  if (canonical(html) !== u) err(u, `canonical ${canonical(html)} != sitemap url`);
  if (launched && /noindex/.test(metaRobots(html))) err(u, 'in sitemap but noindex');
  if (/\/jobs\/(?:jb|wk|gh|bz)-/.test(u) && !withJobPosting.has(u)) err(u, 'expired/no-JobPosting job in sitemap');
}
if (new Set(smUrls).size !== smUrls.length) err('sitemap', 'duplicate urls');
// directory indexing rule: every built venue page is either in the sitemap and indexable, or out of it and noindex,follow
if (launched) {
  const inSm = new Set(smUrls);
  for (const p of pages.filter((f) => /\/venues\/[^/]+\/index\.html$/.test(f))) {
    const u = urlOf(p);
    const html = readFileSync(p, 'utf8');
    const noindex = /noindex/.test(metaRobots(html));
    if (!inSm.has(u) && !noindex) err(u, 'venue page is out of the sitemap but not noindex');
    if (noindex && !/follow/.test(metaRobots(html))) err(u, 'noindex venue page should be noindex,follow');
  }
}
if (!/<lastmod>/.test(sm)) err('sitemap', 'no lastmod');

const byType = (re) => smUrls.filter((u) => re.test(u)).length;
console.log(JSON.stringify({
  mode: launched ? 'launched' : 'pre-launch (noindex)',
  htmlPages: pages.length,
  sitemapUrls: smUrls.length,
  sitemapByType: {
    jobPostings: byType(/\/jobs\/(?:jb|wk|gh|bz)-/),
    roleAndCityPages: byType(/\/jobs\/(?!(?:jb|wk|gh|bz)-)[^/]+\/$/),
    venues: byType(/\/venues\//),
    payRolePages: byType(/\/pay\/[^/]+\/$/),
    other: smUrls.length - byType(/\/jobs\/[^/]+\/$/) - byType(/\/venues\//) - byType(/\/pay\/[^/]+\/$/),
  },
  jobPostingBlocks: jobPostings, jobPagesWithoutJobPosting: jobPagesNoLd,
  localBusinessBlocks: venues, withAggregateRating: rated,
  warnings: warnings.length, errors: errors.length,
}, null, 1));
if (warnings.length) console.log('warnings (first 5):\n' + warnings.slice(0, 5).join('\n'));
if (errors.length) { console.log('ERRORS:\n' + errors.slice(0, 40).join('\n')); process.exit(1); }
console.log('structured-data check: OK');
