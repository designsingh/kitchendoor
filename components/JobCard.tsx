import Link from 'next/link';
import { Job } from '@/lib/types';
import { formatDate, formatEmployment, formatPay, formatPlace, roleLabels } from '@/lib/filters';
import { PayBadge } from './PayBadge';
import { SourceLine } from './SourceLine';

export function JobCard({ job }: { job: Job }) {
  const employment = formatEmployment(job);
  return (
    <Link href={`/jobs/${job.id}/`} className="block focus-visible:rounded-xl">
      <article className="group rounded-xl border border-line bg-surface p-5 shadow-card hover-lift hover:border-door/30">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl capitalize text-ink transition-colors group-hover:text-door">
              {job.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-ink-soft">{job.employer}</p>
          </div>
          {job.pay && (
            <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
              Pay stated
            </span>
          )}
        </div>

        <p className="mt-2 text-sm text-ink-muted">
          {formatPlace(job.location)} · Posted {formatDate(job.postedDate)}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
            {roleLabels[job.role]}
          </span>
          {employment && (
            <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
              {employment}
            </span>
          )}
          {job.workHours && (
            <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
              {job.workHours}
            </span>
          )}
        </div>

        <div className="mt-4 space-y-2 border-t border-line pt-4">
          <PayBadge pay={formatPay(job)} />
          <SourceLine job={job} showUpdated={false} />
        </div>
      </article>
    </Link>
  );
}
