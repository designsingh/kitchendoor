import type { Metadata } from 'next';
import { JobsIndexClient } from '@/components/JobsIndexClient';
import { dataDate, jobStats, landings, liveJobs } from '@/lib/seo';
import { pageMeta } from '@/lib/site';

const stats = jobStats(liveJobs);
const TITLE = 'Restaurants hiring in Toronto & the GTA: jobs with pay';
const DESCRIPTION = `${stats.n} real restaurant jobs open now across Toronto and the GTA from ${stats.employers} employers, from Job Bank and employer careers pages, with pay as stated. Cook, chef, server, bartender, dishwasher and more.`;

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: '/jobs/' });

export default function JobsIndexPage() {
  const browse = {
    role: landings.filter((l) => l.kind === 'role').map((l) => ({ href: `/jobs/${l.slug}/`, label: `${l.h1.replace(' jobs in Toronto & the GTA', '')} (${l.jobs.length})` })),
    city: landings.filter((l) => l.kind === 'city').sort((a, b) => b.jobs.length - a.jobs.length).map((l) => ({ href: `/jobs/${l.slug}/`, label: `${l.city} (${l.jobs.length})` })),
  };
  const multi = stats.topEmployers.filter(([, n]) => n > 1);
  const intro = [
    `${stats.n} restaurant, kitchen and bar jobs are open in Toronto and the GTA right now, from ${stats.employers} employers. ${multi.length ? `Employers with the most openings: ${multi.map(([e, n]) => `${e} (${n})`).join(', ')}.` : ''}`.trim(),
  ];
  return <JobsIndexClient browse={browse} intro={intro} updated={dataDate} />;
}
