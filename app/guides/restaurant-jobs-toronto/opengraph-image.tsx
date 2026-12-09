import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';

export const dynamic = 'force-static';
export const alt = 'How to get a restaurant job in Toronto: where to look, certificates, trial shifts';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ticketImage({
    kicker: 'KITCHEN NOTES · JOB HUNT',
    title: 'How to get a restaurant job in Toronto',
    lines: [['Where openings are posted', 'job board'], ['Smart Serve + Food Handler', 'certificates'], ['Trial shifts + stages', 'ESA rule']],
    cta: 'Read the guide',
  });
}
