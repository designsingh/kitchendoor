import { abs } from './site';
import { formatPlace } from './filters';
import { reviewStatFor } from './seo';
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

/**
 * Google for Jobs JobPosting. Real fields only; anything the posting doesn't state is omitted, never guessed.
 * Required: title, description, datePosted, hiringOrganization, jobLocation. Recommended: validThrough, employmentType,
 * baseSalary, directApply, identifier. The original posting (Job Bank or the employer's careers page) is linked via sameAs.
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
  if (job.validThrough) ld.validThrough = endOfDayToronto(job.validThrough);
  if (job.employmentType) ld.employmentType = job.employmentType === 'full-time' ? 'FULL_TIME' : 'PART_TIME';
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
