import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JsonLd } from '@/components/JsonLd';
import { TapeNote } from '@/components/TapeNote';
import { breadcrumbLd } from '@/lib/jsonld';
import { abs, pageMeta } from '@/lib/site';
import { chainsWithLocations } from '@/lib/chains';
import { QuickAnswer, LastUpdated } from '@/components/AnswerBlocks';
import { orgRef } from '@/lib/jsonld';
import { PAGE_DATES } from '@/lib/page-dates';

const PATH = '/guides/restaurant-jobs-toronto/';
const TITLE = 'How to get a restaurant job in Toronto: where to look, certificates, trial shifts';
const DESCRIPTION =
  'A practical guide for cooks, dishwashers, servers, bartenders and hosts looking for restaurant work in Toronto and the GTA: where openings are posted, Smart Serve and Food Handler certificates, trial shifts and Ontario ESA work-time rules, and what to ask before you say yes.';
const PUBLISHED = PAGE_DATES.restaurantJobs.published;
const MODIFIED = PAGE_DATES.restaurantJobs.modified;

const ESA_HOURS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/hours-work';
const ESA_STATUS = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/employee-status';
const AGCO_SMART_SERVE = 'https://www.agco.ca/en/alcohol/responsible-liquor-sale-service-and-delivery-training';
const TPH_FOOD_HANDLER = 'https://www.toronto.ca/community-people/health-wellness-care/health-programs-advice/food-safety/food-handler-certification/';
const ON_FOOD_HANDLER = 'https://www.ontario.ca/page/food-handler-training-and-certification';

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH, type: 'article' });

/** FAQ. The visible Q&A and the FAQPage structured data come from this same list, so they always match. */
const faqs: { q: string; a: string; body: React.ReactNode }[] = [
  {
    q: 'Do I need Smart Serve to work as a server or bartender in Ontario?',
    a: 'If you sell, serve, sample or deliver alcohol, or take orders for it, yes. The Alcohol and Gaming Commission of Ontario (AGCO) says any person involved in the sale, service, sampling or delivery of liquor, or in taking orders for the sale of liquor, must hold valid certification from a training course approved by the AGCO Board. The Smart Serve Training Program is approved for all liquor licensees and their employees, including bars and restaurants. Smart Serve certification is valid for five years, and liquor training certifications in Ontario need to be renewed every five years.',
    body: (
      <>
        <p>
          <strong>If you sell, serve or take orders for alcohol, yes.</strong> The AGCO says any person involved in the
          sale, service, sampling or delivery of liquor, or in taking orders for the sale of liquor, must hold valid
          certification from a training course approved by the AGCO Board. That covers servers and bartenders, and anyone
          else in those roles. <Ext href={AGCO_SMART_SERVE}>AGCO: Responsible liquor sale, service and delivery training ↗</Ext>
        </p>
        <p className="mt-3">
          The AGCO lists the <strong>Smart Serve Training Program</strong> as approved for all liquor licensees and their
          employees, including bars and restaurants. Its full course is offered online and in person. Certification is
          valid for five years, and the AGCO says all liquor training certifications in Ontario need to be renewed every
          five years. The AGCO also notes that inspectors may ask a licensee for proof of a staff member&apos;s
          certification at any time.
        </p>
      </>
    ),
  },
  {
    q: 'Do I need a Food Handler certificate?',
    a: 'Not every worker is required to hold one personally, but every food premises needs one on site. The Government of Ontario says food premises are required to have at least one certified food handler on site during every hour that the food premises operates. Food handler training is provided by local public health units or certain approved commercial providers. The City of Toronto Food Handler Certification Program is closed, with courses, exams and replacement certificates on hold indefinitely; Toronto Public Health accepts certificates issued by any Ontario health unit and points to the Ministry of Health list of approved providers. A Food Handler Certificate is valid for five years.',
    body: (
      <>
        <p>
          The rule is about the premises, not every person in it. The Government of Ontario says{' '}
          <span className="mark-hl">
            food premises are required to have at least one certified food handler on site during every hour that the food
            premises operates
          </span>
          . <Ext href={ON_FOOD_HANDLER}>Ontario.ca: Food handler training and certification ↗</Ext>
        </p>
        <p className="mt-3">
          Where to get it: Ontario says food handler training is provided by local public health units or certain approved
          commercial providers. Toronto Public Health says the{' '}
          <strong>City of Toronto Food Handler Certification Program is closed</strong>, with courses, exams and
          replacement certificates on hold indefinitely. It accepts certificates issued by any Ontario health unit and
          points to the Ministry of Health&apos;s list of approved providers. A Food Handler Certificate is valid for five
          years. <Ext href={TPH_FOOD_HANDLER}>City of Toronto: Food Handler Certification ↗</Ext>
        </p>
        <p className="mt-3 text-sm text-ink-muted">
          Even where the law doesn&apos;t require you personally to hold one, having a valid certificate ready can make
          applying easier, especially for kitchen jobs.
        </p>
      </>
    ),
  },
  {
    q: 'Are unpaid trial shifts or stages legal in Ontario?',
    a: 'The Ontario guide to the Employment Standards Act says that, effective March 21, 2024, a person who performs work for an employer during a trial period is an employee under the ESA if the skills being assessed are skills used by the employer\'s employees (or could be used by employees if the employer has no other employees). Its example is an employer asking a job candidate to work a trial shift to demonstrate their ability to perform the job, even where no employment offer has been made: the person is an employee under the ESA, and the hours worked during the trial period must be counted as work time. The guide also says time spent by an employee in training that is required by the employer or by law is counted as work time, for example training required because the employee is new.',
    body: (
      <>
        <p>
          The Ontario government&apos;s guide
          to the Employment Standards Act (ESA) says that, effective March 21, 2024, a person who performs work for an
          employer during a trial period is an employee under the ESA if the skills being assessed are skills used by the
          employer&apos;s employees (or could be used by employees if the employer has no other employees).{' '}
          <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>
        <p className="mt-3">
          Its example fits a restaurant stage: where an employer asks a job candidate to work a trial shift to
          demonstrate their ability to perform the job,{' '}
          <span className="mark-hl">even where no employment offer has been made</span> to that candidate, the person is
          an employee under the ESA. &quot;This means the hours worked during the trial period must be counted as work
          time.&quot;
        </p>
        <p className="mt-3">
          The same page says time spent by an employee in training that is required by the employer or by law is counted
          as work time, for example training required because the employee is new, or required as a condition of
          continued employment. Training that isn&apos;t required by the employer or by law to do the job, such as a
          course someone takes hoping for a promotion, is not counted as work time. The{' '}
          <Ext href={ESA_STATUS}>employee status page ↗</Ext> lists minimum wage among the rights an employee may be
          entitled to.
        </p>
      </>
    ),
  },
  {
    q: 'What is a stage or trial shift?',
    a: 'A stage (from the French word for internship) or trial shift is a shift where a restaurant asks a job candidate to come in and work so it can see how they do the job, sometimes before any offer is made. In Ontario, the ESA guide says a person who performs work during a trial period is an employee if the skills being assessed are skills used by the employer\'s employees, and the hours worked must be counted as work time.',
    body: (
      <p>
        A <strong>stage</strong> (from the French word for internship) or <strong>trial shift</strong> is a shift where a
        restaurant asks a candidate to come in and work so it can see how they do the job, sometimes before any offer is
        made. Ask ahead whether the shift is paid and how long it will be. In Ontario, the ESA guide says a person who
        performs work during a trial period is an employee if the skills being assessed are skills used by the
        employer&apos;s employees, and the hours worked must be counted as work time.{' '}
        <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
      </p>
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

export default function RestaurantJobsGuide() {
  const chains = chainsWithLocations();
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
    citation: [ESA_HOURS, ESA_STATUS, AGCO_SMART_SERVE, TPH_FOOD_HANDLER, ON_FOOD_HANDLER],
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
            { name: 'How to get a restaurant job in Toronto', path: PATH },
          ]),
          articleLd,
          faqLd,
        ]}
      />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-wider text-door">kitchen notes · for the floor and the line</p>
        <h1 className="mt-2 font-display text-4xl">How to get a restaurant job in Toronto</h1>
        <LastUpdated date={MODIFIED} />
        <QuickAnswer>
          <p>
            <strong>To get a restaurant job in Toronto,</strong> apply through job boards and employers&apos; own careers
            pages (our <Link href="/jobs/">job board</Link> lists real postings from Job Bank and employer sites), and in
            person between the lunch and dinner rushes.
          </p>
          <p>
            Anyone who serves or takes orders for alcohol needs certification from an AGCO-approved course such as Smart Serve, valid for five years.
            Every food premises must have a certified food handler on site during all operating hours. In Ontario, hours
            worked in a trial shift count as work time when the skills being assessed are ones the employer&apos;s
            employees use, so ask whether a trial is paid.
          </p>
        </QuickAnswer>
        <p className="mt-4 text-lg">
          Where to find openings, which certificates matter, what a trial shift or stage is, and what to ask before you
          say yes. For cooks, dishwashers, servers, bartenders and hosts in Toronto and the GTA, whether you&apos;re new
          to the city or new to the industry.
        </p>
        <p className="mt-4 border-2 border-dashed border-ink bg-door-soft/50 p-4 text-sm">
          <strong>General info, not legal advice.</strong> The rules below come from official sources, linked inline, and
          were checked on December 9, 2026. Rules change, and your situation may be different. For your case, contact the
          Employment Standards Information Centre or a lawyer.
        </p>

        <nav aria-label="On this page" className="mt-8 text-sm">
          <p className="font-bold">On this ticket</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            <li><a href="#where">Where openings are posted</a></li>
            <li><a href="#certificates">Smart Serve and Food Handler</a></li>
            <li><a href="#trials">Trial shifts and stages</a></li>
            <li><a href="#ask">Questions to ask before you accept</a></li>
            <li><a href="#check">Check a workplace before you take it</a></li>
            <li><a href="#faq">FAQ</a></li>
          </ul>
        </nav>

        <h2 id="where" className="mt-10 font-display text-2xl">Where restaurant openings are posted</h2>
        <ul className="mt-3 list-disc space-y-3 pl-5">
          <li>
            <strong>The 86list job board.</strong> <Link href="/jobs/">Every current posting</Link> we list is a real
            public posting from the Government of Canada Job Bank or an employer&apos;s own careers page, and the apply
            link goes to the original source. Browse by role:{' '}
            <Link href="/jobs/line-cook/">line cook</Link>, <Link href="/jobs/prep-cook/">prep cook</Link>,{' '}
            <Link href="/jobs/dishwasher/">dishwasher</Link>, <Link href="/jobs/chef/">chef and sous chef</Link>,{' '}
            <Link href="/jobs/server/">server</Link>, <Link href="/jobs/bartender/">bartender</Link> and{' '}
            <Link href="/jobs/host/">host</Link> jobs; or by city:{' '}
            <Link href="/jobs/toronto/">Toronto</Link>, <Link href="/jobs/mississauga/">Mississauga</Link> and{' '}
            <Link href="/jobs/brampton/">Brampton</Link>. Our board leans toward kitchen roles, so for server and
            bartender work, use the other routes below too.
          </li>
          <li>
            <strong>Walking in with a resume.</strong> Going in person with printed resumes is common advice for
            restaurant jobs. Aim for off-peak hours, between the lunch and dinner rushes, ask for the manager, and keep
            it short.
          </li>
          <li>
            <strong>Employers&apos; own careers pages</strong> and the big job sites.
          </li>
          <li>
            <strong>People you know.</strong> Cooks, servers and bartenders hear about openings from each other. Tell
            people you&apos;re looking.
          </li>
        </ul>
        <p className="mt-3 text-sm text-ink-muted">
          Watch out for fake postings, like jobs that ask you to pay a fee or a &quot;training&quot; deposit. See our{' '}
          <Link href="/fraud-policy/">fraud reporting policy</Link>.
        </p>
        <p className="mt-3">
          <strong>New to the industry?</strong> Entry roles like dishwasher, prep cook, host or busser are a common way
          in. Say so on your resume, and say which shifts you can work.
        </p>

        <h2 id="certificates" className="mt-10 font-display text-2xl">Certificates: Smart Serve and Food Handler</h2>
        <p className="mt-3">
          Two certificates come up again and again in restaurant hiring in Ontario. The short version is in the FAQ
          below; here is what each one is for.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <strong>Smart Serve</strong> is for serving alcohol. The AGCO requires valid certification from an approved
            course for anyone involved in the sale, service, sampling or delivery of liquor, or in taking orders for it.{' '}
            <Ext href={AGCO_SMART_SERVE}>AGCO ↗</Ext>
          </li>
          <li>
            <strong>Food Handler</strong> is food safety training. Ontario requires at least one certified food handler on
            site during every hour a food premises operates.{' '}
            <Ext href={ON_FOOD_HANDLER}>Ontario.ca ↗</Ext>
          </li>
        </ul>

        <h2 id="trials" className="mt-10 font-display text-2xl">Trial shifts and stages</h2>
        <p className="mt-3">
          Some restaurants ask candidates to work a shift before deciding whether to hire them. Kitchens often call it a{' '}
          <em>stage</em>. Before you agree to one, ask whether it&apos;s paid and how long it will be.
        </p>
        <p className="mt-3">
          Under Ontario&apos;s ESA, since March 21, 2024, a person who performs work for an employer during a trial period
          is an employee if the skills being assessed are skills used by the employer&apos;s employees, even where no
          employment offer has been made. The guide says the hours worked during the trial period must be counted as work
          time. Training required by the employer or by law is also counted as work time.{' '}
          <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
        </p>
        <p className="mt-3">
          More on trial shifts, pay day and what to do about late or unpaid wages:{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay in Ontario</Link>.
          What the wage floor is: <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage</Link>.
        </p>

        <h2 id="ask" className="mt-10 font-display text-2xl">Questions to ask before you accept</h2>
        <p className="mt-3">Ask at the interview or before your first shift, and get the answers in writing if you can:</p>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>
            <strong>Pay:</strong> What&apos;s the hourly wage? Is it on payroll, with a pay stub? How often is payday?
            Compare with posted wages on our <Link href="/pay/">pay by role</Link> pages.
          </li>
          <li>
            <strong>Tips and tip-out:</strong> Do staff share tips? Is tip-out a percentage of tips or of sales, and who
            is in the pool? See our guide to <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>.
          </li>
          <li>
            <strong>Scheduling:</strong> How far ahead is the schedule posted? How many shifts a week can I expect, and
            does that change in slow months? Who do I talk to about swapping a shift?
          </li>
          <li>
            <strong>Breaks:</strong> When do staff actually get their meal break on a busy shift? The ESA says an employee
            must not work more than five hours in a row without a 30-minute eating period free from work, and that meal
            breaks are unpaid unless the employment contract requires payment.{' '}
            <Ext href={ESA_HOURS}>Ontario.ca: Hours of work ↗</Ext>
          </li>
          <li>
            <strong>Training and trial shifts:</strong> Is there a trial shift or training period, is it paid, and how
            long is it?
          </li>
          <li>
            <strong>Certificates and uniform:</strong> Do I need Smart Serve or a Food Handler certificate before I
            start? Is there a uniform cost?
          </li>
        </ol>

        <h2 id="check" className="mt-10 font-display text-2xl">Check a workplace on 86list before you take it</h2>
        <p className="mt-3">
          A posting tells you the title and sometimes the wage. It doesn&apos;t tell you what the schedule, the tip-out
          or the management are like. Search for the place on <Link href="/#rate">86list</Link> to see staff tickets
          about pay, tips, scheduling and management, plus its City of Toronto health inspections and any current job
          postings. If nobody has left a ticket yet, the page says so. We never make reviews up.
        </p>

        {chains.length > 0 && (
          <section aria-labelledby="places-h" className="mt-8">
            <h3 id="places-h" className="font-display text-xl">Places workers ask about</h3>
            <p className="mt-2">
              These chains come up a lot when hospitality workers ask each other what a place is like to work at. Each
              location below links to its own 86list page, where you can read staff tickets or leave one. Locations are
              from the City of Toronto DineSafe directory and our job listings, so chains with locations outside Toronto
              may have more.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {chains.map((c) => (
                <div key={c.brand} className="border-2 border-ink bg-surface p-4">
                  <h4 className="font-display text-lg">{c.brand}</h4>
                  <ul className="mt-2 space-y-2 text-sm">
                    {c.locations.map((l) => (
                      <li key={l.id}>
                        <Link href={l.href}>{l.name}</Link>
                        <span className="block text-xs text-ink-muted">
                          {l.where}
                          {l.openJobs > 0 && <> · {l.openJobs} open {l.openJobs === 1 ? 'job' : 'jobs'}</>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="ticket mt-8 p-5">
          <p className="text-sm font-bold uppercase tracking-wider text-door">worked somewhere? tell the next person</p>
          <p className="mt-3">
            Rate a place you&apos;ve worked, anonymously, in about 60 seconds. No sign-up, no name. Your ticket helps
            the next cook, server or bartender decide before they say yes.
          </p>
          <p className="mt-4">
            <Link href="/#rate" className="tap inline-flex items-center border-2 border-ink bg-ink px-4 py-2 font-bold text-cream no-underline hover:bg-door">Rate a job (60 sec) →</Link>
          </p>
        </div>

        <h2 id="faq" className="mt-10 font-display text-3xl">FAQ</h2>
        {faqs.map((f) => (
          <section key={f.q} className="mt-6">
            <h3 className="font-display text-xl">{f.q}</h3>
            <div className="mt-2">{f.body}</div>
          </section>
        ))}

        <div className="mt-8">
          <TapeNote>get the offer in writing, chef.</TapeNote>
        </div>

        <h2 className="mt-10 font-display text-2xl">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li><Ext href={ESA_HOURS}>Government of Ontario: Hours of work (training time and trial periods), Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={ESA_STATUS}>Government of Ontario: Employee status, Your guide to the Employment Standards Act ↗</Ext></li>
          <li><Ext href={AGCO_SMART_SERVE}>Alcohol and Gaming Commission of Ontario: Responsible liquor sale, service and delivery training ↗</Ext></li>
          <li><Ext href={TPH_FOOD_HANDLER}>City of Toronto (Toronto Public Health): Food Handler Certification ↗</Ext></li>
          <li><Ext href={ON_FOOD_HANDLER}>Government of Ontario: Food handler training and certification ↗</Ext></li>
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Checked December 9, 2026. This page is general information for hospitality workers, not legal advice.
        </p>
      </article>
    </SiteShell>
  );
}
