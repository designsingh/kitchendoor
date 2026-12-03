import Link from 'next/link';
import { Venue } from '@/lib/types';

interface VenueCardProps {
  venue: Venue;
  highlight?: 'rating' | 'reviews';
}

export function VenueCard({ venue, highlight = 'rating' }: VenueCardProps) {
  return (
    <Link href={`/venues/${venue.id}/`} className="block focus-visible:rounded-xl">
      <article className="h-full rounded-xl border border-line bg-surface p-4 shadow-card hover-lift hover:border-door/30">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg text-ink truncate">{venue.name}</h3>
            <p className="mt-0.5 text-sm text-ink-muted">
              {venue.type}
              {venue.location.neighbourhood
                ? ` · ${venue.location.neighbourhood}`
                : ` · ${venue.location.city}`}
            </p>
          </div>
          <div className="shrink-0 rounded-lg bg-door-soft px-2.5 py-1.5 text-center">
            <p className="font-mono text-sm font-semibold text-door">
              {highlight === 'rating'
                ? `★ ${venue.overallRating.toFixed(1)}`
                : venue.reviewCount}
            </p>
            <p className="text-[10px] uppercase tracking-wide text-door/80">
              {highlight === 'rating' ? 'rating' : 'reviews'}
            </p>
          </div>
        </div>
        {venue.reviewCount > 0 && highlight === 'rating' && (
          <p className="mt-3 text-xs text-ink-muted">
            {venue.reviewCount} anonymous {venue.reviewCount === 1 ? 'review' : 'reviews'}
          </p>
        )}
        {highlight === 'reviews' && (
          <p className="mt-3 text-xs text-ink-muted">★ {venue.overallRating.toFixed(1)} overall</p>
        )}
      </article>
    </Link>
  );
}
