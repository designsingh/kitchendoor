import Link from 'next/link';
import { Job } from '@/lib/types';
import { formatDate, formatEmployment, formatPay, formatPlace, roleLabels } from '@/lib/filters';
import { PayBadge } from './PayBadge';
import { SourceLine } from './SourceLine';

export function JobCard({ job }: { job: Job }) {
  const employment = formatEmployment(job);
  return (
    <Link href={`/jobs/${job.id}/`} className="block focus-visible:rounded-xl">
      <article className="group rounded-xl border border-line bg-surface p-3.5 shadow-card hover-lift hover:border-door/30 sm:p-5">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg leading-snug capitalize text-ink transition-colors group-hover:text-door sm:text-xl">
              {job.title}
            </h3>
            <p className="mt-0.5 text-sm font-medium text-ink-soft sm:mt-1">{job.employer}</p>
          </div>
          {job.pay && (
            <span className="shrink-0 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success sm:px-2.5 sm:py-1 sm:text-xs">
              Pay stated
            </span>
          )}
        </div>

        <p className="mt-1.5 text-xs text-ink-muted sm:mt-2 sm:text-sm">
          {formatPlace(job.location)}
          <span className="text-ink-muted/80"> · </span>
          Posted {formatDate(job.postedDate)}
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
          <span className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-ink-soft sm:px-2.5 sm:py-1 sm:text-xs">
            {roleLabels[job.role]}
          </span>
          {employment && (
            <span className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-ink-soft sm:px-2.5 sm:py-1 sm:text-xs">
              {employment}
            </span>
          )}
          {job.workHours && (
            <span className="hidden rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft sm:inline-flex">
              {job.workHours}
            </span>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap items-end justify-between gap-2 border-t border-line pt-2.5 sm:mt-4 sm:block sm:space-y-2 sm:pt-4">
          <PayBadge pay={formatPay(job)} compact />
          <div className="sm:mt-0">
            <SourceLine job={job} showUpdated={false} />
          </div>
        </div>
      </article>
    </Link>
  );
}
