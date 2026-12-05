'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { jobs as allJobs, venues, formatUpdated, maxAgeDays } from '@/lib/data';
import { filterJobs, getUniqueCities, getUniqueNeighbourhoods } from '@/lib/filters';
import { JobFilters } from '@/lib/types';
import { SiteShell } from '@/components/SiteShell';
import { JobCard } from '@/components/JobCard';
import { JobFiltersPanel } from '@/components/JobFilters';
import { EmptyState } from '@/components/EmptyState';
import { ReviewTicket, TicketVenue } from '@/components/ReviewTicket';
import { VenuePicker } from '@/components/VenuePicker';
import { ReviewCard } from '@/components/ReviewCard';
import { useBoard, useReviewsLive } from '@/lib/reviews-api';

const questions = [
  ['Your job there', 'tap'],
  ['When you worked there', 'tap, optional'],
  ['Overall', 'tap'],
  ['Pay: paid right and on time?', 'tap, optional'],
  ['Tips: handled fairly?', 'tap, optional'],
  ['Scheduling', 'tap, optional'],
  ['Management', 'tap, optional'],
  ['Safety', 'tap, optional'],
  ['Work there again?', 'tap'],
  ['One thing to know', 'type, optional'],
];

export default function HomePage() {
  const [venue, setVenue] = useState<TicketVenue | null>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const live = useReviewsLive();
  const board = useBoard();
  const recent = board?.recent ?? [];

  const [filters, setFilters] = useState<JobFilters>({});
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visible, setVisible] = useState(20);

  const cities = useMemo(() => getUniqueCities(allJobs), []);
  const neighbourhoods = useMemo(() => getUniqueNeighbourhoods(allJobs), []);
  const areas = useMemo(() => [...cities, ...neighbourhoods].sort(), [cities, neighbourhoods]);
  const filteredJobs = useMemo(() => filterJobs(allJobs, filters), [filters]);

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

  const venuePage = venue?.id ? `/venues/${venue.id}/` : null;

  return (
    <SiteShell>
      {/* ───────── Hero: rate your job ───────── */}
      <section id="rate" className="mx-auto max-w-3xl px-4 pb-10 pt-8 sm:px-6 sm:pt-12">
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
        <p className="mt-2 text-sm text-ink-muted">
          {venues.length} real places in the book so far, all with current job postings. Yours not
          here? Add it.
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
          <h2 id="board-h" className="font-hand text-3xl leading-none text-ink">
            the board
          </h2>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="border border-ink bg-surface p-3">
              <dd className="font-display text-3xl">{board ? board.total : live === 'checking' ? '…' : 0}</dd>
              <dt className="text-xs sm:text-sm">reviews on the wall</dt>
            </div>
            <div className="border border-ink bg-surface p-3">
              <dd className="font-display text-3xl">{venues.length}</dd>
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
                nobody&apos;s written on the board yet.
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
          Ten quick questions, mostly one tap each. Only the four marked required matter. Skip the
          rest if they don&apos;t apply. No names, no email.
        </p>
        <div className="mt-5 max-w-md border border-ink bg-surface px-5 py-5 font-mono text-sm">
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
          <p className="mt-3 text-center text-ink-muted">THANK YOU. BEHIND!</p>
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
              up, we never edit your words, and owners can reply.{' '}
              <Link href="/house-rules/">Read the house rules</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── Jobs, lower down ───────── */}
      <section id="jobs" className="border-t-2 border-dashed border-ink bg-surface-2">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <h2 className="font-display text-3xl sm:text-4xl">Jobs, if you&apos;re looking</h2>
          <p className="mt-2 max-w-2xl">
            Real, current postings across the GTA (last {maxAgeDays} days), pulled from the
            Government of Canada Job Bank and linked back to the original. Not scraped from
            Indeed, LinkedIn or Glassdoor. Updated {formatUpdated()}.
          </p>
          {median && (
            <p className="mt-3 inline-block border border-ink bg-surface px-3 py-2 text-sm">
              <span className="mark-hl font-bold">Pay check:</span> only {statedCount} of{' '}
              {allJobs.length} postings state their pay. Median of the {median.n} hourly ranges
              posted: <strong>${median.v.toFixed(2)}/hr</strong> (Ontario minimum is $17.95).
            </p>
          )}

          <div className="mt-6 flex items-center justify-between gap-3 lg:hidden">
            <p className="font-bold">
              {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'}
            </p>
            <button
              type="button"
              className="tap border-2 border-ink bg-surface px-4 font-bold"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
            >
              {filtersOpen ? 'Hide filters' : 'Filter jobs'}
            </button>
          </div>

          <div className="mt-4 grid gap-6 lg:grid-cols-[260px_1fr]">
            <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block lg:self-start`}>
              <JobFiltersPanel
                filters={filters}
                onChange={(f) => {
                  setFilters(f);
                  setVisible(20);
                }}
                cities={cities}
                neighbourhoods={neighbourhoods}
                resultCount={filteredJobs.length}
              />
            </div>
            <div className="space-y-3">
              {filteredJobs.length === 0 ? (
                <EmptyState
                  title="No jobs match"
                  description="Try clearing a filter or a different neighbourhood."
                  action={
                    <button
                      type="button"
                      onClick={() => setFilters({})}
                      className="tap border-2 border-ink bg-door px-4 font-bold text-white"
                    >
                      Clear filters
                    </button>
                  }
                />
              ) : (
                <>
                  {filteredJobs.slice(0, visible).map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                  {visible < filteredJobs.length && (
                    <button
                      type="button"
                      onClick={() => setVisible((n) => n + 20)}
                      className="tap w-full border-2 border-ink bg-surface font-bold hover:bg-door-soft"
                    >
                      Show more ({filteredJobs.length - visible} left)
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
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
