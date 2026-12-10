'use client';

import { useCallback, useEffect, useState } from 'react';
import { API_BASE } from '@/lib/review-config';

type Row = Record<string, string | number | null>;
type Queue = { reviews: Row[]; suggestions: Row[]; reports: Row[]; featured: Row[]; pins: Row[]; sources: Row[]; counts: { status: string; n: number }[] };

const KEY = '86list.adminKey';

/** Private moderation page. Data only loads with the admin key; the page itself holds nothing. */
export default function AdminPage() {
  const [key, setKey] = useState('');
  const [input, setInput] = useState('');
  const [q, setQ] = useState<Queue | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [pin, setPin] = useState({ kind: 'job', ref: '', days: '7' });
  const [pinMsg, setPinMsg] = useState('');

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

  async function pinAct(body: Record<string, unknown>) {
    setPinMsg('');
    const res = await fetch(`${API_BASE}/admin/pins`, {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => null);
    if (!res) return setPinMsg('API not reachable.');
    const j = (await res.json().catch(() => ({}))) as { error?: string; label?: string; expires_at?: string };
    setPinMsg(res.ok ? `Done${j.label ? `: ${j.label} until ${j.expires_at}` : ''}.` : j.error ?? 'Failed.');
    if (res.ok) await load(key);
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
          <input id="k" type="password" autoComplete="off" value={input} onChange={(e) => setInput(e.target.value)} className="h-12 w-full rounded-lg border border-line bg-surface px-3" />
          <button className="tap rounded-md border border-door bg-door px-5 font-bold text-white">Open</button>
          {err && <p role="alert" className="text-danger">{err}</p>}
        </form>
      </main>
    );
  }

  const btn = 'tap rounded-md border border-line-strong px-4 font-bold disabled:opacity-50';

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
      {q && q.reviews.length === 0 && <p className="mt-2 rounded-lg border border-line p-3">Nothing waiting.</p>}
      <div className="mt-2 space-y-3">
        {q?.reviews.map((r) => (
          <article key={String(r.id)} className="rounded-lg border border-line bg-surface p-3 text-sm">
            <p className="font-bold">
              {r.venue_name} {r.suggestion_id ? <span className="text-door">(NEW PLACE: check it exists)</span> : <span className="text-ink-muted">({r.venue_slug})</span>}
            </p>
            <p className="text-ink-muted">{r.created_at} · {r.role} · when: {r.worked_when ?? '-'}</p>
            <p className="mt-1">
              overall {r.overall} · pay {r.pay ?? '-'} · tips {r.tips_none ? 'none' : r.tips ?? '-'} · sched {r.scheduling ?? '-'} · mgmt {r.management ?? '-'} · safety {r.safety ?? '-'} · again: {r.again}
            </p>
            <p className="mt-1 border border-line px-2 py-1">
              <span className="font-bold">Pay data (shown only as aggregates):</span>{' '}
              {r.wage_hourly == null && r.tips_per_shift == null && r.tipout_pct == null
                ? 'none given'
                : `wage ${r.wage_hourly != null ? `$${r.wage_hourly}/hr` : '-'} · tips ${r.tips_per_shift != null ? `$${r.tips_per_shift}/shift` : '-'} · tip-out ${r.tipout_pct != null ? `${r.tipout_pct}%` : '-'}`}
              {r.worked_year ? ` · year ${r.worked_year}` : ''}
              {r.src ? ` · from=${r.src}` : ''}
            </p>
            <p className="mt-1 rounded-md border border-line bg-surface-2/40 px-2 py-1">
              <span className="font-bold">Tips and pay details (optional, aggregates only):</span>{' '}
              {r.tip_basis == null && r.mgr_tip_share == null && r.tip_breakdown == null && r.trial_shift == null && r.pay_on_time == null
                ? 'skipped'
                : `tip-out on: ${r.tip_basis ?? '-'} · managers share tips: ${r.mgr_tip_share ?? '-'} · breakdown shown: ${r.tip_breakdown ?? '-'} · unpaid trial asked: ${r.trial_shift ?? '-'}${r.trial_hours != null ? ` (~${r.trial_hours} h)` : ''} · pay always on time: ${r.pay_on_time ?? '-'}`}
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
      {q && q.suggestions.length === 0 && <p className="mt-2 rounded-lg border border-line p-3">Nothing waiting.</p>}
      <div className="mt-2 space-y-3">
        {q?.suggestions.map((s) => (
          <article key={String(s.id)} className="rounded-lg border border-line bg-surface p-3 text-sm">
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
      {q && q.featured.length === 0 && <p className="mt-2 rounded-lg border border-line p-3">Nothing open.</p>}
      <div className="mt-2 space-y-3">
        {q?.featured.map((f) => (
          <article key={String(f.id)} className="rounded-lg border border-line bg-surface p-3 text-sm">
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
              {typeof f.job_link === 'string' && /\/jobs\/([^/\s?#]+)/.test(f.job_link) && (
                <button
                  className={`${btn} bg-success-soft`}
                  onClick={() => pinAct({ action: 'add', kind: 'job', ref: /\/jobs\/([^/\s?#]+)/.exec(String(f.job_link))![1], days: 7, request_id: f.id })}
                >
                  Pin this job (7 days)
                </button>
              )}
              <button disabled={busy === f.id} className={btn} onClick={() => act('featured', String(f.id), 'closed')}>Close</button>
            </div>
          </article>
        ))}
      </div>

      <h2 className="mt-8 font-bold uppercase tracking-wide">Featured pins ({q?.pins.length ?? '…'} active)</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Pin only after payment is confirmed. The job id or venue slug must exist on the site. Pins end by themselves.
      </p>
      <form
        className="mt-2 flex flex-wrap items-end gap-2 rounded-lg border border-line bg-surface p-3 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          void pinAct({ action: 'add', kind: pin.kind, ref: pin.ref.trim(), days: Number(pin.days) });
        }}
      >
        <label className="font-bold">Kind
          <select value={pin.kind} onChange={(e) => setPin({ ...pin, kind: e.target.value })} className="mt-1 block h-11 rounded-md border border-line-strong bg-surface px-2 font-normal">
            <option value="job">job</option>
            <option value="venue">venue</option>
          </select>
        </label>
        <label className="min-w-40 flex-1 font-bold">Job id or venue slug
          <input value={pin.ref} onChange={(e) => setPin({ ...pin, ref: e.target.value })} className="mt-1 block h-11 w-full rounded-md border border-line-strong bg-surface px-2 font-normal" />
        </label>
        <label className="font-bold">Days
          <input type="number" min={1} max={30} value={pin.days} onChange={(e) => setPin({ ...pin, days: e.target.value })} className="mt-1 block h-11 w-20 rounded-md border border-line-strong bg-surface px-2 font-normal" />
        </label>
        <button className={`${btn} bg-success-soft`}>Pin</button>
      </form>
      {pinMsg && <p role="status" className="mt-2 text-sm">{pinMsg}</p>}
      <div className="mt-2 space-y-2">
        {q?.pins.map((p) => (
          <div key={String(p.id)} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface p-3 text-sm">
            <span><span className="font-bold">{p.kind}</span> · {p.label} · ends {p.expires_at}</span>
            <button className={btn} onClick={() => pinAct({ action: 'remove', id: p.id })}>Unpin now</button>
          </div>
        ))}
        {q && q.pins.length === 0 && <p className="rounded-lg border border-line p-3">No active pins.</p>}
      </div>

      <h2 className="mt-8 font-bold uppercase tracking-wide">Where reviews came from (?from=)</h2>
      <p className="mt-1 text-sm text-ink-muted">
        {q && q.sources.length > 0
          ? q.sources.map((s) => `${s.source}: ${s.n} (${s.approved ?? 0} approved)`).join(' · ')
          : 'No reviews yet.'}
      </p>

      <h2 className="mt-8 font-bold uppercase tracking-wide">Reports &amp; takedown requests ({q?.reports.length ?? '…'})</h2>
      {q && q.reports.length === 0 && <p className="mt-2 rounded-lg border border-line p-3">Nothing open.</p>}
      <div className="mt-2 space-y-3">
        {q?.reports.map((p) => (
          <article key={String(p.id)} className="rounded-lg border border-line bg-surface p-3 text-sm">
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
