'use client';

import { useState } from 'react';
import { submitReport, useReviewsLive } from '@/lib/reviews-api';

/** Takedown / dispute route that works without a public inbox. Honest when the API isn't there. */
export function ReportForm({ takedownEmail }: { takedownEmail: string }) {
  const live = useReviewsLive();
  const [venue, setVenue] = useState('');
  const [reason, setReason] = useState('');
  const [contact, setContact] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [err, setErr] = useState('');

  const emailLine = takedownEmail ? (
    <p className="mt-2">
      Or email <a href={`mailto:${takedownEmail}`}>{takedownEmail}</a>.
    </p>
  ) : (
    <p className="mt-2 text-sm text-ink-muted">
      We don&apos;t have a public email inbox for this yet, so this form is the way to reach us.
    </p>
  );

  if (live !== 'live') {
    return (
      <div className="mt-4 rounded-lg border border-line bg-surface p-4">
        <p>
          {live === 'checking'
            ? 'Checking…'
            : 'Reviews are not open on this version of the site, so there is nothing to report yet.'}
        </p>
        {takedownEmail && emailLine}
      </div>
    );
  }

  if (state === 'sent') {
    return (
      <p className="mt-4 rounded-lg border border-line bg-surface p-4" role="status">
        Heard. A person will read it and take the review down if it breaks the house rules.
      </p>
    );
  }

  return (
    <form
      className="mt-4 space-y-3 rounded-lg border border-line bg-surface p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('sending');
        const r = await submitReport({ venue: venue || undefined, reason, contact: contact || undefined });
        if (r.ok) setState('sent');
        else {
          setErr(r.error);
          setState('error');
        }
      }}
    >
      <p className="font-bold">Report a review</p>
      <label className="block text-sm font-bold" htmlFor="rep-venue">
        Which place?
      </label>
      <input id="rep-venue" value={venue} onChange={(e) => setVenue(e.target.value)} maxLength={120} className="h-12 w-full rounded-md border border-line-strong bg-surface px-3" />
      <label className="block text-sm font-bold" htmlFor="rep-reason">
        Which review, and which rule does it break? <span className="text-door">*</span>
      </label>
      <textarea id="rep-reason" required minLength={5} maxLength={1000} rows={4} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-md border border-line-strong bg-surface px-3 py-2" />
      <label className="block text-sm font-bold" htmlFor="rep-contact">
        How can we reach you? (optional, only if you want a reply)
      </label>
      <input id="rep-contact" value={contact} onChange={(e) => setContact(e.target.value)} maxLength={200} className="h-12 w-full rounded-md border border-line-strong bg-surface px-3" />
      {state === 'error' && (
        <p role="alert" className="rounded-md border border-danger bg-danger-soft px-3 py-2 text-sm text-danger">
          {err}
        </p>
      )}
      <button type="submit" disabled={state === 'sending'} className="tap rounded-md border border-door bg-door px-5 font-bold text-white hover:bg-door-hover">
        {state === 'sending' ? 'Sending…' : 'Send report'}
      </button>
      <p className="text-xs text-ink-muted">
        What we keep from this form, and how to have it deleted: <a href="/privacy/">privacy page</a>.
      </p>
      {emailLine}
    </form>
  );
}
