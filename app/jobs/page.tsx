'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JobsBoard } from '@/components/JobsBoard';
import { FeaturedHiringLink } from '@/components/FeaturedHiringLink';

export default function JobsIndexPage() {
  return (
    <SiteShell>
      <div className="border-b-2 border-ink">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="font-hand text-3xl leading-none text-door">help wanted</p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl">Jobs, GTA hospitality</h1>
          <p className="mt-3 max-w-2xl">
            Real kitchen and front-of-house postings across Toronto and the GTA, pulled from the
            Government of Canada Job Bank. Apply links go to the original source. 20 per page.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 text-sm">
            <Link href="/#rate" className="tap inline-flex items-center">
              ← Rate a restaurant job
            </Link>
            <FeaturedHiringLink />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Suspense fallback={<p className="border-2 border-dashed border-ink-muted p-6">Loading openings…</p>}>
          <JobsBoard basePath="/jobs/" heading={null} syncUrl />
        </Suspense>
      </div>
    </SiteShell>
  );
}
