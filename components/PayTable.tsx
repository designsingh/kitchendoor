import Link from 'next/link';
import { money, roleName } from '@/lib/pay-labels';
import { PayData } from '@/lib/reviews-api';

/**
 * Aggregates only. A figure appears only when the API says n >= floor; below that we say
 * "not enough data yet" and show how many have shared, never a number.
 */
export function PayTable({ data, scope }: { data: PayData | null; scope: 'gta' | 'venue' }) {
  const where = scope === 'venue' ? 'here' : 'in the GTA';
  const shown = data?.roles.filter((r) => r.wageMedian !== null) ?? [];

  if (!data || data.roles.length === 0) {
    return (
      <div className="rounded-lg border border-line bg-surface px-5 py-6 text-sm">
        <p className="font-bold">Not enough data yet.</p>
        <p className="mt-1 text-ink-muted">
          Nobody has shared pay {where} yet, so there is nothing to show, and we won&apos;t make a number up.{' '}
          {scope === 'gta' ? (
            <>
              <Link href="/#rate">Rate a job</Link> and add your pay (it&apos;s optional) to start the board.
            </>
          ) : (
            <>Worked here? Add your pay to the ticket below (optional).</>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.roles.map((r) => (
        <div key={r.role} className="rounded-lg border border-line bg-surface p-4">
          <p className="font-display text-xl">{roleName(r.role)}</p>
          {r.wageMedian !== null ? (
            <dl className="mt-2 grid grid-cols-3 gap-3 text-sm">
              <div>
                <dt className="text-ink-muted">Median base wage</dt>
                <dd className="font-mono font-bold">{money(r.wageMedian)}/hr</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Median tips / shift</dt>
                <dd className="font-mono font-bold">{r.tipsMedian !== null ? money(r.tipsMedian) : 'not enough yet'}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Median tip-out</dt>
                <dd className="font-mono font-bold">{r.tipoutMedian !== null ? `${r.tipoutMedian}%` : 'not enough yet'}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-1 text-sm text-ink-muted">
              Not enough data yet: {r.n} of {data.floor} needed.
            </p>
          )}
          {r.wageMedian !== null && <p className="mt-2 text-xs text-ink-muted">Based on {r.n} reports</p>}
        </div>
      ))}
      {shown.length === 0 && (
        <p className="text-xs text-ink-muted">Figures appear once {data.floor} people in a role have shared.</p>
      )}
    </div>
  );
}
