import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { venues } from '@/lib/data';
import { VenueDetailClient } from '@/components/VenueDetailClient';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbLd, venueLd } from '@/lib/jsonld';
import { reviewStatFor, venueArea, venueIndexable, venueJobs } from '@/lib/seo';
import { pageMeta } from '@/lib/site';

export function generateStaticParams() {
  return venues.map((venue) => ({ id: venue.id }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const v = venues.find((x) => x.id === id);
  if (!v) return {};
  const stat = reviewStatFor(v.id);
  const jobsHere = venueJobs(v).length;
  const bits = [
    stat ? `${stat.n} worker ${stat.n === 1 ? 'review' : 'reviews'}, ${stat.avg.toFixed(1)}/5 overall` : 'Be the first to share what it is really like to work here',
    jobsHere ? `${jobsHere} open ${jobsHere === 1 ? 'job' : 'jobs'}` : null,
    'pay, tips, scheduling, management and safety',
  ].filter(Boolean);
  return pageMeta({
    title: `${v.name} reviews: pay, tips & jobs (${venueArea(v)})`,
    description: `Working at ${v.name} in ${venueArea(v)}? ${bits.join(' · ')}. Anonymous, no sign-up.`,
    path: `/venues/${v.id}/`,
    indexable: venueIndexable(v),
  });
}

export default async function VenuePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const venue = venues.find((v) => v.id === id);
  if (!venue) notFound();
  return (
    <>
      <JsonLd data={[venueLd(venue), breadcrumbLd([{ name: 'Home', path: '/' }, { name: venue.name, path: `/venues/${venue.id}/` }])]} />
      <VenueDetailClient venue={venue} venueJobs={venueJobs(venue)} />
    </>
  );
}
