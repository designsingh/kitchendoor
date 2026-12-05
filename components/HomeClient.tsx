'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { jobs as allJobs, venues, formatUpdated, maxAgeDays } from '@/lib/data';
import { SiteShell } from '@/components/SiteShell';
import { JobsBoard } from '@/components/JobsBoard';
import { getUniqueCities, getUniqueNeighbourhoods } from '@/lib/filters';
import { ReviewTicket, TicketVenue } from '@/components/ReviewTicket';
import { VenuePicker } from '@/components/VenuePicker';
import { ReviewCard } from '@/components/ReviewCard';
import { useBoard, useReviewsLive } from '@/lib/reviews-api';
import { Doodle } from '@/components/Doodle';
import { TapeNote } from '@/components/TapeNote';
import { directoryMeta } from '@/lib/directory';
import { shardOf } from '@/lib/dshash.mjs';

const questions = [
  ['Your job there', 'tap'],
  ['When you worked there', 'tap, optional'],
  ['Overall', 'tap'],
  ['Pay: paid right and on time?', 'tap, optional'],
  ['Tips: handled fairly?', 'tap, optional'],
  ['Scheduling', 'tap, optional'],
  ['Management', 'tap, optional'],
  ['Safety', 'tap, optional'],
  ['What it paid: wage, tips, tip-out', 'type, optional'],
  ['Work there again?', 'tap'],
  ['One thing to know', 'type, optional'],
];

export function HomeClient() {
  const [venue, setVenue] = useState<TicketVenue | null>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const live = useReviewsLive();
  const board = useBoard();
  const recent = board?.recent ?? [];


  const cities = useMemo(() => getUniqueCities(allJobs), []);
  const neighbourhoods = useMemo(() => getUniqueNeighbourhoods(allJobs), []);
  const areas = useMemo(() => [...cities, ...neighbourhoods].sort(), [cities, neighbourhoods]);

  const median = useMemo(() => {
    const hourly = allJobs
      .filter((j) => j.pay && j.pay.unit === 'hour')
      .map((j) => (j.pay!.min + j.pay!.max) / 2)
      .sort((a, b) => a - b);
    if (!hourly.length) return null;
    const m = hourly.length / 2;
    const v = hourly.length % 2 ? hourly[(hourly.length - 1) / 2] : (hourly[m - 1] + hourly[m]) / 2;
    return { v, n: hourly.length };
  }, []);
  const statedCount = useMemo(() => allJobs.filter((j) => j.pay).length, []);

  function pick(v: TicketVenue) {
    setVenue(v);
    requestAnimationFrame(() =>
      ticketRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    );
  }

  const localIds = useMemo(() => new Set(venues.map((v) => v.id)), []);
  const venuePage = venue?.id ? (localIds.has(venue.id) ? `/venues/${venue.id}/` : `/place/${venue.id}/`) : null;
  // every Toronto place from DineSafe, plus the GTA places that only show up in job postings
  const placesInBook = directoryMeta.total + Math.max(0, venues.length - directoryMeta.withStaticPage);

  // /?venue=<id>#rate (from "Start my ticket" on a directory page): open the ticket for that place
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('venue');
    if (!id || !/^[a-z0-9-]{1,120}$/.test(id)) return;
    const local = venues.find((v) => v.id === id);
    if (local) {
      setTimeout(() => pick({ id: local.id, name: local.name, area: [local.location.neighbourhood, local.location.city].filter(Boolean).join(', '), isNew: false }), 0);
      return;
    }
    fetch(`/data/ds/s/${shardOf(id)}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((shard: Record<string, { n: string; st: string; p?: string }> | null) => {
        const d = shard?.[id];
        if (d) pick({ id, name: d.n, area: [d.st, d.p?.slice(0, 3)].filter(Boolean).join(', '), isNew: false });
      })
      .catch(() => {});
  }, []);

  return (
    <SiteShell>
      {/* ───────── Hero: rate your job ───────── */}
      <section id="rate" className="relative mx-auto max-w-3xl px-4 pb-10 pt-8 sm:px-6 sm:pt-12">
        <Doodle name="spike" size={52} className="pointer-events-none absolute right-4 top-6 text-ink-muted sm:right-6 sm:top-9 sm:h-auto sm:w-16" />
        <p className="font-hand text-3xl leading-none text-door">psst. staff only.</p>
        <h1 className="mt-2 font-display text-[2.6rem] leading-[1.05] sm:text-6xl">
          Rate your <span className="mark-hl">restaurant job.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed">
          What it&apos;s <em>really</em> like to work at Toronto &amp; GTA kitchens, bars and dining
          rooms, from the people who work there. Pay, tips, schedules, management, safety.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold">
          <li>✓ No sign-up</li>
          <li>✓ Anonymous</li>
          <li>✓ About 60 seconds</li>
        </ul>

        <div className="mt-7 border-2 border-ink bg-surface p-4 sm:p-5">
          {venue ? (
            <p className="text-sm">
              Rating <strong>{venue.name}</strong>
              {venuePage && (
                <>
                  {' '}
                  · <Link href={venuePage}>see this place&apos;s page</Link>
                </>
              )}
            </p>
          ) : (
            <VenuePicker venues={venues} areas={areas} onPick={pick} />
          )}
        </div>
        <TapeNote className="mt-4">heard, chef: no sign-up, no names, nobody finds out it was you.</TapeNote>
        <p className="mt-3 text-sm text-ink-muted">
          {placesInBook.toLocaleString('en-CA')} places in the book: every restaurant, café and bar the City of
          Toronto inspects, plus GTA kitchens that are hiring. Yours not here? Add it.
        </p>

        {venue && (
          <div ref={ticketRef} className="mt-8 scroll-mt-4" id="ticket">
            <ReviewTicket
              key={`${venue.id ?? 'new'}-${venue.name}`}
              venue={venue}
              onChangePlace={() => setVenue(null)}
            />
          </div>
        )}
      </section>

      {/* ───────── The board: real numbers, honest empties ───────── */}
      <section aria-labelledby="board-h" className="border-y-2 border-dashed border-ink bg-surface-2">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <div className="flex items-end justify-between gap-3">
            <h2 id="board-h" className="font-hand text-3xl leading-none text-ink">
              the board
            </h2>
            <Doodle name="jar" size={48} className="text-ink-muted" />
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="border border-ink bg-surface p-3">
              <dd className="font-display text-3xl">{board ? board.total : live === 'checking' ? '…' : 0}</dd>
              <dt className="text-xs sm:text-sm">reviews on the wall</dt>
            </div>
            <div className="border border-ink bg-surface p-3">
              <dd className="font-display text-3xl">{placesInBook.toLocaleString('en-CA')}</dd>
              <dt className="text-xs sm:text-sm">places in the book</dt>
            </div>
            <div className="border border-ink bg-surface p-3">
              <dd className="font-display text-3xl">{allJobs.length}</dd>
              <dt className="text-xs sm:text-sm">real open jobs</dt>
            </div>
          </dl>

          <h3 className="mt-6 font-bold uppercase tracking-wide">Recent reviews</h3>
          {recent.length === 0 ? (
            <div className="mt-2 border-2 border-dashed border-ink-muted bg-surface p-5">
              <p className="font-hand text-2xl leading-tight">
                the pass is clear. nobody&apos;s fired a ticket yet.
              </p>
              <p className="mt-1">
                {live === 'live'
                  ? 'The first ticket is yours. Find your place above and tell the next person. (Every review is read by a person before it shows up here.)'
                  : "Reviews aren't open yet. When they are, the newest ones show up right here, and you'll see them before anything else on this site."}
              </p>
            </div>
          ) : (
            <div className="mt-2 space-y-3">
              {recent.map((r) => (
                <div key={r.id}>
                  <p className="mb-1 text-sm font-bold">
                    {r.venueId ? <Link href={`/venues/${r.venueId}/`}>{r.venueName}</Link> : r.venueName}
                  </p>
                  <ReviewCard review={r} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ───────── What you'll be asked (receipt) ───────── */}
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h2 className="font-display text-3xl sm:text-4xl">What we&apos;ll ask you</h2>
        <p className="mt-2 max-w-xl">
          Eleven quick questions, mostly one tap each. Only the four marked required matter. Skip the
          rest if they don&apos;t apply. No names, no email.
        </p>
        <div className="relative mt-5 max-w-md border border-ink bg-surface px-5 py-5 font-mono text-sm">
          <Doodle name="knife" size={60} className="pointer-events-none absolute -right-20 top-2 hidden -rotate-12 text-ink-muted md:block" />
          <Doodle name="ladle" size={56} className="pointer-events-none absolute -right-16 bottom-6 hidden rotate-6 text-ink-muted md:block" />
          <p className="text-center font-bold tracking-widest">*** 86LIST ***</p>
          <p className="text-center text-ink-muted">ORDER TICKET · ANONYMOUS</p>
          <div className="my-3 border-t-2 border-dashed border-ink-muted" />
          <ol className="space-y-1">
            {questions.map(([q, how], i) => (
              <li key={q} className="flex items-baseline gap-2">
                <span className="w-5 shrink-0 text-ink-muted">{i + 1}.</span>
                <span>{q}</span>
                <span aria-hidden className="mb-1 min-w-4 flex-1 border-b border-dotted border-ink-muted" />
                <span className="shrink-0 text-ink-muted">{how}</span>
              </li>
            ))}
          </ol>
          <div className="my-3 border-t-2 border-dashed border-ink-muted" />
          <p className="flex justify-between font-bold">
            <span>TOTAL TIME</span>
            <span>~60 SEC</span>
          </p>
          <p className="mt-3 text-center text-ink-muted">HEARD, CHEF. BEHIND!</p>
        </div>
      </section>

      {/* ───────── Why / trust ───────── */}
      <section className="border-t-2 border-ink">
        <div className="mx-auto grid max-w-3xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
          <div>
            <h3 className="font-display text-xl">Know before you go</h3>
            <p className="mt-2 text-[15px]">
              Is the tip pool fair? Do they stick to the schedule? Does anyone get a break?
              Everyone&apos;s heard it through the grapevine. Now it&apos;s written down.
            </p>
          </div>
          <div>
            <h3 className="font-display text-xl">Good places get credit</h3>
            <p className="mt-2 text-[15px]">
              Not everything is an 86. If a kitchen treats people right, say so. That&apos;s how
              good employers get found.
            </p>
          </div>
          <div>
            <h3 className="font-display text-xl">Fair to everyone</h3>
            <p className="mt-2 text-[15px]">
              One person&apos;s experience, not gospel. A person reads each review before it goes
              up, we never edit your words, and anything that breaks the house rules comes down.{' '}
              <Link href="/house-rules/">Read the house rules</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── Jobs, lower down ───────── */}
      <section id="jobs" className="border-t-2 border-dashed border-ink bg-surface-2">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-3xl sm:text-4xl">Jobs, if you&apos;re looking</h2>
            <Doodle name="pan" size={48} className="hidden text-ink-muted sm:block" />
          </div>
          <p className="mt-2 max-w-2xl">
            Real, current postings across the GTA: Government of Canada Job Bank (last {maxAgeDays} days)
            plus employers&apos; own careers pages that are still open. Every one links back to the
            original. Not scraped from Indeed, LinkedIn or Glassdoor. Updated {formatUpdated()}.
          </p>
          {median && (
            <p className="mt-3 inline-block border border-ink bg-surface px-3 py-2 text-sm">
              <span className="mark-hl font-bold">Pay check:</span> only {statedCount} of{' '}
              {allJobs.length} postings state their pay. Median of the {median.n} hourly ranges
              posted: <strong>${median.v.toFixed(2)}/hr</strong> (Ontario minimum is $17.95).
            </p>
          )}

          <div className="mt-6">
            <Suspense fallback={<p className="border-2 border-dashed border-ink-muted p-6">Plating the openings…</p>}>
              <JobsBoard basePath="/" heading={null} syncUrl={false} />
            </Suspense>
          </div>
          <p className="mt-4 text-sm">
            <Link href="/jobs/" className="tap inline-flex items-center font-bold">
              Open the full jobs page →
            </Link>
          </p>
          <p className="mt-6 text-sm">
            Hiring?{' '}
            <Link href="/employers/" className="font-bold">
              Post here
            </Link>
            .
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
