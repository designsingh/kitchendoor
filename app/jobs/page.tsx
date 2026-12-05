import type { Metadata } from 'next';
import { JobsIndexClient } from '@/components/JobsIndexClient';
import { landings } from '@/lib/seo';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: 'Restaurant, kitchen & bar jobs in Toronto & the GTA',
  description:
    'Real hospitality job postings across Toronto and the GTA, pulled from Job Bank and employer careers pages with the pay as stated. Cook, chef, server, bartender, dishwasher and more.',
  path: '/jobs/',
});

export default function JobsIndexPage() {
  const browse = {
    role: landings.filter((l) => l.kind === 'role').map((l) => ({ href: `/jobs/${l.slug}/`, label: `${l.h1.replace(' jobs in Toronto & the GTA', '')} (${l.jobs.length})` })),
    city: landings.filter((l) => l.kind === 'city').sort((a, b) => b.jobs.length - a.jobs.length).map((l) => ({ href: `/jobs/${l.slug}/`, label: `${l.city} (${l.jobs.length})` })),
  };
  return <JobsIndexClient browse={browse} />;
}
