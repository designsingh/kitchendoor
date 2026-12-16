import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JsonLd } from '@/components/JsonLd';
import { TapeNote } from '@/components/TapeNote';
import { breadcrumbLd, orgRef } from '@/lib/jsonld';
import { abs, pageMeta } from '@/lib/site';
import { QuickAnswer, LastUpdated } from '@/components/AnswerBlocks';
import { PAGE_DATES } from '@/lib/page-dates';

const PATH = '/guides/restaurant-breaks-cut-shifts-overtime-ontario/';
const TITLE = 'Ontario restaurant breaks, 3-hour rule & overtime';
const DESCRIPTION =
  "Sent home early? Ontario's 3-hour rule, 30-minute meal breaks after 5 hours, overtime after 44, and rest between shifts. ESA guide for restaurant workers.";
const PUBLISHED = PAGE_DATES.breaksOvertime.published;
const MODIFIED = PAGE_DATES.breaksOvertime.modified;

const ESA_HOURS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/hours-work';
const ESA_OVERTIME = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/overtime-pay';
const ESA_PAY = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/payment-wages';
const ESA_MIN_WAGE = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/minimum-wage';
const ESA_THREE_HOUR = 'https://www.ontario.ca/document/employment-standard-act-policy-and-interpretation-manual/part-vii1-three-hour-rule';
const ESA_TIPS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/tips-or-other-gratuities';
const ESA_CLAIM = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/filing-claim';
const ESA_CLAIM_FORM = 'https://www.apps.labour.gov.on.ca/eclaim/';
const ESA_TOOL = 'https://www.apps.labour.gov.on.ca/es-self-service-tool/';

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH, type: 'article' });

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/** FAQ. The visible Q&A below and the FAQPage structured data are built from this same list, so they always match. */
const faqs: { q: string; a: string; body: React.ReactNode }[] = [
  {
    q: 'What is the three-hour rule if I\'m sent home early in Ontario?',
    a: 'Under Ontario\'s Employment Standards Act, when an employee who regularly works more than three hours a day is required to report to work but works less than three hours despite being available to work longer, the employer must pay wages for three hours equal to the greater of (1) what the employee earned for the time worked plus their regular rate for the rest of the three hours, or (2) three hours at their regular rate. The rule does not apply if the regular shift is three hours or less, or if the employer cannot provide work because of fire, lightning, power failure, storms or similar causes beyond the employer\'s control that stop the work.',
    body: (
      <>
        <p>
          The Ontario guide calls it the <strong>three-hour rule</strong>. If you regularly work more than three hours a
          day, are required to report to work, and work less than three hours (even though you were available to stay),
          you must be paid the <strong>greater of</strong>:
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            what you earned for the time you worked, plus your regular rate for the rest of the three hours, or
          </li>
          <li>three hours at your regular rate.</li>
        </ul>
        <p className="mt-3">
          Its example: a liquor server paid $17.95 an hour who works two hours and is sent home gets two hours at $17.95
          plus another hour at $17.95, for <strong>$53.85</strong>.{' '}
          <Ext href={ESA_MIN_WAGE}>Ontario.ca: Minimum wage (three-hour rule) ↗</Ext>
        </p>
        <p className="mt-3">
          The rule does <span className="mark-hl">not</span> apply if your regular shift is three hours or less. It also
          does not apply when the employer cannot provide work because of fire, lightning, power failure, storms or
          similar causes beyond the employer&apos;s control that result in the stopping of work. A slow night that only
          reduces demand is not that kind of stoppage.{' '}
          <Ext href={ESA_THREE_HOUR}>Ontario.ca: ESA Policy Manual, Part VII.1 ↗</Ext>
        </p>
      </>
    ),
  },
  {
    q: 'Do I get a meal break during a restaurant shift in Ontario?',
    a: 'Under the Ontario ESA guide, an employee must not work for more than five consecutive hours without a 30-minute eating period free from work. If the employer and employee agree, that eating period can be split into two periods that together total at least 30 minutes within every five consecutive hours. Meal breaks are unpaid unless the employment contract requires payment, and they do not count as hours of work for overtime. Employers are not required to provide coffee breaks or other breaks besides eating periods.',
    body: (
      <>
        <p>
          Yes for eating periods. The Ontario guide says you must not work more than{' '}
          <strong>five consecutive hours</strong> without a <strong>30-minute eating period</strong> free from work. If
          you and the employer agree (orally or in writing), that 30 minutes can be split into two periods that still
          total at least 30 minutes within every five consecutive hours.
        </p>
        <p className="mt-3">
          Meal breaks are unpaid unless your contract says otherwise. Even if they are paid, you must be free from work
          for the time to count as a meal break. Meal breaks (paid or unpaid) are not hours of work and are not counted
          toward overtime.
        </p>
        <p className="mt-3">
          Coffee breaks and other short breaks are <span className="mark-hl">not required</span> by the ESA. If you are
          required to stay at the workplace during a coffee break, that time must be paid at least the minimum wage; if
          you are free to leave, the employer does not have to pay for it.{' '}
          <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>
      </>
    ),
  },
  {
    q: 'When does overtime start for restaurant workers in Ontario?',
    a: 'For most employees under the Ontario ESA, overtime begins after 44 hours worked in a work week, paid at 1½ times the regular rate (time and a half). Overtime is calculated on a weekly basis, not daily, unless a contract or collective agreement says otherwise. An averaging agreement can change when overtime is owed. Tips are not wages under the ESA and are not included in the regular rate used for overtime. Managers and supervisors doing managerial or supervisory work are generally exempt.',
    body: (
      <>
        <p>
          For most employees, overtime starts after <strong>44 hours</strong> in a work week, at{' '}
          <strong>1½ times</strong> the regular rate. The guide&apos;s example: $25.00 an hour becomes $37.50 for each
          overtime hour. Unless a contract or collective agreement says otherwise, overtime is weekly, not daily: working
          a long day does not by itself trigger overtime.{' '}
          <Ext href={ESA_OVERTIME}>Ontario.ca: Overtime pay ↗</Ext>
        </p>
        <p className="mt-3">
          Tips are not wages under the ESA, so they are not part of the regular rate used for overtime (or for minimum
          wage). See <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage</Link> and{' '}
          <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>.{' '}
          <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>
        <p className="mt-3">
          Managers and supervisors generally do not get overtime for managerial or supervisory work. Some jobs have
          special rules or exemptions; the Ministry&apos;s special rule tool and{' '}
          <Ext href={ESA_TOOL}>Employment Standards Self-Service Tool ↗</Ext> can help check.
        </p>
      </>
    ),
  },
  {
    q: 'Can my employer average my hours so overtime starts later?',
    a: 'Yes, under the Ontario ESA guide an employer and employee can agree electronically or in writing to average hours of work over a specified period of two or more weeks, up to four weeks, for overtime purposes. Overtime is then owed only if the average hours per week in that period exceed 44. Averaging periods cannot overlap and must follow one after another without gaps. Where there is no union, the agreement must have an expiry date no more than two years from when it takes effect, and it cannot be revoked early unless both sides agree.',
    body: (
      <p>
        Yes, with an electronic or written averaging agreement. Hours can be averaged over two to four weeks for overtime
        purposes. You only get overtime if the average hours per week in that period go over 44. Periods cannot overlap
        and must run back to back. Without a union, the agreement needs an expiry date no more than two years out, and
        neither side can cancel it early unless both agree.{' '}
        <Ext href={ESA_OVERTIME}>Ontario.ca: Overtime pay ↗</Ext>
      </p>
    ),
  },
  {
    q: 'How many hours off do I get between shifts, and what about split shifts or clopens?',
    a: 'Under the Ontario ESA guide, most employees must get at least 11 consecutive hours free from work each day (this cannot be shortened by agreement, and it does not apply to on-call employees called in during a period when they would not normally be working). Employees must also get at least eight hours off between shifts, unless the total time worked on both successive shifts is 13 hours or less, or the employer and employee agree electronically or in writing to less. An employee on a split shift does not have to receive eight hours off between the parts of the split. Separately, employees must get at least 24 consecutive hours off in each work week, or 48 consecutive hours off in every period of two consecutive work weeks.',
    body: (
      <>
        <p>The Ontario guide sets several rest rules that matter for late closes and early opens:</p>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>
            <strong>Daily:</strong> at least <strong>11 consecutive hours</strong> free from work each day. Generally you
            and the employer cannot agree to less. This does not apply to on-call employees called in during a period when
            they would not normally be working.
          </li>
          <li>
            <strong>Between shifts:</strong> at least <strong>eight hours</strong> off between shifts, unless the total
            time worked on both shifts is not more than 13 hours, or you agree electronically or in writing to less.
          </li>
          <li>
            <strong>Split shifts:</strong> if you work a split (for example 6 a.m.–11 a.m. and 2 p.m.–7 p.m.), you do not
            have to get eight hours off between the parts of the split.
          </li>
          <li>
            <strong>Weekly:</strong> at least <strong>24 consecutive hours</strong> off in each work week, or{' '}
            <strong>48 consecutive hours</strong> off in every period of two consecutive work weeks.
          </li>
        </ul>
        <p className="mt-3">
          A &quot;clopen&quot; (close then open) can bump into the eight-hour and 11-hour rules depending on the times.
          The ESA does not put other restrictions on when a shift can start or end, and it does not require the employer
          to provide transportation home after a late shift.{' '}
          <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>
      </>
    ),
  },
  {
    q: 'What can I do if I was cut early without three hours\' pay, or denied a break or overtime?',
    a: 'You can ask your employer to pay what the ESA requires, keep a record of dates and hours, and file an employment standards claim online with the Ontario Ministry of Labour, Immigration, Training and Skills Development. Generally a claim must be filed within two years of the alleged violation. The Employment Standards Information Centre can be reached at 416-326-7160 or 1-800-531-5551 (toll free in Ontario). Its help is general and not legal advice.',
    body: (
      <>
        <p>
          Keep a record of the dates, the hours you were scheduled and worked, and what you were paid. Ask for what you
          are owed in writing. You can also use the Ministry&apos;s{' '}
          <Ext href={ESA_TOOL}>Employment Standards Self-Service Tool ↗</Ext> to check the numbers.
        </p>
        <p className="mt-3">
          If it is not fixed, you can <Ext href={ESA_CLAIM_FORM}>file an ESA claim online ↗</Ext>. Generally you must
          file within two years of the alleged violation.{' '}
          <Ext href={ESA_CLAIM}>Ontario.ca: Filing a claim ↗</Ext>
        </p>
        <p className="mt-3">
          For help working it out, phone the Employment Standards Information Centre at 416-326-7160 or 1-800-531-5551
          (toll free in Ontario). The Ontario page notes that the Information Centre&apos;s help is general and not legal
          advice. More on late or unpaid wages:{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay in Ontario</Link>.
        </p>
      </>
    ),
  },
];

export default function BreaksCutShiftsOvertimeGuide() {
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
    citation: [ESA_HOURS, ESA_OVERTIME, ESA_PAY, ESA_MIN_WAGE, ESA_THREE_HOUR, ESA_CLAIM],
  };
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <SiteShell>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Breaks, cut shifts and overtime in Ontario', path: PATH },
          ]),
          articleLd,
          faqLd,
        ]}
      />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="eyebrow text-door">kitchen notes · when the shift gets cut</p>
        <h1 className="mt-2 font-display text-4xl">Breaks, cut shifts and overtime in Ontario</h1>
        <LastUpdated date={MODIFIED} />
        <QuickAnswer>
          <p>
            <strong>Sent home early?</strong> If you regularly work more than three hours a day, report to work, and work
            fewer than three hours while available to stay, Ontario&apos;s Employment Standards Act (ESA) generally requires
            at least three hours&apos; pay at your regular rate (the three-hour rule), with a narrow exception when fire,
            lightning, power failure, storms or similar causes beyond the employer&apos;s control stop the work.
          </p>
          <p>
            You must not work more than five consecutive hours without a 30-minute eating period. Overtime is 1½× after{' '}
            <strong>44 hours</strong> in a work week (unless an averaging agreement applies). Tips are not part of the
            regular rate. Most employees also get 11 consecutive hours free from work each day, eight hours between
            shifts (with limited exceptions), and 24 hours off per week (or 48 every two weeks).
          </p>
        </QuickAnswer>
        <p className="mt-4 text-lg">
          What the ESA says about being cut when it&apos;s slow, meal breaks on the floor, overtime after 44 hours, and
          rest between late closes and early opens. Written for servers, cooks, bartenders and hosts in Toronto and the
          GTA.
        </p>
        <p className="mt-4 rounded-lg border border-line bg-door-soft/50 p-4 text-sm" data-testid="not-legal-advice">
          <strong>General information, not legal advice.</strong> The legal parts below summarize the Government of
          Ontario&apos;s own guide to the Employment Standards Act and its policy manual, linked inline, and were checked
          on December 16, 2026. Rules change, exceptions exist, and your situation may be different (for example if
          you&apos;re in a union, a manager or supervisor, or work for a federally regulated employer). For your case,
          contact the Employment Standards Information Centre or a lawyer.
        </p>

        <nav aria-label="On this page" className="mt-8 text-sm">
          <p className="font-bold">On this ticket</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            <li><a href="#three-hour">The three-hour rule (cut shifts)</a></li>
            <li><a href="#breaks">Meal breaks and coffee breaks</a></li>
            <li><a href="#overtime">Overtime after 44 hours</a></li>
            <li><a href="#rest">Hours free from work &amp; clopens</a></li>
            <li><a href="#law">The rules, question by question (FAQ)</a></li>
            <li><a href="#ask">Questions to ask before a job</a></li>
          </ul>
        </nav>

        <h2 id="three-hour" className="mt-10 font-display text-2xl">The three-hour rule when you&apos;re sent home early</h2>
        <p className="mt-3">
          A slow Tuesday, a no-show table run, and the manager cuts the floor after an hour. Under the ESA, that can still
          mean three hours of pay. The Ontario guide says that when an employee who regularly works more than three hours
          a day is required to report to work but works less than three hours, they must be paid the higher of three hours
          at their regular rate, or what they earned for the time worked plus their regular wage for the rest of the three
          hours. <Ext href={ESA_MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext>
        </p>
        <p className="mt-3">
          It does not apply if your regular shift is three hours or less. It also does not apply when fire, lightning,
          power failure, storms or similar causes beyond the employer&apos;s control stop the work entirely. A quiet
          dining room that only reduces demand is not that exception.{' '}
          <Ext href={ESA_THREE_HOUR}>Ontario.ca: ESA Policy Manual, three-hour rule ↗</Ext>
        </p>
        <p className="mt-3">
          Wages still have to land on a regular pay day with a wage statement. See{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay</Link> and{' '}
          <Ext href={ESA_PAY}>Ontario.ca: Payment of wages ↗</Ext>.
        </p>

        <h2 id="breaks" className="mt-10 font-display text-2xl">Meal breaks and coffee breaks</h2>
        <p className="mt-3">
          You must not work more than five hours in a row without a 30-minute eating period free from work. You and the
          employer can agree to split that into two shorter periods that still add up to at least 30 minutes within every
          five consecutive hours. Eating periods are unpaid unless your contract says otherwise, and they do not count
          toward overtime. <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>
        <p className="mt-3">
          The ESA does not require coffee breaks. If you have to stay on site during one, that time is paid at least
          minimum wage; if you are free to leave, it does not have to be paid. The wage floor itself is on{' '}
          <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage explained</Link>.
        </p>

        <h2 id="overtime" className="mt-10 font-display text-2xl">Overtime after 44 hours</h2>
        <p className="mt-3">
          For most employees, overtime is <strong>1½ times</strong> the regular rate for hours worked after{' '}
          <strong>44</strong> in a work week. It is weekly, not daily, unless a contract or collective agreement says
          otherwise. An electronic or written averaging agreement can stretch the calculation over two to four weeks.{' '}
          <Ext href={ESA_OVERTIME}>Ontario.ca: Overtime pay ↗</Ext>
        </p>
        <p className="mt-3">
          Tips are not wages under the ESA, so they are not baked into the overtime rate. Tip pools and who can share are
          covered in <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>.
        </p>

        <h2 id="rest" className="mt-10 font-display text-2xl">Hours free from work, split shifts and clopens</h2>
        <p className="mt-3">
          Most employees get at least 11 consecutive hours free from work each day, at least eight hours between shifts
          (unless both shifts together are 13 hours or less, or you agree otherwise), and at least 24 consecutive hours
          off per work week (or 48 every two consecutive work weeks). Split shifts do not need eight hours between the
          parts of the split. The details, and what a late close into an early open can run into, are in the FAQ below.{' '}
          <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>

        <div className="mt-10">
          <h2 id="law" className="font-display text-3xl">The rules, question by question</h2>
        </div>
        {faqs.map((f) => (
          <section key={f.q} className="mt-6">
            <h3 className="font-display text-xl">{f.q}</h3>
            <div className="mt-2">{f.body}</div>
          </section>
        ))}

        <h2 id="ask" className="mt-10 font-display text-2xl">Questions to ask before you take a job</h2>
        <p className="mt-3">Ask these at the interview or on your trail, and keep the answers in writing if you can:</p>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>If I&apos;m cut early on a slow night, do I still get three hours&apos; pay?</li>
          <li>When do meal breaks happen on a double or a close, and are they paid?</li>
          <li>Is there an overtime averaging agreement, and what is my regular rate before tips?</li>
          <li>How much time do I usually get between a close and the next open?</li>
          <li>Who sets the schedule, and how much notice do I get of a cut?</li>
        </ol>
        <div className="mt-6">
          <TapeNote>if they cut you at hour one, write down the times before you leave.</TapeNote>
        </div>

        <h2 className="mt-10 font-display text-2xl">See what workers say, and find work</h2>
        <p className="mt-3">
          The law sets the floor. Whether a house actually pays three hours when it cuts, or runs clopens every weekend,
          is something only the people who worked there know. Looking for shifts? Browse{' '}
          <Link href="/jobs/">hospitality jobs in Toronto and the GTA</Link>.
        </p>
        <p className="mt-3">
          Also: <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>,{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay</Link>,{' '}
          <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage</Link>, and{' '}
          <Link href="/guides/restaurant-jobs-toronto/">how to get a restaurant job in Toronto</Link>.
        </p>
        <div className="ticket mt-6 p-5">
          <p className="eyebrow text-door">worked somewhere? tell the next person</p>
          <p className="mt-3">
            Rate a place you&apos;ve worked, anonymously, in about 60 seconds. Scheduling and pay questions are optional.
            No sign-up, no name.
          </p>
          <p className="mt-4">
            <Link
              href="/?from=guide-breaks-overtime#rate"
              className="tap inline-flex items-center rounded-md border border-door bg-door px-4 py-2 font-bold text-white no-underline hover:bg-door-hover"
            >
              Rate a job (60 sec) →
            </Link>
          </p>
        </div>

        <h2 className="mt-10 font-display text-2xl">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li><Ext href={ESA_HOURS}>Government of Ontario: Hours of work, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_OVERTIME}>Government of Ontario: Overtime pay, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_PAY}>Government of Ontario: Payment of wages, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_MIN_WAGE}>Government of Ontario: Minimum wage (three-hour rule), Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_THREE_HOUR}>Government of Ontario: Part VII.1, Three hour rule, ESA Policy and Interpretation Manual ↗</Ext></li>
          <li><Ext href={ESA_TIPS}>Government of Ontario: Tips or other gratuities, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_CLAIM}>Government of Ontario: Filing a claim, Your guide to the Employment Standards Act ↗</Ext></li>
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Checked December 16, 2026. This page is general information for hospitality workers, not legal advice.
        </p>
      </article>
    </SiteShell>
  );
}
