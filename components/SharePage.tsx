'use client';

import { useState } from 'react';
import { SITE_URL } from '@/lib/site';

/** Share / copy-link control for guides, so a worker can pass a guide to a coworker. Uses the phone's share sheet when
 *  available, otherwise copies the link. The link carries only a coarse ?from= label, no personal data. */
export function SharePage({ path, title, text, from }: { path: string; title: string; text: string; from: string }) {
  const [note, setNote] = useState('');
  const url = `${SITE_URL}${path}?from=${from}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setNote('Link copied.');
    } catch {
      setNote(`Copy this: ${url}`);
    }
  }

  async function share() {
    setNote('');
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return;
      }
    }
    await copy();
  }

  return (
    <div className="mt-8 rounded-lg border border-line bg-surface p-4 text-sm">
      <p className="font-bold">Know someone who needs this?</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" onClick={share} className="tap inline-flex items-center rounded-md border border-door px-4 py-2 font-bold text-door">
          Share this guide
        </button>
        <button type="button" onClick={copy} className="tap inline-flex items-center underline">
          Copy link
        </button>
        <span aria-live="polite" className="text-ink-muted">{note}</span>
      </div>
    </div>
  );
}
