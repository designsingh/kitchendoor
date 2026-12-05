'use client';

import { useMemo } from 'react';
import { Job } from '@/lib/types';
import { JobCard } from '@/components/JobCard';
import { isPinned, usePins } from '@/lib/reviews-api';

/** Server-rendered list of real postings; featured (pinned) jobs float up once the pins load. */
export function SeoJobList({ jobs }: { jobs: Job[] }) {
  const pins = usePins();
  const sorted = useMemo(() => [...jobs.filter((j) => isPinned(pins, j)), ...jobs.filter((j) => !isPinned(pins, j))], [jobs, pins]);
  return (
    <div className="space-y-3">
      {sorted.map((j) => (
        <JobCard key={j.id} job={j} featured={isPinned(pins, j)} />
      ))}
    </div>
  );
}
