import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { TAKEDOWN_EMAIL } from '@/lib/review-config';
import { ReportForm } from '@/components/ReportForm';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: 'House rules & takedowns',
  description: 'How reviews on 86list work: what you can post, how we moderate, and how to report one.',
  path: '/house-rules/',
});

export default function HouseRulesPage() {
  return (
    <SiteShell>
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="font-hand text-3xl leading-none text-door">read this before you post</p>
        <h1 className="mt-2 font-display text-4xl">House rules</h1>
        <p className="mt-4 text-lg">
          86list is a place for workers to share what a job is really like. It only works if it is
          fair, specific and true. These are the rules, in plain words.
        </p>

        <h2 className="mt-8 font-display text-2xl">If you&apos;re posting a review</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Only review a place you have worked at (or staged/trailed at), in the last few years.</li>
          <li>Say what happened. Opinion is welcome (&quot;I felt underpaid&quot;). If you state a fact (&quot;we were paid under minimum wage&quot;), be ready to stand behind it.</li>
          <li>Say &quot;the GM&quot; or &quot;the chef&quot;, not names. No names of coworkers or managers, no phone numbers, no links, nothing that identifies anyone.</li>
          <li>No accusations of crimes against named people. If something is serious, report it to the right place (Ontario Ministry of Labour, WSIB, police) as well.</li>
          <li>One review per person per place per year. We can&apos;t check this without accounts, so we trust you and look for patterns.</li>
          <li>Nobody should pay you, pressure you or tell you what to write. Owners and managers: don&apos;t ask staff to post, or to show you what they posted.</li>
          <li>Good reviews are welcome too. Not every place is an 86.</li>
        </ul>

        <h2 className="mt-8 font-display text-2xl">How we handle reviews</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>A person reads every review before it goes up. Nothing is auto-published.</li>
          <li>We never edit the words of a review. It goes up as written, or it doesn&apos;t.</li>
          <li>Same rules for everyone. We don&apos;t take a review down because it&apos;s negative, and we don&apos;t put one up because it&apos;s positive.</li>
          <li>We don&apos;t ask for your name, email or an account. We publish only the ticket (role, ratings, text, month), never a precise time or your IP.</li>
          <li>Anonymous isn&apos;t magic. If a detail in your text points at you, people may guess. Post from your own phone, not the restaurant wifi or POS.</li>
          <li>Reviews are one person&apos;s experience. They are not verified facts and not our opinion.</li>
          <li>New places someone adds are checked to make sure they exist before they are listed.</li>
        </ul>

        <h2 id="takedown" className="mt-8 font-display text-2xl">Owners: report a review or ask for a takedown</h2>
        <p className="mt-3">
          The full run-down, for owners and for anyone named in a review, is on the <Link href="/takedown/">takedowns page</Link>. The short version:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>There is no owner-reply feature yet, and reviews don&apos;t carry a &quot;disputed&quot; label. What we have today is the report form below, and we don&apos;t charge for it.</li>
          <li>If a review breaks these rules (names someone, makes a false factual claim, is about the wrong place, was written by someone who never worked there), tell us which review and which rule. A person reads every report and takes the review down if it breaks a rule. If it doesn&apos;t, it stays.</li>
          <li>Please don&apos;t try to work out who wrote a review, or retaliate against staff you suspect.</li>
        </ul>
        <ReportForm takedownEmail={TAKEDOWN_EMAIL} />

        <p className="mt-4 text-sm">
          What we collect and what we don&apos;t is on the <Link href="/privacy/">privacy page</Link>.
        </p>

        <h2 className="mt-8 font-display text-2xl">Jobs</h2>
        <p className="mt-3">
          Job listings are real public postings (Government of Canada Job Bank and employers&apos; own careers pages), linked to the
          original. See something fake? <Link href="/fraud-policy/">Report a fake job</Link>.
        </p>

        <p className="mt-10 text-xs text-ink-muted">
          These rules are a plain-language summary, not legal advice. Last updated December 2026.
        </p>
      </article>
    </SiteShell>
  );
}
