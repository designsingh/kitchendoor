'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { jobs as allJobs, venues, sources, formatUpdated, maxAgeDays } from '@/lib/data';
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

  const [visible, setVisible] = useState(30);

  const hiringNow = useMemo(
    () =>
      [...venues]
        .sort((a, b) => b.jobCount - a.jobCount || a.name.localeCompare(b.name))
        .slice(0, 6),
    []
  );

  const payStats = useMemo(() => {
    const stated = allJobs.filter((j) => j.pay);
    const hourly = stated
      .filter((j) => j.pay!.unit === 'hour')
      .map((j) => (j.pay!.min + j.pay!.max) / 2)
      .sort((x, y) => x - y);
    const median = hourly.length
      ? hourly.length % 2
        ? hourly[(hourly.length - 1) / 2]
        : (hourly[hourly.length / 2 - 1] + hourly[hourly.length / 2]) / 2
      : null;
    return {
      total: allJobs.length,
      stated: stated.length,
      hourlyCount: hourly.length,
      median,
      employers: venues.length,
    };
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
    setVisible(30);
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
            Know the room before you walk in.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Real kitchen and front-of-house jobs across Toronto and the GTA, with pay shown
            exactly as posted. If a kitchen 86s the truth, it doesn&apos;t belong on this list.
            Anonymous workplace reviews open soon.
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

      {/* Hiring now */}
      <section id="venues" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl text-ink sm:text-4xl">Hiring now</h2>
            <p className="mt-2 text-ink-muted">
              Real GTA employers with open postings. Reviews open soon.
            </p>
          </div>
          <Link href="/employers" className="text-sm font-semibold text-door hover:text-door-hover">
            Employers: post free →
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
            {hiringNow.map((v) => (
              <VenueCard key={v.id} venue={v} />
            ))}
          </div>

          <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
              Pay transparency snapshot
            </h3>
            <dl className="mt-5 space-y-4">
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3">
                <dt className="text-sm text-ink-soft">Live postings</dt>
                <dd className="font-mono text-lg font-semibold text-ink">{payStats.total}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3">
                <dt className="text-sm text-ink-soft">Employers hiring</dt>
                <dd className="font-mono text-lg font-semibold text-ink">{payStats.employers}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3">
                <dt className="text-sm text-ink-soft">State their pay</dt>
                <dd className="font-mono text-lg font-semibold text-door">
                  {payStats.stated}/{payStats.total}
                </dd>
              </div>
              {payStats.median !== null && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-sm text-ink-soft">Median stated hourly pay</dt>
                  <dd className="font-mono text-lg font-semibold text-ink">
                    ${payStats.median.toFixed(2)}
                  </dd>
                </div>
              )}
            </dl>
            <p className="mt-5 font-mono text-xs leading-relaxed text-ink-muted">
              Median of the midpoint of {payStats.hourlyCount} hourly ranges as posted. Sources:{' '}
              {sources.filter((src) => (src.count ?? 0) > 0).map((src) => src.name).join('; ')}.
              Postings from the last {maxAgeDays} days. Last updated {formatUpdated()}.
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
                {filteredJobs.length === 1 ? 'real posting' : 'real postings'} · Apply links go
                to the original source · updated {formatUpdated()}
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
                onChange={(f) => {
                  setFilters(f);
                  setVisible(30);
                }}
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
                <>
                  {filteredJobs.slice(0, visible).map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                  {visible < filteredJobs.length && (
                    <button
                      type="button"
                      onClick={() => setVisible((n) => n + 30)}
                      className="h-12 w-full rounded-xl border border-line bg-surface text-sm font-semibold text-ink hover:bg-surface-2"
                    >
                      Show more ({filteredJobs.length - visible} left)
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
