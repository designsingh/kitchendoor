import type { MetadataRoute } from 'next';
import { venues } from '@/lib/data';
import { abs } from '@/lib/site';
import { dataDate, isExpired, landings, payPageFor, payRoles, venueIndexable } from '@/lib/seo';
import { jobs } from '@/lib/data';

export const dynamic = 'force-static';

/**
 * Only pages we are willing to have indexed: expired postings and thin pages (fewer than MIN_ITEMS_TO_INDEX real
 * items) are left out. Built at deploy time, so it always matches the data that deploy was built from.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = dataDate;
  const fixed = ['/', '/jobs/', '/pay/', '/employers/', '/house-rules/', '/fraud-policy/'];
  return [
    ...fixed.map((p) => ({ url: abs(p), lastModified })),
    ...landings.filter((l) => l.indexable).map((l) => ({ url: abs(`/jobs/${l.slug}/`), lastModified })),
    ...payRoles.filter((r) => payPageFor(r).indexable).map((r) => ({ url: abs(`/pay/${r}/`), lastModified })),
    ...venues.filter(venueIndexable).map((v) => ({ url: abs(`/venues/${v.id}/`), lastModified })),
    ...jobs.filter((j) => !isExpired(j)).map((j) => ({ url: abs(`/jobs/${j.id}/`), lastModified: j.postedDate })),
  ];
}
