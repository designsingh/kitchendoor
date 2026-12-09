import Link from 'next/link';
import { Job } from '@/lib/types';
import { formatDate, formatEmployment, formatPay, formatPlace, roleLabels } from '@/lib/filters';
import { PayBadge } from './PayBadge';
import { SourceLine } from './SourceLine';

export function JobCard({ job, featured = false }: { job: Job; featured?: boolean }) {
  const employment = formatEmployment(job);
  return (
    <Link href={`/jobs/${job.id}/`} className="block no-underline">
      <article className={`group rounded-lg border bg-surface p-3 hover-lift hover:bg-white sm:p-5 ${featured ? 'border-door' : 'border-line'}`}>
        {featured && (
          <p className="-mt-1 mb-2 inline-block rounded border border-yellow-300 bg-[#FFE45C] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink">
            ★ Featured
          </p>
        )}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl capitalize text-ink underline decoration-1 underline-offset-4 group-hover:text-door">
              {job.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-ink-soft">{job.employer}</p>
          </div>
          {job.pay && (
            <span className="shrink-0 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold sm:px-2.5 sm:py-1 sm:text-xs text-success">
              Pay stated
            </span>
          )}
        </div>

        <p className="mt-1.5 text-sm text-ink-muted">
          {formatPlace(job.location)} · Posted {formatDate(job.postedDate)}
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
          <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
            {roleLabels[job.role]}
          </span>
          {employment && (
            <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
              {employment}
            </span>
          )}
          {job.workHours && (
            <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft max-sm:hidden">
              {job.workHours}
            </span>
          )}
        </div>

        <div className="mt-2.5 space-y-1 border-t border-line pt-2.5 sm:mt-4 sm:space-y-2 sm:pt-4">
          <PayBadge pay={formatPay(job)} />
          <SourceLine job={job} showUpdated={false} />
        </div>
      </article>
    </Link>
  );
}
