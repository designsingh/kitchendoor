'use client';

import { useState } from 'react';
import { submitReport, useReviewsLive } from '@/lib/reviews-api';

/** Report a suspicious job posting. Saved to the same moderation queue as review reports (tagged so it's easy to spot). */
export function FraudReportForm() {
  const live = useReviewsLive();
  const [posting, setPosting] = useState('');
  const [reason, setReason] = useState('');
  const [contact, setContact] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [err, setErr] = useState('');

  if (live !== 'live') {
    return (
      <p className="mt-4 rounded-lg border border-line bg-surface p-4 text-sm">
        {live === 'checking'
          ? 'Checking…'
          : 'Reporting on 86list is not open on this version of the site, so nothing you type here would be saved. Use the "Report it at the source" link on the job page, or the Ministry of Labour link below.'}
      </p>
    );
  }
  if (state === 'sent') {
    return (
      <p role="status" className="mt-4 rounded-lg border border-line bg-surface p-4">
        Heard, thank you. A person reads every report. We can take a posting down from 86list, but only the original
        source (for example Job Bank) can remove it there, so also report it to them from the job page.
      </p>
    );
  }
  return (
    <form
      className="mt-4 space-y-3 rounded-lg border border-line bg-surface p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('sending');
        const r = await submitReport({ venue: posting || undefined, reason: `[JOB POSTING] ${reason}`, contact: contact || undefined });
        if (r.ok) setState('sent');
        else {
          setErr(r.error);
          setState('error');
        }
      }}
    >
      <label className="block text-sm font-bold" htmlFor="fr-posting">
        Which posting? (link to the 86list job page, or the employer and job title)
      </label>
      <input id="fr-posting" value={posting} onChange={(e) => setPosting(e.target.value)} maxLength={120} className="h-12 w-full rounded-md border border-line-strong bg-surface px-3" />
      <label className="block text-sm font-bold" htmlFor="fr-reason">
        What looks wrong? <span className="text-door">*</span>
      </label>
      <textarea id="fr-reason" required minLength={5} maxLength={900} rows={4} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-md border border-line-strong bg-surface px-3 py-2" />
      <label className="block text-sm font-bold" htmlFor="fr-contact">
        How can we reach you? (optional, only if you want a reply)
      </label>
      <input id="fr-contact" value={contact} onChange={(e) => setContact(e.target.value)} maxLength={200} className="h-12 w-full rounded-md border border-line-strong bg-surface px-3" />
      {state === 'error' && (
        <p role="alert" className="rounded-md border border-danger bg-danger-soft px-3 py-2 text-sm text-danger">{err}</p>
      )}
      <button type="submit" disabled={state === 'sending'} className="tap rounded-md border border-door bg-door px-5 font-bold text-white hover:bg-door-hover">
        {state === 'sending' ? 'Sending…' : 'Send report'}
      </button>
      <p className="text-xs text-ink-muted">Don&apos;t include SIN, banking details or other sensitive documents here. What we keep: <a href="/privacy/">privacy page</a>.</p>
    </form>
  );
}
