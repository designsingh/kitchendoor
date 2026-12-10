import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';

export const dynamic = 'force-static';
export const alt = 'Unpaid trial shifts and late pay in Ontario: what the Employment Standards Act says';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ticketImage({
    kicker: 'KITCHEN NOTES · ONTARIO ESA',
    title: 'Unpaid trial shifts & late pay',
    lines: [['Trial shift = work time', 'since Mar 2024'], ['Pay day + wage statement', 'the rule'], ['File an ESA claim', '2-year limit']],
    cta: 'Read the guide',
  });
}
