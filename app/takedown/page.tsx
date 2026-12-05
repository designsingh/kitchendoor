import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { ReportForm } from '@/components/ReportForm';
import { TAKEDOWN_EMAIL } from '@/lib/review-config';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: 'Takedowns & contact: report or remove a review',
  description: 'How owners, venues and anyone named in a review can ask 86list to take it down, and what happens next.',
  path: '/takedown/',
});

const h2 = 'mt-8 font-display text-2xl';
const ul = 'mt-3 list-disc space-y-2 pl-5';

export default function TakedownPage() {
  return (
    <SiteShell>
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="font-hand text-3xl leading-none text-door">got a problem with a ticket?</p>
        <h1 className="mt-2 font-display text-4xl">Takedowns &amp; contact</h1>
        <p className="mt-4 text-lg">
          If a review about your place, or about you, breaks our <Link href="/house-rules/">house rules</Link>, tell us and a person will read it. This is how.
        </p>

        <h2 className={h2}>Who can ask</h2>
        <ul className={ul}>
          <li>Owners, managers and anyone speaking for a venue.</li>
          <li>Anyone named or clearly identified in a review.</li>
          <li>The person who wrote a ticket and wants it gone.</li>
        </ul>

        <h2 className={h2}>What to tell us</h2>
        <ul className={ul}>
          <li>Which place, and which review (quote a few words of it, and the month it was posted).</li>
          <li>Which rule it breaks: it names someone, states something false as fact, is about the wrong place, or was written by someone who never worked there.</li>
          <li>Optional: a way to reach you, only if you want a reply.</li>
        </ul>

        <h2 className={h2}>What happens next</h2>
        <ul className={ul}>
          <li>A person reads your report and the review it&apos;s about. Nothing is automated.</li>
          <li>If the review breaks a rule, we take it down. If it doesn&apos;t, it stays. We don&apos;t take reviews down just because they are negative.</li>
          <li>We never edit the words of a review. There is no owner-reply feature yet and no &quot;disputed&quot; label.</li>
          <li>We can&apos;t tell you who wrote a review: we don&apos;t have a name or email for anyone. Please don&apos;t try to work it out or go after staff you suspect.</li>
        </ul>

        <h2 id="report" className={h2}>Report it here</h2>
        <ReportForm takedownEmail={TAKEDOWN_EMAIL} />

        <h2 className={h2}>Other things</h2>
        <ul className={ul}>
          <li>A fake or misleading <em>job</em> posting: <Link href="/fraud-policy/">report a fake job</Link>.</li>
          <li>Want your own details deleted from a form you filled in: see the <Link href="/privacy/#removal">privacy page</Link>.</li>
          <li>Hiring and want a Featured spot: <Link href="/employers/">for employers</Link>.</li>
        </ul>

        <p className="mt-10 text-xs text-ink-muted">
          This is a plain-language description of how we handle requests, not legal advice. Last updated December 2026.
        </p>
      </article>
    </SiteShell>
  );
}
