import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { GuideLinks } from '@/components/GuideLinks';
import { SeoJobList } from '@/components/SeoJobList';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbLd } from '@/lib/jsonld';
import { webPageLd } from '@/lib/jsonld';
import { LastUpdated } from '@/components/AnswerBlocks';
import { dataDate, Landing } from '@/lib/seo';

/** Role / city / role-in-city landing page. Copy is generated from the real postings listed below it. */
export function LandingPage({ page }: { page: Landing }) {
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Jobs', path: '/jobs/' },
    { name: page.h1, path: `/jobs/${page.slug}/` },
  ];
  return (
    <SiteShell>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <div className="border-b border-line">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-sm">
            <Link href="/jobs/" className="tap inline-flex items-center">← All jobs</Link>
          </nav>
          <p className="mt-2 eyebrow text-door">
            {page.kind === 'city' ? 'hiring near you' : page.kind === 'role' ? 'who\'s hiring' : 'open right now'}
          </p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl">{page.h1}</h1>
          <div className="mt-4 max-w-2xl space-y-3">
            {page.intro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <LastUpdated date={dataDate} label="Postings last refreshed" className="mt-3 text-xs text-ink-muted" />
          <JsonLd data={webPageLd({ name: page.h1, path: `/jobs/${page.slug}/`, description: page.description, modified: dataDate })} />
          <p className="mt-4 text-sm">
            <Link href="/#rate" className="font-bold">Worked in {page.city ?? 'a GTA'} kitchen or dining room? Leave an anonymous ticket →</Link>
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {page.jobs.length === 0 ? (
          <div className="rounded-lg border border-line bg-surface p-5">
            <h2 className="font-display text-2xl">No open jobs right now</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Nothing matching this search is on the board at the moment. Use the links below for nearby roles and cities, or browse the full list.
            </p>
            <p className="mt-3 text-sm">
              <Link href="/jobs/" className="font-bold">Browse all jobs →</Link>
            </p>
          </div>
        ) : (
          <>
            <h2 className="mb-3 font-display text-2xl">
              {page.jobs.length} real {page.jobs.length === 1 ? 'posting' : 'postings'}
            </h2>
            <SeoJobList jobs={page.jobs} />
          </>
        )}
        {page.related.length > 0 && (
          <nav aria-label="Related pages" className="mt-10">
            <h2 className="font-display text-xl">Keep looking</h2>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {page.related.map((r) => (
                <li key={r.href}><Link href={r.href} className="tap inline-flex items-center">{r.label}</Link></li>
              ))}
            </ul>
          </nav>
        )}
        <GuideLinks heading="Before you apply: know your rights" className="mt-10" />
        <p className="mt-8 text-xs text-ink-muted">
          Listings are real public postings from Job Bank (Government of Canada) and employers&apos; own careers pages. Apply links go to the original source.
        </p>
      </div>
    </SiteShell>
  );
}
