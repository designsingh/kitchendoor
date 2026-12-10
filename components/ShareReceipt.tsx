'use client';

import { useState } from 'react';
import { SITE_URL } from '@/lib/site';

/**
 * Shown after a ticket is sent. A receipt-style "I left a ticket" card the person can share.
 * Privacy: the venue name is OFF by default (a share naming the place can narrow down who wrote it),
 * the card shows the month only, and the link carries only a coarse ?from=share label.
 */
export function ShareReceipt({ venueId, venueName }: { venueId: string | null; venueName: string }) {
  const [withName, setWithName] = useState(false);
  const [note, setNote] = useState('');
  const month = new Date().toLocaleDateString('en-CA', { month: 'long', year: 'numeric', timeZone: 'America/Toronto' });

  const url = `${SITE_URL}${withName && venueId ? `/venues/${venueId}/` : '/'}?from=share`;
  const text = withName
    ? `I just left an anonymous ticket on 86list about working at ${venueName}. Worked in a Toronto-area kitchen or dining room? Say what it was really like.`
    : 'I just left an anonymous ticket on 86list about a restaurant job in the GTA. Worked in a Toronto-area kitchen or dining room? Say what it was really like.';

  async function share() {
    setNote('');
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: '86list', text, url });
        return;
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return; // they closed the share sheet
      }
    }
    await copy();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setNote('Link copied.');
    } catch {
      setNote(`Copy this: ${url}`);
    }
  }

  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <section aria-label="Share your ticket" className="mt-6">
      <div className="max-w-sm rounded-md border border-line-strong bg-surface px-5 py-4 font-mono text-sm">
        <p className="text-center font-bold tracking-widest">*** 86LIST ***</p>
        <p className="text-center text-ink-muted">RECEIPT · ANONYMOUS</p>
        <div className="my-2 border-t border-line" />
        <p className="font-bold">I LEFT A TICKET</p>
        <p className="flex justify-between gap-3">
          <span className="text-ink-muted">PLACE</span>
          <span className="text-right">{withName ? venueName : 'a GTA restaurant'}</span>
        </p>
        <p className="flex justify-between gap-3">
          <span className="text-ink-muted">WHEN</span>
          <span>{month}</span>
        </p>
        <div className="my-2 border-t border-line" />
        <p className="text-center text-ink-muted">YOUR TURN. 86LIST.CA</p>
      </div>

      <label className="mt-3 flex max-w-sm cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={withName}
          onChange={(e) => setWithName(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#16130E]"
        />
        <span>
          Include the place name. <span className="text-ink-muted">Off by default: naming it can make it easier to guess who wrote the ticket.</span>
        </span>
      </label>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={share} className="tap rounded-md border border-door bg-door px-5 font-bold text-white hover:bg-door-hover">
          {canShare ? 'Share this' : 'Copy link to share'}
        </button>
        {canShare && (
          <button type="button" onClick={copy} className="tap rounded-md border border-line-strong bg-surface px-5 font-bold hover:bg-door-soft">
            Copy link
          </button>
        )}
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm">{note}</p>
    </section>
  );
}
