import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { Doodle } from '@/components/Doodle';
import { directoryMeta, DS_DATASET_URL, DS_HOW_URL, DS_LICENCE_URL, KIND_LABEL } from '@/lib/directory';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: 'Every restaurant, café and bar in Toronto: reviews, pay and health inspections',
  description:
    'Browse restaurants, cafés, bars, bakeries and banquet halls across Toronto by postal area. Leave an anonymous staff ticket and see City of Toronto DineSafe inspections for each place.',
  path: '/places/',
  indexable: directoryMeta.total > 0,
});

export default function PlacesIndex() {
  const m = directoryMeta;
  const areas = Object.entries(m.fsaCounts);
  const kinds = Object.entries(m.byKind).sort((a, b) => b[1] - a[1]);
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <header className="relative border-2 border-ink bg-surface p-5 sm:p-6">
          <Doodle name="bell" size={56} className="pointer-events-none absolute right-3 top-3 hidden text-ink-muted opacity-60 sm:block" />
          <p className="font-hand text-2xl leading-none text-door">the whole book</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl">Every place that feeds Toronto</h1>
          <p className="mt-2">
            {m.total.toLocaleString('en-CA')} restaurants, cafés, bars, bakeries and banquet halls from the City of Toronto&apos;s DineSafe list. Pick a postal
            area, find your place, and leave a ticket if you&apos;ve worked there.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/#rate" className="font-bold">Search by name instead →</Link>
          </p>
        </header>

        {m.total === 0 ? (
          <p className="mt-6 border-2 border-dashed border-ink-muted bg-surface p-5">The directory is empty right now. Search from the home page.</p>
        ) : (
          <>
            <section className="mt-8" aria-labelledby="areas-h">
              <h2 id="areas-h" className="font-display text-2xl sm:text-3xl">By postal area</h2>
              <ul className="mt-3 grid grid-cols-3 gap-x-3 gap-y-1 text-sm sm:grid-cols-4">
                {areas.map(([fsa, n]) => (
                  <li key={fsa}>
                    <a href={`/places/${fsa}/`} className="tap inline-flex items-center">
                      <strong>{fsa}</strong>&nbsp;<span className="text-ink-muted">({n})</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <section className="mt-8" aria-labelledby="kinds-h">
              <h2 id="kinds-h" className="font-display text-2xl sm:text-3xl">What&apos;s in the book</h2>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {kinds.map(([k, n]) => (
                  <li key={k}>
                    {KIND_LABEL[k] ?? k}: <strong>{n.toLocaleString('en-CA')}</strong>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-ink-muted">
                Only places that serve the public are listed: schools, child care, hospitals, care homes and grocery stores are left out.
                The City&apos;s live data no longer says what type of place each one is, so for places opened since 2023 we sometimes go by the name.
              </p>
            </section>
          </>
        )}

        <p className="mt-8 text-xs text-ink-muted">
          Inspection data: <a href={DS_DATASET_URL} rel="noopener">City of Toronto DineSafe</a> (Toronto Public Health), refreshed daily
          {m.latestInspection ? `, latest inspection on file ${m.latestInspection}` : ''}. Contains information licensed under the{' '}
          <a href={DS_LICENCE_URL} rel="noopener">Open Government Licence – Toronto</a>. 86list is not affiliated with or endorsed by the City of Toronto.{' '}
          <a href={DS_HOW_URL} rel="noopener">How DineSafe works</a>.
        </p>
      </div>
    </SiteShell>
  );
}
