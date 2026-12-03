'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { jobs as allJobs, venues } from '@/lib/data';
import {
  filterJobs,
  getUniqueCities,
  getUniqueNeighbourhoods,
  roleLabels,
} from '@/lib/filters';
import { JobFilters, JobRole } from '@/lib/types';
import { SiteShell } from '@/components/SiteShell';
import { JobCard } from '@/components/JobCard';
import { VenueCard } from '@/components/VenueCard';
import { JobFiltersPanel } from '@/components/JobFilters';
import { EmptyState } from '@/components/EmptyState';

export default function HomePage() {
  const [filters, setFilters] = useState<JobFilters>({});
  const [heroRole, setHeroRole] = useState('');
  const [heroPlace, setHeroPlace] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const cities = useMemo(() => getUniqueCities(allJobs), []);
  const neighbourhoods = useMemo(() => getUniqueNeighbourhoods(allJobs), []);
  const filteredJobs = useMemo(() => filterJobs(allJobs, filters), [filters]);

  const topRated = useMemo(
    () =>
      [...venues]
        .filter((v) => v.reviewCount > 0)
        .sort((a, b) => b.overallRating - a.overallRating)
        .slice(0, 4),
    []
  );

  const mostReviewed = useMemo(
    () =>
      [...venues]
        .filter((v) => v.reviewCount > 0)
        .sort((a, b) => b.reviewCount - a.reviewCount)
        .slice(0, 4),
    []
  );

  const tipStats = useMemo(() => {
    const withTips = allJobs.filter((j) => j.payInfo.tipsApply);
    const keepOwn = withTips.filter(
      (j) =>
        j.payInfo.tipPoolPolicy?.toLowerCase().includes('100%') ||
        j.payInfo.tipPoolPolicy?.toLowerCase().includes('keep own')
    ).length;
    const pooled = withTips.length - keepOwn;
    const fullPay = allJobs.filter((j) => j.hasFullPayDisclosure).length;
    return { withTips: withTips.length, keepOwn, pooled, fullPay, total: allJobs.length };
  }, []);

  function applyHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    const next: JobFilters = {};
    if (heroRole) next.role = heroRole as JobRole;
    if (heroPlace) {
      if (cities.includes(heroPlace)) next.city = heroPlace;
      else next.neighbourhood = heroPlace;
    }
    setFilters(next);
    document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <SiteShell>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-door-soft via-cream to-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-door/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-10 bottom-0 h-56 w-56 rounded-full bg-door-muted/40 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-door">
            Toronto &amp; GTA hospitality
          </p>
          <h1 className="max-w-3xl font-display text-4xl leading-[1.1] text-ink sm:text-5xl lg:text-6xl">
            Know the room before you walk through the kitchen door.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Anonymous workplace intel from people who work the line — tip handling, pay accuracy,
            kitchen conditions — plus jobs that show the real numbers.
          </p>

          <form
            onSubmit={applyHeroSearch}
            className="mt-8 rounded-2xl border border-line bg-surface p-3 shadow-lift sm:p-4"
            role="search"
            aria-label="Search jobs by role and place"
          >
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <div>
                <label htmlFor="hero-role" className="sr-only">
                  Role
                </label>
                <select
                  id="hero-role"
                  value={heroRole}
                  onChange={(e) => setHeroRole(e.target.value)}
                  className="h-12 w-full rounded-xl border border-line bg-cream px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-door"
                >
                  <option value="">Any role</option>
                  {Object.entries(roleLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="hero-place" className="sr-only">
                  Neighbourhood or city
                </label>
                <select
                  id="hero-place"
                  value={heroPlace}
                  onChange={(e) => setHeroPlace(e.target.value)}
                  className="h-12 w-full rounded-xl border border-line bg-cream px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-door"
                >
                  <option value="">Any neighbourhood or city</option>
                  <optgroup label="Cities">
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Neighbourhoods">
                    {neighbourhoods.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
              <button
                type="submit"
                className="h-12 rounded-xl bg-door px-6 text-sm font-semibold text-white shadow-door hover:bg-door-hover transition-colors"
              >
                Find jobs
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Workplace intel */}
      <section id="venues" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl text-ink sm:text-4xl">Workplace intel</h2>
            <p className="mt-2 text-ink-muted">
              Tip fairness and venue reputation — before you apply.
            </p>
          </div>
          <Link href="/employers" className="text-sm font-semibold text-door hover:text-door-hover">
            Employers: post free →
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
              Top rated
            </h3>
            <div className="grid gap-3">
              {topRated.map((v) => (
                <VenueCard key={v.id} venue={v} highlight="rating" />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
              Most reviewed
            </h3>
            <div className="grid gap-3">
              {mostReviewed.map((v) => (
                <VenueCard key={v.id} venue={v} highlight="reviews" />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
              Tip fairness snapshot
            </h3>
            <dl className="mt-5 space-y-4">
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3">
                <dt className="text-sm text-ink-soft">Keep own / 100% tips</dt>
                <dd className="font-mono text-lg font-semibold text-ink">{tipStats.keepOwn}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3">
                <dt className="text-sm text-ink-soft">Shared tip pools</dt>
                <dd className="font-mono text-lg font-semibold text-ink">{tipStats.pooled}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3">
                <dt className="text-sm text-ink-soft">Jobs with tips</dt>
                <dd className="font-mono text-lg font-semibold text-ink">{tipStats.withTips}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-sm text-ink-soft">Full pay disclosed</dt>
                <dd className="font-mono text-lg font-semibold text-door">
                  {tipStats.fullPay}/{tipStats.total}
                </dd>
              </div>
            </dl>
            <p className="mt-5 font-mono text-xs leading-relaxed text-ink-muted">
              Tip pool policy shown on every tipped listing. Always ask how tip-out is calculated.
            </p>
          </div>
        </div>
      </section>

      {/* Jobs */}
      <section id="jobs" className="border-t border-line bg-surface-2/60">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl text-ink sm:text-4xl">Current openings</h2>
              <p className="mt-2 text-ink-muted">
                {filteredJobs.length}{' '}
                {filteredJobs.length === 1 ? 'listing' : 'listings'} · pay &amp; tip details
                required
              </p>
            </div>
            <button
              type="button"
              className="inline-flex h-11 items-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink lg:hidden"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
            >
              {filtersOpen ? 'Hide filters' : 'Show filters'}
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block lg:sticky lg:top-24 lg:self-start`}>
              <JobFiltersPanel
                filters={filters}
                onChange={setFilters}
                cities={cities}
                neighbourhoods={neighbourhoods}
                resultCount={filteredJobs.length}
              />
            </div>

            <div className="space-y-4">
              {filteredJobs.length === 0 ? (
                <EmptyState
                  title="No jobs match"
                  description="Try clearing a filter or searching a different neighbourhood."
                  action={
                    <button
                      type="button"
                      onClick={() => setFilters({})}
                      className="rounded-lg bg-door px-4 py-2.5 text-sm font-semibold text-white hover:bg-door-hover"
                    >
                      Clear filters
                    </button>
                  }
                />
              ) : (
                filteredJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    venue={venues.find((v) => v.id === job.venueId)}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
