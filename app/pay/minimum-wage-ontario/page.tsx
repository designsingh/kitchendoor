import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbLd, orgRef, webPageLd } from '@/lib/jsonld';
import { abs, pageMeta } from '@/lib/site';
import { QuickAnswer, LastUpdated } from '@/components/AnswerBlocks';
import { PAGE_DATES } from '@/lib/page-dates';

const PATH = '/pay/minimum-wage-ontario/';
const TITLE = 'Ontario restaurant minimum wage: $17.95/hr';
const DESCRIPTION =
  'Ontario\'s general minimum wage is $17.95 an hour from October 1, 2026. What it means for servers, bartenders and tipped staff, why tips don\'t count toward it, when it changes next, and the end of the separate liquor-server rate. Sourced from Ontario.ca.';
const PUBLISHED = PAGE_DATES.minWage.published;
const MODIFIED = PAGE_DATES.minWage.modified;

const MIN_WAGE = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/minimum-wage';
const TIPS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/tips-or-other-gratuities';
const NEWS_2026 = 'https://news.ontario.ca/en/release/1008075/ontario-protecting-workers-by-raising-minimum-wage';
const NEWS_2022 = 'https://news.ontario.ca/en/release/1001390/ontario-working-for-workers-by-increasing-minimum-wage-to-15-an-hour';
const MANUAL_MW = 'https://www.ontario.ca/document/employment-standard-act-policy-and-interpretation-manual/part-ix-minimum-wage';
const ESA_CLAIM = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/filing-claim';
const ESA_TOOL = 'https://www.apps.labour.gov.on.ca/es-self-service-tool/';

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH, type: 'article' });

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/** Rates by year, straight from the Ontario.ca minimum wage chart (each applies October 1 to September 30). */
const RATES: { period: string; general: string; student: string }[] = [
  { period: 'Oct 1, 2026 to Sep 30, 2027', general: '$17.95', student: '$16.90' },
  { period: 'Oct 1, 2025 to Sep 30, 2026', general: '$17.60', student: '$16.60' },
  { period: 'Oct 1, 2024 to Sep 30, 2025', general: '$17.20', student: '$16.20' },
  { period: 'Oct 1, 2023 to Sep 30, 2024', general: '$16.55', student: '$15.60' },
];

const faqs: { q: string; a: string; body: React.ReactNode }[] = [
  {
    q: 'What is the minimum wage in Ontario?',
    a: 'The general minimum wage in Ontario is $17.95 per hour, effective October 1, 2026 and running to September 30, 2027. It rose from $17.60, the rate from October 1, 2025. The general rate applies to most employees. The student minimum wage (for students under 18 who work 28 hours a week or less when school is in session, or who work during a school break or summer holidays) is $16.90 per hour.',
    body: (
      <>
        <p>
          <strong>$17.95 an hour</strong>, effective October 1, 2026, until September 30, 2027. It was $17.60 from October 1,
          2025. The general rate applies to most employees. <Ext href={MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext>
        </p>
        <p className="mt-3">
          The <strong>student rate is $16.90</strong>. It applies to students under 18 who work 28 hours a week or less when
          school is in session, or who work during a school break or summer holidays. Other special rates (hunting,
          fishing and wilderness guides, and homeworkers) are on the same Ontario page.
        </p>
      </>
    ),
  },
  {
    q: 'Do servers and bartenders get a lower minimum wage in Ontario?',
    a: 'No. Ontario eliminated the separate, lower minimum wage for liquor servers effective January 1, 2022. Employees who serve liquor directly to customers and regularly receive tips are entitled to the general minimum wage, which is $17.95 per hour from October 1, 2026. The last separate liquor-server rate was $12.55 an hour, before it was raised to the general rate of $15.00 on January 1, 2022.',
    body: (
      <p>
        <strong>No.</strong> The separate liquor-server rate was eliminated effective <strong>January 1, 2022</strong>.
        Employees who serve liquor and regularly get tips are entitled to the general minimum wage, now $17.95. The last
        separate rate was $12.55; on that date it went to the general $15.00.{' '}
        <Ext href={MANUAL_MW}>Ontario.ca: ESA Policy and Interpretation Manual, Part IX ↗</Ext>{' '}
        <Ext href={NEWS_2022}>Ontario Newsroom, Jan 1, 2022 ↗</Ext>
      </p>
    ),
  },
  {
    q: 'Do tips count toward the minimum wage in Ontario?',
    a: 'No. Under the Ontario ESA guide, tips and other gratuities are not wages for the purposes of the ESA, so they are not included when calculating minimum wage (or termination pay, severance pay, vacation pay, public holiday pay or the regular rate for overtime). An employee also cannot agree to waive the right to minimum wage in exchange for keeping all or a higher percentage of their tips.',
    body: (
      <>
        <p>
          <strong>No.</strong> The Ontario guide says tips are not wages under the ESA, so they&apos;re not counted when
          working out minimum wage, vacation pay, public holiday pay or the overtime rate. It also says you can&apos;t agree
          to give up minimum wage in exchange for keeping all or more of your tips.{' '}
          <Ext href={TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>
        <p className="mt-3">
          So a server on $17.95 an hour who is also tipped is paid wages <em>and</em> tips. The tips are on top of the
          wage, not a replacement for it.
        </p>
      </>
    ),
  },
  {
    q: 'Does tip-out change what I have to be paid?',
    a: 'Tip-out comes out of tips, not wages. Under the Ontario ESA guide, an employer may collect tips for a tip pool and redistribute them among some or all employees, and tip-out amounts cannot come from any source other than tips; in the guide\'s example, a server with sales but no tips contributes nothing to the pool. The ESA also does not allow an employer to take a percentage of tips other than for a tip pool (for example, tipping out to "the house" to cover spillage, breakage or losses is not allowed).',
    body: (
      <>
        <p>
          Tip-out comes out of your <strong>tips</strong>, not your wage, and your hourly wage still has to be at least
          minimum wage. The Ontario guide says tip pool amounts &quot;cannot come from any source other than tips&quot;: its
          example is a server with sales but <em>no tips</em>, who contributes $0. It also says an employee can&apos;t agree to
          hand over a share of tips other than for a tip pool, and that tipping out to &quot;the house&quot; to cover
          spillage, breakage, losses or damage isn&apos;t allowed. <Ext href={TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>
        <p className="mt-3">
          More in our guide: <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>.
        </p>
      </>
    ),
  },
  {
    q: 'When does Ontario\'s minimum wage change next?',
    a: 'Ontario\'s minimum wage rates are subject to annual indexation based on the rate of inflation. If the rate is changed, the new rate is published on or before April 1 and comes into effect on October 1. The 2026 increase, from $17.60 to $17.95, was tied to the Ontario Consumer Price Index (1.9 per cent). The current rate runs until September 30, 2027, so the next scheduled adjustment would take effect October 1, 2027.',
    body: (
      <>
        <p>
          Every year on <strong>October 1</strong>. The Ontario guide says the rates are subject to annual indexation based
          on the rate of inflation, and that if the rate changes, the new rate is published on or before April 1 and takes
          effect on October 1. <Ext href={MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext>
        </p>
        <p className="mt-3">
          The October 1, 2026 increase, from $17.60 to $17.95, was tied to Ontario&apos;s Consumer Price Index, which the
          government put at 1.9 per cent. <Ext href={NEWS_2026}>Ontario Newsroom, Oct 1, 2026 ↗</Ext> The current rate
          runs through September 30, 2027, so the next adjustment would take effect <strong>October 1, 2027</strong>, with
          the new rate published on or before April 1, 2027.
        </p>
      </>
    ),
  },
  {
    q: 'What if I\'m sent home after working less than three hours?',
    a: 'Under the Ontario ESA guide, when an employee who regularly works more than three hours a day is required to report to work but works less than three hours, they must be paid the highest of three hours at their regular rate, or what they earned for the time worked plus wages equal to their regular wage for the remainder of the three hours. The rule does not apply to employees whose regular shift is three hours or less, or in some cases where the cause was beyond the employer\'s control.',
    body: (
      <p>
        The Ontario guide calls it the <strong>three-hour rule</strong>. If you regularly work more than three hours a day,
        report to work, and are sent home after less than three hours, you must be paid the higher of three hours at your
        regular rate, or what you earned for the time worked plus your regular wage for the rest of the three hours. It
        doesn&apos;t apply if your regular shift is three hours or less, or in some cases where the reason was beyond the
        employer&apos;s control. <Ext href={MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext> Full walkthrough:{' '}
        <Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/#three-hour">breaks, cut shifts and overtime</Link>.
      </p>
    ),
  },
  {
    q: 'How do I check I was paid at least minimum wage?',
    a: 'The Ontario ESA guide says compliance with minimum wage is determined on a pay period basis: for example, someone paid weekly who works 38 hours at the $17.95 rate must be paid at least $682.10 for that week before deductions. You can use the Ministry of Labour\'s Employment Standards Self-Service Tool to check, and if you think you were paid less than you were owed you can file an ESA claim, generally within two years.',
    body: (
      <>
        <p>
          The Ontario guide says minimum wage is checked <strong>per pay period</strong>. Its example: someone paid weekly
          who works 38 hours at $17.95 must get at least <strong>$682.10</strong> for that week, before deductions
          (38 × $17.95). Eating periods aren&apos;t counted as hours worked. <Ext href={MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext>
        </p>
        <p className="mt-3">
          The Ministry&apos;s <Ext href={ESA_TOOL}>Employment Standards Self-Service Tool ↗</Ext> can check it for you. If you
          were paid less than you were owed, see{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay in Ontario</Link>, or{' '}
          <Ext href={ESA_CLAIM}>how to file a claim ↗</Ext> (generally within two years).
        </p>
      </>
    ),
  },
];

export default function MinimumWagePage() {
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: TITLE,
    description: DESCRIPTION,
    url: abs(PATH),
    mainEntityOfPage: abs(PATH),
    datePublished: PUBLISHED,
    dateModified: MODIFIED,
    inLanguage: 'en-CA',
    author: orgRef,
    publisher: orgRef,
    isPartOf: { '@id': abs('/#website') },
    citation: [MIN_WAGE, TIPS, MANUAL_MW, NEWS_2026],
  };
  return (
    <SiteShell>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Pay', path: '/pay/' },
            { name: 'Ontario minimum wage', path: PATH },
          ]),
          webPageLd({ name: 'Ontario minimum wage for restaurant workers', path: PATH, description: DESCRIPTION, modified: MODIFIED }),
          articleLd,
          faqLd,
        ]}
      />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="eyebrow text-door">the floor under every shift</p>
        <h1 className="mt-2 font-display text-4xl">Ontario minimum wage for restaurant, bar and cafe workers</h1>
        <LastUpdated date={MODIFIED} />
        <QuickAnswer>
          <p>
            <strong>Ontario&apos;s general minimum wage is $17.95 an hour, effective October 1, 2026</strong> (up from
            $17.60). It applies to most employees, including servers and bartenders. There is no separate lower rate for
            liquor servers: it was eliminated on January 1, 2022.
          </p>
          <p>
            Tips are not wages under the Employment Standards Act, so they don&apos;t count toward minimum wage. The rate is
            adjusted every October 1 based on inflation; the next adjustment would take effect October 1, 2027.{' '}
            <Ext href={MIN_WAGE}>Source: Ontario.ca ↗</Ext>
          </p>
        </QuickAnswer>
        <p className="mt-4 text-lg">
          What the wage floor is, what it means if you work for tips, and what to do if your cheque comes in under it.
          Written for cooks, servers, bartenders, hosts and baristas in Toronto and the GTA.
        </p>
        <p className="mt-4 rounded-lg border border-line bg-door-soft/50 p-4 text-sm" data-testid="not-legal-advice">
          <strong>General information, not legal advice.</strong> Everything below summarizes the Government of
          Ontario&apos;s own pages, linked inline, and was checked on December 10, 2026. Some jobs are exempt from or have
          special rules under the Employment Standards Act. For your own situation, contact the Employment Standards
          Information Centre or a lawyer.
        </p>

        <h2 className="mt-10 font-display text-2xl">Ontario minimum wage rates</h2>
        <p className="mt-3 text-sm text-ink-muted">Each rate runs from October 1 to September 30. Source: Ontario.ca.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full overflow-hidden rounded-lg border border-line text-left text-sm">
            <thead className="bg-surface-2">
              <tr>
                <th className="border-b border-line px-3 py-2 font-bold">Period</th>
                <th className="border-b border-line px-3 py-2 font-bold">General</th>
                <th className="border-b border-line px-3 py-2 font-bold">Student (under 18)</th>
              </tr>
            </thead>
            <tbody>
              {RATES.map((r) => (
                <tr key={r.period} className="bg-surface">
                  <th scope="row" className="border-b border-line px-3 py-2 font-normal">{r.period}</th>
                  <td className="border-b border-line px-3 py-2 font-bold">{r.general}/hr</td>
                  <td className="border-b border-line px-3 py-2">{r.student}/hr</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm">
          The student rate is for students under 18 who work 28 hours a week or less when school is in session, or who work
          during a school break or summer holidays. <Ext href={MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext>
        </p>

        <h2 className="mt-10 font-display text-2xl">What it means for tipped staff</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <strong>Servers and bartenders get the general rate.</strong> The separate liquor-server rate ended on January 1,
            2022.
          </li>
          <li>
            <strong>Tips are on top.</strong> They aren&apos;t counted toward minimum wage.
            Questions servers, waitresses and bartenders ask about this:{' '}
            <Link href="/guides/server-bartender-minimum-wage-ontario/">do servers and bartenders get minimum wage in Ontario?</Link>
          </li>
          <li>
            <strong>Tip-out comes from tips only.</strong> See{' '}
            <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link> for tip pools, who can share in them, and what
            can&apos;t be deducted.
          </li>
          <li>
            <strong>Trial shifts count as work.</strong> A trial shift that tests the skills of the job is paid work. See{' '}
            <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay</Link>.
          </li>
          <li>
            <strong>Cut early? Check the three-hour rule.</strong> More on cut shifts, meal breaks and overtime after 44
            hours in{' '}
            <Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/">breaks, cut shifts and overtime</Link>.
          </li>
        </ul>

        <h2 className="mt-10 font-display text-2xl">The rules, question by question</h2>
        {faqs.map((f) => (
          <section key={f.q} className="mt-6">
            <h3 className="font-display text-xl">{f.q}</h3>
            <div className="mt-2">{f.body}</div>
          </section>
        ))}

        <h2 className="mt-10 font-display text-2xl">What restaurant jobs actually pay</h2>
        <p className="mt-3">
          Minimum wage is the floor, not what most jobs pay. See posted wages and what workers report by role:{' '}
          <Link href="/pay/">pay by role</Link>, including{' '}
          <Link href="/pay/server/">servers</Link>, <Link href="/pay/bartender/">bartenders</Link>,{' '}
          <Link href="/pay/line-cook/">line cooks</Link> and <Link href="/pay/dishwasher/">dishwashers</Link>. A job
          posting that states pay under $17.95 an hour for most employees is a red flag; see our{' '}
          <Link href="/fraud-policy/">fake-job policy</Link>.
        </p>

        <h2 className="mt-10 font-display text-2xl">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li><Ext href={MIN_WAGE}>Government of Ontario: Minimum wage, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={TIPS}>Government of Ontario: Tips or other gratuities, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={NEWS_2026}>Ontario Newsroom: Ontario Protecting Workers by Raising Minimum Wage (October 1, 2026) ↗</Ext></li>
          <li><Ext href={NEWS_2022}>Ontario Newsroom: Ontario Working for Workers by Increasing Minimum Wage to $15 an Hour (January 1, 2022) ↗</Ext></li>
          <li><Ext href={MANUAL_MW}>Government of Ontario: Part IX, Minimum wage, ESA Policy and Interpretation Manual ↗</Ext></li>
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Checked December 10, 2026. This page is general information for hospitality workers, not legal advice.
        </p>
      </article>
    </SiteShell>
  );
}
