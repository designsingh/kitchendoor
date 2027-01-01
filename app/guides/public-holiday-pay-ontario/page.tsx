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

const PATH = '/guides/public-holiday-pay-ontario/';
const TITLE = 'Public holiday pay in Ontario for restaurant workers';
const DESCRIPTION =
  'Working New Year\'s Day or another public holiday at a restaurant or bar? How Ontario public holiday pay is calculated, when restaurants can require you to work, and premium pay.';
const PUBLISHED = PAGE_DATES.holidayPay.published;
const MODIFIED = PAGE_DATES.holidayPay.modified;

const ESA_PH = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/public-holidays';
const ESA_TIPS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/tips-or-other-gratuities';
const ESA_VAC = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/vacation';
const ESA_CLAIM = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/filing-claim';

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH, type: 'article' });

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

const HOLIDAYS: [string, string][] = [
  ["New Year's Day", 'Friday, January 1, 2027'],
  ['Family Day', 'Monday, February 15, 2027'],
  ['Good Friday', 'Friday, March 26, 2027'],
  ['Victoria Day', 'Monday, May 24, 2027'],
  ['Canada Day', 'Thursday, July 1, 2027'],
  ['Labour Day', 'Monday, September 6, 2027'],
  ['Thanksgiving Day', 'Monday, October 11, 2027'],
  ['Christmas Day', 'Saturday, December 25, 2027'],
  ['Boxing Day', 'Sunday, December 26, 2027'],
];

/** FAQ. The visible Q&A below and the FAQPage structured data are built from this same list, so they always match. */
const faqs: { q: string; a: string; body: React.ReactNode }[] = [
  {
    q: 'Do restaurant workers get paid for public holidays in Ontario?',
    a: 'Most employees who qualify are entitled to take a public holiday off and be paid public holiday pay. Part-time, full-time, permanent and term employees can qualify, and it does not matter how recently they were hired. Generally, employees qualify unless they fail without reasonable cause to work all of their last regularly scheduled day before the holiday or all of their first regularly scheduled day after it, or fail without reasonable cause to work their entire shift on the holiday if they agreed or were required to work that day.',
    body: (
      <>
        <p>
          <strong>Most do, if they qualify.</strong> The Ontario guide says most employees who qualify are entitled to take
          public holidays off work and be paid public holiday pay. Qualified employees can be full-time, part-time,
          permanent or on a term contract, and it does not matter how recently they were hired or how many days they
          worked before the holiday. <Ext href={ESA_PH}>Ontario.ca: Public holidays ↗</Ext>
        </p>
        <p className="mt-3">
          Generally, you qualify unless you fail, without reasonable cause, to work all of your last regularly scheduled
          day of work before the holiday or all of your first regularly scheduled day after it (the &quot;last and first
          rule&quot;), or you fail without reasonable cause to work your entire shift on the holiday if you agreed or were
          required to work that day. Those scheduled days don&apos;t have to be the days right before and right after the
          holiday.
        </p>
      </>
    ),
  },
  {
    q: 'Can a restaurant make me work on a public holiday?',
    a: 'Restaurants and taverns, and hotels, motels and tourist resorts, are among the businesses with special rules. An employee in these businesses can be required to work on a public holiday without their agreement, but only if the holiday falls on a day they would normally work and they are not on vacation. If required to work, they are entitled to either their regular rate for the hours worked plus a substitute day off with public holiday pay, or public holiday pay plus premium pay for each hour worked. The employer chooses which option applies.',
    body: (
      <>
        <p>
          <strong>In restaurants and taverns, sometimes.</strong> The Ontario guide lists restaurants and taverns, and
          hotels, motels and tourist resorts, among the businesses with special rules. An employee there can be required to
          work on a public holiday without their agreement, but only if the holiday falls on a day they would normally work
          and they are not on vacation. <Ext href={ESA_PH}>Ontario.ca: Public holidays ↗</Ext>
        </p>
        <p className="mt-3">If you are required to work, you are entitled to either:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>your regular rate for the hours worked on the holiday, plus a substitute day off with public holiday pay; or</li>
          <li>public holiday pay plus premium pay for each hour worked.</li>
        </ul>
        <p className="mt-2">The employer chooses which option applies.</p>
      </>
    ),
  },
  {
    q: 'How is public holiday pay calculated in Ontario?',
    a: 'Public holiday pay is all of the regular wages earned in the four work weeks before the work week with the public holiday, plus all of the vacation pay payable with respect to those four work weeks, divided by 20. Regular wages do not include overtime pay, vacation pay, public holiday pay or premium pay.',
    body: (
      <>
        <p>
          Public holiday pay is <strong>all of the regular wages earned in the four work weeks before the work week with
          the public holiday, plus all of the vacation pay payable with respect to those four work weeks, divided by
          20</strong>. Regular wages do not include overtime pay, vacation pay, public holiday pay or premium pay.{' '}
          <Ext href={ESA_PH}>Ontario.ca: Public holidays ↗</Ext>
        </p>
        <p className="mt-3">
          The Ontario guide&apos;s example for someone with no set hours: regular wages of $1,500 in the four work weeks,
          plus 4% vacation pay ($60), is $1,560, divided by 20, which is $78 of public holiday pay. Whether vacation pay
          is included depends on how and when it is paid; see{' '}
          <Link href="/guides/vacation-pay-ontario/">vacation pay in Ontario</Link>.
        </p>
      </>
    ),
  },
  {
    q: 'Do tips count toward public holiday pay?',
    a: 'No. The Ontario guide says tips or other gratuities are not considered wages for the purposes of the Employment Standards Act, and they are not included when calculating public holiday pay, minimum wage, vacation pay or overtime.',
    body: (
      <p>
        <strong>No.</strong> The Ontario guide says tips or other gratuities are not considered wages under the ESA, and
        they are not included when calculating public holiday pay, minimum wage, vacation pay or overtime.{' '}
        <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
      </p>
    ),
  },
  {
    q: 'What is premium pay for working a public holiday?',
    a: 'Premium pay is 1.5 times an employee\'s regular rate of pay. If an employee is entitled to premium pay for work on a public holiday, they must be paid 1.5 times their regular rate for each hour worked. Hours worked on a public holiday that are paid with premium pay are not counted when determining overtime.',
    body: (
      <p>
        Premium pay is <strong>1½ times</strong> your regular rate of pay. If you are entitled to premium pay for work on
        a public holiday, you must be paid 1½ times your regular rate for each hour worked. Hours worked on a public
        holiday that are paid with premium pay are not counted when working out overtime.{' '}
        <Ext href={ESA_PH}>Ontario.ca: Public holidays ↗</Ext>
      </p>
    ),
  },
  {
    q: 'What if the public holiday falls on my day off?',
    a: 'When a public holiday falls on a day that is not ordinarily a working day for an employee, or during the employee\'s vacation, the employee is entitled to either a substitute holiday off with public holiday pay, or public holiday pay for the public holiday if the employee agrees to this electronically or in writing.',
    body: (
      <p>
        When a public holiday falls on a day that is not ordinarily a working day for you, or during your vacation, you
        are entitled to either a substitute holiday off with public holiday pay, or public holiday pay for the holiday if
        you agree to that electronically or in writing. <Ext href={ESA_PH}>Ontario.ca: Public holidays ↗</Ext>
      </p>
    ),
  },
  {
    q: 'When does a substitute holiday have to be given?',
    a: 'A substitute holiday must be scheduled for a day no later than three months after the public holiday, or up to 12 months after it if the employee has agreed electronically or in writing. The employer must give the employee a written statement, before the public holiday, setting out the public holiday being substituted, the date of the substitute holiday and the date of the statement. If the job ends before the substitute holiday is taken, the employer must pay the public holiday pay with the employee\'s final wages.',
    body: (
      <>
        <p>
          A substitute holiday must be scheduled no later than <strong>three months</strong> after the public holiday, or
          up to <strong>12 months</strong> after it if you agreed electronically or in writing. Before the public holiday,
          the employer must give you a written statement setting out the holiday being substituted, the date of the
          substitute holiday and the date of the statement. <Ext href={ESA_PH}>Ontario.ca: Public holidays ↗</Ext>
        </p>
        <p className="mt-3">
          If your job ends before you can take a substitute holiday you earned, the employer must pay the public holiday
          pay at the same time as your final wages.
        </p>
      </>
    ),
  },
  {
    q: 'What if I miss a shift around the holiday?',
    a: 'If you miss your last regularly scheduled day before the holiday or your first regularly scheduled day after it without reasonable cause, you generally do not qualify for the public holiday entitlement. An employee is generally considered to have reasonable cause when something beyond their control prevents them from working, and the employee is responsible for showing it. Most employees who fail to qualify are still entitled to premium pay for every hour they work on the holiday.',
    body: (
      <p>
        If you miss all of your last regularly scheduled day before the holiday, or all of your first regularly scheduled
        day after it, without reasonable cause, you generally don&apos;t qualify for the public holiday entitlement. You
        are generally considered to have reasonable cause when something beyond your control stops you from working, and
        you are responsible for showing it. Most employees who fail to qualify are still entitled to premium pay for every
        hour they work on the holiday. <Ext href={ESA_PH}>Ontario.ca: Public holidays ↗</Ext>
      </p>
    ),
  },
];

export default function PublicHolidayPayGuide() {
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
    citation: [ESA_PH, ESA_TIPS, ESA_VAC, ESA_CLAIM],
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
            { name: 'Public holiday pay in Ontario', path: PATH },
          ]),
          articleLd,
          faqLd,
        ]}
      />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="eyebrow text-door">kitchen notes · working the holiday</p>
        <h1 className="mt-2 font-display text-4xl">Public holiday pay in Ontario for restaurant workers</h1>
        <LastUpdated date={MODIFIED} />
        <QuickAnswer>
          <p>
            <strong>If you qualify, a public holiday is either a paid day off, or paid extra when you work it.</strong>{' '}
            Public holiday pay is your regular wages from the four work weeks before the holiday week, plus vacation pay
            payable for those weeks, divided by 20. Tips aren&apos;t counted.
          </p>
          <p>
            Restaurants and bars can require you to work a public holiday without your agreement, but only if it falls on a
            day you would normally work and you aren&apos;t on vacation. If they do, you get either your regular rate plus
            a substitute day off with public holiday pay, or public holiday pay plus <strong>1½ times</strong> your regular
            rate for the hours worked. The employer picks which.
          </p>
        </QuickAnswer>
        <p className="mt-4 text-lg">
          What Ontario&apos;s Employment Standards Act says about public holidays for cooks, servers, bartenders and hosts,
          including today, New Year&apos;s Day. General information, not legal advice.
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
            <li><a href="#days">Ontario&apos;s nine public holidays in 2027</a></li>
            <li><a href="#restaurants">Restaurants and bars: the special rules</a></li>
            <li><a href="#law">The rules, question by question (FAQ)</a></li>
            <li><a href="#check">Check your holiday pay</a></li>
          </ul>
        </nav>

        <h2 id="days" className="mt-10 font-display text-2xl">Ontario&apos;s nine public holidays in 2027</h2>
        <p className="mt-3">
          Ontario has nine public holidays. <Ext href={ESA_PH}>Ontario.ca: Public holidays ↗</Ext> The 2027 dates:
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left"><th className="py-2 pr-4">Public holiday</th><th className="py-2">2027 date</th></tr>
            </thead>
            <tbody className="font-mono">
              {HOLIDAYS.map(([name, date]) => (
                <tr key={name} className="border-b border-line"><td className="py-2 pr-4 font-sans">{name}</td><td className="py-2">{date}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink-muted">
          Some employers also close on days like Easter Monday or Remembrance Day, but the Ontario guide says the ESA does
          not require that.
        </p>

        <h2 id="restaurants" className="mt-10 font-display text-2xl">Restaurants and bars: the special rules</h2>
        <p className="mt-3">
          Most employees have the right to take a public holiday off and be paid public holiday pay. Restaurants and
          taverns are different: the Ontario guide lists them, along with hotels, motels and tourist resorts, hospitals and
          nursing homes, and continuous operations, as businesses with special rules. There, you can be required to work
          the holiday without your agreement, but only if it falls on a day you would normally work and you aren&apos;t on
          vacation. <Ext href={ESA_PH}>Ontario.ca: Public holidays ↗</Ext>
        </p>
        <p className="mt-3">
          Being required to work doesn&apos;t mean losing the holiday. You are still entitled to one of the two options in
          the quick answer above, and the employer chooses which.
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

        <h2 id="check" className="mt-10 font-display text-2xl">Check your holiday pay</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>Add up your regular wages from the four work weeks before the work week with the holiday. Leave out tips, overtime pay and premium pay.</li>
          <li>Add the vacation pay payable for those four weeks, if it counts (this depends on how your vacation pay is paid).</li>
          <li>Divide by 20. That is your public holiday pay.</li>
          <li>If you worked the holiday and the premium-pay option applies, add 1½ times your regular rate for each hour you worked.</li>
        </ol>
        <div className="mt-6">
          <TapeNote>worked the holiday? check which option your pay stub shows.</TapeNote>
        </div>

        <h2 className="mt-10 font-display text-2xl">See what workers say, and find work</h2>
        <p className="mt-3">
          The law sets the floor. Whether a place actually pays holiday pay, or gives substitute days, is something only
          the people who worked there know. Looking for shifts? Browse{' '}
          <Link href="/jobs/">hospitality jobs in Toronto and the GTA</Link>.
        </p>
        <p className="mt-3">
          Also: <Link href="/guides/vacation-pay-ontario/">vacation pay in Ontario</Link>,{' '}
          <Link href="/guides/server-bartender-minimum-wage-ontario/">do servers and bartenders get minimum wage</Link>,{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay</Link>, and{' '}
          <Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/">breaks, cut shifts and overtime</Link>.
        </p>
        <SharePage path={PATH} title="Public holiday pay in Ontario for restaurant workers" text="Public holiday pay in Ontario for restaurant workers: how it's calculated, and when restaurants can require you to work." from="share-guide-holiday-pay" />
        <InlineReviewPrompt
          from="guide-holiday-pay"
          eyebrow="worked somewhere? tell the next person"
          title="Worked somewhere in the GTA?"
          body="Leave an anonymous review: pay, tip-out, scheduling, management. About a minute, no account. Pay questions are optional."
        />

        <h2 className="mt-10 font-display text-2xl">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li><Ext href={ESA_PH}>Government of Ontario: Public holidays, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_TIPS}>Government of Ontario: Tips or other gratuities, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_VAC}>Government of Ontario: Vacation, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_CLAIM}>Government of Ontario: Filing a claim, Your guide to the Employment Standards Act ↗</Ext></li>
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Checked January 1, 2027. This page is general information for hospitality workers, not legal advice.
        </p>
      </article>
    </SiteShell>
  );
}
