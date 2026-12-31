'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Job, Venue } from '@/lib/types';
import { formatDate, formatEmployment, formatPay, formatPlace, roleLabels } from '@/lib/filters';
import { formatUpdated } from '@/lib/data';
import { SiteShell } from '@/components/SiteShell';
import { GuideLinks } from '@/components/GuideLinks';
import { PayBadge } from '@/components/PayBadge';
import { FeaturedHiringLink } from '@/components/FeaturedHiringLink';
import { rememberFrom } from '@/lib/reviews-api';
import { niceTitle } from '@/lib/jsonld';
import { payRoles } from '@/lib/seo';

type Related = { href: string; label: string }[];

export function JobDetailClient({
  job,
  venue,
  placeHref = null,
  expiredAtBuild,
  related,
}: {
  job: Job;
  venue: Venue | null;
  /** When the old /venues/ page 301s to a DineSafe /place/ page. */
  placeHref?: string | null;
  expiredAtBuild: boolean;
  related: Related;
}) {
  // The page is static, so also check the date in the browser: a posting can lapse between deploys.
  const [lapsed, setLapsed] = useState(false);
  useEffect(() => {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
    void Promise.resolve().then(() => setLapsed(!!job.validThrough && job.validThrough < today));
  }, [job.validThrough]);
  const expired = expiredAtBuild || lapsed;

  const employment = formatEmployment(job);
  const place = formatPlace(job.location);
  const address = [job.location.street, place, job.location.postalCode].filter(Boolean).join(', ');
  const chip = 'rounded-md border border-line bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft';

  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-6 pb-24 sm:px-6 sm:py-10 sm:pb-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link href="/jobs/" className="tap inline-flex items-center">← All jobs</Link>
          <FeaturedHiringLink />
        </nav>

        {expired && (
          <p role="status" className="mt-4 rounded-md border border-danger bg-danger-soft px-4 py-3 font-bold text-danger">
            This posting has closed{job.validThrough ? ` (${formatDate(job.validThrough)})` : ''}. It may already be filled.
            Check the source, or{' '}
            {related.some((r) => r.href === `/jobs/${job.role}/`) ? (
              <Link href={`/jobs/${job.role}/`}>see current {roleLabels[job.role].toLowerCase()} jobs</Link>
            ) : (
              <Link href="/jobs/">see current jobs</Link>
            )}
            .
          </p>
        )}

        <header className="ticket mt-4 p-5 sm:p-7">
          {job.pay && (
            <span className="mb-3 inline-flex bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
              Pay stated in posting
            </span>
          )}
          <h1 className="font-display text-3xl capitalize text-ink sm:text-4xl">{job.title}</h1>
          <div className="mt-2">
            {venue ? (
              <Link href={`/venues/${venue.id}/`} className="text-lg font-bold">
                {job.employer}
              </Link>
            ) : placeHref ? (
              <Link href={placeHref} className="text-lg font-bold">
                {job.employer}
              </Link>
            ) : (
              <p className="text-lg font-bold">
                {job.employer}{' '}
                {!job.venueId && (
                  <span className="text-sm font-normal text-ink-muted">(business name not published in the posting)</span>
                )}
              </p>
            )}
          </div>
          <p className="mt-1 text-ink-muted">{address}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {related.some((r) => r.href === `/jobs/${job.role}/`) ? (
              <Link href={`/jobs/${job.role}/`} className={`${chip} no-underline hover:bg-door-soft`}>{roleLabels[job.role]}</Link>
            ) : (
              <span className={chip}>{roleLabels[job.role]}</span>
            )}
            {employment && <span className={chip}>{employment}</span>}
            {job.workHours && <span className={chip}>{job.workHours}</span>}
            {job.vacancies && job.vacancies > 1 && <span className={chip}>{job.vacancies} vacancies</span>}
          </div>

          <p className="mt-4 text-xs text-ink-muted">
            Posted {formatDate(job.postedDate)}
            {job.validThrough ? ` · Apply before ${formatDate(job.validThrough)}` : ''}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={job.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tap inline-flex items-center rounded-md border border-door bg-door px-6 py-2 text-base font-bold text-white no-underline hover:bg-door-hover"
            >
              Apply on {job.source === 'Job Bank' ? 'Job Bank' : 'employer site'} ↗
            </a>
          </div>
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-ink-muted">
            Source: {job.source === 'Job Bank' ? 'Job Bank' : 'Employer site'} ({job.sourceLabel}) · last updated {formatUpdated()}
          </p>
        </header>

        <aside className="mt-5 rounded-lg border border-line bg-surface p-5" aria-label="Leave a review">
          <h2 className="font-display text-2xl text-ink">Worked here?</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Leave an anonymous review of {job.employer}: pay, tip-out, scheduling, management. No account, about a
            minute.
          </p>
          <Link
            href={
              venue
                ? `/?venue=${encodeURIComponent(venue.id)}&from=job-page#rate`
                : '/?from=job-page#rate'
            }
            onClick={() => rememberFrom('job-page')}
            className="tap mt-4 inline-flex items-center rounded-md border border-door bg-door px-5 py-2.5 text-base font-bold text-white no-underline hover:bg-door-hover"
          >
            Leave an anonymous review
          </Link>
        </aside>

        <section className="mt-6 rounded-lg border border-line bg-surface p-5">
          <h2 className="font-display text-2xl text-ink">Pay</h2>
          <div className="mt-3">
            <PayBadge
              pay={formatPay(job)}
              note={
                job.pay
                  ? `As stated in the posting: ${job.pay.text}`
                  : 'The employer did not state pay in this posting. Ask before you accept a trial shift.'
              }
            />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-muted">
            Tips and tip-out policy are not listed in this posting. Ontario minimum wage is $17.95/hr. What
            people really take home is on the <Link href={payRoles.includes(job.role) ? `/pay/${job.role}/` : '/pay/'}>{payRoles.includes(job.role) ? `${roleLabels[job.role].toLowerCase()} pay page` : 'pay by role page'}</Link>.
            Asked to do a trial shift first? See{' '}
            <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">whether unpaid trial shifts are legal in Ontario</Link>.
          </p>
        </section>

        {job.summary && (
          <section className="mt-6 rounded-lg border border-line bg-surface p-5">
            <h2 className="font-display text-2xl text-ink">From the posting</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{job.summary}</p>
            <p className="mt-3 text-xs text-ink-muted">
              Summary text copied from the original posting. Read the full posting at the source before applying.
            </p>
          </section>
        )}

        <section className="mt-6 border border-danger bg-danger-soft/50 p-5">
          <p className="text-sm font-bold text-danger">Report a fraudulent posting</p>
          <p className="mt-1 text-sm text-ink-soft">
            If this listing looks like a scam or breaks Ontario employment standards, report it to the original
            source and read our fraud policy.
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-danger">
              Report it at the source ↗
            </a>
            <Link href="/fraud-policy/" className="font-bold">Read fraud policy</Link>
          </div>
        </section>

        <GuideLinks heading="Know your rights before you take this job" className="mt-8" />

        {related.length > 0 && (
          <nav aria-label="More like this" className="mt-8 text-sm">
            <h2 className="font-display text-xl">More like {niceTitle(job.title)}</h2>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
              {related.map((r) => (
                <li key={r.href}><Link href={r.href} className="tap inline-flex items-center">{r.label}</Link></li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </SiteShell>
  );
}
