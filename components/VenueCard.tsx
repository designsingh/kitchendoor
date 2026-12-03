import Link from 'next/link';
import { Venue } from '@/lib/types';

export function VenueCard({ venue }: { venue: Venue }) {
  const place = venue.location.neighbourhood
    ? `${venue.location.neighbourhood}, ${venue.location.city}`
    : venue.location.city;
  return (
    <Link href={`/venues/${venue.id}/`} className="block focus-visible:rounded-xl">
      <article className="h-full rounded-xl border border-line bg-surface p-4 shadow-card hover-lift hover:border-door/30">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg text-ink">{venue.name}</h3>
            <p className="mt-0.5 text-sm text-ink-muted">
              {place}
              {venue.location.postalCode ? ` · ${venue.location.postalCode}` : ''}
            </p>
          </div>
          <div className="shrink-0 rounded-lg bg-door-soft px-2.5 py-1.5 text-center">
            <p className="font-mono text-sm font-semibold text-door">{venue.jobCount}</p>
            <p className="text-[10px] uppercase tracking-wide text-door/80">
              {venue.jobCount === 1 ? 'opening' : 'openings'}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-muted">No reviews yet</p>
      </article>
    </Link>
  );
}
