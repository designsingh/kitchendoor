import type { MetadataRoute } from 'next';
import { existsSync, readFileSync } from 'fs';
import { venues } from '@/lib/data';
import { abs } from '@/lib/site';
import { dataDate, isExpired, landings, payPageFor, payRoles, venueIndexable } from '@/lib/seo';
import { jobs } from '@/lib/data';
import { directoryMeta } from '@/lib/directory';

export const dynamic = 'force-static';

/**
 * Sitemap index: /sitemap.xml (written by scripts/write-sitemaps.mjs after the build) lists
 *   /sitemap/0.xml        site pages, landing pages, static venue pages, job postings, postal-area pages
 *   /sitemap/1..N.xml     directory venue pages (/place/<id>/), 5,000 URLs each
 * Only pages we are willing to have indexed: expired postings and thin pages are left out. Directory venues are listed only
 * when they have a known hospitality type and at least 2 inspections on record (scripts/build-directory.mjs decides).
 * Built at deploy time, so it always matches the data that deploy was built from.
 */
export async function generateSitemaps() {
  return [{ id: 0 }, ...Array.from({ length: directoryMeta.placeSitemapChunks }, (_, i) => ({ id: i + 1 }))];
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  const lastModified = dataDate;
  if (id > 0) {
    const ids: string[] = existsSync('data/dinesafe/indexable.json') ? JSON.parse(readFileSync('data/dinesafe/indexable.json', 'utf8')) : [];
    const size = directoryMeta.chunkSize;
    const lm = directoryMeta.latestInspection ?? lastModified;
    return ids.slice((id - 1) * size, id * size).map((v) => ({ url: abs(`/place/${v}/`), lastModified: lm }));
  }
  const fixed = ['/', '/jobs/', '/pay/', '/employers/', '/house-rules/', '/fraud-policy/'];
  return [
    ...fixed.map((p) => ({ url: abs(p), lastModified })),
    ...(directoryMeta.total > 0
      ? [{ url: abs('/places/'), lastModified }, ...Object.keys(directoryMeta.fsaCounts).map((f) => ({ url: abs(`/places/${f}/`), lastModified }))]
      : []),
    ...landings.filter((l) => l.indexable).map((l) => ({ url: abs(`/jobs/${l.slug}/`), lastModified })),
    ...payRoles.filter((r) => payPageFor(r).indexable).map((r) => ({ url: abs(`/pay/${r}/`), lastModified })),
    ...venues.filter(venueIndexable).map((v) => ({ url: abs(`/venues/${v.id}/`), lastModified })),
    ...jobs.filter((j) => !isExpired(j)).map((j) => ({ url: abs(`/jobs/${j.id}/`), lastModified: j.postedDate })),
  ];
}
