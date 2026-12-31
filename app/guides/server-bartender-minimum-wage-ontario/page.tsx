import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JsonLd } from '@/components/JsonLd';
import { TapeNote } from '@/components/TapeNote';
import { breadcrumbLd, orgRef } from '@/lib/jsonld';
import { abs, pageMeta } from '@/lib/site';
import { QuickAnswer, LastUpdated } from '@/components/AnswerBlocks';
import { InlineReviewPrompt } from '@/components/InlineReviewPrompt';
import { PAGE_DATES } from '@/lib/page-dates';

const PATH = '/guides/server-bartender-minimum-wage-ontario/';
const TITLE = 'Do servers and bartenders get minimum wage in Ontario?';
const DESCRIPTION =
  'Do waitresses, servers and bartenders get minimum wage in Ontario? Yes: $17.95/hr since Oct 1, 2026, and tips do not count toward it. What to check on your pay.';
const PUBLISHED = PAGE_DATES.serverMinWage.published;
const MODIFIED = PAGE_DATES.serverMinWage.modified;

const ESA_MIN_WAGE = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/minimum-wage';
const ESA_TIPS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/tips-or-other-gratuities';
const ESA_MANUAL_IX = 'https://www.ontario.ca/document/employment-standard-act-policy-and-interpretation-manual/part-ix-minimum-wage';
const ESA_PAY = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/payment-wages';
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
    q: 'Do waitresses and servers get minimum wage in Ontario?',
    a: 'Yes. Servers, waiters and waitresses are entitled to Ontario\'s general minimum wage, which is $17.95 an hour from October 1, 2026. The Ontario guide says minimum wage is the lowest wage rate an employer can pay an employee, and that most employees are eligible whether they are full-time, part-time or casual. There is no separate, lower rate for people who serve liquor: that rate ended on January 1, 2022.',
    body: (
      <>
        <p>
          <strong>Yes.</strong> Servers, waiters and waitresses are entitled to Ontario&apos;s general minimum wage:{' '}
          <span className="mark-hl">$17.95 an hour</span> from October 1, 2026. The Ontario guide says minimum wage is the
          lowest wage rate an employer can pay an employee, and that most employees are eligible whether they are
          full-time, part-time or casual. <Ext href={ESA_MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext>
        </p>
        <p className="mt-3">
          Ontario used to have a separate, lower rate for liquor servers. The government&apos;s policy manual says that
          rate was eliminated and that, as of January 1, 2022, employees who used to be in that category are entitled to
          the general minimum wage instead.{' '}
          <Ext href={ESA_MANUAL_IX}>Ontario.ca: ESA Policy and Interpretation Manual, Part IX ↗</Ext>
        </p>
      </>
    ),
  },
  {
    q: 'Do bartenders make minimum wage in Ontario?',
    a: 'Yes. Bartenders are entitled to the same general minimum wage as other employees, $17.95 an hour from October 1, 2026. Serving liquor does not put a bartender on a lower rate, because the separate liquor-server rate ended on January 1, 2022. Tips a bartender earns are on top of that wage, not part of it.',
    body: (
      <>
        <p>
          <strong>Yes.</strong> Bartenders get the same general minimum wage as everyone else: $17.95 an hour from
          October 1, 2026. Pouring drinks doesn&apos;t put you on a lower rate, because the separate liquor-server rate
          ended on January 1, 2022. <Ext href={ESA_MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext>{' '}
          <Ext href={ESA_MANUAL_IX}>Ontario.ca: ESA Policy and Interpretation Manual, Part IX ↗</Ext>
        </p>
        <p className="mt-3">
          Tips you earn behind the bar, or through a tip pool, are on top of that wage. See{' '}
          <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link> for how pools and tip-out work.
        </p>
      </>
    ),
  },
  {
    q: 'Do tips count toward minimum wage in Ontario?',
    a: 'No. The Ontario guide says tips or other gratuities are not considered wages for the purposes of the Employment Standards Act, and they are not included when calculating minimum wage, termination pay, severance pay, vacation pay, public holiday pay or the regular rate used for overtime. It also says an employee cannot agree to waive the right to minimum wage in exchange for keeping all or a higher percentage of their tips.',
    body: (
      <>
        <p>
          <strong>No.</strong> The Ontario guide says tips or other gratuities are not considered wages under the ESA, and
          they are not included when calculating minimum wage, termination pay, severance pay, vacation pay, public
          holiday pay or the regular rate used for overtime. <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>
        <p className="mt-3">
          The same page says an employee cannot agree to waive the right to minimum wage in exchange for keeping all or a
          higher percentage of their tips. So &quot;you keep all your tips, but the hourly rate is lower&quot; isn&apos;t a
          deal the ESA allows.
        </p>
      </>
    ),
  },
  {
    q: 'Can my employer pay me less because I make good tips?',
    a: 'No. Tips are not wages, and they are not counted toward minimum wage, so a busy night of tips does not let an employer pay an hourly wage below the minimum. The Ontario guide says an employee cannot agree to give up minimum wage in exchange for keeping more of their tips.',
    body: (
      <p>
        <strong>No.</strong> Because tips aren&apos;t wages and aren&apos;t counted toward minimum wage, how much you make
        in tips doesn&apos;t change the hourly wage you must be paid. The Ontario guide says you can&apos;t agree to waive
        minimum wage in exchange for keeping all or more of your tips.{' '}
        <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
      </p>
    ),
  },
  {
    q: 'Does tip-out come out of my wages?',
    a: 'Tip-out comes from tips. The Ontario guide says that in a tip pool, amounts cannot come from any source other than tips, and gives the example of a server who has sales but gets no tips contributing nothing to the pool. Your hourly wage still has to be at least minimum wage.',
    body: (
      <p>
        Tip-out comes from tips. The Ontario guide says tip pooling amounts &quot;cannot come from any source other than
        tips&quot;, and its example is a server with sales but no tips who contributes nothing to the pool.{' '}
        <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext> Your hourly wage still has to be at least minimum
        wage. More on pools and who can share: <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>.
      </p>
    ),
  },
  {
    q: 'Is there a lower minimum wage for students who serve or bartend?',
    a: 'There is a student minimum wage, $16.90 an hour from October 1, 2026. It applies only to students under the age of 18 who work 28 hours a week or less when school is in session, or who work during a school break or summer holidays. A student who is 18 or older gets the general minimum wage.',
    body: (
      <p>
        There is a student minimum wage: <strong>$16.90 an hour</strong> from October 1, 2026. It applies only to students{' '}
        <em>under the age of 18</em> who work 28 hours a week or less when school is in session, or who work during a
        school break or summer holidays. <Ext href={ESA_MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext> A student who is 18 or
        older gets the general minimum wage.
      </p>
    ),
  },
  {
    q: 'Does it matter if I am paid in cash?',
    a: 'No. Cash is one of the ways the Ontario guide says wages may be paid, along with cheque and direct deposit. However you are paid, the wage still has to be at least minimum wage, and you are owed a wage statement on or before pay day.',
    body: (
      <p>
        <strong>No.</strong> Cash is one of the ways the Ontario guide says wages may be paid, along with cheque and
        direct deposit. However you are paid, the wage still has to be at least minimum wage, and you are owed a wage
        statement on or before pay day. <Ext href={ESA_PAY}>Ontario.ca: Payment of wages ↗</Ext> What has to be on that
        statement: <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay</Link>.
      </p>
    ),
  },
  {
    q: 'How do I check whether I was paid minimum wage?',
    a: 'The Ontario guide says minimum wage compliance is based on pay periods. For example, someone paid weekly who works 38 hours must receive at least 38 times the minimum wage for that week, before deductions, and eating periods are not counted as hours worked. Divide your gross wages for the pay period by the hours you worked in it, and compare that with the minimum wage. The Ministry\'s Employment Standards Self-Service Tool can help check.',
    body: (
      <>
        <p>
          The Ontario guide says minimum wage compliance is based on <strong>pay periods</strong>. Its example: someone
          paid weekly who works 38 hours at $17.95 must get at least $682.10 for that week, before deductions. Eating
          periods are not counted as hours worked. <Ext href={ESA_MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext>
        </p>
        <p className="mt-3">
          So take your gross wages for one pay period (before deductions, and not counting tips), divide by the hours you
          worked in that period, and compare the result with the minimum wage. The Ministry&apos;s{' '}
          <Ext href={ESA_TOOL}>Employment Standards Self-Service Tool ↗</Ext> can help check.
        </p>
      </>
    ),
  },
  {
    q: 'What can I do if I was paid less than minimum wage?',
    a: 'Keep a record of your hours, pay and pay stubs, and ask your employer in writing for what you are owed. If it is not fixed, you can file an employment standards claim with the Ontario Ministry of Labour, generally within two years of the violation. The Employment Standards Information Centre can explain the rules.',
    body: (
      <>
        <p>
          Keep a record of your hours, your pay and your pay stubs, and ask your employer in writing for what you are
          owed. If it isn&apos;t fixed, you can{' '}
          <Ext href={ESA_CLAIM_FORM}>file an employment standards claim online ↗</Ext>. The Ontario page says you generally
          must file within two years of the violation. <Ext href={ESA_CLAIM}>Ontario.ca: Filing a claim ↗</Ext>
        </p>
        <p className="mt-3">
          Step by step, including the two-year limit and the Small Claims Court option:{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay in Ontario</Link>.
        </p>
      </>
    ),
  },
];

export default function ServerBartenderMinimumWageGuide() {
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
    citation: [ESA_MIN_WAGE, ESA_TIPS, ESA_MANUAL_IX, ESA_PAY, ESA_CLAIM],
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
            { name: 'Servers, waitresses and bartenders: minimum wage in Ontario', path: PATH },
          ]),
          articleLd,
          faqLd,
        ]}
      />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="eyebrow text-door">kitchen notes · the floor under tipped work</p>
        <h1 className="mt-2 font-display text-4xl">Do servers, waitresses and bartenders get minimum wage in Ontario?</h1>
        <LastUpdated date={MODIFIED} />
        <QuickAnswer>
          <p>
            <strong>Yes. Servers, waitresses, waiters and bartenders in Ontario get the general minimum wage: $17.95 an
            hour from October 1, 2026.</strong> There is no lower rate for people who serve liquor; it ended on January 1,
            2022.
          </p>
          <p>
            <strong>Tips don&apos;t count toward it.</strong> Tips are not wages under the Employment Standards Act, so
            they are on top of your hourly wage, not part of it. You also can&apos;t agree to give up minimum wage in
            exchange for keeping more of your tips.
          </p>
        </QuickAnswer>
        <p className="mt-4 text-lg">
          Answers to the questions servers, waitresses and bartenders ask about minimum wage and tips, and how to check
          your own pay. Written for front-of-house and bar staff in Toronto and the GTA.
        </p>
        <p className="mt-4 rounded-lg border border-line bg-door-soft/50 p-4 text-sm" data-testid="not-legal-advice">
          <strong>General information, not legal advice.</strong> The legal parts below summarize the Government of
          Ontario&apos;s own guide to the Employment Standards Act and its policy manual, linked inline, and were checked
          on December 31, 2026. Rules change, exceptions exist, and your situation may be different (for example if
          you&apos;re in a union or work for a federally regulated employer). For your case, contact the Employment
          Standards Information Centre or a lawyer.
        </p>

        <nav aria-label="On this page" className="mt-8 text-sm">
          <p className="font-bold">On this ticket</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            <li><a href="#tipped">Why tipped jobs still get minimum wage</a></li>
            <li><a href="#check">Check your own pay</a></li>
            <li><a href="#law">The rules, question by question (FAQ)</a></li>
            <li><a href="#rates">Rates, dates and the full minimum wage page</a></li>
          </ul>
        </nav>

        <h2 id="tipped" className="mt-10 font-display text-2xl">Why tipped jobs still get minimum wage</h2>
        <p className="mt-3">
          In some places, tipped workers have a lower minimum wage because tips are expected to make up the difference.
          Ontario doesn&apos;t work that way. The separate liquor-server minimum wage ended on January 1, 2022, and since
          then liquor servers are entitled to the general minimum wage.{' '}
          <Ext href={ESA_MANUAL_IX}>Ontario.ca: ESA Policy and Interpretation Manual, Part IX ↗</Ext>
        </p>
        <p className="mt-3">
          Tips are kept separate from wages. The Ontario guide says tips are not wages under the ESA and are not included
          when calculating minimum wage. <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext> So a server
          earning $17.95 an hour who also gets tips is paid wages <em>and</em> tips.
        </p>

        <h2 id="check" className="mt-10 font-display text-2xl">Check your own pay</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>Pick one pay period and find your gross wages for it on your pay stub, before deductions.</li>
          <li>Leave tips out. They aren&apos;t wages.</li>
          <li>Divide gross wages by the hours you worked in that period. Eating periods don&apos;t count as hours worked.</li>
          <li>Compare the result with $17.95 an hour (or $16.90 if the student rate applies to you).</li>
        </ol>
        <p className="mt-3">
          The Ontario guide says minimum wage is checked per pay period.{' '}
          <Ext href={ESA_MIN_WAGE}>Ontario.ca: Minimum wage ↗</Ext> If you weren&apos;t given a wage statement, see{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">what has to be on a pay stub</Link>.
        </p>
        <div className="mt-6">
          <TapeNote>tips go on top of the wage, never instead of it.</TapeNote>
        </div>

        <div className="mt-10">
          <h2 id="law" className="font-display text-3xl">The rules, question by question</h2>
        </div>
        {faqs.map((f) => (
          <section key={f.q} className="mt-6">
            <h3 className="font-display text-xl">{f.q}</h3>
            <div className="mt-2">{f.body}</div>
          </section>
        ))}

        <h2 id="rates" className="mt-10 font-display text-2xl">Rates, dates and the full minimum wage page</h2>
        <p className="mt-3">
          This guide answers the tipped-job questions. For the full rate table going back to 2023, the student rate, when
          the minimum wage changes next, and the three-hour rule when you&apos;re sent home early, see{' '}
          <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage explained</Link>. To see what server and bartender
          jobs actually post, look at <Link href="/pay/server/">server pay</Link> and{' '}
          <Link href="/pay/">pay by role</Link>.
        </p>

        <h2 className="mt-10 font-display text-2xl">See what workers say, and find work</h2>
        <p className="mt-3">
          The law sets the floor. What a place actually pays, and how it handles tips, is something only the people who
          worked there know. Looking for shifts? Browse <Link href="/jobs/server/">server jobs</Link>,{' '}
          <Link href="/jobs/bartender/">bartender jobs</Link> or{' '}
          <Link href="/jobs/">all hospitality jobs in Toronto and the GTA</Link>.
        </p>
        <p className="mt-3">
          Also: <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>,{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay</Link>,{' '}
          <Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/">breaks, cut shifts and overtime</Link>, and{' '}
          <Link href="/guides/restaurant-jobs-toronto/">how to get a restaurant job in Toronto</Link>.
        </p>
        <InlineReviewPrompt
          from="guide-server-min-wage"
          eyebrow="worked somewhere? tell the next person"
          title="Worked somewhere in the GTA?"
          body="Leave an anonymous review: pay, tip-out, scheduling, management. About a minute, no account. Pay questions are optional."
        />

        <h2 className="mt-10 font-display text-2xl">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li><Ext href={ESA_MIN_WAGE}>Government of Ontario: Minimum wage, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_TIPS}>Government of Ontario: Tips or other gratuities, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_MANUAL_IX}>Government of Ontario: Part IX, Minimum wage, ESA Policy and Interpretation Manual ↗</Ext></li>
          <li><Ext href={ESA_PAY}>Government of Ontario: Payment of wages, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_CLAIM}>Government of Ontario: Filing a claim, Your guide to the Employment Standards Act ↗</Ext></li>
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Checked December 31, 2026. This page is general information for hospitality workers, not legal advice.
        </p>
      </article>
    </SiteShell>
  );
}
