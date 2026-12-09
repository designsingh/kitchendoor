import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMeta } from '@/lib/site';
import { payRoles, roleTitle } from '@/lib/seo';
import { SiteShell } from '@/components/SiteShell';
import { PayByRole } from '@/components/PayByRole';

export const metadata: Metadata = pageMeta({
  title: 'Restaurant pay by role in Toronto & the GTA: wages, tips, tip-out',
  description: 'What cooks, servers, bartenders and dishwashers in the GTA say they are paid: median wages, tips per shift and tip-out, by role. Medians only, shown once 5 workers have shared.',
  path: '/pay/',
});

export default function PayPage() {
  return (
    <SiteShell>
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="font-hand text-3xl leading-none text-door">what the job really pays</p>
        <h1 className="mt-2 font-display text-4xl">Pay by role</h1>
        <p className="mt-4 text-lg">
          Wages and tips as shared by the workers themselves, on the review ticket. We show the
          median for a role, never one person&apos;s numbers, and only once at least 5 people in that
          role have shared.
        </p>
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
        <p className="mt-6 border-2 border-dashed border-ink bg-door-soft/50 p-4 text-sm">
          <strong>Guide:</strong> <Link href="/guides/tip-out-ontario/">Tip-out in Ontario</Link>: how tip-out and tip
          pools work, what the Employment Standards Act says about employers keeping tips, and what to ask before you
          take a job.
        </p>
      </article>
    </SiteShell>
  );
}
