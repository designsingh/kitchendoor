import { execFileSync } from 'child_process';
import type { MetadataRoute } from 'next';
import { venues } from '@/lib/data';
import { abs } from '@/lib/site';
import { dataDate, isExpired, jobStats, landings, liveJobs, payPageFor, payRoles, venueIndexable, venueJobs } from '@/lib/seo';
import { jobs } from '@/lib/data';
import { directoryMeta } from '@/lib/directory';
import { PAGE_DATES } from '@/lib/page-dates';

export const dynamic = 'force-static';

/**
 * Sitemap index: /sitemap.xml (written by scripts/write-sitemaps.mjs after the build) lists /sitemap/0.xml:
 * site pages, landing pages, venue pages, job postings and postal-area pages.
 * Only pages we are willing to have indexed. A venue page (/venues/<id>/) is listed only when it has an approved review or an
 * open job (lib/indexable.mjs); every other directory venue is noindex,follow and left out entirely (no noindex URLs in the sitemap).
 * Postal-area pages are listed only when they link to at least one such venue. Expired postings and thin pages are left out too.
 * Built at deploy time, so it is recomputed on every daily build from the freshly synced reviews and jobs.
 */
export async function generateSitemaps() {
  return [{ id: 0 }];
}

/** Date (YYYY-MM-DD, Toronto) of the last commit that touched these paths, i.e. the last time the page's own copy or template
 *  changed. Falls back to `fallback` when git is unavailable (so the build never fails on it). */
function gitDate(paths: string[], fallback: string): string {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...paths], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return out ? new Date(out).toLocaleDateString('en-CA', { timeZone: 'America/Toronto' }) : fallback;
  } catch {
    return fallback;
  }
}
const newest = (...ds: (string | null | undefined)[]) => ds.filter((d): d is string => !!d).sort().at(-1) as string;

/** lastmod is the date the page's content really last changed, never "now": evergreen pages use their own edit date (the later
 *  of the page's PAGE_DATES / git date), list pages use the newest posting they show, and only pages that are rebuilt from the
 *  daily data refresh (home, /jobs/, /places/) use dataDate. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const g = (paths: string[]) => gitDate(paths, dataDate);
  const fixed: [string, string][] = [
    ['/', dataDate],
    ['/jobs/', dataDate],
    ['/pay/', newest(g(['app/pay/page.tsx', 'components/PayTable.tsx']), jobStats(liveJobs).latest)],
    ['/employers/', g(['app/employers', 'components/EmployersClient.tsx'])],
    ['/about/', newest(PAGE_DATES.about.modified)],
    ['/house-rules/', g(['app/house-rules'])],
    ['/fraud-policy/', g(['app/fraud-policy', 'components/FraudReportForm.tsx'])],
    ['/privacy/', g(['app/privacy'])],
    ['/takedown/', g(['app/takedown'])],
    ['/guides/', [PAGE_DATES.tipOut.modified, PAGE_DATES.restaurantJobs.modified, PAGE_DATES.trialPay.modified, PAGE_DATES.breaksOvertime.modified, PAGE_DATES.serverMinWage.modified, PAGE_DATES.holidayPay.modified, PAGE_DATES.vacationPay.modified].sort().at(-1) as string],
    ['/guides/tip-out-ontario/', PAGE_DATES.tipOut.modified],
    ['/guides/restaurant-jobs-toronto/', PAGE_DATES.restaurantJobs.modified],
    ['/guides/unpaid-trial-shifts-late-pay-ontario/', PAGE_DATES.trialPay.modified],
    ['/guides/restaurant-breaks-cut-shifts-overtime-ontario/', PAGE_DATES.breaksOvertime.modified],
    ['/guides/server-bartender-minimum-wage-ontario/', PAGE_DATES.serverMinWage.modified],
    ['/guides/public-holiday-pay-ontario/', PAGE_DATES.holidayPay.modified],
    ['/guides/vacation-pay-ontario/', PAGE_DATES.vacationPay.modified],
    ['/pay/minimum-wage-ontario/', PAGE_DATES.minWage.modified],
  ];
  const venueList = venues.filter(venueIndexable);
  return [
    ...fixed.map(([p, lastModified]) => ({ url: abs(p), lastModified })),
    ...(venueList.length ? [{ url: abs('/venues/'), lastModified: newest(...venueList.flatMap((v) => venueJobs(v).map((j) => j.postedDate)), g(['app/venues/page.tsx'])) }] : []),
    ...(directoryMeta.total > 0
      ? [
          { url: abs('/places/'), lastModified: directoryMeta.generatedAt ? new Date(directoryMeta.generatedAt).toLocaleDateString('en-CA', { timeZone: 'America/Toronto' }) : dataDate },
          ...directoryMeta.indexableFsas.map((f) => ({ url: abs(`/places/${f}/`), lastModified: dataDate })),
        ]
      : []),
    ...landings.filter((l) => l.indexable).map((l) => ({ url: abs(`/jobs/${l.slug}/`), lastModified: l.stats.latest ?? dataDate })),
    ...payRoles.filter((r) => payPageFor(r).indexable).map((r) => ({ url: abs(`/pay/${r}/`), lastModified: payPageFor(r).stats.latest ?? dataDate })),
    ...venueList.map((v) => ({ url: abs(`/venues/${v.id}/`), lastModified: newest(...venueJobs(v).map((j) => j.postedDate)) ?? dataDate })),
    ...jobs.filter((j) => !isExpired(j)).map((j) => ({ url: abs(`/jobs/${j.id}/`), lastModified: j.postedDate })),
  ];
}
