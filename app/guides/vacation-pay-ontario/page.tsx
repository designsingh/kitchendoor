import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JsonLd } from '@/components/JsonLd';
import { TapeNote } from '@/components/TapeNote';
import { breadcrumbLd, orgRef } from '@/lib/jsonld';
import { abs, pageMeta } from '@/lib/site';
import { QuickAnswer, LastUpdated } from '@/components/AnswerBlocks';
import { InlineReviewPrompt } from '@/components/InlineReviewPrompt';
import { SharePage } from '@/components/SharePage';
import { PAGE_DATES } from '@/lib/page-dates';

const PATH = '/guides/vacation-pay-ontario/';
const TITLE = 'Vacation pay in Ontario: 4%, 6% and when you get it';
const DESCRIPTION =
  'How vacation pay works for Ontario restaurant workers: 4% or 6% of wages, when it has to be paid, what happens when you quit or are let go, and why tips are not included.';
const PUBLISHED = PAGE_DATES.vacationPay.published;
const MODIFIED = PAGE_DATES.vacationPay.modified;

const ESA_VAC = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/vacation';
const ESA_TIPS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/tips-or-other-gratuities';
const ESA_PAY = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/payment-wages';
const ESA_CLAIM = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/filing-claim';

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
    q: 'How much vacation pay should I get in Ontario?',
    a: 'Vacation pay must be at least 4 per cent of the gross wages, excluding vacation pay, earned in the 12-month vacation entitlement year for employees with less than five years of employment. Employees with five or more years of employment are entitled to at least 6 per cent. A contract can give more.',
    body: (
      <p>
        Vacation pay must be at least <strong>4 per cent</strong> of the gross wages (excluding vacation pay) earned in
        the 12-month vacation entitlement year for employees with less than five years of employment. Employees with{' '}
        <strong>five or more years</strong> of employment are entitled to at least <strong>6 per cent</strong>. A contract
        or collective agreement can give you more. <Ext href={ESA_VAC}>Ontario.ca: Vacation ↗</Ext>
      </p>
    ),
  },
  {
    q: 'Do I get vacation pay if I only worked a short time?',
    a: 'Yes. An employee who does not complete the full vacation entitlement year does not qualify for vacation time under the ESA, but employees earn vacation pay as they earn wages. If an employee works even just one hour, they are still entitled to at least 4 per cent, or 6 per cent depending on length of employment, of that hour\'s wages as vacation pay.',
    body: (
      <p>
        <strong>Yes.</strong> If you don&apos;t complete the full vacation entitlement year, you don&apos;t qualify for
        vacation <em>time</em> under the ESA, but vacation <em>pay</em> is earned as you earn wages. The Ontario guide
        says that if an employee works even just one hour, they are still entitled to at least 4 per cent (or 6 per cent,
        depending on length of employment) of that hour&apos;s wages as vacation pay.{' '}
        <Ext href={ESA_VAC}>Ontario.ca: Vacation ↗</Ext>
      </p>
    ),
  },
  {
    q: 'When does my employer have to pay my vacation pay?',
    a: 'In most cases, vacation pay earned during a completed vacation entitlement year must be paid in a lump sum sometime before the employee takes the vacation time earned. Exceptions include vacation taken in periods of less than one week, where it is paid on or before the pay day for the period in which the vacation falls; where the employee agreed electronically or in writing to be paid vacation pay on each pay cheque; where the employee agreed to another time; and where wages are paid by direct deposit, where vacation pay must be paid on or before the pay day for the period in which the vacation falls.',
    body: (
      <>
        <p>
          In most cases, vacation pay earned during a completed vacation entitlement year must be paid in a lump sum
          sometime <strong>before you take the vacation</strong>. The Ontario guide lists exceptions:{' '}
          <Ext href={ESA_VAC}>Ontario.ca: Vacation ↗</Ext>
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>If you take vacation in periods of less than one week, it is paid on or before the pay day for the period in which the vacation falls.</li>
          <li>If you agreed electronically or in writing to get vacation pay on each pay cheque, it can be paid that way. It must be shown separately from other amounts, on your wage statement or a separate statement.</li>
          <li>If you agreed electronically or in writing, it can be paid at another time you agreed to.</li>
          <li>If your wages are paid by direct deposit, vacation pay must be paid on or before the pay day for the period in which the vacation falls.</li>
        </ul>
      </>
    ),
  },
  {
    q: 'Do I get my vacation pay when I quit or get let go?',
    a: 'Yes. When employment ends, for example when an employee quits or is terminated, the employee is entitled to vacation pay they have earned and that has not yet been paid. The unpaid vacation pay must be paid within seven days of the employment ending or on what would have been the employee\'s next pay day, whichever is later. Vacation pay is payable on termination pay but not on severance pay.',
    body: (
      <p>
        <strong>Yes.</strong> When employment ends, whether you quit or are let go, you are entitled to vacation pay you
        earned and haven&apos;t been paid. It must be paid within <strong>seven days</strong> of the employment ending or
        on what would have been your next pay day, whichever is later. Vacation pay is payable on termination pay but not
        on severance pay. <Ext href={ESA_VAC}>Ontario.ca: Vacation ↗</Ext>{' '}
        <Ext href={ESA_PAY}>Ontario.ca: Payment of wages ↗</Ext>
      </p>
    ),
  },
  {
    q: 'Is vacation pay calculated on my tips?',
    a: 'No. The Ontario guide says tips or other gratuities are not considered wages for the purposes of the Employment Standards Act, and they are not included when calculating vacation pay, public holiday pay, minimum wage or overtime.',
    body: (
      <p>
        <strong>No.</strong> Tips or other gratuities are not considered wages under the ESA, and they are not included
        when calculating vacation pay, public holiday pay, minimum wage or overtime.{' '}
        <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
      </p>
    ),
  },
  {
    q: 'How much vacation time do I get?',
    a: 'Employees with less than five years of employment are entitled to two weeks of vacation time after each 12-month vacation entitlement year. Employees with five or more years of employment are entitled to three weeks.',
    body: (
      <p>
        Employees with less than five years of employment are entitled to <strong>two weeks</strong> of vacation time
        after each 12-month vacation entitlement year. Employees with five or more years are entitled to{' '}
        <strong>three weeks</strong>. Ordinarily the vacation entitlement year is a recurring 12-month period beginning on
        your hire date, though an employer can set a different start date. <Ext href={ESA_VAC}>Ontario.ca: Vacation ↗</Ext>
      </p>
    ),
  },
  {
    q: 'What happens to vacation pay when I reach five years?',
    a: 'When an employee who is paid accrued vacation pay on each pay day reaches the five-year employment threshold, the entitlement increases to 6 per cent on all wages earned in the vacation entitlement period. The employee is entitled to an additional 2 per cent of the wages earned in that period up to the date the threshold was reached, due on the pay day for the pay period in which that date falls, and 6 per cent on wages earned from that date on.',
    body: (
      <p>
        If you get vacation pay on each pay cheque, it goes up from 4 to 6 per cent when you reach five years. The Ontario
        guide says you are then entitled to an extra 2 per cent of the wages earned in that vacation entitlement period up
        to the five-year date, due on the pay day for the pay period in which that date falls, and 6 per cent on wages
        earned after it. <Ext href={ESA_VAC}>Ontario.ca: Vacation ↗</Ext>
      </p>
    ),
  },
];

export default function VacationPayGuide() {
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
    citation: [ESA_VAC, ESA_TIPS, ESA_PAY, ESA_CLAIM],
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
            { name: 'Guides', path: '/guides/' },
            { name: 'Vacation pay in Ontario', path: PATH },
          ]),
          articleLd,
          faqLd,
        ]}
      />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="eyebrow text-door">kitchen notes · the 4% on your stub</p>
        <h1 className="mt-2 font-display text-4xl">Vacation pay in Ontario: 4%, 6% and when you get it</h1>
        <LastUpdated date={MODIFIED} />
        <QuickAnswer>
          <p>
            <strong>Vacation pay is at least 4% of your gross wages, or 6% once you have five or more years with the
            employer.</strong> You earn it as you earn wages, even if you only work a short time. Tips aren&apos;t
            included.
          </p>
          <p>
            It is usually paid in a lump sum before you take vacation, or on each pay cheque if you agreed to that in
            writing. When you quit or are let go, unpaid vacation pay must be paid within seven days or on your next
            regular pay day, whichever is later.
          </p>
        </QuickAnswer>
        <p className="mt-4 text-lg">
          What Ontario&apos;s Employment Standards Act says about vacation pay and vacation time, written for cooks,
          servers, bartenders and hosts in Toronto and the GTA.
        </p>
        <p className="mt-4 rounded-lg border border-line bg-door-soft/50 p-4 text-sm" data-testid="not-legal-advice">
          <strong>General information, not legal advice.</strong> The legal parts below summarize the Government of
          Ontario&apos;s own guide to the Employment Standards Act, linked inline, and were checked on January 1, 2027.
          Rules change, exceptions exist, and your situation may be different (for example if you&apos;re in a union or
          work for a federally regulated employer). For your case, contact the Employment Standards Information Centre or
          a lawyer.
        </p>

        <nav aria-label="On this page" className="mt-8 text-sm">
          <p className="font-bold">On this ticket</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            <li><a href="#two-parts">Vacation time and vacation pay</a></li>
            <li><a href="#law">The rules, question by question (FAQ)</a></li>
            <li><a href="#leaving">When you leave a job</a></li>
          </ul>
        </nav>

        <h2 id="two-parts" className="mt-10 font-display text-2xl">Vacation time and vacation pay</h2>
        <p className="mt-3">
          The Ontario guide says this employment standard has two parts: vacation time, the weeks off you earn, and
          vacation pay, the money. They don&apos;t always arrive together. You can earn vacation pay from your first hour
          of work, while vacation time is earned by completing a vacation entitlement year.{' '}
          <Ext href={ESA_VAC}>Ontario.ca: Vacation ↗</Ext>
        </p>
        <p className="mt-3">
          Vacation pay also feeds into <Link href="/guides/public-holiday-pay-ontario/">public holiday pay</Link>, which
          uses vacation pay payable for the four work weeks before the holiday in its calculation.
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

        <h2 id="leaving" className="mt-10 font-display text-2xl">When you leave a job</h2>
        <p className="mt-3">
          If you quit or are let go, check your final pay for vacation pay you earned but weren&apos;t paid. The Ontario
          guide says it must be paid within seven days of the employment ending or on what would have been your next pay
          day, whichever is later. If it isn&apos;t, see{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">what to do about late or unpaid wages</Link>.{' '}
          <Ext href={ESA_VAC}>Ontario.ca: Vacation ↗</Ext>
        </p>
        <div className="mt-6">
          <TapeNote>leaving? look for the 4% on your last stub.</TapeNote>
        </div>

        <h2 className="mt-10 font-display text-2xl">See what workers say, and find work</h2>
        <p className="mt-3">
          The law sets the floor. Whether a place actually pays vacation pay, and when, is something only the people who
          worked there know. Looking for shifts? Browse <Link href="/jobs/">hospitality jobs in Toronto and the GTA</Link>.
        </p>
        <p className="mt-3">
          Also: <Link href="/guides/public-holiday-pay-ontario/">public holiday pay in Ontario</Link>,{' '}
          <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>, and{' '}
          <Link href="/guides/server-bartender-minimum-wage-ontario/">do servers and bartenders get minimum wage</Link>.
        </p>
        <SharePage path={PATH} title="Vacation pay in Ontario" text="Vacation pay in Ontario: 4% or 6%, when it has to be paid, and what happens when you leave a job." from="share-guide-vacation-pay" />
        <InlineReviewPrompt
          from="guide-vacation-pay"
          eyebrow="worked somewhere? tell the next person"
          title="Worked somewhere in the GTA?"
          body="Leave an anonymous review: pay, tip-out, scheduling, management. About a minute, no account. Pay questions are optional."
        />

        <h2 className="mt-10 font-display text-2xl">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li><Ext href={ESA_VAC}>Government of Ontario: Vacation, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_TIPS}>Government of Ontario: Tips or other gratuities, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_PAY}>Government of Ontario: Payment of wages, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_CLAIM}>Government of Ontario: Filing a claim, Your guide to the Employment Standards Act ↗</Ext></li>
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Checked January 1, 2027. This page is general information for hospitality workers, not legal advice.
        </p>
      </article>
    </SiteShell>
  );
}
