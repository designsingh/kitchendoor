import Link from 'next/link';
import { PayData } from '@/lib/reviews-api';

/**
 * "Reviewers say" lines for a venue page, from the optional "Tips and pay details" answers. The API only returns a question
 * once at least PAY_FLOOR reviewers gave a definite answer, so with no (or too few) reviews this renders nothing at all.
 * Always phrased as what reviewers say, never as a fact about the venue.
 */
export function ReviewersSay({ data }: { data: PayData | null }) {
  const d = data?.details;
  if (!d) return null;
  const items: string[] = [];
  if (d.tipBasis) {
    items.push(`${d.tipBasis.sales} of ${d.tipBasis.n} reviewers say tip-out is worked out on sales, and ${d.tipBasis.tips} say on the tips they received`);
  }
  if (d.managersShare) items.push(`${d.managersShare.yes} of ${d.managersShare.n} reviewers say managers or supervisors take a share of tips`);
  if (d.breakdownShown) items.push(`${d.breakdownShown.yes} of ${d.breakdownShown.n} reviewers say they were shown how the tip pool or tip-out is calculated`);
  if (d.trialShift) items.push(`${d.trialShift.yes} of ${d.trialShift.n} reviewers say they were asked to do an unpaid trial shift`);
  if (d.paidOnTime) items.push(`${d.paidOnTime.yes} of ${d.paidOnTime.n} reviewers say pay always arrived on time`);
  if (items.length === 0) return null;
  return (
    <div className="mt-4 rounded-lg border border-line bg-surface p-4" data-testid="reviewers-say">
      <h3 className="font-display text-xl">Reviewers say</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        {items.map((t) => (
          <li key={t}>{t}.</li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-ink-muted">
        One-tap answers from approved reviews, shown only once at least {data!.floor} people have answered. They are what
        workers reported, not verified facts. <Link href="/guides/tip-out-ontario/">How tip-out works in Ontario</Link>.
      </p>
    </div>
  );
}
