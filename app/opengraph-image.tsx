import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';

export const dynamic = 'force-static';
export const alt = '86list: anonymous restaurant job reviews and pay in Toronto and the GTA';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ticketImage({
    title: 'Rate your restaurant job. Anonymously.',
    lines: [['Pay · tips · scheduling', 'tap'], ['Management · safety', 'tap'], ['Toronto & the GTA', 'real jobs']],
    cta: 'Leave a ticket (60 sec)',
  });
}
