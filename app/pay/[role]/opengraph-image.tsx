import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';
import { payPageFor, payRoles, roleTitle } from '@/lib/seo';
import { JobRole } from '@/lib/types';

export const dynamic = 'force-static';
export const alt = 'Pay by role, Toronto and the GTA';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export function generateStaticParams() {
  return payRoles.map((role) => ({ role }));
}

export default async function Image({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  const r = role as JobRole;
  const { stats } = payPageFor(r);
  const lines: [string, string][] = [['Role', roleTitle(r)], ['Region', 'Toronto & GTA']];
  if (stats.hourly) lines.push(['Posted wages', `$${stats.hourly.low}–$${stats.hourly.high}/hr`]);
  return ticketImage({ kicker: 'PAY BY ROLE', title: `${roleTitle(r)} pay in the GTA`, lines, cta: 'Add your pay (anonymous)' });
}
