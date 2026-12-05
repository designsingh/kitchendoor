import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { TAKEDOWN_EMAIL } from '@/lib/review-config';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: 'Privacy: what we keep and what we don’t',
  description:
    'Plain-language privacy page for 86list: no accounts, what a review stores, the daily-rotating rate-limit hash, the employer and report forms, Cloudflare, Google ratings, and how to ask for removal.',
  path: '/privacy/',
});

const ul = 'mt-3 list-disc space-y-2 pl-5';

export default function PrivacyPage() {
  return (
    <SiteShell>
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="font-hand text-3xl leading-none text-door">what we keep, what we don&apos;t</p>
        <h1 className="mt-2 font-display text-4xl">Privacy</h1>
        <p className="mt-4 text-lg">
          86list only works if people feel safe saying what a job is really like. So we collect as little as we can get away with.
          This page says exactly what that is. If anything here ever stops being true, we fix the code or fix this page.
        </p>

        <h2 className="mt-8 font-display text-2xl">The short version</h2>
        <ul className={ul}>
          <li><strong>No accounts.</strong> No sign-up, no login, no name, no email needed to post a ticket.</li>
          <li><strong>No raw IP addresses in our database.</strong> We store a scrambled, daily-changing code instead (explained below).</li>
          <li><strong>No ads, no ad trackers, no selling data.</strong> We don&apos;t set cookies of our own.</li>
          <li><strong>Pay numbers are never shown one by one.</strong> They only show up as a combined figure once at least 5 people report one.</li>
        </ul>

        <h2 id="reviews" className="mt-8 font-display text-2xl">If you post a ticket (a review)</h2>
        <p className="mt-3">Here&apos;s everything the form sends and we save:</p>
        <ul className={ul}>
          <li>The place you picked (or, if it isn&apos;t listed, the name, neighbourhood or city you typed for a new place).</li>
          <li>Your role, whether you work or worked there (now, under a year ago, 1 to 3 years ago), your star ratings, and whether you&apos;d work there again.</li>
          <li>Your written text, if you add some (600 characters max, no links allowed).</li>
          <li>The optional pay fields: hourly wage, tips per shift, tip-out percentage, and the year you worked there.</li>
          <li>A tick that says it&apos;s your own experience.</li>
          <li>If you arrived through a link with a <code>?from=</code> code (for example from a school or a group), that short label. We use it only to count which channel brings in tickets. It&apos;s remembered in your browser tab until you close it.</li>
          <li>The exact time your ticket arrived. We need it to run the moderation queue and the rate limit. The public site only ever shows the <strong>month</strong>.</li>
          <li>The daily rate-limit code described below.</li>
        </ul>
        <p className="mt-3">
          A person reads every ticket before it goes up. Pending and rejected tickets are never public. Pay fields are kept next to your ticket in our
          database but are published only as combined medians (per role, per place), rounded to the nearest quarter dollar, and only when at least 5 people have
          reported that figure. They never appear next to your review text.
        </p>
        <p className="mt-3">
          <strong>Anonymous isn&apos;t magic.</strong> If something you write points at you (a shift, a nickname, a one-off event), people who were there may guess.
          Post from your own phone, not the restaurant wifi or the POS, and leave out details only you would know.
        </p>

        <h2 id="hash" className="mt-8 font-display text-2xl">The rate-limit code (the nearest thing to an IP address we keep)</h2>
        <p className="mt-3">
          To stop one person or bot from flooding the site, every submission (ticket, report, Featured request, suggested place) is saved with a short code. It is
          made by scrambling your connection&apos;s address together with today&apos;s date using a secret key that only the server knows (HMAC-SHA256), then keeping
          the first part. For IPv6 we use the network prefix rather than the full address.
        </p>
        <ul className={ul}>
          <li>Your raw IP address is <strong>not</strong> written to our database and our code doesn&apos;t log it.</li>
          <li>The code changes every day, so it can&apos;t be used to follow you from one day to the next.</li>
          <li>It is never shown publicly or sent back to your browser, and we use it only to count recent submissions.</li>
          <li>It can&apos;t be turned back into an IP address without the secret key. It stays on the row it was saved with; we don&apos;t currently wipe it on a schedule.</li>
        </ul>

        <h2 id="forms" className="mt-8 font-display text-2xl">The other forms</h2>
        <p className="mt-3"><strong>Featured listing and employer requests.</strong> If an employer asks for a Featured spot, we save what they type: business or venue name, contact name, email, phone (optional), job title, role, link to the posting (optional) and notes (optional), plus the daily code above. We use it only to answer that request: to reply, send a payment link or invoice, and set up the spot. We don&apos;t add anyone to a mailing list and we don&apos;t sell or share it. Nothing is charged on the site and we never ask for card numbers on 86list. The free posting builder saves its draft only in your own browser (local storage) and sends nothing.</p>
        <p className="mt-3"><strong>Reports and takedown requests.</strong> The report form (house rules, takedowns page, fake-job reports) saves the place or posting you named, the reason you typed, the contact detail you gave (optional, only if you want a reply), and the daily code. We use it to look at the review or posting and to reply if you asked. Please don&apos;t put your SIN, bank details or other sensitive documents in it. Resolved reports stay in our database; ask us (below) if you want yours deleted.</p>
        <p className="mt-3"><strong>Suggesting a place.</strong> If a place isn&apos;t listed you can add it with a ticket (or the suggest-a-place form). We save the business name, area and optional street address, plus the daily code. These are businesses, not people. A person checks the place is real before it is listed.</p>

        <h2 className="mt-8 font-display text-2xl">Who handles the data</h2>
        <ul className={ul}>
          <li>
            <strong>Cloudflare</strong> hosts the site (Cloudflare Pages) and stores our database (Cloudflare D1). Cloudflare sees normal web traffic details like IP
            addresses and browser type, because that&apos;s how hosting works, and handles them under its own privacy policy. We don&apos;t run Google Analytics or any ad
            tracker. If we turn on a privacy-friendly traffic counter from Cloudflare, we&apos;ll say so here first.
          </li>
          <li>
            <strong>Google Places</strong> supplies the &quot;what guests say&quot; star rating on place pages. When someone views a place page, our server (not your browser) asks
            Google for that place&apos;s current rating and review count and shows it without keeping it. The only Google thing we store is the Google place ID that matches a place, so we can look it up
            again. None of your details go to Google from us. If you tap the Google Maps link, you&apos;re on Google&apos;s site and their privacy policy applies.
          </li>
          <li>
            <strong>Public data.</strong> Job postings come from public sources (Job Bank and employers&apos; own careers pages). Health inspection information comes from the City of Toronto&apos;s open DineSafe data.
            None of that is about you.
          </li>
          <li>
            <strong>Moderation.</strong> The queue of pending tickets, reports and requests is behind a private admin key. Only the people running 86list can open it.
          </li>
        </ul>

        <h2 className="mt-8 font-display text-2xl">What we don&apos;t do</h2>
        <ul className={ul}>
          <li>We don&apos;t ask for your name, email, phone or work history to post a ticket.</li>
          <li>We don&apos;t try to work out who wrote a ticket, and we don&apos;t sell, rent or hand out data about reviewers. We don&apos;t hold a name or email for them, so there isn&apos;t one to hand over.</li>
          <li>We don&apos;t tell an owner who wrote a review. We can&apos;t, and we wouldn&apos;t.</li>
        </ul>

        <h2 id="removal" className="mt-8 font-display text-2xl">Asking for something to be removed</h2>
        <ul className={ul}>
          <li>
            <strong>A review that names you, or is about the wrong place, or breaks the house rules:</strong> use the report form on the{' '}
            <Link href="/takedown/">takedowns page</Link>. Say which place and what the review says, and we&apos;ll read it and take it down if it breaks a rule.
          </li>
          <li>
            <strong>Your own ticket:</strong> there&apos;s no account to prove it&apos;s yours, so tell us the place, your role, the month it was posted and a few words from it, and we&apos;ll
            find it and remove it.
          </li>
          <li>
            <strong>Details you gave us in a form (Featured request, report, contact):</strong> use the same report form, say which form, and we&apos;ll delete it.
          </li>
          {TAKEDOWN_EMAIL && (
            <li>
              You can also email <a href={`mailto:${TAKEDOWN_EMAIL}`}>{TAKEDOWN_EMAIL}</a>.
            </li>
          )}
        </ul>

        <h2 className="mt-8 font-display text-2xl">The law, in general terms</h2>
        <p className="mt-3">
          86list is a Canadian site, and Canada&apos;s private-sector privacy law (PIPEDA) is built around collecting only what you need, saying why, and letting people ask for
          their information to be removed or corrected. We try to work in that spirit and this page is how. It is a plain-language description of what the site does, not a
          legal opinion or a certification, and we don&apos;t claim any.
        </p>

        <p className="mt-10 text-xs text-ink-muted">
          Last updated December 2026. We&apos;ll change this page when the code changes. See also the <Link href="/house-rules/">house rules</Link>.
        </p>
      </article>
    </SiteShell>
  );
}
