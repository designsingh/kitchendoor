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

const PATH = '/guides/unpaid-trial-shifts-late-pay-ontario/';
const TITLE = 'Are unpaid trial shifts legal in Ontario?';
const DESCRIPTION =
  'Are unpaid trial shifts legal in Ontario? What the ESA says since March 2024, plus pay day, late wages, and how to file a claim. Get the steps.';
const PUBLISHED = PAGE_DATES.trialPay.published;
const MODIFIED = PAGE_DATES.trialPay.modified;

const ESA_STATUS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/employee-status';
const ESA_HOURS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/hours-work';
const ESA_PAY = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/payment-wages';
const ESA_REPRISAL = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/reprisals';
const ESA_CLAIM = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/filing-claim';
const ESA_CLAIM_FORM = 'https://www.apps.labour.gov.on.ca/eclaim/';
const ESA_TOOL = 'https://www.apps.labour.gov.on.ca/es-self-service-tool/';
const ESA_MANUAL_PAY = 'https://www.ontario.ca/document/employment-standard-act-policy-and-interpretation-manual/part-v-payment-wages';
const MIN_WAGE = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/minimum-wage';
const SMALL_CLAIMS = 'https://www.ontario.ca/page/suing-someone-small-claims-court';
const LSRS = 'https://lso.ca/public-resources/finding-a-lawyer-or-paralegal/law-society-referral-service';
const LAO_CLINICS = 'https://www.legalaid.on.ca/legal-clinics/';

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
    q: 'Are unpaid trial shifts legal in Ontario, and are trial shifts paid?',
    a: 'Generally, no. The Ontario government\'s guide to the Employment Standards Act (ESA) says that, effective March 21, 2024, a person who performs work for an employer during a trial period is an employee under the ESA if the skills being assessed are skills used by the employer\'s employees (or that could be used by employees if the employer has no other employees). Its example is a restaurant asking a job candidate to work a trial shift waiting tables, even where no job offer has been made: that person is an employee. The hours worked during the trial period must be counted as work time. Employees are entitled to rights such as minimum wage.',
    body: (
      <>
        <p>
          <strong>Generally, no.</strong> The Ontario government&apos;s guide to the Employment Standards Act (ESA) says
          that, effective March 21, 2024, a person who performs work for an employer during a trial period is an{' '}
          <span className="mark-hl">employee</span> under the ESA if the skills being assessed are skills the
          employer&apos;s employees use (or could use, if the employer has no other employees).{' '}
          <Ext href={ESA_STATUS}>Ontario.ca: Employee status ↗</Ext>
        </p>
        <p className="mt-3">
          The guide&apos;s own example is a restaurant asking a candidate to work a trial shift waiting tables to show they
          can do the job. Even where no offer has been made, that person is an employee. It adds that the hours worked
          during the trial period must be counted as work time.{' '}
          <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>
        <p className="mt-3">
          Employees are covered by minimum wage, among other ESA rights. The general minimum wage is $17.95 an hour from
          October 1, 2026. See <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage explained</Link>.
        </p>
        <p className="mt-3 text-sm text-ink-muted">
          The rule turns on whether you are doing the job&apos;s real work. If you&apos;re not sure whether what you did
          counts, the Employment Standards Information Centre can talk it through (details at the end of this page).
        </p>
      </>
    ),
  },
  {
    q: 'Do I get paid for a stage or trial shift if I don\'t get the job?',
    a: 'Under the Ontario ESA guide, a person who performs work during a trial period is an employee even where no employment offer has been made, and the hours worked during the trial must be counted as work time. So the trial hours are work time whether or not you are hired. If you were not paid, you can raise it with the employer and, if it is not fixed, file an ESA claim with the Ministry of Labour, generally within two years.',
    body: (
      <p>
        The Ontario guide says the person is an employee &quot;even where no employment offer has been made,&quot; and that
        the hours worked in the trial must be counted as work time. So the hours count whether or not you&apos;re hired.{' '}
        <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext> If you weren&apos;t paid, see{' '}
        <a href="#unpaid">what to do about late or unpaid wages</a>.
      </p>
    ),
  },
  {
    q: 'Are trial shifts illegal in Ontario?',
    a: 'An unpaid trial shift generally is. Since March 21, 2024, the Ontario ESA guide treats a person who performs work during a trial period as an employee if the skills being assessed are skills used by the employer\'s employees, even where no employment offer has been made, and says the hours worked during the trial period must be counted as work time. A paid trial shift is not a problem. What the rule rules out is having someone do the job\'s work for free.',
    body: (
      <>
        <p>
          <strong>An unpaid one generally is.</strong> Since March 21, 2024, the Ontario ESA guide treats a person who
          performs work during a trial period as an employee if the skills being assessed are skills used by the
          employer&apos;s employees, even where no employment offer has been made. It says the hours worked during the
          trial period must be counted as work time. <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>
        <p className="mt-3">
          A <em>paid</em> trial shift is not a problem. What the rule rules out is having someone do the job&apos;s work
          for free. The same guide says the ESA does not apply to volunteers, and that someone called an
          &quot;intern&quot; or a &quot;trainee&quot; will generally be considered an employee if they receive training
          from an employer in a skill that the employer&apos;s employees use.{' '}
          <Ext href={ESA_STATUS}>Ontario.ca: Employee status ↗</Ext>
        </p>
      </>
    ),
  },
  {
    q: 'Is training paid in Ontario?',
    a: 'Often, yes. The Ontario ESA guide says time spent in training that is required by the employer or by law is counted as work time, for example training required because the employee is new, or required as a condition of continued employment. Time spent in training that is not required by the employer or by law is not counted as work time, for example an employee who takes training to qualify for a promotion.',
    body: (
      <>
        <p>
          <strong>Often, yes.</strong> The Ontario ESA guide says time spent in training that is required by the employer
          or by law is counted as work time. Its examples are training required because the employee is new, and training
          required as a condition of continued employment. <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>
        <p className="mt-3">
          Training that is <em>not</em> required by the employer or by law is not counted as work time. The guide&apos;s
          example is an employee who takes training to qualify for a promotion.
        </p>
      </>
    ),
  },
  {
    q: 'How often does my employer have to pay me, and what has to be on my pay stub?',
    a: 'Under the Ontario ESA guide, employers must establish a regular pay period and a regular pay day, and must pay all wages earned in each pay period (other than accruing vacation pay) no later than the regular pay day for that period. On or before pay day the employer must give a wage statement showing the pay period, the wage rate (if there is one), the gross wages and how they were calculated (unless you were told in another way, such as in a contract), the amount and purpose of each deduction, any room or board amounts, and the net wages. It must be in writing, or by email if you can print it.',
    body: (
      <>
        <p>
          The Ontario guide says an employer must set a <strong>regular pay period and a regular pay day</strong>, and pay
          all wages earned in each period (other than vacation pay that is still accruing) no later than the regular pay
          day for that period. <Ext href={ESA_PAY}>Ontario.ca: Payment of wages ↗</Ext>
        </p>
        <p className="mt-3">On or before pay day you must get a <strong>wage statement</strong> that sets out:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>the pay period the wages are for</li>
          <li>your wage rate, if there is one</li>
          <li>your gross wages and, unless you were told another way (such as in a contract), how they were calculated</li>
          <li>the amount and purpose of each deduction</li>
          <li>any amounts counted for room or board</li>
          <li>your net wages</li>
        </ul>
        <p className="mt-3">
          It has to be in writing, or sent by email if you can make a paper copy, and you must be able to keep it
          separate from your cheque. Tips are not wages under the ESA, so the ESA doesn&apos;t require them to appear on
          the wage statement.{' '}
          <Ext href={ESA_MANUAL_PAY}>Ontario.ca: ESA Policy and Interpretation Manual, Part V ↗</Ext>
        </p>
        <p className="mt-3">
          <strong>How you can be paid:</strong> the Ontario guide says an employer may pay wages by cash, by cheque, or by
          direct deposit (which includes Interac e-Transfer). The employer picks the method. Since June 21, 2024, if pay
          goes by direct deposit, the account must be one you select.{' '}
          <Ext href={ESA_PAY}>Ontario.ca: Payment of wages ↗</Ext>
        </p>
      </>
    ),
  },
  {
    q: 'When do I have to be paid after I quit or get let go?',
    a: 'Under the Ontario ESA guide, when employment ends the employer must pay outstanding wages, including vacation pay, no later than seven days after the employment ends or on what would ordinarily have been the next regular pay day, whichever is later.',
    body: (
      <p>
        The Ontario guide says outstanding wages, including vacation pay, are due no later than{' '}
        <strong>seven days after your employment ends</strong>, or on what would ordinarily have been your next regular
        pay day, <strong>whichever is later</strong>. <Ext href={ESA_PAY}>Ontario.ca: Payment of wages ↗</Ext>
      </p>
    ),
  },
  {
    q: 'Can my employer take money off my pay for a walk-out, breakage or a till shortage?',
    a: 'Under the Ontario ESA guide, only three kinds of deductions can be made from wages: statutory deductions (such as income tax, EI and CPP), court-ordered deductions, and deductions you authorized in writing. A written authorization must state the deduction and either the amount or how it is calculated; a verbal or blanket authorization is not enough. Even with a written authorization, an employer cannot deduct to cover a loss due to faulty work, or a cash shortage or lost or stolen property when you did not have sole access and total control, including when a customer leaves without paying (a "dine and dash").',
    body: (
      <>
        <p>
          The Ontario guide says only <strong>three kinds of deductions</strong> can come off your wages: statutory ones
          (like income tax, EI and CPP), ones set by a court order, and ones you authorized in writing. A written
          authorization has to state the amount or how it&apos;s calculated. A spoken one, or a blanket &quot;I owe the
          company for anything&quot; statement, isn&apos;t enough.
        </p>
        <p className="mt-3">
          Even with a signed authorization, the guide says an employer can&apos;t deduct to cover a loss due to{' '}
          &quot;faulty work&quot;, or a cash shortage or lost or stolen property if you didn&apos;t have sole access and
          total control. That includes when a customer leaves without paying (a dine-and-dash).{' '}
          <Ext href={ESA_PAY}>Ontario.ca: Payment of wages ↗</Ext> Tips have their own rules:{' '}
          <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>.
        </p>
      </>
    ),
  },
  {
    q: 'What can I do if I\'m paid late, short, or not at all?',
    a: 'You can ask your employer to pay what you are owed (the Ontario ESA guide says an employer cannot penalize you for asking them to comply with the ESA). You can file an ESA claim online with the Ministry of Labour, Immigration, Training and Skills Development, generally within two years of the alleged violation. An employment standards officer investigates, and the investigation can take several months. You cannot file an ESA claim if you have already taken court action against your employer for the same issue. You can also get legal advice from a lawyer or paralegal, for example through the Law Society Referral Service, which offers a free consultation of up to 30 minutes.',
    body: (
      <>
        <ol className="list-decimal space-y-3 pl-5">
          <li>
            <strong>Write down what happened.</strong> The dates, the hours you worked, what you were paid and when. Keep
            any pay stubs, schedules or messages. (That&apos;s a practical tip from us, not a legal requirement.)
          </li>
          <li>
            <strong>Ask for what you&apos;re owed.</strong> Putting it in writing makes a record. The ESA says an
            employer can&apos;t punish or threaten you for asking them to comply with the ESA or for asking questions
            about your rights.{' '}
            <Ext href={ESA_REPRISAL}>Ontario.ca: Reprisals ↗</Ext>
          </li>
          <li>
            <strong>Check the numbers.</strong> The Ministry&apos;s{' '}
            <Ext href={ESA_TOOL}>Employment Standards Self-Service Tool ↗</Ext> helps you check pay against ESA rules
            such as minimum wage.
          </li>
          <li>
            <strong>File an ESA claim</strong> with the Ministry of Labour, Immigration, Training and Skills Development.
            You can file online.{' '}
            <Ext href={ESA_CLAIM_FORM}>File a claim online ↗</Ext>{' '}
            <Ext href={ESA_CLAIM}>Ontario.ca: Filing a claim ↗</Ext>
          </li>
        </ol>
        <p className="mt-3">
          A few things the Ontario page says about claims: they are investigated in the order received, and the process
          can take several months. Generally, a claim can&apos;t be filed if you&apos;ve already taken court action
          against your employer for the same issue, or if you&apos;re represented by a union and covered by a collective
          agreement. If you file with the Ministry and then decide to go to court, you must withdraw the claim within two
          weeks of filing.
        </p>
        <p className="mt-3">
          <strong>Court is another route.</strong> Ontario&apos;s Small Claims Court hears money claims of $50,000 or less,
          and you don&apos;t need a lawyer or paralegal to start one (the government says you may want to consult one).{' '}
          <Ext href={SMALL_CLAIMS}>Ontario.ca: Small claims court ↗</Ext> Because you generally can&apos;t do both for the
          same issue, talk to a lawyer or paralegal before choosing.
        </p>
      </>
    ),
  },
  {
    q: 'How long do I have to file an ESA claim?',
    a: 'Under the Ontario ESA guide, you generally must file a claim within two years of the alleged ESA violation. Also, if your employer owes you wages, the wages must have been owed to you in the two years before your claim was filed for them to be recoverable under the ESA.',
    body: (
      <>
        <p>
          <strong>Generally, two years</strong> from the alleged violation. The Ontario page adds that if you&apos;re
          claiming unpaid wages, the wages must have been owed to you in the two years before you filed to be recoverable
          under the ESA. <Ext href={ESA_CLAIM}>Ontario.ca: Filing a claim ↗</Ext>
        </p>
        <p className="mt-3 text-sm text-ink-muted">
          So an unpaid trial shift from 18 months ago is still inside the window; one from three years ago generally
          isn&apos;t. Don&apos;t wait if you can help it.
        </p>
      </>
    ),
  },
  {
    q: 'Can I get fired or punished for asking about unpaid wages?',
    a: 'Under the Ontario ESA guide, employers and people acting on their behalf are prohibited from penalizing or threatening to penalize employees for asking the employer to comply with the ESA, asking questions about their ESA rights, filing a complaint under the ESA, or exercising or trying to exercise a right under the ESA. An employment standards officer can order an employer that does penalize an employee to reinstate them and compensate them for any loss.',
    body: (
      <p>
        The Ontario guide says employers (and anyone acting for them) can&apos;t punish, threaten, reduce your pay,
        suspend or fire you for <strong>asking them to follow the ESA</strong>, asking questions about your rights, filing
        a complaint, or trying to use a right under the Act. An employment standards officer can order an employer that
        does to reinstate the employee and compensate them for any loss.{' '}
        <Ext href={ESA_REPRISAL}>Ontario.ca: Reprisals ↗</Ext>
      </p>
    ),
  },
];

export default function UnpaidTrialShiftsLatePayGuide() {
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
    citation: [ESA_STATUS, ESA_HOURS, ESA_PAY, ESA_REPRISAL, ESA_CLAIM, SMALL_CLAIMS],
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
            { name: 'Unpaid trial shifts and late pay in Ontario', path: PATH },
          ]),
          articleLd,
          faqLd,
        ]}
      />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="eyebrow text-door">kitchen notes · when the cheque is wrong</p>
        <h1 className="mt-2 font-display text-4xl">Unpaid trial shifts and late pay in Ontario</h1>
        <LastUpdated date={MODIFIED} />
        <QuickAnswer>
          <p>
            <strong>No. An unpaid trial shift is generally not allowed in Ontario, so yes, trial shifts are paid.</strong>{' '}
            Since March 21, 2024, a trial shift counts as work. Ontario&apos;s Employment Standards Act
            (ESA) treats a person who works during a trial period as an employee if the skills being assessed are ones the
            employer&apos;s employees use, even if no job offer has been made. The hours must be counted as work time, so
            minimum wage applies. An unpaid trial shift is generally not allowed.
          </p>
          <p>
            Employers must pay wages by a regular pay day and give a wage statement on or before it. If you&apos;re owed
            money, you can ask for it in writing and file an ESA claim with the Ministry of Labour, generally within{' '}
            <strong>two years</strong>. An employer can&apos;t punish you for asking.
          </p>
        </QuickAnswer>
        <p className="mt-4 text-lg">
          What the law says about trial shifts and stages, when you have to be paid, and what you can do when the money
          doesn&apos;t show up. Written for cooks, servers, bartenders and hosts in Toronto and the GTA.
        </p>
        <p className="mt-4 rounded-lg border border-line bg-door-soft/50 p-4 text-sm" data-testid="not-legal-advice">
          <strong>General information, not legal advice.</strong> The legal parts below summarize the Government of
          Ontario&apos;s own guide to the Employment Standards Act, linked inline, and were checked on December 30, 2026.
          Rules change, exceptions exist, and your situation may be different (for example if you&apos;re in a union or work
          for a federally regulated employer). For your case, talk to the Employment Standards Information Centre, a legal
          clinic, or a lawyer or paralegal. Links are at the end of this page.
        </p>

        <nav aria-label="On this page" className="mt-8 text-sm">
          <p className="font-bold">On this ticket</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            <li><a href="#trial">Trial shifts and stages</a></li>
            <li><a href="#names">Stages, trails, training shifts and cash pay</a></li>
            <li><a href="#payday">Pay day and pay stubs</a></li>
            <li><a href="#unpaid">Late or unpaid wages: what to do</a></li>
            <li><a href="#law">The rules, question by question (FAQ)</a></li>
            <li><a href="#ask">Questions to ask before a trial</a></li>
            <li><a href="#help">Where to get help</a></li>
          </ul>
        </nav>

        <h2 id="trial" className="mt-10 font-display text-2xl">Trial shifts and stages</h2>
        <p className="mt-3">
          A trial shift (kitchens often say <em>stage</em>) is when a restaurant asks you to come in and work so it can see
          how you do the job, sometimes before any offer. Ontario changed the rule on March 21, 2024: a person who performs
          work during a trial period is an employee under the ESA if the skills being assessed are skills used by the
          employer&apos;s employees. <Ext href={ESA_STATUS}>Ontario.ca: Employee status ↗</Ext>
        </p>
        <p className="mt-3">
          In plain terms: if they have you plating, serving, pouring or running the line to see if you can do it, you&apos;re
          working, and those hours count as work time. <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext> More on
          trial shifts in our guide to{' '}
          <Link href="/guides/restaurant-jobs-toronto/">getting a restaurant job in Toronto</Link>.
        </p>

        <h2 id="names" className="mt-10 font-display text-2xl">Stages, trails, training shifts and cash pay</h2>
        <p className="mt-3">
          Restaurants use different words for the same thing: a <em>stage</em>, a <em>trail</em>, a <em>working
          interview</em>, a <em>training shift</em>. The Ontario guide doesn&apos;t use those words. It talks about a
          &quot;trial period&quot;, and it says the label doesn&apos;t decide the question: someone called an
          &quot;intern&quot; or a &quot;trainee&quot; will generally be considered an employee if they receive training
          from an employer in a skill that the employer&apos;s employees use.{' '}
          <Ext href={ESA_STATUS}>Ontario.ca: Employee status ↗</Ext> The same guide says time spent in training that the
          employer or the law requires, such as training for a new employee, is counted as work time.{' '}
          <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>
        <p className="mt-3">
          So the useful question isn&apos;t what the shift is called. It&apos;s whether you were doing the work the
          restaurant&apos;s staff do, or training the restaurant required. If you&apos;re unsure where your situation
          falls, the Employment Standards Information Centre can help (details below).
        </p>
        <p className="mt-3">
          Being paid in cash doesn&apos;t change any of this. Cash is one of the ways the Ontario guide says wages may be
          paid, along with cheque and direct deposit, and you are still owed a wage statement on or before pay day.{' '}
          <Ext href={ESA_PAY}>Ontario.ca: Payment of wages ↗</Ext>
        </p>

        <h2 id="payday" className="mt-10 font-display text-2xl">Pay day and pay stubs</h2>
        <p className="mt-3">
          Your employer has to set a regular pay period and pay day, pay what you earned by that day, and hand you a wage
          statement on or before it. The details, and what happens when you quit or are let go, are in the FAQ below.{' '}
          <Ext href={ESA_PAY}>Ontario.ca: Payment of wages ↗</Ext>
        </p>
        <p className="mt-3">
          Tips are separate. They&apos;re not wages under the ESA, and an employer generally can&apos;t withhold them or take
          deductions from them. If tips are late, see{' '}
          <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>.
        </p>

        <h2 id="unpaid" className="mt-10 font-display text-2xl">Late or unpaid wages: what to do</h2>
        <p className="mt-3">
          The steps, the two-year limit and the Small Claims Court option are in the FAQ below. The short version: keep a
          record, ask in writing, then file an ESA claim if it isn&apos;t fixed.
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

        <h2 id="ask" className="mt-10 font-display text-2xl">Questions to ask before a trial shift</h2>
        <p className="mt-3">Ask these before you show up, and keep the answers in writing (a text is fine):</p>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>Is the trial shift paid? At what rate, and on which pay day?</li>
          <li>How many hours is it, and what will I be doing?</li>
          <li>Will I be on payroll, and will I get a pay stub?</li>
          <li>If I&apos;m hired, does the trial count toward my start date?</li>
        </ol>
        <div className="mt-6">
          <TapeNote>if they say &quot;it&apos;s just a stage, it&apos;s unpaid&quot;, write down the date and who said it.</TapeNote>
        </div>

        <h2 id="help" className="mt-10 font-display text-2xl">Where to get help</h2>
        <ul className="mt-3 list-disc space-y-3 pl-5">
          <li>
            <strong>Employment Standards Information Centre</strong> (Ministry of Labour, Immigration, Training and Skills
            Development): 416-326-7160, or toll-free in Ontario 1-800-531-5551 (TTY 1-866-567-8893). The Ontario page says
            the information they give is general and is not legal advice.{' '}
            <Ext href={ESA_CLAIM}>Ontario.ca: Filing a claim ↗</Ext>
          </li>
          <li>
            <strong>Employment Standards Self-Service Tool</strong> to check your pay against the rules.{' '}
            <Ext href={ESA_TOOL}>Open the tool ↗</Ext>
          </li>
          <li>
            <strong>Law Society Referral Service</strong>: a lawyer or paralegal who offers a free consultation of up to
            30 minutes (it doesn&apos;t include free legal work, like writing letters). Start at{' '}
            <Ext href="https://www.findlegalhelp.ca">findlegalhelp.ca ↗</Ext>.{' '}
            <Ext href={LSRS}>Law Society of Ontario: how it works ↗</Ext>
          </li>
          <li>
            <strong>Legal Aid Ontario</strong> funds community legal clinics that provide legal information, advice or
            representation. Call 1-800-668-8258 (416-979-1446 in Toronto and the GTA) or{' '}
            <Ext href={LAO_CLINICS}>find a clinic ↗</Ext>.
          </li>
        </ul>

        <h2 className="mt-10 font-display text-2xl">What workers say about specific places</h2>
        <p className="mt-3">
          The law sets the floor. Whether a place pays on time, or asked you for an unpaid trial, is something only the
          people who worked there know. If you&apos;ve been through it, you can say so anonymously on the review ticket: the
          &quot;Tips and pay details&quot; questions are optional, and we only show them as &quot;reviewers say&quot;
          summaries once at least 5 people have answered. We don&apos;t publish accusations about named people.
        </p>
        <p className="mt-3">
          See also: <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage explained</Link>,{' '}
          <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>,{' '}
          <Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/">breaks, cut shifts and overtime</Link>,{' '}
          <Link href="/guides/restaurant-jobs-toronto/">how to get a restaurant job in Toronto</Link>, and{' '}
          <Link href="/pay/">pay by role</Link>.
        </p>
        <InlineReviewPrompt
          from="guide-trial-shifts"
          eyebrow="worked somewhere? tell the next person"
          title="Worked somewhere in the GTA?"
          body="Leave an anonymous review: pay, tip-out, scheduling, management. About a minute, no account. Trial-shift and pay-on-time questions are optional."
        />

        <h2 className="mt-10 font-display text-2xl">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li><Ext href={ESA_STATUS}>Government of Ontario: Employee status, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_HOURS}>Government of Ontario: Hours of work (trial periods), Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_PAY}>Government of Ontario: Payment of wages, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_MANUAL_PAY}>Government of Ontario: Part V, Payment of wages, ESA Policy and Interpretation Manual ↗</Ext></li>
          <li><Ext href={ESA_REPRISAL}>Government of Ontario: Reprisals, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_CLAIM}>Government of Ontario: Filing a claim, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={MIN_WAGE}>Government of Ontario: Minimum wage, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={SMALL_CLAIMS}>Government of Ontario: Small claims court: suing someone ↗</Ext></li>
          <li><Ext href={LSRS}>Law Society of Ontario: Law Society Referral Service ↗</Ext></li>
          <li><Ext href={LAO_CLINICS}>Legal Aid Ontario: Find a legal clinic ↗</Ext></li>
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Checked December 30, 2026. This page is general information for hospitality workers, not legal advice.
        </p>
      </article>
    </SiteShell>
  );
}
