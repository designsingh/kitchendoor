import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';

export const dynamic = 'force-static';
export const alt = 'Ontario restaurant breaks, 3-hour rule and overtime: what the Employment Standards Act says';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ticketImage({
    kicker: 'KITCHEN NOTES · ONTARIO ESA',
    title: 'Breaks, cut shifts & overtime',
    lines: [
      ['Sent home early', '3-hour rule'],
      ['Meal break', 'after 5 hours'],
      ['Overtime', 'after 44 hours'],
    ],
    cta: 'Read the guide',
  });
}
