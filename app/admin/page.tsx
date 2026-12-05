'use client';

import { useCallback, useEffect, useState } from 'react';
import { API_BASE } from '@/lib/review-config';

type Row = Record<string, string | number | null>;
type Queue = { reviews: Row[]; suggestions: Row[]; reports: Row[]; featured: Row[]; counts: { status: string; n: number }[] };

const KEY = '86list.adminKey';

/** Private moderation page. Data only loads with the admin key; the page itself holds nothing. */
export default function AdminPage() {
  const [key, setKey] = useState('');
  const [input, setInput] = useState('');
  const [q, setQ] = useState<Queue | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async (k: string) => {
    setErr('');
    const res = await fetch(`${API_BASE}/admin/queue`, { headers: { authorization: `Bearer ${k}` }, cache: 'no-store' }).catch(() => null);
    if (!res) return setErr('API not reachable from this deploy.');
    if (res.status === 401) {
      sessionStorage.removeItem(KEY);
      setKey('');
      return setErr('Wrong key.');
    }
    const j = (await res.json()) as Queue & { ok: boolean };
    if (!j.ok) return setErr('Could not load the queue.');
    setQ(j);
  }, []);

  useEffect(() => {
    // restore a key saved earlier in this tab (async so it runs after hydration)
    void Promise.resolve().then(() => {
      const k = sessionStorage.getItem(KEY);
      if (k) {
        setKey(k);
        void load(k);
      }
    });
  }, [load]);

  async function act(kind: string, id: string, action: string) {
    setBusy(id);
    const res = await fetch(`${API_BASE}/admin/moderate`, {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ kind, id, action }),
    }).catch(() => null);
    setBusy('');
    if (!res || !res.ok) setErr('That action failed.');
    await load(key);
  }

  if (!key) {
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="font-display text-3xl">86list moderation</h1>
        <p className="mt-2 text-sm">Private. Enter the admin key.</p>
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            sessionStorage.setItem(KEY, input);
            setKey(input);
            void load(input);
            setInput('');
          }}
        >
          <label htmlFor="k" className="block text-sm font-bold">Admin key</label>
          <input id="k" type="password" autoComplete="off" value={input} onChange={(e) => setInput(e.target.value)} className="h-12 w-full border-2 border-ink bg-surface px-3" />
          <button className="tap border-2 border-ink bg-ink px-5 font-bold text-cream">Open</button>
          {err && <p role="alert" className="text-danger">{err}</p>}
        </form>
      </main>
    );
  }

  const btn = 'tap border-2 border-ink px-4 font-bold disabled:opacity-50';

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-3xl">Moderation queue</h1>
        <div className="flex gap-2">
          <button className={btn} onClick={() => load(key)}>Refresh</button>
          <button className={btn} onClick={() => { sessionStorage.removeItem(KEY); setKey(''); setQ(null); }}>Lock</button>
        </div>
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        Approve or reject only. Review text is never edited. Approved reviews show on the venue page and the board.
        {q && ` Totals: ${q.counts.map((c) => `${c.status} ${c.n}`).join(' · ') || 'none yet'}.`}
      </p>
      {err && <p role="alert" className="mt-2 text-danger">{err}</p>}

      <h2 className="mt-6 font-bold uppercase tracking-wide">Pending reviews ({q?.reviews.length ?? '…'})</h2>
      {q && q.reviews.length === 0 && <p className="mt-2 border-2 border-dashed border-ink-muted p-3">Nothing waiting.</p>}
      <div className="mt-2 space-y-3">
        {q?.reviews.map((r) => (
          <article key={String(r.id)} className="border-2 border-ink bg-surface p-3 text-sm">
            <p className="font-bold">
              {r.venue_name} {r.suggestion_id ? <span className="text-door">(NEW PLACE: check it exists)</span> : <span className="text-ink-muted">({r.venue_slug})</span>}
            </p>
            <p className="text-ink-muted">{r.created_at} · {r.role} · when: {r.worked_when ?? '-'}</p>
            <p className="mt-1">
              overall {r.overall} · pay {r.pay ?? '-'} · tips {r.tips_none ? 'none' : r.tips ?? '-'} · sched {r.scheduling ?? '-'} · mgmt {r.management ?? '-'} · safety {r.safety ?? '-'} · again: {r.again}
            </p>
            <p className="mt-2 whitespace-pre-wrap border-l-4 border-line pl-3">{r.body ?? '(no text)'}</p>
            <div className="mt-3 flex gap-2">
              <button disabled={busy === r.id} className={`${btn} bg-success-soft`} onClick={() => act('review', String(r.id), 'approve')}>Approve</button>
              <button disabled={busy === r.id} className={`${btn} bg-danger-soft`} onClick={() => act('review', String(r.id), 'reject')}>Reject</button>
            </div>
          </article>
        ))}
      </div>

      <h2 className="mt-8 font-bold uppercase tracking-wide">Suggested places ({q?.suggestions.length ?? '…'})</h2>
      {q && q.suggestions.length === 0 && <p className="mt-2 border-2 border-dashed border-ink-muted p-3">Nothing waiting.</p>}
      <div className="mt-2 space-y-3">
        {q?.suggestions.map((s) => (
          <article key={String(s.id)} className="border-2 border-ink bg-surface p-3 text-sm">
            <p className="font-bold">{s.name}</p>
            <p>{s.area}{s.address ? ` · ${s.address}` : ''} · <span className="text-ink-muted">{s.created_at}</span></p>
            <div className="mt-3 flex gap-2">
              <button disabled={busy === s.id} className={`${btn} bg-success-soft`} onClick={() => act('suggestion', String(s.id), 'approve')}>Exists: approve</button>
              <button disabled={busy === s.id} className={`${btn} bg-danger-soft`} onClick={() => act('suggestion', String(s.id), 'reject')}>Reject</button>
            </div>
          </article>
        ))}
      </div>

      <h2 className="mt-8 font-bold uppercase tracking-wide">Featured requests ({q?.featured.length ?? '…'})</h2>
      {q && q.featured.length === 0 && <p className="mt-2 border-2 border-dashed border-ink-muted p-3">Nothing open.</p>}
      <div className="mt-2 space-y-3">
        {q?.featured.map((f) => (
          <article key={String(f.id)} className="border-2 border-ink bg-surface p-3 text-sm">
            <p className="font-bold">
              {f.business_name} <span className={f.status === 'pending' ? 'text-door' : 'text-ink-muted'}>[{f.status}]</span>
            </p>
            <p>{f.job_title} ({f.role}) · {f.created_at}</p>
            <p>
              {f.contact_name} · <a href={`mailto:${f.contact_email}`}>{f.contact_email}</a>
              {f.phone ? ` · ${f.phone}` : ''}
            </p>
            {f.job_link && <p className="break-all text-ink-muted">{f.job_link}</p>}
            {f.notes && <p className="mt-1 whitespace-pre-wrap border-l-4 border-line pl-3">{f.notes}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {f.status === 'pending' && (
                <button disabled={busy === f.id} className={`${btn} bg-success-soft`} onClick={() => act('featured', String(f.id), 'contacted')}>Mark contacted</button>
              )}
              <button disabled={busy === f.id} className={btn} onClick={() => act('featured', String(f.id), 'closed')}>Close</button>
            </div>
          </article>
        ))}
      </div>

      <h2 className="mt-8 font-bold uppercase tracking-wide">Reports &amp; takedown requests ({q?.reports.length ?? '…'})</h2>
      {q && q.reports.length === 0 && <p className="mt-2 border-2 border-dashed border-ink-muted p-3">Nothing open.</p>}
      <div className="mt-2 space-y-3">
        {q?.reports.map((p) => (
          <article key={String(p.id)} className="border-2 border-ink bg-surface p-3 text-sm">
            <p className="font-bold">{p.venue ?? '(no place given)'} {p.review_id ? `· review ${p.review_id}` : ''}</p>
            <p className="mt-1 whitespace-pre-wrap">{p.reason}</p>
            <p className="mt-1 text-ink-muted">contact: {p.contact ?? '-'} · {p.created_at}</p>
            <button disabled={busy === p.id} className={`${btn} mt-3`} onClick={() => act('report', String(p.id), 'resolve')}>Mark resolved</button>
          </article>
        ))}
      </div>
    </main>
  );
}
