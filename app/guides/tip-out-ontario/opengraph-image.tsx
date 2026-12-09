import { OG_SIZE, OG_TYPE, ticketImage } from '@/lib/og';

export const dynamic = 'force-static';
export const alt = 'Tip-out in Ontario: rules, tip pools and what to ask before you take a job';
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ticketImage({
    kicker: 'KITCHEN NOTES · ONTARIO ESA',
    title: 'Tip-out in Ontario',
    lines: [['% of tips vs % of sales', 'explained'], ['Can the employer keep tips?', 'the rule'], ['Where to complain', 'Ministry']],
    cta: 'Read the guide',
  });
}
