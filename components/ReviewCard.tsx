import { Review } from '@/lib/types';
import { reviewRoles, ratedQuestions, againOptions } from '@/lib/reviews';

/** A published review, shown as a little ticket. Only ever rendered for real, moderated reviews. */
export function ReviewCard({ review }: { review: Review }) {
  const role = reviewRoles.find((r) => r.value === review.role)?.label ?? review.role;
  const again = againOptions.find((a) => a.value === review.again)?.label;
  return (
    <article className="ticket p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
        <p className="font-bold">
          {role} · <span className="font-mono text-door" aria-label={`${review.overall} out of 5`}>{review.overall}/5</span>
        </p>
        <time className="text-xs text-ink-muted" dateTime={review.postedDate}>
          {review.postedDate}
        </time>
      </header>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {ratedQuestions.map((q) => {
          const v = review[q.key];
          if (v === undefined) return null;
          return (
            <li key={q.key}>
              <span className="capitalize">{q.key}</span>: <strong className="font-mono">{v === 'none' ? 'n/a' : `${v}/5`}</strong>
            </li>
          );
        })}
        {again && (
          <li>
            Work there again: <strong>{again}</strong>
          </li>
        )}
      </ul>
      {review.text && <p className="mt-3 whitespace-pre-line">{review.text}</p>}
    </article>
  );
}
