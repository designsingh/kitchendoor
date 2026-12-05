import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';
import { venues } from '@/lib/data';
import { reviewStatFor, venueArea, venueJobs } from '@/lib/seo';

export const dynamic = 'force-static';
export const alt = 'Worker reviews of a Toronto-area restaurant';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return venues.map((v) => ({ id: v.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = venues.find((x) => x.id === id);
  if (!v) return ticketImage({ title: '86list', cta: 'Leave a ticket' });
  const stat = reviewStatFor(v.id);
  const jobsHere = venueJobs(v).length;
  const lines: [string, string][] = [['Where', venueArea(v)]];
  lines.push(stat ? ['Worker reviews', `${stat.n} · ${stat.avg.toFixed(1)}/5`] : ['Worker reviews', 'none yet']);
  if (jobsHere) lines.push(['Open jobs', String(jobsHere)]);
  return ticketImage({ title: v.name, lines, cta: 'Worked here? Leave a ticket' });
}
