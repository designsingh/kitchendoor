'use client';

import Link from 'next/link';
import { Job, Venue } from '@/lib/types';
import {
  formatDate,
  formatEmployment,
  formatPay,
  formatPlace,
  roleLabels,
} from '@/lib/filters';
import { formatUpdated } from '@/lib/data';
import { SiteShell } from '@/components/SiteShell';
import { PayBadge } from '@/components/PayBadge';
import { FeaturedHiringLink } from '@/components/FeaturedHiringLink';

const unitText: Record<string, string> = {
  hour: 'HOUR',
  year: 'YEAR',
  week: 'WEEK',
  month: 'MONTH',
  day: 'DAY',
};

function buildJobPosting(job: Job) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description:
      job.summary ||
      `${job.title} at ${job.employer}, ${formatPlace(job.location)}. Full details at the original posting: ${job.sourceUrl}`,
    datePosted: job.postedDate,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.employer,
      ...(job.employerSite ? { sameAs: job.employerSite } : {}),
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        ...(job.location.street ? { streetAddress: job.location.street } : {}),
        addressLocality: job.location.neighbourhood || job.location.city,
        addressRegion: 'ON',
        ...(job.location.postalCode ? { postalCode: job.location.postalCode } : {}),
        addressCountry: 'CA',
      },
    },
    url: job.sourceUrl,
    identifier: { '@type': 'PropertyValue', name: job.source, value: job.id },
  };
  if (job.validThrough) schema.validThrough = `${job.validThrough}T23:59:59-05:00`;
  if (job.employmentType) {
    schema.employmentType = job.employmentType === 'full-time' ? 'FULL_TIME' : 'PART_TIME';
  }
  if (job.pay) {
    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: 'CAD',
      value: {
        '@type': 'QuantitativeValue',
        minValue: job.pay.min,
        maxValue: job.pay.max,
        unitText: unitText[job.pay.unit],
      },
    };
  }
  return schema;
}

export function JobDetailClient({ job, venue }: { job: Job; venue: Venue | null }) {
  const employment = formatEmployment(job);
  const address = [job.location.street, formatPlace(job.location), job.location.postalCode]
    .filter(Boolean)
    .join(', ');

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJobPosting(job)) }}
      />

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/jobs/"
            className="inline-flex items-center text-sm font-medium text-ink-muted hover:text-door"
          >
            ← Back to jobs
          </Link>
          <FeaturedHiringLink />
        </div>

        <header className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
          {job.pay && (
            <span className="mb-3 inline-flex rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
              Pay stated in posting
            </span>
          )}
          <h1 className="font-display text-3xl capitalize text-ink sm:text-4xl">{job.title}</h1>
          <div className="mt-3">
            {venue ? (
              <Link
                href={`/venues/${venue.id}/`}
                className="text-lg font-semibold text-door hover:text-door-hover"
              >
                {job.employer}
              </Link>
            ) : (
              <p className="text-lg font-semibold text-ink-soft">
                {job.employer}{' '}
                <span className="text-sm font-normal text-ink-muted">
                  (business name not published in the posting)
                </span>
              </p>
            )}
          </div>
          <p className="mt-2 text-ink-muted">{address}</p>

          <div className="mt-4 flex flex-wrap gap-2">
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
            {job.vacancies && job.vacancies > 1 && (
              <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
                {job.vacancies} vacancies
              </span>
            )}
          </div>

          <p className="mt-4 text-xs text-ink-muted">
            Posted {formatDate(job.postedDate)}
            {job.validThrough ? ` · Apply before ${formatDate(job.validThrough)}` : ''}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={job.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center rounded-xl bg-door px-6 text-sm font-semibold text-white shadow-door hover:bg-door-hover"
            >
              Apply on {job.source === 'Job Bank' ? 'Job Bank' : 'employer site'} ↗
            </a>
          </div>
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-ink-muted">
            Source: {job.source === 'Job Bank' ? 'Job Bank' : 'Employer site'} ({job.sourceLabel}) ·
            last updated {formatUpdated()}
          </p>
        </header>

        <section className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="font-display text-2xl text-ink">Pay</h2>
          <div className="mt-4">
            <PayBadge
              pay={formatPay(job)}
              note={
                job.pay
                  ? `As stated in the posting: ${job.pay.text}`
                  : 'The employer did not state pay in this posting. Ask before you accept a trial shift.'
              }
            />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            Tips and tip-out policy are not listed in this posting. Ontario minimum wage is $17.95/hr.
          </p>
        </section>

        {job.summary && (
          <section className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
            <h2 className="font-display text-2xl text-ink">From the posting</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
              {job.summary}
            </p>
            <p className="mt-3 text-xs text-ink-muted">
              Summary text copied from the original posting. Read the full posting at the source
              before applying.
            </p>
          </section>
        )}

        {venue && (
          <section className="mt-6 rounded-2xl border border-dashed border-door-muted bg-door-soft/40 p-6">
            <h2 className="font-display text-2xl text-ink">Worked here?</h2>
            <p className="mt-2 text-sm text-ink-soft">
              No reviews yet for {job.employer}. Be the first, it&apos;s anonymous.
            </p>
            <Link
              href={`/venues/${venue.id}/`}
              className="mt-4 inline-flex h-11 items-center rounded-lg bg-door px-5 text-sm font-semibold text-white shadow-door hover:bg-door-hover"
            >
              See venue
            </Link>
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-danger/20 bg-danger-soft/50 p-5">
          <p className="text-sm font-semibold text-danger">Report a fraudulent posting</p>
          <p className="mt-1 text-sm text-ink-soft">
            If this listing looks like a scam or breaks Ontario employment standards, report it to
            the original source and read our fraud policy.
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            <a
              href={job.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-danger underline-offset-2 hover:underline"
            >
              Report it at the source ↗
            </a>
            <Link href="/fraud-policy/" className="font-semibold text-door hover:text-door-hover">
              Read fraud policy
            </Link>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
