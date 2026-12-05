import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMeta } from '@/lib/site';
import { FraudReportForm } from '@/components/FraudReportForm';
import { SiteShell } from '@/components/SiteShell';

export const metadata: Metadata = pageMeta({
  title: 'Fraud reporting policy: fake restaurant job postings (Ontario)',
  description: 'How to spot and report a fraudulent restaurant job posting in Ontario, and where to report employment standards violations.',
  path: '/fraud-policy/',
});

export default function FraudPolicyPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-door">About / policy</p>
        <h1 className="mt-3 font-display text-4xl text-ink sm:text-5xl">Fraud reporting policy</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          86list operates as a job posting platform under Ontario’s Employment Standards Act.
          We take fraudulent listings seriously so hospitality workers can trust what they see.
        </p>

        <article className="mt-10 space-y-8 rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <section>
            <h2 className="font-display text-2xl text-ink">What counts as fraud</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
              <li>Jobs that charge applicants fees or “training” deposits</li>
              <li>Postings for non-existent venues or stolen identities</li>
              <li>Misrepresented wages, tip policy, or working conditions</li>
              <li>Requests for SIN, banking, or ID before a verified offer</li>
              <li>Wages below Ontario general minimum wage ($17.95/hr)</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-ink">How to report</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-soft">
              <li>Use the form below, or open the job page and use &ldquo;Report it at the source&rdquo; (that reaches Job Bank or the original site, which is the only place that can remove the posting there).</li>
              <li>Say why the listing looks fraudulent or non-compliant.</li>
              <li>Don&apos;t send SIN, banking details or ID. Keep any messages or screenshots in case a regulator asks.</li>
            </ol>
            <FraudReportForm />
          </section>

          <section>
            <h2 className="font-display text-2xl text-ink">Our response</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
              <li>A person reads every report we receive.</li>
              <li>We take down a posting from 86list when we can confirm it is fraudulent, and tell the original source.</li>
              <li>Serious cases should also go to the Ministry of Labour (details below); we can&apos;t investigate employers ourselves.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-ink">Ministry of Labour</h2>
            <p className="mt-3 text-ink-soft">
              You can also file an employment standards claim directly:
            </p>
            <ul className="mt-3 space-y-2 text-ink-soft">
              <li>
                <strong className="text-ink">Phone:</strong> 1-800-531-5551
              </li>
              <li>
                <strong className="text-ink">Online:</strong>{' '}
                <a
                  href="https://www.ontario.ca/page/file-employment-standards-claim"
                  className="font-semibold text-door underline-offset-2 hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ontario.ca employment standards claim
                </a>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-ink">Protect yourself</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
              <li>Never pay to apply or “unlock” a job</li>
              <li>Verify the venue exists (website, visit, or known staff)</li>
              <li>Be wary of vague duties or unrealistic pay</li>
              <li>Wait for a real offer before sharing SIN or banking details</li>
            </ul>
          </section>

          <section className="rounded-xl border border-line bg-surface-2 p-4 text-sm text-ink-muted">
            <p>
              <strong className="text-ink">About 86list.</strong> Built for Toronto &amp; GTA
              hospitality workers. Job listings are real public postings copied
              from Job Bank (Government of Canada) and employer careers sites, each linked to its
              original source.
            </p>
            <p className="mt-2">
              Reports sent through the form above go to our moderation queue. We don&apos;t have a public
              email inbox for this yet.
            </p>
          </section>
        </article>

        <p className="mt-8">
          <Link href="/" className="text-sm font-semibold text-door hover:text-door-hover">
            ← Back to 86list
          </Link>
        </p>
      </div>
    </SiteShell>
  );
}
