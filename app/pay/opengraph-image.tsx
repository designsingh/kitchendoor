import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';

export const dynamic = 'force-static';
export const alt = 'Restaurant pay by role in Toronto and the GTA, from workers';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ticketImage({
    kicker: 'PAY BY ROLE · GTA',
    title: 'What does the job really pay?',
    lines: [['Base wage', 'median'], ['Tips per shift', 'median'], ['Tip-out', 'median']],
    cta: 'Add your pay (anonymous)',
  });
}
