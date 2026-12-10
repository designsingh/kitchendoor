import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JsonLd } from '@/components/JsonLd';
import { TapeNote } from '@/components/TapeNote';
import { Doodle } from '@/components/Doodle';
import { breadcrumbLd } from '@/lib/jsonld';
import { abs, pageMeta } from '@/lib/site';
import { QuickAnswer, LastUpdated } from '@/components/AnswerBlocks';
import { orgRef } from '@/lib/jsonld';
import { PAGE_DATES } from '@/lib/page-dates';

const PATH = '/guides/tip-out-ontario/';
const TITLE = 'Tip-out in Ontario: rules, tip pools and what to ask before you take a job';
const DESCRIPTION =
  'How tip-out works in Ontario restaurants: % of tips vs % of sales, tip pools, whether your employer can keep tips, tips paid by card, and where to complain. With links to the official Ontario ESA guide.';
const PUBLISHED = PAGE_DATES.tipOut.published;
const MODIFIED = PAGE_DATES.tipOut.modified;

const ESA_TIPS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/tips-or-other-gratuities';
const ESA_CLAIM = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/filing-claim';
const ESA_CLAIM_FORM = 'https://www.apps.labour.gov.on.ca/eclaim/';

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH, type: 'article' });

/** FAQ. The visible Q&A below and the FAQPage structured data are built from this same list, so they always match. */
const faqs: { q: string; a: string; body: React.ReactNode }[] = [
  {
    q: 'Can my employer keep my tips in Ontario?',
    a: 'Generally, no. Under Ontario\'s Employment Standards Act, an employer generally cannot withhold, make deductions from, or make an employee return their tips or other gratuities, except as the ESA permits. The permitted deductions are statutory deductions (such as income tax, EI and CPP), deductions under a court order, and amounts collected and redistributed through a tip pool among employees.',
    body: (
      <>
        <p>
          <strong>Generally, no.</strong> The Ontario government&apos;s guide to the Employment Standards Act (ESA) says
          an employer generally cannot withhold, make deductions from, or make an employee return their tips or other
          gratuities, except as the ESA permits. It gives examples of things an employer{' '}
          <span className="mark-hl">cannot</span> deduct for: spillage, breakage, losses and damage.{' '}
          <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>
        <p className="mt-3">The guide lists only three kinds of deductions that can be made from tips:</p>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>
            <strong>Statutory deductions.</strong> For example income tax, employment insurance premiums and Canada
            Pension Plan contributions. The employer can&apos;t deduct more than the law allows, and can&apos;t make the
            deduction if the money isn&apos;t sent to the proper authority (such as the Canada Revenue Agency).
          </li>
          <li>
            <strong>Court orders</strong> that say money can be taken from the employee&apos;s tips.
          </li>
          <li>
            <strong>A tip pool</strong>: money collected from employees&apos; tips that is redistributed among some or all
            of the employees at the workplace.
          </li>
        </ol>
        <p className="mt-3">
          If an employer is found to have taken tips it wasn&apos;t allowed to take, the guide says the amount wrongfully
          kept is a debt the employer owes the employee, enforced under the ESA as if it were wages owing.
        </p>
      </>
    ),
  },
  {
    q: 'What if I agreed to let the owner keep part of my tips?',
    a: 'The right to keep your tips is an employment standard, and the Ontario guide says an employee cannot contract out of or waive it, even in writing or verbally. For example, an employee cannot agree to give the employer a certain percentage of their tips other than for a tip pool, so tipping out "the house" to cover things like spillage, breakage, losses or damage is not allowed.',
    body: (
      <p>
        Agreeing doesn&apos;t change it. The guide says the right to keep your tips is an employment standard, and an
        employee cannot contract out of or waive it, even if they agree in writing or verbally. One of its examples: an
        employee cannot agree to give the employer a certain percentage of their tips other than for a tip pool, so
        tipping out &quot;the house&quot; to cover things like spillage, breakage, losses or damage is not allowed.{' '}
        <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
      </p>
    ),
  },
  {
    q: 'Can the owner or a manager be in the tip pool?',
    a: 'Managers are allowed to keep tips they receive themselves and generally may take part in a tip pool if the employer\'s policy permits it. An employer cannot share in a tip pool unless they are a sole proprietor, partner, director or shareholder, and they regularly perform to a substantial degree the same work as the employees who share in the pool (or employees of other employers in the same industry who commonly receive or share tips).',
    body: (
      <>
        <p>
          <strong>Managers:</strong> the guide says managers are allowed to keep tips they receive themselves, and
          generally may take part in a tip pool if the employer&apos;s policy permits it.
        </p>
        <p className="mt-3">
          <strong>Owners:</strong> employers are allowed to keep tips they receive themselves. But an employer cannot
          share in a tip pool unless both of these apply:
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>they are a sole proprietor, partner, director or shareholder in the business, <em>and</em></li>
          <li>
            they regularly perform to a substantial degree the same work as the employees who share in the pool (or as
            employees of other employers in the same industry who commonly receive or share tips).
          </li>
        </ul>
        <p className="mt-3">
          Since June 21, 2024, if an employer has a policy about the employer, or a director or shareholder, sharing in a
          tip pool, the employer has to post a copy of it in at least one clearly visible place where employees are likely
          to see it. <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>
      </>
    ),
  },
  {
    q: 'Can my employer take a cut of tips paid by credit card?',
    a: 'For tips paid by credit card, the Ontario guide says part of the credit card processing fee is not counted as a tip: the greater of the tip multiplied by the percentage the credit card company charges the employer, or the tip multiplied by 1.5%. This applies to credit card processing fees only. Employers are not permitted to deduct debit card processing fees or any other type of processing fee from tips.',
    body: (
      <p>
        For credit card tips, a portion can be. The guide says the definition of a tip excludes a portion of the credit card processing fee
        the employer pays: the <strong>greater of</strong> the tip multiplied by the percentage the credit card company
        charges, <strong>or</strong> the tip multiplied by 1.5%. This is for{' '}
        <span className="mark-hl">credit card processing fees only</span>. Employers are not permitted to deduct or
        withhold debit card processing fees, or any other type of processing fee, from tips.{' '}
        <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
      </p>
    ),
  },
  {
    q: 'Does the tip pool have to be written down? Does it need my agreement?',
    a: 'The Ontario guide says tip pool terms may be written or oral, and employers do not need employees\' agreement to make deductions from their tips if the amount will be redistributed as part of a tip pool. Participating in a tip pool could be a condition of employment. Employers can decide who participates and how the pool is distributed.',
    body: (
      <p>
        Not necessarily. The guide says tip pool terms may be written or oral. Under the ESA, employers don&apos;t need
        employees&apos; agreement to make deductions from their tips if the money will be redistributed as part of a tip
        pool, and taking part in a tip pool could be a condition of employment. The employer can decide who is in the
        pool, how much each person gets (for example by hours worked or by position), and when and how it&apos;s paid
        out. <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
      </p>
    ),
  },
  {
    q: 'How and when do I get my tips?',
    a: 'Since June 21, 2024, employers must pay tips by cash, cheque, or direct deposit (which includes Interac e-Transfer), and the employer chooses which of these to use. With direct deposit, the account must be chosen by the employee and be in the employee\'s name. The ESA does not require a regular period for distributing tips, but failing to distribute them within a reasonable time may count as withholding them.',
    body: (
      <>
        <p>
          Since June 21, 2024, employers must pay tips by <strong>cash</strong>, <strong>cheque</strong>, or{' '}
          <strong>direct deposit</strong> (which includes Interac e-Transfer). The employer picks which of these to use.
          If it&apos;s direct deposit, the account has to be the one you choose and in your name.
        </p>
        <p className="mt-3">
          There is no ESA requirement for a regular tip payout schedule. But the guide says failing to distribute tips
          within a reasonable time frame may count as withholding them.{' '}
          <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>
      </>
    ),
  },
  {
    q: 'Where do I complain if my tips were kept?',
    a: 'You can file an employment standards claim online with the Ontario Ministry of Labour, Immigration, Training and Skills Development. Generally, a claim must be filed within two years of the alleged ESA violation, and generally a claim cannot be filed if you are represented by a union and covered by a collective agreement. For help, the Employment Standards Information Centre can be reached at 416-326-7160 or 1-800-531-5551 (toll free in Ontario).',
    body: (
      <>
        <p>
          You can <Ext href={ESA_CLAIM_FORM}>file an employment standards claim online ↗</Ext> with the Ontario Ministry
          of Labour, Immigration, Training and Skills Development. The government&apos;s{' '}
          <Ext href={ESA_CLAIM}>Filing a claim page ↗</Ext> says:
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Generally, you must file a claim within two years of the alleged ESA violation.</li>
          <li>
            Generally, a claim cannot be filed if you are represented by a union and covered by a collective agreement.
          </li>
        </ul>
        <p className="mt-3">
          For help working out the issue, you can phone the Employment Standards Information Centre at 416-326-7160 or
          1-800-531-5551 (toll free in Ontario). The same page notes that the Information Centre&apos;s help is general
          and not legal advice.
        </p>
      </>
    ),
  },
];

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function TipOutGuide() {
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
    citation: [ESA_TIPS, ESA_CLAIM],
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
            { name: 'Tip-out in Ontario', path: PATH },
          ]),
          articleLd,
          faqLd,
        ]}
      />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="font-hand text-3xl leading-none text-door">kitchen notes · for the floor and the line</p>
        <h1 className="mt-2 font-display text-4xl">Tip-out in Ontario</h1>
        <LastUpdated date={MODIFIED} />
        <QuickAnswer>
          <p>
            <strong>In Ontario, an employer generally cannot keep your tips or deduct from them.</strong> The only
            deductions the Employment Standards Act (ESA) allows are statutory deductions (such as income tax, EI and CPP),
            court orders, and money collected into a tip pool that is redistributed among employees.
          </p>
          <p>
            <strong>Tip-out</strong> (what a server hands to the bar, bussers, hosts or kitchen) is set by each workplace,
            either as a percentage of your tips or a percentage of your sales. Ask which one before you take the job. If
            you think tips were wrongly kept, you can file an ESA claim, generally within two years.
          </p>
        </QuickAnswer>
        <p className="mt-4 text-lg">
          What tip-out is, how tip pools work, and what Ontario&apos;s Employment Standards Act says about who can take a
          share of your tips. Written for servers, bartenders and cooks in Toronto and the GTA.
        </p>
        <p className="mt-4 border-2 border-dashed border-ink bg-door-soft/50 p-4 text-sm">
          <strong>General info, not legal advice.</strong> The legal parts below come from the Government of
          Ontario&apos;s own guide to the Employment Standards Act, linked inline, and were checked on December 9, 2026.
          Rules change, and your situation may be different (for example if you&apos;re in a union). For your case,
          contact the Employment Standards Information Centre or a lawyer.
        </p>

        <nav aria-label="On this page" className="mt-8 text-sm">
          <p className="font-bold">On this ticket</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            <li><a href="#what">What tip-out is</a></li>
            <li><a href="#tips-vs-sales">% of tips vs % of sales</a></li>
            <li><a href="#pooled">Pooled vs individual</a></li>
            <li><a href="#who">Who gets a share</a></li>
            <li><a href="#law">What the law says (FAQ)</a></li>
            <li><a href="#ask">Questions to ask before a job</a></li>
          </ul>
        </nav>

        <h2 id="what" className="mt-10 font-display text-2xl">What is tip-out?</h2>
        <p className="mt-3">
          Tip-out is the share of tips that goes from one worker to other staff. The Ontario guide puts it like this:
          &quot;Tip outs are payments from one employee to another employee, generally by way of contributions to a tip
          pool and usually according to a formula established by the employer.&quot; Its examples are a server tipping
          out a busser or kitchen staff, or contributing to a tip pool that is then split among several staff.{' '}
          <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>
        <p className="mt-3">
          So when someone asks &quot;what&apos;s the tip-out there?&quot;, they usually mean two things: how the formula
          works, and who ends up with the money.
        </p>

        <h2 id="tips-vs-sales" className="mt-10 font-display text-2xl">Tip-out as a % of tips vs a % of sales</h2>
        <p className="mt-3">A tip-out formula can be written in two ways:</p>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><strong>A percentage of your tips.</strong> Your tip-out is worked out from the tips you actually got.</li>
          <li><strong>A percentage of your sales.</strong> Your tip-out is worked out from what your tables spent, not from what they tipped.</li>
        </ul>
        <p className="mt-3">
          One rule matters here either way. In the guide&apos;s tip pooling example, a server who has sales but gets{' '}
          <strong>no tips</strong> contributes nothing to the pool, &quot;because tip pooling amounts cannot come from any
          source other than tips.&quot; Ask which formula your place uses, and whether tip-out is ever taken when a shift
          brought in little or no tips. <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>
        <p className="mt-3 text-sm text-ink-muted">
          We don&apos;t list &quot;typical&quot; tip-out percentages here. We don&apos;t have enough real reports from
          workers yet, and we won&apos;t guess. When enough people share theirs, the medians will show on the{' '}
          <Link href="/pay/server/">server pay page</Link>.
        </p>

        <h2 id="pooled" className="mt-10 font-display text-2xl">Pooled tips vs individual tips</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <strong>Tip pool:</strong> &quot;a collection of employees&apos; tips that is redistributed by the employer to
            some or all employees.&quot; Everyone puts in, and the pot gets split by the house&apos;s rules.
          </li>
          <li>
            <strong>Your own tips, with tip-outs:</strong> you keep the tips from your tables, then hand a set share to
            support staff, often by paying into the tip pool.
          </li>
        </ul>
        <p className="mt-3">
          The employer decides whether there&apos;s a pool, who&apos;s in it, and how it&apos;s split, by hours worked or
          by position, for example. <Ext href={ESA_TIPS}>Ontario.ca: Tips or other gratuities ↗</Ext>
        </p>

        <h2 id="who" className="mt-10 font-display text-2xl">Who gets a share of the tip-out?</h2>
        <p className="mt-3">
          Every house sets its own list. The Ontario guide&apos;s examples name bussers, bartenders, hostesses and kitchen
          staff as people who receive tip-out. Your job might include some of these and not others:
        </p>
        <ul className="mt-2 grid grid-cols-2 gap-x-5 gap-y-1 pl-5 [list-style:disc] sm:grid-cols-4">
          <li>bar</li>
          <li>bussers</li>
          <li>hosts</li>
          <li>kitchen</li>
        </ul>
        <p className="mt-3">
          Cooks and dishwashers: whether the kitchen gets any of the pool is set by each house, so it&apos;s worth asking
          at the interview.
        </p>

        <div className="mt-10 flex items-end justify-between gap-3">
          <h2 id="law" className="font-display text-3xl">What the law says: tip-out FAQ</h2>
          <span className="shrink-0 text-ink-muted" aria-hidden><Doodle name="spike" size={40} /></span>
        </div>
        {faqs.map((f) => (
          <section key={f.q} className="mt-6">
            <h3 className="font-display text-xl">{f.q}</h3>
            <div className="mt-2">{f.body}</div>
          </section>
        ))}

        <h2 id="ask" className="mt-10 font-display text-2xl">Questions to ask before you take a job</h2>
        <p className="mt-3">Ask these at the interview or on your trail, and get the answers in writing if you can:</p>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>Is tip-out a percentage of my <strong>tips</strong> or a percentage of my <strong>sales</strong>?</li>
          <li>Is there a tip pool, or do I keep my own tips and tip out specific people?</li>
          <li>Who is in the pool: bar, bussers, hosts, kitchen? Are managers in it?</li>
          <li>Does the owner, or a director or shareholder, share in the pool? Is that policy posted where staff can see it?</li>
          <li>Is anything taken off tips for card fees? (The rule only allows a portion of <em>credit</em> card processing fees.)</li>
          <li>How are tips paid out: cash, cheque, or direct deposit? How often?</li>
          <li>What happens to tip-out on a shift where tables don&apos;t tip much?</li>
        </ol>
        <div className="mt-6">
          <TapeNote>ask about the pool before you say yes, chef.</TapeNote>
        </div>

        <h2 className="mt-10 font-display text-2xl">See what workers say about pay and tip-out</h2>
        <p className="mt-3">
          The law sets the floor. What a place actually does with its tip pool is something only the people who worked
          there know. See <Link href="/pay/server/">server pay in Toronto &amp; the GTA</Link>, or{' '}
          <Link href="/pay/">pay by role</Link> for bartenders, cooks and hosts.
        </p>
        <p className="mt-3">
          Looking for work? See our guide on <Link href="/guides/restaurant-jobs-toronto/">how to get a restaurant job in
          Toronto</Link>: where openings are posted, Smart Serve and Food Handler certificates, trial shifts, and what to
          ask before you accept.
        </p>
        <p className="mt-3">
          Also: <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay in Ontario</Link>{' '}
          (pay day, wage statements and what to do when tips or wages are late), and{' '}
          <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage</Link>: tips don&apos;t count toward it.
        </p>
        <div className="ticket mt-6 p-5">
          <p className="font-hand text-3xl leading-none text-door">worked somewhere? tell the next person</p>
          <p className="mt-3">
            Rate a place you&apos;ve worked, anonymously, in about 60 seconds. The review ticket asks about wage, tips and
            tip-out (all optional). No sign-up, no name.
          </p>
          <p className="mt-4">
            <Link href="/#rate" className="tap inline-flex items-center border-2 border-ink bg-ink px-4 py-2 font-bold text-cream no-underline hover:bg-door">Rate a job (60 sec) →</Link>
          </p>
        </div>

        <h2 className="mt-10 font-display text-2xl">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li><Ext href={ESA_TIPS}>Government of Ontario: Tips or other gratuities, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_CLAIM}>Government of Ontario: Filing a claim, Your guide to the Employment Standards Act ↗</Ext></li>
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Checked December 9, 2026. This page is general information for hospitality workers, not legal advice.
        </p>
      </article>
    </SiteShell>
  );
}
