import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';

export const dynamic = 'force-static';
export const alt = 'Ontario minimum wage: $17.95 an hour from October 1, 2026, and what it means for tipped staff';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ticketImage({
    kicker: 'PAY · ONTARIO ESA',
    title: 'Ontario minimum wage: $17.95/hr',
    lines: [['General rate from Oct 1, 2026', '$17.95'], ['Tips count toward it?', 'no'], ['Next change', 'Oct 1, 2027']],
    cta: 'What it means for tips',
  });
}
