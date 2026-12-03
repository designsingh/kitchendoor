'use client';

import Link from 'next/link';
import { Job, Venue } from '@/lib/types';
import { formatPay, formatTips, roleLabels, shiftLabels } from '@/lib/filters';
import { SiteShell } from '@/components/SiteShell';
import { PayBadge } from '@/components/PayBadge';

const BASE = '/kitchendoor';

export function JobDetailClient({ job, venue }: { job: Job; venue: Venue }) {
  const tips = formatTips(job);

  const jobPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: `${job.description}\n\nRequirements:\n${job.requirements.join('\n')}`,
    datePosted: job.postedDate,
    hiringOrganization: {
      '@type': 'Organization',
      name: venue.name,
      sameAs: `${BASE}/venues/${venue.id}/`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location.neighbourhood || job.location.city,
        addressRegion: 'ON',
        addressCountry: 'CA',
      },
    },
    employmentType: job.employmentType === 'full-time' ? 'FULL_TIME' : 'PART_TIME',
    ...(job.payInfo.hourlyWage && {
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: 'CAD',
        value: {
          '@type': 'QuantitativeValue',
          minValue: job.payInfo.hourlyWage.min,
          maxValue: job.payInfo.hourlyWage.max,
          unitText: 'HOUR',
        },
      },
    }),
    ...(job.payInfo.salary && {
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: 'CAD',
        value: {
          '@type': 'QuantitativeValue',
          minValue: job.payInfo.salary.min,
          maxValue: job.payInfo.salary.max,
          unitText: 'YEAR',
        },
      },
    }),
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema) }}
      />

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/#jobs"
          className="inline-flex items-center text-sm font-medium text-ink-muted hover:text-door"
        >
          ← Back to jobs
        </Link>

        <header className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
          {job.hasFullPayDisclosure && (
            <span className="mb-3 inline-flex rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
              Full pay disclosed
            </span>
          )}
          <h1 className="font-display text-3xl text-ink sm:text-4xl">{job.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              href={`/venues/${venue.id}/`}
              className="text-lg font-semibold text-door hover:text-door-hover"
            >
              {venue.name}
            </Link>
            {venue.reviewCount > 0 && (
              <span className="text-sm text-ink-muted">
                ★ {venue.overallRating.toFixed(1)} · {venue.reviewCount} reviews
              </span>
            )}
          </div>
          <p className="mt-2 text-ink-muted">
            {job.location.neighbourhood ? `${job.location.neighbourhood}, ` : ''}
            {job.location.city}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
              {roleLabels[job.role]}
            </span>
            <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">
              {job.employmentType === 'full-time' ? 'Full-time' : 'Part-time'}
            </span>
            {job.shifts.map((shift) => (
              <span
                key={shift}
                className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft"
              >
                {shiftLabels[shift]}
              </span>
            ))}
          </div>

          <p className="mt-4 text-xs text-ink-muted">
            Posted{' '}
            {new Date(job.postedDate).toLocaleDateString('en-CA', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </header>

        <section className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="font-display text-2xl text-ink">Pay &amp; tips</h2>
          <div className="mt-4 space-y-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Base pay
              </p>
              <PayBadge pay={formatPay(job)} tips={tips} tipPool={job.payInfo.tipPoolPolicy} />
            </div>
            {job.payInfo.shiftMeal && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Shift meal
                </p>
                <p className="mt-1 text-sm text-ink-soft">Included</p>
              </div>
            )}
            {job.payInfo.schedulingNotice && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Scheduling notice
                </p>
                <p className="mt-1 font-mono text-sm text-ink-soft">
                  {job.payInfo.schedulingNotice}
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-card">
          <h2 className="font-display text-2xl text-ink">About the role</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">{job.description}</p>
          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-ink-muted">
            Requirements
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
            {job.requirements.map((req) => (
              <li key={req}>{req}</li>
            ))}
          </ul>
        </section>

        {venue.reviewCount > 0 && (
          <section className="mt-6 rounded-2xl border border-dashed border-door-muted bg-door-soft/40 p-6">
            <h2 className="font-display text-2xl text-ink">What people say</h2>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-3xl font-semibold text-door">
                  ★ {venue.overallRating.toFixed(1)}
                </p>
                <p className="text-sm text-ink-muted">
                  {venue.reviewCount} anonymous{' '}
                  {venue.reviewCount === 1 ? 'review' : 'reviews'}
                </p>
              </div>
              <Link
                href={`/venues/${venue.id}/`}
                className="inline-flex h-11 items-center rounded-lg bg-door px-5 text-sm font-semibold text-white shadow-door hover:bg-door-hover"
              >
                Read reviews
              </Link>
            </div>
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-danger/20 bg-danger-soft/50 p-5">
          <p className="text-sm font-semibold text-danger">Report a fraudulent posting</p>
          <p className="mt-1 text-sm text-ink-soft">
            If this listing violates Ontario employment standards or looks like a scam, report it.
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            <button
              type="button"
              onClick={() =>
                alert(
                  'Demo only — fraud reports are not sent to a server. In production this would open a report form.'
                )
              }
              className="font-semibold text-danger underline-offset-2 hover:underline"
            >
              Report this posting
            </button>
            <Link href="/fraud-policy/" className="font-semibold text-door hover:text-door-hover">
              Read fraud policy
            </Link>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
