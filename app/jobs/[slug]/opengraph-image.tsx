import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';
import { jobs } from '@/lib/data';
import { landingBySlug, landings } from '@/lib/seo';
import { formatPay, formatPlace } from '@/lib/filters';
import { niceTitle } from '@/lib/jsonld';

export const dynamic = 'force-static';
export const alt = 'Restaurant jobs in Toronto and the GTA';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return [...jobs.map((j) => ({ slug: j.id })), ...landings.map((l) => ({ slug: l.slug }))];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = jobs.find((j) => j.id === slug);
  if (job) {
    return ticketImage({
      kicker: 'HELP WANTED',
      title: `${niceTitle(job.title)} at ${job.employer}`,
      lines: [['Where', formatPlace(job.location)], ['Pay (as posted)', formatPay(job)]],
      cta: 'Worked here? Leave a ticket',
    });
  }
  const l = landingBySlug.get(slug);
  if (!l) return ticketImage({ title: '86list jobs', cta: 'Leave a ticket' });
  const lines: [string, string][] = [['Real postings', String(l.jobs.length)], ['Employers', String(l.stats.employers)]];
  if (l.stats.hourly) lines.push(['Posted wages', `$${l.stats.hourly.low}–$${l.stats.hourly.high}/hr`]);
  return ticketImage({ kicker: 'HELP WANTED · GTA', title: l.h1, lines, cta: 'Rate a job (60 sec)' });
}
