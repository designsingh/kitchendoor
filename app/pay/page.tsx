import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMeta } from '@/lib/site';
import { dataDate, payPageFor, payRoles, roleTitle } from '@/lib/seo';
import { QuickAnswer, LastUpdated } from '@/components/AnswerBlocks';
import { JsonLd } from '@/components/JsonLd';
import { webPageLd } from '@/lib/jsonld';
import { SiteShell } from '@/components/SiteShell';
import { PayByRole } from '@/components/PayByRole';

export const metadata: Metadata = pageMeta({
  title: 'Restaurant pay in Toronto & the GTA, by role',
  description: 'What restaurant jobs pay in Toronto and the GTA: posted hourly wages for cooks, chefs, servers, hosts and dishwashers, plus worker-reported median wages, tips per shift and tip-out once 5 workers have shared.',
  path: '/pay/',
});

const MIN_WAGE = 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/minimum-wage';
const $ = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

export default function PayPage() {
  // posted hourly wages by role, straight from the current postings (never a made-up figure)
  const posted = payRoles.map((r) => ({ r, h: payPageFor(r).stats.hourly })).filter((x) => x.h && x.h.n >= 3);
  return (
    <SiteShell>
      <JsonLd data={webPageLd({ name: 'Restaurant pay by role in Toronto & the GTA', path: '/pay/', description: 'Posted wages by role from current GTA job postings, plus what workers report once enough have shared.', modified: dataDate })} />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="eyebrow text-door">what the job really pays</p>
        <h1 className="mt-2 font-display text-4xl">Pay by role</h1>
        <p className="mt-4 text-lg">
          Wages and tips as shared by the workers themselves, on the review ticket. We show the
          median for a role, never one person&apos;s numbers, and only once at least 5 people in that
          role have shared.
        </p>
        <LastUpdated date={dataDate} />
        <QuickAnswer>
          <p>
            <strong>What do restaurant jobs in Toronto and the GTA pay?</strong>{' '}
            {posted.length
              ? `Employers' current postings state hourly wages of ${posted.map(({ r, h }) => `${roleTitle(r).toLowerCase()} ${$(h!.low)}–${$(h!.high)}`).join(', ')} (before tips; posted pay, not what people take home).`
              : 'Too few current postings state a wage to give a range yet.'}
          </p>
          <p>
            Ontario&apos;s general minimum wage is $17.95 an hour from October 1, 2026, and servers who serve liquor get
            the same general rate. <a href={MIN_WAGE} target="_blank" rel="noopener noreferrer">Source: Ontario.ca ↗</a>{' '}
            Worker-reported medians for wages, tips and tip-out appear below once at least 5 people in a role have shared.
          </p>
        </QuickAnswer>
        <PayByRole />
        <nav aria-label="Pay by role" className="mt-8">
          <h2 className="font-display text-2xl">Pay by role</h2>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {payRoles.map((r) => (
              <li key={r}><Link href={`/pay/${r}/`} className="tap inline-flex items-center">{roleTitle(r)} pay</Link></li>
            ))}
          </ul>
        </nav>
        <h2 className="mt-10 font-display text-2xl">How to read this</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li>Numbers are self-reported by workers, and each review is read by a person before its numbers count. They are not verified payroll data.</li>
          <li>Base wage is hourly, in CAD, before tips. Tips are the average per shift after tip-out; tip-out is the share of tips handed to the pool or support staff.</li>
          <li>Medians are rounded to the nearest 25 cents. Where there is not enough data we say so rather than guess.</li>
        </ul>
        <p className="mt-6 rounded-lg border border-line bg-door-soft/50 p-4 text-sm">
          <strong>Minimum wage:</strong> <Link href="/pay/minimum-wage-ontario/">Ontario minimum wage explained</Link>:
          $17.95 an hour from October 1, 2026, why tips don&apos;t count toward it, and when it changes next.
        </p>
        <p className="mt-4 rounded-lg border border-line bg-door-soft/50 p-4 text-sm">
          <strong>Guide:</strong> <Link href="/guides/unpaid-trial-shifts-late-pay-ontario/">Unpaid trial shifts and late pay in Ontario</Link>: pay day, wage statements and what to do when wages are late.
        </p>
        <p className="mt-4 rounded-lg border border-line bg-door-soft/50 p-4 text-sm">
          <strong>Guide:</strong> <Link href="/guides/tip-out-ontario/">Tip-out in Ontario</Link>: how tip-out and tip
          pools work, what the Employment Standards Act says about employers keeping tips, and what to ask before you
          take a job.
        </p>
        <p className="mt-4 rounded-lg border border-line bg-door-soft/50 p-4 text-sm">
          <strong>Guide:</strong>{' '}
          <Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/">Breaks, cut shifts and overtime in Ontario</Link>:
          the three-hour rule when sent home early, meal breaks, overtime after 44 hours, and rest between shifts.
        </p>
      </article>
    </SiteShell>
  );
}
