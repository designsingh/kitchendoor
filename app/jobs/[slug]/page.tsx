import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { jobs, venueRedirects, venues } from '@/lib/data';
import { JobDetailClient } from '@/components/JobDetailClient';
import { LandingPage } from '@/components/LandingPage';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbLd, jobPostingLd, niceTitle } from '@/lib/jsonld';
import { isExpired, landingBySlug, landings, liveJobs } from '@/lib/seo';
import { formatPay, formatPlace, roleLabels } from '@/lib/filters';
import { pageMeta } from '@/lib/site';

/** One route for every /jobs/<slug>/: an individual posting (jb-…), a role, a city, or a role-in-city page. */
export function generateStaticParams() {
  return [...jobs.map((j) => ({ slug: j.id })), ...landings.map((l) => ({ slug: l.slug }))];
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const job = jobs.find((j) => j.id === slug);
  if (job) {
    const pay = job.pay ? ` · ${formatPay(job)}` : '';
    return pageMeta({
      title: `${niceTitle(job.title)} at ${job.employer}, ${formatPlace(job.location)}`,
      description: `${niceTitle(job.title)} job at ${job.employer} in ${formatPlace(job.location)}${pay}. Posted ${job.postedDate}. See pay, apply at the source, and read what workers say about the place.`.slice(0, 300),
      path: `/jobs/${job.id}/`,
      indexable: !isExpired(job),
    });
  }
  const l = landingBySlug.get(slug);
  if (!l) return {};
  return pageMeta({ title: l.title, description: l.description, path: `/jobs/${l.slug}/`, indexable: l.indexable });
}

export default async function JobsSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = jobs.find((j) => j.id === slug);
  if (job) {
    const venue = job.venueId ? venues.find((v) => v.id === job.venueId) ?? null : null;
    const placeHref = !venue && job.venueId && venueRedirects[job.venueId] ? `/place/${venueRedirects[job.venueId]}/` : null;
    const expired = isExpired(job);
    const city = job.location.city;
    const citySlug = city.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const cityPage = landingBySlug.get(`${job.role}-in-${citySlug}`);
    const sameEmployer = liveJobs.filter((j) => j.employer.toLowerCase() === job.employer.toLowerCase() && j.id !== job.id);
    const sameRoleCity = liveJobs.filter((j) => j.role === job.role && j.location.city === city && j.id !== job.id && !sameEmployer.some((s) => s.id === j.id));
    const sameRole = liveJobs.filter((j) => j.role === job.role && j.location.city !== city && j.id !== job.id && !sameEmployer.some((s) => s.id === j.id) && !sameRoleCity.some((s) => s.id === j.id));
    const similar = [...sameEmployer, ...sameRoleCity, ...sameRole].slice(0, 6);
    const related = [
      ...(landingBySlug.has(job.role) ? [{ href: `/jobs/${job.role}/`, label: `${roleLabels[job.role]} jobs` }] : []),
      ...(cityPage ? [{ href: `/jobs/${cityPage.slug}/`, label: `${roleLabels[job.role]} jobs in ${city}` }] : []),
      ...(landingBySlug.has(citySlug) ? [{ href: `/jobs/${citySlug}/`, label: `All jobs in ${city}` }] : []),
      ...similar.map((j) => ({ href: `/jobs/${j.id}/`, label: `${niceTitle(j.title)} at ${j.employer}` })),
    ];
    return (
      <>
        {/* An expired posting must not advertise itself to Google for Jobs. */}
        {!expired && <JsonLd data={jobPostingLd(job)} />}
        <JsonLd
          data={breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Jobs', path: '/jobs/' },
            { name: niceTitle(job.title), path: `/jobs/${job.id}/` },
          ])}
        />
        <JobDetailClient job={job} venue={venue} placeHref={placeHref} expiredAtBuild={expired} related={related} />
      </>
    );
  }
  const l = landingBySlug.get(slug);
  if (!l) notFound();
  return <LandingPage page={l} />;
}
