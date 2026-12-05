'use client';

import { PayTable } from '@/components/PayTable';
import { usePay } from '@/lib/reviews-api';

export function PayByRole() {
  const pay = usePay();
  return (
    <section className="mt-8" aria-label="Median pay by role, GTA">
      <PayTable data={pay} scope="gta" />
    </section>
  );
}
