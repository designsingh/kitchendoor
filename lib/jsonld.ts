import { abs } from './site';
import { formatPlace } from './filters';
import { reviewStatFor, todayISO } from './seo';
import { Job, Venue } from './types';

type LD = Record<string, unknown>;

const unitText: Record<string, string> = { hour: 'HOUR', year: 'YEAR', week: 'WEEK', month: 'MONTH', day: 'DAY' };

/** ISO 8601 end-of-day for a YYYY-MM-DD in Toronto, with the right EST/EDT offset for that date. */
function endOfDayToronto(date: string): string {
  const probe = new Date(`${date}T23:59:59Z`);
  const part = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', timeZoneName: 'longOffset' })
    .formatToParts(probe)
    .find((p) => p.type === 'timeZoneName')?.value; // e.g. "GMT-05:00"
  const off = part?.replace('GMT', '') || '-05:00';
  return `${date}T23:59:59${off}`;
}

/** Title-case a posting title that arrives lowercase ("cook" -> "Cook"). Display only; schema uses the same string. */
export const niceTitle = (t: string) => t.replace(/\b([a-z])/g, (_, c: string) => c.toUpperCase());

/** YYYY-MM-DD plus N calendar days (UTC date math; posting dates are calendar days, not datetimes). */
function addDaysISO(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/**
 * Schema.org employmentType when the posting clearly states one. Never invents FULL_TIME/PART_TIME from silence.
 * Checks ingest fields first, then title / employmentTypeText / summary for explicit wording only.
 */
function employmentTypeLd(job: Job): string | undefined {
  if (job.employmentType === 'full-time') return 'FULL_TIME';
  if (job.employmentType === 'part-time') return 'PART_TIME';
  const text = [job.title, job.employmentTypeText, job.summary].filter(Boolean).join(' ').toLowerCase();
  if (!text) return undefined;
  // Order matters: part-time before full-time; temporary/contract before permanent.
  if (/\bpart[\s-]?time\b/.test(text)) return 'PART_TIME';
  if (/\bfull[\s-]?time\b/.test(text)) return 'FULL_TIME';
  if (/\btemporary\b|\btemp\b(?!\w)/.test(text)) return 'TEMPORARY';
  if (/\bcontract(or|ing)?\b/.test(text)) return 'CONTRACTOR';
  if (/\bintern(ship)?\b/.test(text)) return 'INTERN';
  return undefined;
}

/**
 * Google for Jobs JobPosting. Real fields only; anything the posting doesn't state is omitted, never guessed.
 * Required: title, description, datePosted, hiringOrganization, jobLocation. Recommended: validThrough, employmentType,
 * baseSalary, directApply, identifier. The original posting (Job Bank or the employer's careers page) is linked via sameAs.
 * Missing validThrough on an active posting uses datePosted + 30 days (a real-world board-style expiry), never a fake salary.
 * Employer logos are omitted unless we have a real one (we don't invent them).
 */
export function jobPostingLd(job: Job): LD {
  const ld: LD = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: niceTitle(job.title),
    description:
      job.summary || `${niceTitle(job.title)} at ${job.employer}, ${formatPlace(job.location)}. See the original posting for full details.`,
    datePosted: job.postedDate,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.employer,
      ...(job.employerSite ? { sameAs: job.employerSite } : {}),
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        ...(job.location.street ? { streetAddress: job.location.street } : {}),
        addressLocality: job.location.neighbourhood || job.location.city,
        addressRegion: job.location.region || 'ON',
        ...(job.location.postalCode ? { postalCode: job.location.postalCode } : {}),
        addressCountry: 'CA',
      },
    },
    directApply: false,
    url: abs(`/jobs/${job.id}/`),
    sameAs: job.sourceUrl,
    identifier: { '@type': 'PropertyValue', name: job.source, value: job.id },
  };
  // Missing expiry: datePosted + 30 days. If that day is already past but the posting is still in our live
  // feed, use today + 14 so Google does not treat an active board listing as closed.
  let through = job.validThrough;
  if (!through) {
    const plus30 = addDaysISO(job.postedDate, 30);
    const today = todayISO();
    through = plus30 >= today ? plus30 : addDaysISO(today, 14);
  }
  ld.validThrough = endOfDayToronto(through);
  const emp = employmentTypeLd(job);
  if (emp) ld.employmentType = emp;
  if (job.pay) {
    ld.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: 'CAD',
      value: {
        '@type': 'QuantitativeValue',
        ...(job.pay.min === job.pay.max ? { value: job.pay.min } : { minValue: job.pay.min, maxValue: job.pay.max }),
        unitText: unitText[job.pay.unit],
      },
    };
  }
  return ld;
}

/** LocalBusiness for a venue page. AggregateRating only when real approved reviews exist (from the last sync). */
export function venueLd(v: Venue): LD {
  const stat = reviewStatFor(v.id);
  const ld: LD = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': abs(`/venues/${v.id}/`),
    name: v.name,
    url: abs(`/venues/${v.id}/`),
    description: stat
      ? `Anonymous staff reviews of ${v.name}: ${stat.n} ${stat.n === 1 ? 'review' : 'reviews'} on 86list.`
      : `${v.name} in ${v.location.neighbourhood || v.location.city}. No staff reviews on 86list yet.`,
    address: {
      '@type': 'PostalAddress',
      ...(v.location.street ? { streetAddress: v.location.street } : {}),
      addressLocality: v.location.neighbourhood || v.location.city,
      addressRegion: v.location.region || 'ON',
      ...(v.location.postalCode ? { postalCode: v.location.postalCode } : {}),
      addressCountry: 'CA',
    },
    ...(v.officialSite ? { sameAs: [v.officialSite] } : {}),
  };
  if (stat && stat.n >= 1) {
    ld.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Math.round(stat.avg * 10) / 10,
      ratingCount: stat.n,
      bestRating: 5,
      worstRating: 1,
    };
  }
  return ld;
}

export const breadcrumbLd = (crumbs: { name: string; path: string }[]): LD => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
});

export { ORG_ID, orgRef, siteLd } from './site-ld';
import { ORG_ID } from './site-ld';

/** WebPage with an honest dateModified, for pages built from the daily data refresh (pay, jobs). */
export const webPageLd = (p: { name: string; path: string; description: string; modified: string; about?: string }): LD => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': abs(p.path),
  url: abs(p.path),
  name: p.name,
  description: p.description,
  inLanguage: 'en-CA',
  dateModified: p.modified,
  isPartOf: { '@id': abs('/#website') },
  publisher: { '@id': ORG_ID },
  ...(p.about ? { about: p.about } : {}),
});
