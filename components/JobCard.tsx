import Link from 'next/link';
import { Job, Venue } from '@/lib/types';
import { formatPay, formatTips, roleLabels, shiftLabels } from '@/lib/filters';
import { PayBadge } from './PayBadge';

interface JobCardProps {
  job: Job;
  venue?: Venue;
}

export function JobCard({ job, venue }: JobCardProps) {
  const tips = formatTips(job);

  return (
    <Link href={`/jobs/${job.id}/`} className="block focus-visible:rounded-xl">
      <article className="group rounded-xl border border-line bg-surface p-5 shadow-card hover-lift hover:border-door/30">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl text-ink group-hover:text-door transition-colors truncate">
              {job.title}
            </h3>
            {venue && (
              <p className="mt-1 text-sm font-medium text-ink-soft">
                {venue.name}
                {venue.reviewCount > 0 && (
                  <span className="ml-2 font-normal text-ink-muted">
                    ★ {venue.overallRating.toFixed(1)} · {venue.reviewCount}{' '}
                    {venue.reviewCount === 1 ? 'review' : 'reviews'}
                  </span>
                )}
              </p>
            )}
          </div>
          {job.hasFullPayDisclosure && (
            <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
              Full pay
            </span>
          )}
        </div>

        <p className="mt-2 text-sm text-ink-muted">
          {job.location.neighbourhood ? `${job.location.neighbourhood}, ` : ''}
          {job.location.city}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
            {roleLabels[job.role]}
          </span>
          <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
            {job.employmentType === 'full-time' ? 'Full-time' : 'Part-time'}
          </span>
          {job.shifts.slice(0, 2).map((shift) => (
            <span
              key={shift}
              className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft"
            >
              {shiftLabels[shift]}
            </span>
          ))}
          {job.payInfo.shiftMeal && (
            <span className="rounded-md bg-door-soft px-2.5 py-1 text-xs font-medium text-door">
              Shift meal
            </span>
          )}
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <PayBadge
            pay={formatPay(job)}
            tips={tips}
            tipPool={job.payInfo.tipPoolPolicy}
          />
        </div>
      </article>
    </Link>
  );
}
