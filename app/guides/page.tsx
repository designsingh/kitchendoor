import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JsonLd } from '@/components/JsonLd';
import { LastUpdated } from '@/components/AnswerBlocks';
import { breadcrumbLd } from '@/lib/jsonld';
import { PAGE_DATES } from '@/lib/page-dates';
import { abs, pageMeta } from '@/lib/site';

const PATH = '/guides/';
const TITLE = 'Ontario restaurant worker guides: pay, tips, trials, breaks';
const DESCRIPTION =
  'Plain-English guides for Toronto and GTA restaurant workers: tip-out and tip pools, unpaid trial shifts and late pay, breaks and overtime, and how to get a restaurant job. Each one cites Ontario.ca.';

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const GUIDES = [
  {
    href: '/guides/unpaid-trial-shifts-late-pay-ontario/',
    title: 'Unpaid trial shifts and late pay in Ontario',
    blurb: 'Are unpaid trial shifts legal? Are trial shifts paid? When wages are due, what a pay stub must show, and what to do if you are paid late or not at all.',
    modified: PAGE_DATES.trialPay.modified,
  },
  {
    href: '/guides/tip-out-ontario/',
    title: 'Tip-out in Ontario: how it works and what the law says',
    blurb: 'What tip-out is, percentage of tips vs percentage of sales, who can share a tip pool, and whether an employer can keep tips.',
    modified: PAGE_DATES.tipOut.modified,
  },
  {
    href: '/guides/restaurant-breaks-cut-shifts-overtime-ontario/',
    title: 'Breaks, cut shifts and overtime in Ontario',
    blurb: 'The three-hour rule when you are sent home early, meal breaks, overtime after 44 hours, and time off between shifts.',
    modified: PAGE_DATES.breaksOvertime.modified,
  },
  {
    href: '/guides/server-bartender-minimum-wage-ontario/',
    title: 'Do servers, waitresses and bartenders get minimum wage in Ontario?',
    blurb: 'Yes: the general minimum wage, $17.95 an hour from October 1, 2026. Why tips do not count toward it, the student rate, and how to check your own pay.',
    modified: PAGE_DATES.serverMinWage.modified,
  },
  {
    href: '/guides/public-holiday-pay-ontario/',
    title: 'Public holiday pay in Ontario for restaurant workers',
    blurb: 'Working New Year\'s Day or another public holiday? How public holiday pay is calculated, when restaurants and bars can require you to work, and premium pay.',
    modified: PAGE_DATES.holidayPay.modified,
  },
  {
    href: '/guides/vacation-pay-ontario/',
    title: 'Vacation pay in Ontario: 4%, 6% and when you get it',
    blurb: '4% or 6% of wages, when vacation pay has to be paid, what you are owed when you quit or are let go, and why tips are not included.',
    modified: PAGE_DATES.vacationPay.modified,
  },
  {
    href: '/guides/restaurant-jobs-toronto/',
    title: 'How to get a restaurant job in Toronto',
    blurb: 'Where openings are posted, Smart Serve and Food Handler certificates, trial shifts, and what to ask before you accept.',
    modified: PAGE_DATES.restaurantJobs.modified,
  },
];

const fmt = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-CA', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
};

export default function GuidesIndexPage() {
  const modified = GUIDES.map((g) => g.modified).sort().at(-1) as string;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': abs(PATH),
    url: abs(PATH),
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: 'en-CA',
    dateModified: modified,
    isPartOf: { '@id': abs('/#website') },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: abs(g.href) })),
    },
  };
  return (
    <SiteShell>
      <JsonLd data={[breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Guides', path: PATH }]), ld]} />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="eyebrow text-door">kitchen notes</p>
        <h1 className="mt-2 font-display text-4xl">Guides for restaurant workers in Ontario</h1>
        <LastUpdated date={modified} />
        <p className="mt-4 text-lg">
          Plain-English answers to the pay, tip, trial-shift and scheduling questions that come up on the line and the
          floor in Toronto and the GTA. The legal parts summarize the Government of Ontario&apos;s own guide to the
          Employment Standards Act and link to it. General information, not legal advice.
        </p>
        <ul className="mt-8 space-y-4">
          {GUIDES.map((g) => (
            <li key={g.href} className="rounded-lg border border-line bg-surface p-5">
              <h2 className="font-display text-2xl">
                <Link href={g.href}>{g.title}</Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed">{g.blurb}</p>
              <p className="mt-2 text-xs text-ink-muted">
                Updated <time dateTime={g.modified}>{fmt(g.modified)}</time>
              </p>
            </li>
          ))}
        </ul>
        <h2 className="mt-10 font-display text-2xl">Pay by role</h2>
        <p className="mt-3">
          See posted wages and what workers report for each role on <Link href="/pay/">pay by role</Link>, or read{' '}
          <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage explained</Link>. Looking for work? Browse{' '}
          <Link href="/jobs/">restaurant jobs hiring in Toronto and the GTA</Link>.
        </p>
      </article>
    </SiteShell>
  );
}
