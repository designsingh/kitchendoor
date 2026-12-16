import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { JsonLd } from '@/components/JsonLd';
import { LastUpdated } from '@/components/AnswerBlocks';
import { venues } from '@/lib/data';
import { breadcrumbLd } from '@/lib/jsonld';
import { dataDate, reviewStatFor, venueArea, venueIndexable, venueJobs } from '@/lib/seo';
import { pageMeta, pickTitle } from '@/lib/site';

const list = venues.filter(venueIndexable);

export const metadata: Metadata = pageMeta({
  title: pickTitle([
    `Toronto & GTA venues hiring or reviewed (${list.length})`,
    `GTA venues hiring or reviewed (${list.length})`,
    `GTA venues on 86list (${list.length})`,
  ]),
  description: `${list.length} real Toronto and GTA restaurants, cafés and bars with open jobs or worker reviews on 86list, listed by city with their open postings and review counts.`,
  path: '/venues/',
  indexable: list.length > 0,
});

/** Crawlable hub of every venue page that is itself indexable (open job or approved review). Real data only. */
export default function VenuesIndex() {
  const byCity = new Map<string, typeof list>();
  for (const v of list) {
    const c = v.location.city;
    byCity.set(c, [...(byCity.get(c) ?? []), v]);
  }
  const cities = [...byCity.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  return (
    <SiteShell>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Venues', path: '/venues/' }])} />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="font-display text-3xl sm:text-4xl">Toronto &amp; GTA restaurants hiring or reviewed</h1>
        <p className="mt-3 max-w-2xl">
          {list.length} venues across {cities.length} cities that have an open job posting or a published worker review on 86list. Open one to see
          its postings, stated pay, City of Toronto health inspections and anonymous staff reviews. Every posting links to its original source.
        </p>
        <LastUpdated date={dataDate} label="Venue list refreshed" />
        {cities.map(([city, vs]) => (
          <section key={city} className="mt-8" aria-labelledby={`c-${city}`}>
            <h2 id={`c-${city}`} className="font-display text-2xl">{city} <span className="text-ink-muted">({vs.length})</span></h2>
            <ul className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              {vs.map((v) => {
                const n = venueJobs(v).length;
                const stat = reviewStatFor(v.id);
                return (
                  <li key={v.id}>
                    <Link href={`/venues/${v.id}/`} className="tap inline-flex flex-wrap items-center gap-x-2">
                      <strong>{v.name}</strong>
                      <span className="text-ink-muted">
                        {venueArea(v)}
                        {n ? ` · ${n} open ${n === 1 ? 'job' : 'jobs'}` : ''}
                        {stat ? ` · ${stat.n} ${stat.n === 1 ? 'review' : 'reviews'}` : ''}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="mt-10 text-sm">
          Looking for a place that isn&apos;t listed? <Link href="/places/">Browse every restaurant in Toronto by postal area</Link>.
        </p>
      </div>
    </SiteShell>
  );
}
