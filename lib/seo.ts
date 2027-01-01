import { currentJobs, generatedAt, jobs, venues } from './data';
import { roleLabels, formatPay, formatPlace } from './filters';
import { fitTitle, MIN_ITEMS_TO_INDEX, pickTitle, TITLE_BODY_MAX } from './site';
import { indexableVenueIds } from './indexable.mjs';
import reviewStatsJson from './generated/review-stats.json';
import landingsArchiveJson from './generated/landings-archive.json';
import { Job, JobRole, Venue } from './types';

/**
 * Everything the search pages say comes from the real postings in lib/generated/jobs.json and (once they exist)
 * approved-review aggregates in lib/generated/review-stats.json. Thin / empty landings are noindex + left out of
 * the sitemap; role-city URLs that once had jobs stay built (landings-archive.json) so they do not 404.
 */

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export { fitTitle, pickTitle, TITLE_BODY_MAX, TITLE_MAX, TITLE_SUFFIX } from './site';

/** Today (America/Toronto) as YYYY-MM-DD, evaluated at build time. */
export const todayISO = (): string => process.env.SEO_TODAY || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });

export const isExpired = (j: Pick<Job, 'validThrough'>): boolean => !!j.validThrough && j.validThrough < todayISO();
/** Currently open postings: in the latest refresh and not past validThrough. Retired archived postings (kept only so
 *  their old URLs resolve) are excluded, so every "open jobs" / "current postings" count reflects current data. */
export const liveJobs: Job[] = currentJobs.filter((j) => !isExpired(j));

/** Date of the last data refresh (YYYY-MM-DD, Toronto), used as sitemap lastmod for list pages. */
export const dataDate = new Date(generatedAt).toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });

export const roleNoun: Record<JobRole, string> = {
  'line-cook': 'line cook',
  chef: 'chef and sous chef',
  dishwasher: 'dishwasher',
  bartender: 'bartender',
  server: 'server',
  host: 'host',
  barista: 'barista',
  'prep-cook': 'prep cook',
};
export const roleTitle = (r: JobRole) => roleNoun[r].replace(/^./, (c) => c.toUpperCase());

/* ───────── reviews (aggregate only, from the last sync) ───────── */

type ReviewStat = { n: number; avg: number };
const reviewStats = reviewStatsJson as Record<string, ReviewStat>;
export const reviewStatFor = (venueId: string): ReviewStat | null => reviewStats[venueId] ?? null;

/* ───────── numbers ───────── */

const median = (xs: number[]) => {
  const a = [...xs].sort((x, y) => x - y);
  const m = a.length / 2;
  return a.length % 2 ? a[(a.length - 1) / 2] : (a[m - 1] + a[m]) / 2;
};
const $ = (n: number) => (Number.isInteger(n) ? `$${n.toLocaleString('en-CA')}` : `$${n.toFixed(2)}`);

export function jobStats(list: Job[]) {
  const hourly = list.filter((j) => j.pay?.unit === 'hour').map((j) => j.pay!);
  const yearly = list.filter((j) => j.pay?.unit === 'year').map((j) => j.pay!);
  const count = <K extends string>(keys: K[]) => {
    const m = new Map<K, number>();
    keys.forEach((k) => m.set(k, (m.get(k) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
  };
  return {
    n: list.length,
    employers: new Set(list.map((j) => j.employer.toLowerCase())).size,
    topEmployers: count(list.map((j) => j.employer)).slice(0, 3),
    topCities: count(list.map((j) => j.location.city)).slice(0, 4),
    topRoles: count(list.map((j) => j.role)).slice(0, 4),
    fullTime: list.filter((j) => j.employmentType === 'full-time').length,
    partTime: list.filter((j) => j.employmentType === 'part-time').length,
    payStated: list.filter((j) => j.pay).length,
    hourly: hourly.length
      ? { n: hourly.length, low: Math.min(...hourly.map((p) => p.min)), high: Math.max(...hourly.map((p) => p.max)), median: median(hourly.map((p) => (p.min + p.max) / 2)) }
      : null,
    yearly: yearly.length
      ? { n: yearly.length, low: Math.min(...yearly.map((p) => p.min)), high: Math.max(...yearly.map((p) => p.max)), median: median(yearly.map((p) => (p.min + p.max) / 2)) }
      : null,
    latest: list.map((j) => j.postedDate).sort().at(-1) ?? null,
  };
}
export type JobStats = ReturnType<typeof jobStats>;

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function paySentence(s: JobStats, subject: string): string {
  if (!s.hourly && !s.yearly) return `None of these postings state a wage, so there is no posted pay to compare for ${subject}. That itself is worth knowing before you apply.`;
  const bits: string[] = [];
  if (s.hourly)
    bits.push(
      `${plural(s.hourly.n, 'posting')} state${s.hourly.n === 1 ? 's' : ''} an hourly wage, ${s.hourly.low === s.hourly.high ? `at ${$(s.hourly.low)}` : `from ${$(s.hourly.low)} to ${$(s.hourly.high)}`} an hour (middle of the postings: ${$(s.hourly.median)})`
    );
  if (s.yearly)
    bits.push(`${plural(s.yearly.n, 'posting')} give${s.yearly.n === 1 ? 's' : ''} a yearly salary, ${$(s.yearly.low)} to ${$(s.yearly.high)}`);
  return `${bits.join('; ')}. ${s.n - s.payStated > 0 ? `${plural(s.n - s.payStated, 'posting')} leave pay out.` : 'Every posting states pay.'}`;
}

/* ───────── landing pages: role, city, role-in-city ───────── */

export type Landing = {
  kind: 'role' | 'city' | 'role-city';
  slug: string;
  title: string;
  h1: string;
  description: string;
  intro: string[];
  jobs: Job[];
  stats: JobStats;
  indexable: boolean;
  role?: JobRole;
  city?: string;
  /** internal links to sibling pages (all real, all generated) */
  related: { href: string; label: string }[];
};

const roleList = (Object.keys(roleLabels) as JobRole[]).filter((r) => liveJobs.some((j) => j.role === r));
/** One entry per city, case-insensitive: feeds sometimes write "whitby" and "Whitby", which produced two landing pages on
 *  the same /jobs/whitby/ URL (one indexable, one noindex). Use the most common spelling, preferring a capitalized one. */
const cityList = (() => {
  const bySlug = new Map<string, Map<string, number>>();
  for (const j of liveJobs) {
    const c = j.location.city;
    const s = slugify(c);
    const m = bySlug.get(s) ?? new Map<string, number>();
    m.set(c, (m.get(c) ?? 0) + 1);
    bySlug.set(s, m);
  }
  return [...bySlug.values()].map((m) =>
    [...m.entries()].sort((a, b) => Number(/^[A-Z]/.test(b[0])) - Number(/^[A-Z]/.test(a[0])) || b[1] - a[1] || a[0].localeCompare(b[0]))[0][0]
  );
})();

const byRole = (r: JobRole) => liveJobs.filter((j) => j.role === r);
const byCity = (c: string) => liveJobs.filter((j) => slugify(j.location.city) === slugify(c));
const byBoth = (r: JobRole, c: string) => liveJobs.filter((j) => j.role === r && slugify(j.location.city) === slugify(c));

const cityIs = (c: string) => (c === 'Toronto' ? 'Toronto' : `${c} (GTA)`);
const empLine = (s: JobStats) => {
  // only mention employers when some actually have more than one opening (otherwise "most openings" would be a tie)
  const multi = s.topEmployers.filter(([, n]) => n > 1);
  return multi.length ? `Employers with the most openings: ${list(multi.map(([e, n]) => `${e} (${n})`))}.` : '';
};
const latestLine = (s: JobStats) => (s.latest ? `The newest posting here went up on ${s.latest}.` : '');
const hoursLine = (s: JobStats) =>
  s.fullTime || s.partTime
    ? `${s.fullTime ? plural(s.fullTime, 'role') + ' full-time' : ''}${s.fullTime && s.partTime ? ' and ' : ''}${s.partTime ? plural(s.partTime, 'role') + ' part-time' : ''}.`
    : '';

/** Roles that have a /pay/<role>/ page (defined before the landings, which link to it). */
export const payRoles: JobRole[] = ['line-cook', 'prep-cook', 'dishwasher', 'chef', 'server', 'bartender', 'host'];

function roleLanding(r: JobRole): Landing {
  const js = byRole(r), s = jobStats(js);
  const cities = s.topCities.map(([c, n]) => `${c} (${n})`);
  return {
    kind: 'role', slug: r, role: r, jobs: js, stats: s,
    indexable: js.length >= MIN_ITEMS_TO_INDEX,
    title: pickTitle([
      `${roleTitle(r)} jobs in Toronto & the GTA (${js.length} open)`,
      `${roleTitle(r)} jobs in Toronto & GTA (${js.length} open)`,
      `${roleTitle(r)} jobs, Toronto & GTA (${js.length})`,
      `${roleTitle(r)} jobs in the GTA`,
    ]),
    h1: `${roleTitle(r)} jobs in Toronto & the GTA`,
    description: `${plural(js.length, `real ${roleNoun[r]} job`)} across the GTA from ${plural(s.employers, 'employer')}${s.hourly ? `, posted wages ${$(s.hourly.low)}–${$(s.hourly.high)}/hr` : ''}. Pay, tips and what workers say about each place.`,
    intro: [
      `${plural(js.length, `${roleNoun[r]} job`)} ${js.length === 1 ? 'is' : 'are'} open across the Greater Toronto Area right now, from ${plural(s.employers, 'employer')}. Most are in ${list(cities)}. ${hoursLine(s)}`,
      `${paySentence(s, `${roleNoun[r]} work`)} ${empLine(s)} ${latestLine(s)}`,
      `Every listing links to its original posting on Job Bank or the employer's own careers page. Posted pay is what the employer wrote, not what people actually take home: see what workers report on the pay by role page, and add yours if you've done this job.`,
    ],
    related: [
      ...(payRoles.includes(r) ? [{ href: `/pay/${r}/`, label: `${roleTitle(r)} pay in the GTA` }] : []),
      ...s.topCities.map(([c]) => c).filter((c) => byBoth(r, c).length >= MIN_ITEMS_TO_INDEX).map((c) => ({ href: `/jobs/${r}-in-${slugify(c)}/`, label: `${roleTitle(r)} jobs in ${c}` })),
    ],
  };
}

function cityLanding(c: string): Landing {
  const js = byCity(c), s = jobStats(js);
  const roles = s.topRoles.map(([r, n]) => `${n} ${roleNoun[r as JobRole]}`);
  return {
    kind: 'city', slug: slugify(c), city: c, jobs: js, stats: s,
    indexable: js.length >= MIN_ITEMS_TO_INDEX,
    title: pickTitle([
      `Restaurant jobs in ${c} (${js.length} open)`,
      `Restaurant jobs in ${c}`,
      `Jobs in ${c}`,
    ]),
    h1: `Restaurant & kitchen jobs in ${c}`,
    description: `${plural(js.length, `real hospitality job`)} in ${c} from ${plural(s.employers, 'employer')}: ${list(roles.slice(0, 3))}. Stated pay, and honest worker reviews of the places hiring.`,
    intro: [
      `${plural(js.length, 'hospitality job')} ${js.length === 1 ? 'is' : 'are'} posted in ${cityIs(c)} right now by ${plural(s.employers, 'employer')}. By role: ${list(roles)}. ${hoursLine(s)}`,
      `${paySentence(s, `jobs in ${c}`)} ${empLine(s)} ${latestLine(s)}`,
      `Each listing links to its original posting. Worked at one of these places? Leave an anonymous ticket on its venue page so the next person knows what ${c} kitchens and dining rooms are really like.`,
    ],
    related: [
      ...s.topRoles.map(([r]) => r as JobRole).filter((r) => byBoth(r, c).length >= MIN_ITEMS_TO_INDEX).map((r) => ({ href: `/jobs/${r}-in-${slugify(c)}/`, label: `${roleTitle(r)} jobs in ${c}` })),
      ...s.topRoles.map(([r]) => ({ href: `/jobs/${r}/`, label: `${roleTitle(r as JobRole)} jobs, whole GTA` })),
    ],
  };
}

function roleCityLanding(r: JobRole, c: string): Landing {
  const js = byBoth(r, c), s = jobStats(js);
  if (js.length === 0) return emptyRoleCityLanding(r, c);
  return {
    kind: 'role-city', slug: `${r}-in-${slugify(c)}`, role: r, city: c, jobs: js, stats: s,
    indexable: js.length >= MIN_ITEMS_TO_INDEX,
    title: pickTitle([
      `${roleTitle(r)} jobs in ${c} (${js.length} open)`,
      `${roleTitle(r)} jobs in ${c}`,
      `${roleTitle(r)} jobs, ${c}`,
    ]),
    h1: `${roleTitle(r)} jobs in ${c}`,
    description: `${plural(js.length, `${roleNoun[r]} job`)} in ${c}, ON from ${plural(s.employers, 'employer')}${s.hourly ? `. Posted wages ${$(s.hourly.low)}–${$(s.hourly.high)}/hr` : ''}. Real postings, with what workers say about each place.`,
    intro: [
      `Looking for ${roleNoun[r]} work in ${c}? There ${js.length === 1 ? 'is' : 'are'} ${plural(js.length, 'open posting')} from ${plural(s.employers, 'employer')} today. ${hoursLine(s)}`,
      `${paySentence(s, `${roleNoun[r]} jobs in ${c}`)} ${empLine(s)} ${latestLine(s)}`,
      `Every listing comes from Job Bank or the employer's own careers page and links back to it. Before you apply, check the venue pages for worker reviews, and see what ${roleNoun[r]}s across the GTA report earning on the pay page.`,
    ],
    related: [
      { href: `/jobs/${r}/`, label: `${roleTitle(r)} jobs across the GTA` },
      { href: `/jobs/${slugify(c)}/`, label: `All jobs in ${c}` },
      ...(payRoles.includes(r) ? [{ href: `/pay/${r}/`, label: `${roleTitle(r)} pay in the GTA` }] : []),
    ],
  };
}

/** Empty role-city page kept so a URL that once ranked does not 404 when openings dry up. */
function emptyRoleCityLanding(r: JobRole, c: string): Landing {
  // Only link to pages that exist from live jobs (or pay pages), so check-site stays clean.
  const nearbyRoles = roleList
    .filter((x) => x !== r && byCity(c).some((j) => j.role === x))
    .slice(0, 4)
    .map((x) => ({ href: `/jobs/${x}/`, label: `${roleTitle(x)} jobs across the GTA` }));
  const otherCitiesForRole = cityList
    .filter((x) => x !== c && byBoth(r, x).length > 0)
    .slice(0, 4)
    .map((x) => ({ href: `/jobs/${slugify(x)}/`, label: `Jobs in ${x}` }));
  const rolePage = roleList.includes(r) ? [{ href: `/jobs/${r}/`, label: `${roleTitle(r)} jobs across the GTA` }] : [];
  const cityPage = cityList.includes(c) ? [{ href: `/jobs/${slugify(c)}/`, label: `All jobs in ${c}` }] : [];
  const related = [
    ...rolePage,
    ...cityPage,
    { href: '/jobs/', label: 'All jobs' },
    ...(payRoles.includes(r) ? [{ href: `/pay/${r}/`, label: `${roleTitle(r)} pay in the GTA` }] : []),
    ...nearbyRoles.filter((x) => !rolePage.some((r0) => r0.href === x.href)),
    ...otherCitiesForRole.filter((x) => !cityPage.some((c0) => c0.href === x.href)),
  ];
  return {
    kind: 'role-city',
    slug: `${r}-in-${slugify(c)}`,
    role: r,
    city: c,
    jobs: [],
    stats: jobStats([]),
    indexable: false,
    title: pickTitle([
      `${roleTitle(r)} jobs in ${c}: none open now`,
      `${roleTitle(r)} jobs in ${c}: none open`,
      `${roleTitle(r)} jobs in ${c}`,
    ]),
    h1: `${roleTitle(r)} jobs in ${c}`,
    description: `No open ${roleNoun[r]} jobs in ${c} on 86list right now. Browse other hospitality roles nearby, or check back after the next refresh.`,
    intro: [
      `There are no open ${roleNoun[r]} postings in ${c} on 86list right now. Listings come from Job Bank and employers' own careers pages, and this page stays up so people who found it before still land somewhere useful.`,
      `Browse open jobs nearby, or leave an anonymous review of a ${c} kitchen or dining room so the next person knows what it is like.`,
    ],
    related,
  };
}

type ArchivedLanding = { slug: string; kind: string; role?: JobRole; city?: string };
const archivedRoleCity = ((landingsArchiveJson as { landings?: ArchivedLanding[] }).landings ?? []).filter(
  (l) => l.kind === 'role-city' && l.role && l.city
);

const liveRoleCitySlugs = new Set(
  roleList.flatMap((r) => cityList.filter((c) => byBoth(r, c).length >= MIN_ITEMS_TO_INDEX).map((c) => `${r}-in-${slugify(c)}`))
);

export const landings: Landing[] = [
  ...roleList.map(roleLanding),
  ...cityList.map(cityLanding),
  ...roleList.flatMap((r) => cityList.filter((c) => byBoth(r, c).length >= MIN_ITEMS_TO_INDEX).map((c) => roleCityLanding(r, c))),
  // Role-city URLs that once had enough jobs: keep the page (thin or empty, always noindex when below the bar).
  ...archivedRoleCity
    .filter((l) => !liveRoleCitySlugs.has(l.slug))
    .map((l) => roleCityLanding(l.role as JobRole, l.city as string)),
];
export const landingBySlug = new Map(landings.map((l) => [l.slug, l]));

/* ───────── pay-by-role pages (posted wages are real data; community numbers load live) ───────── */

export type PayPageData = { role: JobRole; stats: JobStats; indexable: boolean };
export const payPageFor = (role: JobRole): PayPageData => {
  const stats = jobStats(byRole(role));
  // indexable only when there are enough posted wages to say something real; community data is live and not in the static HTML
  return { role, stats, indexable: stats.payStated >= MIN_ITEMS_TO_INDEX };
};

/* ───────── venues ───────── */

export const venueJobs = (v: Venue) => liveJobs.filter((j) => j.venueId === v.id);
/** Indexable only with an approved review or an open job (rule in lib/indexable.mjs, shared with the build script). */
const indexableIds = indexableVenueIds(jobs, reviewStats, todayISO());
export const venueIndexable = (v: Venue) => indexableIds.has(v.id);
export const venueArea = (v: Venue) => formatPlace(v.location as Job['location']);

/** Title for a venue page, aimed at the "<venue> reviews" search. Template adds " | 86list"; body stays ≤ TITLE_BODY_MAX.
 *  Prefer keeping the full venue name; only truncate the name when every natural variant still overflows. */
export function venueTitle(v: Venue): string {
  const area = venueArea(v);
  const variants = [
    `${v.name} staff reviews, pay & tips (${area})`,
    `${v.name} staff reviews & pay (${area})`,
    `${v.name} staff reviews (${area})`,
    `${v.name} staff reviews`,
    `${v.name} reviews`,
  ];
  const fitted = pickTitle(variants);
  // If the name alone forced a mid-name ellipsis, keep a short unique place marker when it fits.
  if (fitted.includes('…') && v.location.postalCode) {
    const withPostal = fitTitle(`${v.name} reviews (${v.location.postalCode.slice(0, 3)})`);
    if (!withPostal.endsWith('…') || withPostal.length >= fitted.length) return withPostal;
  }
  return fitted;
}

/** Local copy of title-case so seo.ts does not import jsonld (jsonld imports seo for reviewStatFor). */
const niceJobTitle = (t: string) => t.replace(/\b([a-z])/g, (_, c: string) => c.toUpperCase());

/** Job posting <title> body: keep unique (title + employer + place), truncate cleanly under the 65-char document cap. */
export function jobPageTitle(job: Job): string {
  const title = niceJobTitle(job.title);
  const place = formatPlace(job.location);
  const city = job.location.city;
  return pickTitle([
    `${title} at ${job.employer}, ${place}`,
    `${title} at ${job.employer} (${city})`,
    `${title} at ${job.employer}`,
    `${title} · ${job.employer}`,
    `${title} (${city})`,
  ]);
}

/** Some employers post the same job twice (a repost, or the same role at two locations that share a neighbourhood label), which
 *  gave two pages the same <title> and description. For those, add the street, else the posted date, else the posting id. */
const jobTitleCounts = new Map<string, number>();
for (const j of jobs) jobTitleCounts.set(jobPageTitle(j), (jobTitleCounts.get(jobPageTitle(j)) ?? 0) + 1);
const shortDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
const jobSiblings = (job: Job) => jobs.filter((j) => jobPageTitle(j) === jobPageTitle(job));

/** Short marker for duplicate titles: street number + street name when the locations differ, else the posted date, else the id. */
function jobPageTag(job: Job, siblings: Job[]): string {
  const streets = new Set(siblings.map((s) => (s.location.street ?? '').toLowerCase()));
  if (job.location.street && streets.size > 1) return job.location.street.replace(/\s+suite.*$/i, '').split(' ').slice(0, 2).join(' ');
  const dates = new Set(siblings.map((s) => s.postedDate));
  if (dates.size > 1) return shortDate(job.postedDate);
  return `ref ${job.id.slice(-4)}`;
}

/** Compact base title used only when the normal title is shared and a marker has to fit in the 56-character title body. */
function jobPageTitleShort(job: Job): string {
  return `${niceJobTitle(job.title)} at ${job.employer}, ${job.location.city}`;
}

export function uniqueJobPageTitle(job: Job): string {
  const base = jobPageTitle(job);
  if ((jobTitleCounts.get(base) ?? 0) < 2) return base;
  const tag = jobPageTag(job, jobSiblings(job));
  const short = jobPageTitleShort(job);
  const withCity = `${short} (${tag})`;
  if (withCity.length <= TITLE_BODY_MAX) return withCity;
  const noCity = `${niceJobTitle(job.title)} at ${job.employer} (${tag})`;
  if (noCity.length <= TITLE_BODY_MAX) return noCity;
  return fitTitle(`${niceJobTitle(job.title)} (${tag})`);
}

export function jobPageDescription(job: Job, pay: string): string {
  const base = `${niceJobTitle(job.title)} job at ${job.employer} in ${formatPlace(job.location)}${pay}. Posted ${job.postedDate}.`;
  const tail = ' See pay, apply at the source, and read what workers say about the place.';
  if ((jobTitleCounts.get(jobPageTitle(job)) ?? 0) < 2) return (base + tail).slice(0, 300);
  const sib = jobSiblings(job);
  const streets = new Set(sib.map((s) => (s.location.street ?? '').toLowerCase()));
  const where = job.location.street && streets.size > 1 ? ` Location: ${job.location.street}.` : ` Posting ref ${job.id}.`;
  return (base + where + tail).slice(0, 300);
}

const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);

/** Two locations of the same chain can share a name and neighbourhood (e.g. two Scarborough branches), which gave both venue
 *  pages the same title and description. For those, add the street so each page is distinct. */
const venueTitleCounts = new Map<string, number>();
for (const v of venues) venueTitleCounts.set(venueTitle(v), (venueTitleCounts.get(venueTitle(v)) ?? 0) + 1);
const venueStreet = (v: Venue) => ((v.location as Job['location']).street ?? '').trim();

export function uniqueVenueTitle(v: Venue): string {
  const base = venueTitle(v);
  if ((venueTitleCounts.get(base) ?? 0) < 2 || !venueStreet(v)) return base;
  return fitTitle(`${v.name} staff reviews (${venueStreet(v).replace(/\s+suite.*$/i, '')})`);
}

export function uniqueVenueDescription(v: Venue): string {
  const base = venueDescription(v);
  if ((venueTitleCounts.get(venueTitle(v)) ?? 0) < 2 || !venueStreet(v)) return base;
  return `${venueStreet(v)}. ${base}`.slice(0, 300);
}

/** Meta description: says plainly whether there are reviews, and invites the first one when there are none. */
export function venueDescription(v: Venue): string {
  const stat = reviewStatFor(v.id);
  const area = venueArea(v);
  const jobsHere = venueJobs(v).length;
  const jobBit = jobsHere ? ` ${jobsHere} open ${jobsHere === 1 ? 'job' : 'jobs'} listed.` : '';
  const build = (jb: string) => stat
    ? `${stat.n} staff ${stat.n === 1 ? 'review' : 'reviews'} of ${v.name} (${area}), ${stat.avg.toFixed(1)}/5 overall. Pay, tips, scheduling and management, from people who worked there.${jb}`
    : `Worked at ${v.name} in ${area}? No staff reviews yet. Be the first to share pay, tips and management, anonymously, in about a minute.${jb}`;
  const full = build(jobBit);
  return full.length <= 158 ? full : clip(build(''), 158);
}

/** Opening paragraph for a venue page. Built from this venue's own facts; says "none yet" when that is the truth. */
export function venueIntro(v: Venue): string {
  const stat = reviewStatFor(v.id);
  const area = venueArea(v);
  return stat
    ? `What is it like to work at ${v.name} in ${area}? Here are anonymous reviews from people who worked there, on pay, tips, scheduling, management and safety.`
    : `Looking for reviews of ${v.name} in ${area}? Nobody has reviewed it on 86list yet, so there is nothing to read, and we will never make something up. If you have worked here, you can write the first review: pay, tips, scheduling, management and safety, anonymous and about a minute.`;
}

export { formatPay };
