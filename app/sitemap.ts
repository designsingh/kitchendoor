import type { MetadataRoute } from 'next';
import { venues } from '@/lib/data';
import { abs } from '@/lib/site';
import { dataDate, isExpired, landings, payPageFor, payRoles, venueIndexable } from '@/lib/seo';
import { jobs } from '@/lib/data';
import { directoryMeta } from '@/lib/directory';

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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = dataDate;
  const fixed = ['/', '/jobs/', '/pay/', '/employers/', '/about/', '/house-rules/', '/fraud-policy/', '/privacy/', '/takedown/', '/guides/tip-out-ontario/', '/guides/restaurant-jobs-toronto/'];
  return [
    ...fixed.map((p) => ({ url: abs(p), lastModified })),
    ...(directoryMeta.total > 0
      ? [{ url: abs('/places/'), lastModified }, ...directoryMeta.indexableFsas.map((f) => ({ url: abs(`/places/${f}/`), lastModified }))]
      : []),
    ...landings.filter((l) => l.indexable).map((l) => ({ url: abs(`/jobs/${l.slug}/`), lastModified })),
    ...payRoles.filter((r) => payPageFor(r).indexable).map((r) => ({ url: abs(`/pay/${r}/`), lastModified })),
    ...venues.filter(venueIndexable).map((v) => ({ url: abs(`/venues/${v.id}/`), lastModified })),
    ...jobs.filter((j) => !isExpired(j)).map((j) => ({ url: abs(`/jobs/${j.id}/`), lastModified: j.postedDate })),
  ];
}
