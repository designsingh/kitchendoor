import type { Metadata } from 'next';
import { JobsIndexClient } from '@/components/JobsIndexClient';
import { dataDate, jobStats, landings, liveJobs, roleNoun } from '@/lib/seo';
import type { JobRole } from '@/lib/types';
import { pageMeta } from '@/lib/site';

const stats = jobStats(liveJobs);
const TITLE = 'Restaurant jobs hiring in Toronto & the GTA';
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
  const money = (n: number) => `$${n.toFixed(2)}`;
  const facts = [
    `${stats.payStated} of the ${stats.n} postings state their pay.` +
      (stats.hourly ? ` Among the ${stats.hourly.n} that give an hourly range, posted rates run from ${money(stats.hourly.low)} to ${money(stats.hourly.high)} an hour, with a median of ${money(stats.hourly.median)}.` : ''),
    `${stats.fullTime} are listed as full-time and ${stats.partTime} as part-time.` +
      (stats.topRoles.length ? ` By role: ${stats.topRoles.map(([r, n]) => `${n} ${roleNoun[r as JobRole] ?? r.replace(/-/g, ' ')}`).join(', ')}.` : '') +
      (stats.topCities.length ? ` By city: ${stats.topCities.map(([c, n]) => `${n} in ${c}`).join(', ')}.` : ''),
  ];
  return <JobsIndexClient browse={browse} intro={intro} facts={facts} updated={dataDate} />;
}
