import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { venues } from '@/lib/data';
import { VenueDetailClient } from '@/components/VenueDetailClient';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbLd, venueLd } from '@/lib/jsonld';
import { dataDate, reviewStatFor, venueArea, venueIndexable, venueJobs } from '@/lib/seo';
import { fmtDate, inspectionsFor } from '@/lib/directory';
import { formatPay } from '@/lib/filters';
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

/** Plain-language facts for the top of the page (and for answer engines), all taken from this venue's real data. */
function venueFacts(v: (typeof venues)[number]): string[] {
  const facts: string[] = [];
  const stat = reviewStatFor(v.id);
  const jobsHere = venueJobs(v);
  const insp = inspectionsFor(v.id);
  facts.push(
    stat
      ? `${stat.n} worker ${stat.n === 1 ? 'review' : 'reviews'} on 86list, averaging ${stat.avg.toFixed(1)} out of 5.`
      : `As of ${fmtDate(dataDate)}, 86list has no published worker reviews of ${v.name}, so we can't say what it is like to work there. If you have worked here, you can leave an anonymous review in about a minute.`
  );
  if (jobsHere.length) {
    const pays = jobsHere.filter((j) => j.pay).map((j) => formatPay(j));
    facts.push(
      `${jobsHere.length} open ${jobsHere.length === 1 ? 'job' : 'jobs'} listed: ${[...new Set(jobsHere.map((j) => j.title.toLowerCase()))].slice(0, 4).join(', ')}${jobsHere.length > 4 ? ' and more' : ''}.${pays.length ? ` Pay as stated in the postings: ${[...new Set(pays)].slice(0, 3).join('; ')}.` : ' The postings do not state pay.'}`
    );
  }
  if (insp && insp.i.length) {
    const last = insp.i[0];
    facts.push(`${insp.i.length} City of Toronto DineSafe health ${insp.i.length === 1 ? 'inspection' : 'inspections'} on record; the latest was on ${fmtDate(last.d)} (${last.s}).`);
  }
  return facts;
}

export default async function VenuePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const venue = venues.find((v) => v.id === id);
  if (!venue) notFound();
  return (
    <>
      <JsonLd data={[venueLd(venue), breadcrumbLd([{ name: 'Home', path: '/' }, { name: venue.name, path: `/venues/${venue.id}/` }])]} />
      <VenueDetailClient venue={venue} venueJobs={venueJobs(venue)} facts={venueFacts(venue)} />
    </>
  );
}
