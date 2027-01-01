import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/SiteShell';
import { PayByRole } from '@/components/PayByRole';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbLd, webPageLd } from '@/lib/jsonld';
import { dataDate, landingBySlug, liveJobs, payPageFor, payRoles, roleNoun, roleTitle } from '@/lib/seo';
import { QuickAnswer, LastUpdated } from '@/components/AnswerBlocks';
import { InlineReviewPrompt } from '@/components/InlineReviewPrompt';
import { pageMeta, pickTitle } from '@/lib/site';
import { JobRole } from '@/lib/types';

export function generateStaticParams() {
  return payRoles.map((role) => ({ role }));
}
export const dynamicParams = false;

const $ = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

function postedWageSentence(role: JobRole) {
  const { stats } = payPageFor(role);
  if (!stats.n) return `We have no current ${roleNoun[role]} postings to read wages from.`;
  if (!stats.hourly && !stats.yearly) return `${stats.n} current ${roleNoun[role]} ${stats.n === 1 ? 'posting' : 'postings'} in the GTA, and none of them state a wage.`;
  const parts: string[] = [];
  if (stats.hourly) parts.push(`${stats.hourly.n} state an hourly wage between ${$(stats.hourly.low)} and ${$(stats.hourly.high)} an hour (middle of the postings ${$(stats.hourly.median)})`);
  if (stats.yearly) parts.push(`${stats.yearly.n} state a salary between ${$(stats.yearly.low)} and ${$(stats.yearly.high)} a year`);
  return `Of ${stats.n} current ${roleNoun[role]} postings in the GTA, ${parts.join(' and ')}. ${stats.n - stats.payStated > 0 ? `${stats.n - stats.payStated} leave pay out.` : 'Every posting states pay.'}`;
}

export async function generateMetadata({ params }: { params: Promise<{ role: string }> }): Promise<Metadata> {
  const { role } = await params;
  if (!payRoles.includes(role as JobRole)) return {};
  const r = role as JobRole;
  const d = payPageFor(r);
  return pageMeta({
    title: pickTitle(
      r === 'host'
        ? ['Host pay in Toronto & the GTA: wages and tips', 'Host pay in Toronto & the GTA', 'Host pay, Toronto & GTA']
        : [
            `${roleTitle(r)} pay in Toronto & the GTA: wages & tips`,
            `${roleTitle(r)} pay in Toronto & the GTA`,
            `${roleTitle(r)} pay, Toronto & GTA`,
          ]
    ),
    description: `What does a ${roleNoun[r]} make in Toronto and the GTA? ${postedWageSentence(r)} Plus what workers report, once enough have shared.`.slice(0, 300),
    path: `/pay/${r}/`,
    indexable: d.indexable,
  });
}

export default async function PayRolePage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (!payRoles.includes(role as JobRole)) notFound();
  const r = role as JobRole;
  const jobsPage = landingBySlug.get(r);
  return (
    <SiteShell>
      <JsonLd
        data={[
          breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Pay', path: '/pay/' }, { name: `${roleTitle(r)} pay`, path: `/pay/${r}/` }]),
          webPageLd({ name: `${roleTitle(r)} pay in Toronto & the GTA`, path: `/pay/${r}/`, description: postedWageSentence(r), modified: dataDate }),
        ]}
      />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="eyebrow text-door">what it really pays</p>
        <h1 className="mt-2 font-display text-4xl">{roleTitle(r)} pay in Toronto &amp; the GTA</h1>
        <LastUpdated date={dataDate} />
        <QuickAnswer>
          <p>
            <strong>What does a {roleNoun[r]} make in Toronto and the GTA?</strong> {postedWageSentence(r)} That is posted
            pay (before tips), not what people take home.
          </p>
          <p>
            Ontario&apos;s general minimum wage is $17.95 an hour from October 1, 2026
            {['server', 'bartender', 'host'].includes(r) ? ', and there has been no separate lower rate for liquor servers since January 1, 2022' : ''}.{' '}
            <a href="https://www.ontario.ca/document/your-guide-employment-standards-act-0/minimum-wage" target="_blank" rel="noopener noreferrer">Source: Ontario.ca ↗</a>{' '}
            Worker-reported medians show below once at least 5 people in this role have shared.
          </p>
        </QuickAnswer>
        {r === 'host' && (
          <section className="mt-6" aria-labelledby="host-tips">
            <h2 id="host-tips" className="font-display text-2xl">Do hosts get tips?</h2>
            <p className="mt-2">
              It depends on the restaurant. Guests usually tip their server, so a host&apos;s tips often come through the
              house&apos;s tip-out or tip pool. The Ontario government&apos;s Employment Standards Act guide
              lists hostesses among the staff who can receive tip-out, but the employer decides who is in a tip pool and how
              it is split, so some hosts get a share and some do not. Ask at the interview whether hosts are in the pool,
              and how it is paid out.
            </p>
            <p className="mt-2 text-sm">
              Details and the questions to ask: <Link href="/guides/tip-out-ontario/#who">Tip-out in Ontario: who gets a share</Link>.
            </p>
          </section>
        )}

        {r === 'server' && <ServerPostedBreakdown />}

        <h2 className="mt-6 font-display text-2xl">What workers report</h2>
        <p className="mt-2">
          Wages, tips per shift and tip-out as shared by people who have worked as a {roleNoun[r]} in the GTA. We show a
          median only once at least 5 people have shared, and never one person&apos;s numbers.
        </p>
        <PayByRole role={r} />
        <InlineReviewPrompt
          from={`pay-${r}`}
          eyebrow="worked this role?"
          title={`Worked as a ${roleNoun[r]} in the GTA?`}
          body="Leave an anonymous review: pay, tip-out, scheduling, management. About a minute, no account. Wage and tips answers are optional, and help fill this page."
        />

        <h2 className="mt-8 font-display text-2xl">What employers are posting</h2>
        <p className="mt-2">{postedWageSentence(r)}</p>
        <p className="mt-2 text-sm text-ink-muted">
          Posted wages are what employers wrote in their job ads (Job Bank and employer careers pages), not what people actually
          take home, and they don&apos;t include tips. Ontario&apos;s general minimum wage is $17.95/hr.
        </p>
        {r === 'line-cook' && (
          <p className="mt-2 text-sm">
            For comparison, the Government of Canada&apos;s Job Bank wage report (Labour Force Survey, 2024-25) puts the
            median hourly wage for cooks in the Toronto Region at <strong>$18.56</strong>, with a range of $17.95 to $25.00.{' '}
            <a href="https://www.jobbank.gc.ca/marketreport/wages-occupation/6225/geo9219" target="_blank" rel="noopener noreferrer">
              Source: Job Bank ↗
            </a>
            . Some current postings state much higher wages than that survey median, so read posted ranges with care.
          </p>
        )}
        {jobsPage ? (
          <p className="mt-3">
            <Link href={`/jobs/${r}/`} className="font-bold">See the {jobsPage.jobs.length} current {roleNoun[r]} {jobsPage.jobs.length === 1 ? 'job' : 'jobs'} →</Link>
          </p>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">There are no current {roleNoun[r]} postings in our data right now.</p>
        )}

        {['server', 'bartender', 'host'].includes(r) && (
          <p className="mt-6 rounded-lg border border-line bg-door-soft/50 p-4 text-sm">
            <strong>Guide:</strong> <Link href="/guides/tip-out-ontario/">Tip-out in Ontario</Link>: % of tips vs % of
            sales, how tip pools work, and whether an employer can keep tips under the Employment Standards Act.
          </p>
        )}

        <p className="mt-6 text-sm">
          Also: <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage explained</Link>,{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">unpaid trial shifts and late pay</Link>, and{' '}
          <Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/">breaks, cut shifts and overtime</Link>.
        </p>

        <nav aria-label="Other roles" className="mt-8 text-sm">
          <h2 className="font-display text-xl">Other roles</h2>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {payRoles.filter((x) => x !== r).map((x) => (
              <li key={x}><Link href={`/pay/${x}/`} className="tap inline-flex items-center">{roleTitle(x)} pay</Link></li>
            ))}
            <li><Link href="/pay/" className="tap inline-flex items-center">All roles</Link></li>
          </ul>
        </nav>
      </article>
    </SiteShell>
  );
}

/** Breakdown of posted hourly wages in current server postings, straight from the latest job refresh. Real data only. */
function ServerPostedBreakdown() {
  const js = liveJobs.filter((j) => j.role === 'server');
  if (!js.length) return null;
  const hourly = js.filter((j) => j.pay?.unit === 'hour');
  const groups = new Map<string, number>();
  for (const j of hourly) {
    const p = j.pay!;
    const label = p.min === p.max ? `${$(p.min)} an hour` : `${$(p.min)} to ${$(p.max)} an hour`;
    groups.set(label, (groups.get(label) ?? 0) + 1);
  }
  const rows = [...groups.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const atFloor = hourly.filter((j) => j.pay!.min === 17.95 && j.pay!.max === 17.95).length;
  const unstated = js.length - js.filter((j) => j.pay).length;
  const cities = new Map<string, number>();
  for (const j of js) cities.set(j.location.city, (cities.get(j.location.city) ?? 0) + 1);
  const cityLine = [...cities.entries()].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${n} in ${c}`).join(', ');
  return (
    <section className="mt-8" aria-labelledby="server-posted">
      <h2 id="server-posted" className="font-display text-2xl">Posted server wages, broken down</h2>
      <p className="mt-2">
        Here is what each of the {js.length} current server postings says about pay ({cityLine}).{' '}
        {atFloor > 0 && <>{atFloor} of them post exactly $17.95 an hour, the current minimum wage.</>}
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left"><th className="py-2 pr-4">Posted hourly wage</th><th className="py-2">Postings</th></tr>
          </thead>
          <tbody className="font-mono">
            {rows.map(([label, n]) => (
              <tr key={label} className="border-b border-line"><td className="py-2 pr-4">{label}</td><td className="py-2">{n}</td></tr>
            ))}
            {unstated > 0 && (
              <tr className="border-b border-line"><td className="py-2 pr-4 font-sans">Pay not stated</td><td className="py-2">{unstated}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink-muted">
        Posted wages are before tips. Tips and tip-out can change what a server actually takes home, and tips are not wages
        under Ontario&apos;s Employment Standards Act.
      </p>
      <h3 className="mt-6 font-display text-xl">Pay rules that matter for servers</h3>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">
        <li>
          <strong>Minimum wage:</strong> servers get the general minimum wage, and tips don&apos;t count toward it.{' '}
          <Link href="/guides/server-bartender-minimum-wage-ontario/">Do servers and bartenders get minimum wage in Ontario?</Link>
        </li>
        <li>
          <strong>Tips and tip-out:</strong> an employer generally can&apos;t keep your tips, and tip pool amounts can only come from tips.{' '}
          <Link href="/guides/tip-out-ontario/">Tip-out in Ontario</Link>
        </li>
        <li>
          <strong>Public holidays:</strong> restaurants can sometimes require you to work a public holiday, and you are owed holiday pay or a substitute day.{' '}
          <Link href="/guides/public-holiday-pay-ontario/">Public holiday pay in Ontario</Link>
        </li>
        <li>
          <strong>Vacation pay:</strong> at least 4% of gross wages, or 6% after five years, paid out when you leave if it hasn&apos;t been paid.{' '}
          <Link href="/guides/vacation-pay-ontario/">Vacation pay in Ontario</Link>
        </li>
        <li>
          <strong>Trial shifts:</strong> a trial shift that tests the skills of the job is paid work.{' '}
          <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">Unpaid trial shifts and late pay</Link>
        </li>
      </ul>
    </section>
  );
}
