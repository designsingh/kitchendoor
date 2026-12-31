'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { currentJobs as allJobs, formatUpdated } from '@/lib/data';
import {
  filterJobs,
  getUniqueCities,
  getUniqueNeighbourhoods,
} from '@/lib/filters';
import { JobFilters } from '@/lib/types';
import { usePins, isPinned } from '@/lib/reviews-api';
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
  heading?: string | null;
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
  const pins = usePins();
  // Featured jobs (admin-pinned, with an expiry the API enforces) float to the top; order is otherwise unchanged.
  const filteredJobs = useMemo(() => {
    const f = filterJobs(allJobs, filters);
    return [...f.filter((j) => isPinned(pins, j)), ...f.filter((j) => !isPinned(pins, j))];
  }, [filters, pins]);

  const urlPage = parsePageParam(searchParams.get('page'));
  const [localPage, setLocalPage] = useState(1);
  // /jobs/ reads the page from the URL; the home block keeps it in local state. Always clamped.
  const page = paginate(filteredJobs, syncUrl ? urlPage : localPage).page;

  function goToPage(next: number) {
    const slice = paginate(filteredJobs, next);
    if (!syncUrl) {
      setLocalPage(slice.page);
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
    setLocalPage(1);
    if (syncUrl) {
      router.push(jobsListHref(basePath, 1), { scroll: false });
    }
  }

  const slice = paginate(filteredJobs, page);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          {heading && <h2 className="font-display text-3xl text-ink sm:text-4xl">{heading}</h2>}
          <p className="mt-1 text-sm">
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
          className="tap inline-flex items-center rounded-md border border-line-strong bg-surface px-4 text-sm font-bold text-ink lg:hidden"
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
        >
          {filtersOpen ? 'Hide filters' : 'Show filters'}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div
          className={`${filtersOpen ? 'block' : 'hidden'} lg:block lg:self-start`}
        >
          <JobFiltersPanel
            filters={filters}
            onChange={updateFilters}
            cities={cities}
            neighbourhoods={neighbourhoods}
            resultCount={filteredJobs.length}
          />
        </div>

        <div className="space-y-3">
          {filteredJobs.length === 0 ? (
            <EmptyState
              title="86'd: no jobs match"
              description="Nothing on the pass for that. Clear a filter or try a different neighbourhood."
              action={
                <button
                  type="button"
                  onClick={() => updateFilters({})}
                  className="tap rounded-md border border-door bg-door px-4 font-bold text-white hover:bg-door-hover"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              {slice.items.map((job) => (
                <JobCard key={job.id} job={job} featured={isPinned(pins, job)} />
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
