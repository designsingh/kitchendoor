'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { jobs as allJobs, formatUpdated } from '@/lib/data';
import {
  filterJobs,
  getUniqueCities,
  getUniqueNeighbourhoods,
} from '@/lib/filters';
import { JobFilters } from '@/lib/types';
import { JOBS_PER_PAGE, paginate, parsePageParam, jobsListHref } from '@/lib/pagination';
import { JobCard } from '@/components/JobCard';
import { JobFiltersPanel } from '@/components/JobFilters';
import { JobPagination } from '@/components/JobPagination';
import { EmptyState } from '@/components/EmptyState';

type JobsBoardProps = {
  /** Where pagination Links should point. */
  basePath: '/' | '/jobs/';
  /** Optional filters applied from a hero search before mount. */
  initialFilters?: JobFilters;
  heading?: string;
  syncUrl?: boolean;
};

export function JobsBoard({
  basePath,
  initialFilters = {},
  heading = 'Current openings',
  syncUrl = true,
}: JobsBoardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<JobFilters>(initialFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const cities = useMemo(() => getUniqueCities(allJobs), []);
  const neighbourhoods = useMemo(() => getUniqueNeighbourhoods(allJobs), []);
  const filteredJobs = useMemo(() => filterJobs(allJobs, filters), [filters]);

  const urlPage = parsePageParam(searchParams.get('page'));
  const [page, setPage] = useState(urlPage);

  useEffect(() => {
    if (!syncUrl) return;
    setPage(urlPage);
  }, [urlPage, syncUrl]);

  useEffect(() => {
    const slice = paginate(filteredJobs, page);
    if (slice.page !== page) setPage(slice.page);
  }, [filteredJobs, page]);

  function goToPage(next: number) {
    const slice = paginate(filteredJobs, next);
    setPage(slice.page);
    if (!syncUrl) {
      document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const href = jobsListHref(basePath, slice.page);
    router.push(href, { scroll: basePath === '/jobs/' });
    if (basePath === '/') {
      document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function updateFilters(next: JobFilters) {
    setFilters(next);
    setPage(1);
    if (syncUrl) {
      router.push(jobsListHref(basePath, 1), { scroll: false });
    }
  }

  const slice = paginate(filteredJobs, page);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl text-ink sm:text-4xl">{heading}</h2>
          <p className="mt-2 text-ink-muted">
            {filteredJobs.length}{' '}
            {filteredJobs.length === 1 ? 'real posting' : 'real postings'}
            {filteredJobs.length > JOBS_PER_PAGE
              ? ` · showing ${slice.startIndex + 1}–${slice.endIndex}`
              : null}{' '}
            · Apply links go to the original source · updated {formatUpdated()}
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
        <div
          className={`${filtersOpen ? 'block' : 'hidden'} lg:block lg:sticky lg:top-24 lg:self-start`}
        >
          <JobFiltersPanel
            filters={filters}
            onChange={updateFilters}
            cities={cities}
            neighbourhoods={neighbourhoods}
            resultCount={filteredJobs.length}
          />
        </div>

        <div className="space-y-3 sm:space-y-4">
          {filteredJobs.length === 0 ? (
            <EmptyState
              title="No jobs match"
              description="Try clearing a filter or searching a different neighbourhood."
              action={
                <button
                  type="button"
                  onClick={() => updateFilters({})}
                  className="rounded-lg bg-door px-4 py-2.5 text-sm font-semibold text-white hover:bg-door-hover"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              {slice.items.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
              <JobPagination
                basePath={basePath}
                page={slice.page}
                totalPages={slice.totalPages}
                onPageChange={goToPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
