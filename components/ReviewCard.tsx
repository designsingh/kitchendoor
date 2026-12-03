import { Review } from '@/lib/types';
import { roleLabels } from '@/lib/filters';
import { RatingBar } from './RatingBar';

interface ReviewCardProps {
  review: Review;
}

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <article className="rounded-xl border border-dashed border-door-muted bg-surface p-5 shadow-card sm:p-6">
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg text-ink">{roleLabels[review.role]}</h3>
          <p className="text-sm text-ink-muted">{review.employmentDuration}</p>
        </div>
        <time className="text-xs text-ink-muted" dateTime={review.postedDate}>
          {new Date(review.postedDate).toLocaleDateString('en-CA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </time>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <RatingBar label="Kitchen conditions" value={review.ratings.kitchenConditions} />
        <RatingBar label="Staff treatment" value={review.ratings.staffTreatment} />
        <RatingBar label="Pay accuracy" value={review.ratings.payAccuracy} />
        <RatingBar label="Scheduling" value={review.ratings.scheduling} />
        <RatingBar label="Work-life balance" value={review.ratings.workLifeBalance} />
      </div>

      <div className="mt-5 space-y-4 border-t border-line pt-5">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-success">Pros</p>
          <p className="font-mono text-sm leading-relaxed text-ink-soft">{review.pros}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-danger">Cons</p>
          <p className="font-mono text-sm leading-relaxed text-ink-soft">{review.cons}</p>
        </div>
        {review.advice && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Advice
            </p>
            <p className="font-mono text-sm leading-relaxed text-ink-soft">{review.advice}</p>
          </div>
        )}
      </div>
    </article>
  );
}
