'use client';

import { useMemo, useRef, useState, useEffect } from 'react';
import { jobs as allJobs, venues } from '@/lib/data';
import { getUniqueCities, getUniqueNeighbourhoods } from '@/lib/filters';
import { ReviewTicket, TicketVenue } from '@/components/ReviewTicket';
import { VenuePicker } from '@/components/VenuePicker';
import { rememberFrom } from '@/lib/reviews-api';

/**
 * Inline review CTA for guide and pay pages: venue search + ticket on this page
 * (no hop to /#rate). Sets the campaign `from` label so submissions are attributable.
 */
export function InlineReviewPrompt({
  from,
  eyebrow = 'worked somewhere?',
  title,
  body,
}: {
  from: string;
  eyebrow?: string;
  title: string;
  body: string;
}) {
  const [venue, setVenue] = useState<TicketVenue | null>(null);
  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    rememberFrom(from);
  }, [from]);

  const areas = useMemo(() => {
    const cities = getUniqueCities(allJobs);
    const neighbourhoods = getUniqueNeighbourhoods(allJobs);
    return [...cities, ...neighbourhoods].sort();
  }, []);

  function pick(v: TicketVenue) {
    setVenue(v);
    requestAnimationFrame(() =>
      ticketRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    );
  }

  return (
    <aside
      className="ticket mt-6 p-5"
      aria-label="Leave an anonymous review"
      data-from={from}
    >
      <p className="eyebrow text-door">{eyebrow}</p>
      <h2 className="mt-2 font-display text-2xl leading-tight">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed">{body}</p>

      <div className="mt-4 rounded-lg border border-line bg-surface p-4 sm:p-5">
        {venue ? (
          <p className="text-sm">
            Rating <strong>{venue.name}</strong>
            {venue.area ? <span className="text-ink-muted"> · {venue.area}</span> : null}
          </p>
        ) : (
          <VenuePicker venues={venues} areas={areas} onPick={pick} />
        )}
      </div>

      {venue && (
        <div ref={ticketRef} className="mt-4 scroll-mt-4" id="ticket">
          <ReviewTicket
            key={`${venue.id ?? 'new'}-${venue.name}`}
            venue={venue}
            onChangePlace={() => setVenue(null)}
          />
        </div>
      )}
    </aside>
  );
}
