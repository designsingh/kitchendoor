'use client';

import Link from 'next/link';
import { Job, Venue } from '@/lib/types';
import { formatUpdated } from '@/lib/data';
import { SiteShell } from '@/components/SiteShell';
import { ReviewCard } from '@/components/ReviewCard';
import { EmptyState } from '@/components/EmptyState';
import { JobCard } from '@/components/JobCard';
import { FeaturedHiringLink } from '@/components/FeaturedHiringLink';
import { isPinned, useApprovedReviews, usePay, usePins, useReviewsLive } from '@/lib/reviews-api';
import { PayTable } from '@/components/PayTable';
import { ReviewersSay } from '@/components/ReviewersSay';
import { TicketPrompt } from '@/components/TicketPrompt';
import { GuestVsStaff } from '@/components/GuestVsStaff';
import { Inspections } from '@/components/Inspections';
import { inspectionsFor } from '@/lib/directory';

export function VenueDetailClient({ venue, venueJobs, facts = [], intro }: { venue: Venue; venueJobs: Job[]; facts?: string[]; intro?: string }) {
  const live = useReviewsLive();
  const reviews = useApprovedReviews(venue.id) ?? [];
  const pay = usePay(venue.id);
  const pins = usePins();
  const insp = inspectionsFor(venue.id);
  const staffStat = reviews.length ? { n: reviews.length, avg: reviews.reduce((a, r) => a + r.overall, 0) / reviews.length } : null;

  const area = venue.location.neighbourhood
    ? `${venue.location.neighbourhood}, ${venue.location.city}`
    : venue.location.city;
  const address = [venue.location.street, area, 'ON', venue.location.postalCode]
    .filter(Boolean)
    .join(', ');

  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <Link href="/#rate" className="tap inline-flex items-center text-sm">
          ← Back to search
        </Link>

        <header className="relative mt-3 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <p className="eyebrow text-door">staff reviews · pay · tips</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl">{venue.name} staff reviews</h1>
          <p className="mt-2">{address}</p>
          {intro && <p className="mt-3 text-[15px] leading-relaxed">{intro}</p>}
          <p className="mt-3 text-sm">
            {venue.officialSite ? (
              <a href={venue.officialSite} target="_blank" rel="noopener noreferrer">
                Official site ↗
              </a>
            ) : (
              <span className="text-ink-muted">Official site not listed in the posting</span>
            )}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-ink-muted">
            {venue.userAdded
              ? 'Added by workers and confirmed by 86list. No job postings listed.'
              : venue.archived
              ? 'No open jobs listed here right now. This page stays up so past links still work — browse current openings or leave a review if you have worked here.'
              : `Listed because this employer has a current public job posting. Source: ${venue.sources.join(' / ')} · last updated ${formatUpdated()}`}
          </p>
          {venue.archived && venueJobs.length === 0 && (
            <p className="mt-3 text-sm">
              <Link href="/jobs/" className="font-bold">See open jobs →</Link>
              {' · '}
              <Link href={`/?venue=${encodeURIComponent(venue.id)}&from=venue#rate`} className="font-bold">Leave a review →</Link>
            </p>
          )}
        </header>

        {facts.length > 0 && (
          <section className="mt-5 rounded-lg border border-line bg-surface p-4" aria-labelledby="venue-facts">
            <h2 id="venue-facts" className="font-display text-xl">Working at {venue.name}: what we know</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-5">
          <TicketPrompt place={{ id: venue.id, name: venue.name, area }} from="venue" />
        </div>

        <GuestVsStaff venueId={venue.id} staff={staffStat} />

        <section className="mt-8" aria-labelledby="rev-h">
          <h2 id="rev-h" className="font-display text-2xl sm:text-3xl">
            What people say
          </h2>
          {reviews.length > 0 && (
            <p className="mt-1 text-sm font-bold">
              {(reviews.reduce((a, r) => a + r.overall, 0) / reviews.length).toFixed(1)}/5 overall ·{' '}
              {reviews.length} {reviews.length === 1 ? 'worker review' : 'worker reviews'}
            </p>
          )}
          {reviews.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                title={`No staff reviews of ${venue.name} yet`}
                description={
                  live === 'off'
                    ? 'Nobody has reviewed this place yet, so there is nothing to show. The review form is briefly unavailable; check back in a few minutes.'
                    : 'Worked here as a server, cook, bartender, host, dishwasher or manager? Tell the next person what the pay, tips and management are really like. Anonymous: no sign-up, no name, no email, and a person reads every review before it goes up.'
                }
                action={
                  live === 'off' ? undefined : (
                    <a
                      href={`/?venue=${encodeURIComponent(venue.id)}#rate`}
                      className="tap inline-flex items-center justify-center rounded-md border border-door bg-door px-5 py-3 text-lg font-bold text-white no-underline hover:bg-door-hover"
                    >
                      Write the first review of {venue.name} →
                    </a>
                  )
                }
              />
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {reviews.map((r) => (
                <ReviewCard key={r.id} review={r} />
              ))}
            </div>
          )}
        </section>

        <section className="mt-8" aria-labelledby="pay-h">
          <h2 id="pay-h" className="font-display text-2xl sm:text-3xl">
            Pay here
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Medians from what workers here shared. We only show a number once 5 or more people in
            the same role have shared, so nobody can be picked out.
          </p>
          <div className="mt-3">
            <PayTable data={pay} scope="venue" />
            <ReviewersSay data={pay} />
          </div>
        </section>

        <p className="mt-8 rounded-lg border border-line bg-surface p-4 text-sm">
          <strong>Worked at {venue.name}?</strong>{' '}
          <a href="#ticket-prompt" className="font-bold">Leave a ticket (1 min, anonymous) ↑</a>
        </p>

        {insp && <Inspections rec={insp} />}

        {venueJobs.length > 0 && (
          <section className="mt-10" aria-labelledby="jobs-h">
            <h2 id="jobs-h" className="font-display text-2xl sm:text-3xl">
              Open roles here
            </h2>
            <FeaturedHiringLink className="mt-1" />
            <div className="mt-3 space-y-3">
              {venueJobs.map((job) => (
                <JobCard key={job.id} job={job} featured={isPinned(pins, job)} />
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
