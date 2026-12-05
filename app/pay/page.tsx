import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { PayByRole } from './PayByRole';

export const metadata: Metadata = {
  title: 'Pay by role in Toronto & the GTA | 86list',
  description: 'What people in restaurant jobs say they are paid, by role. Medians only, from reviews we have read.',
};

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
        <h2 className="mt-10 font-display text-2xl">How to read this</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li>Numbers are self-reported by workers, and each review is read by a person before its numbers count. They are not verified payroll data.</li>
          <li>Base wage is hourly, in CAD, before tips. Tips are the average per shift after tip-out; tip-out is the share of tips handed to the pool or support staff.</li>
          <li>Medians are rounded to the nearest 25 cents. Where there is not enough data we say so rather than guess.</li>
        </ul>
      </article>
    </SiteShell>
  );
}
