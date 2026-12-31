'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { GuideLinks } from '@/components/GuideLinks';
import { JobsBoard } from '@/components/JobsBoard';
import { FeaturedHiringLink } from '@/components/FeaturedHiringLink';
import { LastUpdated } from '@/components/AnswerBlocks';
import { rememberFrom } from '@/lib/reviews-api';

export function JobsIndexClient({ browse, intro = [], updated }: { browse: { role: { href: string; label: string }[]; city: { href: string; label: string }[] }; intro?: string[]; updated?: string }) {
  return (
    <SiteShell>
      <div className="border-b border-line">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="eyebrow text-door">help wanted</p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl">Restaurants hiring in Toronto &amp; the GTA</h1>
          {intro.map((t) => (
            <p key={t} className="mt-3 max-w-2xl font-bold">{t}</p>
          ))}
          <p className="mt-3 max-w-2xl">
            Real kitchen and front-of-house postings across Toronto and the GTA, pulled from the
            Government of Canada Job Bank and employers&apos; own careers pages. Apply links go to the original source. 20 per page.
          </p>
          {updated && <LastUpdated date={updated} label="Postings last refreshed" className="mt-2 text-xs text-ink-muted" />}
          <div className="mt-3 flex flex-wrap items-center gap-x-6 text-sm">
            <Link href="/#rate" className="tap inline-flex items-center">
              ← Rate a restaurant job
            </Link>
            <FeaturedHiringLink />
            <Link href="/guides/restaurant-jobs-toronto/" className="tap inline-flex items-center">
              Guide: how to get a restaurant job in Toronto
            </Link>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <nav aria-label="Browse jobs" className="mb-8 grid gap-4 rounded-lg border border-line bg-surface p-4 text-sm sm:grid-cols-2">
          <div>
            <h2 className="font-display text-xl">By role</h2>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {browse.role.map((l) => (
                <li key={l.href}><Link href={l.href} className="tap inline-flex items-center">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xl">By city</h2>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {browse.city.map((l) => (
                <li key={l.href}><Link href={l.href} className="tap inline-flex items-center">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        </nav>
        <p className="mb-6 text-sm text-ink-muted">
          <Link
            href="/?from=jobs-list#rate"
            onClick={() => rememberFrom('jobs-list')}
            className="tap inline-flex items-center underline-offset-2 hover:underline"
          >
            Worked at one of these places? Review it anonymously
          </Link>
        </p>
        <Suspense fallback={<p className="rounded-lg border border-line p-6">Plating the openings…</p>}>
          <JobsBoard basePath="/jobs/" heading={null} syncUrl />
        </Suspense>
        <GuideLinks heading="Before you apply: know your rights" />
      </div>
    </SiteShell>
  );
}
