'use client';

import { PayTable } from '@/components/PayTable';
import { usePay } from '@/lib/reviews-api';

/** Live community medians (loaded in the browser). `role` narrows to one role. */
export function PayByRole({ role }: { role?: string }) {
  const pay = usePay();
  const data = pay && role ? { ...pay, roles: pay.roles.filter((r) => r.role === role), totalPoints: pay.roles.filter((r) => r.role === role).reduce((a, r) => a + r.n, 0) } : pay;
  return (
    <section className="mt-8" aria-label="Median pay, GTA">
      <PayTable data={data} scope="gta" />
    </section>
  );
}
