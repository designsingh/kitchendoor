'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JobsBoard } from '@/components/JobsBoard';

function JobsBoardFallback() {
  return (
    <div className="rounded-xl border border-line bg-surface p-8 text-sm text-ink-muted">
      Loading openings…
    </div>
  );
}

export default function JobsIndexPage() {
  return (
    <SiteShell>
      <div className="border-b border-line bg-gradient-to-b from-door-soft/80 to-cream">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-door">Jobs</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl text-ink sm:text-5xl">
            Current GTA hospitality openings
          </h1>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Real kitchen and front-of-house postings across Toronto and the GTA. Apply links go to
            the original source. 20 jobs per page.
          </p>
          <p className="mt-4 text-sm">
            <Link href="/#jobs" className="font-semibold text-door hover:text-door-hover">
              ← Back to home
            </Link>
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <Suspense fallback={<JobsBoardFallback />}>
          <JobsBoard basePath="/jobs/" heading="All openings" syncUrl />
        </Suspense>
      </div>
    </SiteShell>
  );
}
