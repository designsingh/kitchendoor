'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { roleLabels } from '@/lib/filters';
import { loadEmployerDraft, saveEmployerDraft } from '@/lib/demo-storage';
import { submitFeatured, useReviewsLive } from '@/lib/reviews-api';

const EMAIL_RE = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/;

type FeaturedForm = {
  business_name: string;
  contact_name: string;
  contact_email: string;
  phone: string;
  job_title: string;
  role: string;
  job_link: string;
  notes: string;
};
const emptyFeatured: FeaturedForm = {
  business_name: '',
  contact_name: '',
  contact_email: '',
  phone: '',
  job_title: '',
  role: '',
  job_link: '',
  notes: '',
};

const input = 'mt-1 h-12 w-full rounded-md border border-line-strong bg-surface px-3 text-base text-ink';
const label = 'block text-sm font-bold';

export function EmployersClient() {
  const live = useReviewsLive();
  const honey = useRef<HTMLInputElement>(null);
  const [f, setF] = useState<FeaturedForm>(emptyFeatured);
  const [errs, setErrs] = useState<Partial<Record<keyof FeaturedForm, string>>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [serverErr, setServerErr] = useState('');

  const [showBuilder, setShowBuilder] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const [draft, setDraft] = useState({
    title: '',
    role: '',
    payMin: '17.95',
    payMax: '',
    tipPolicy: '',
    usesAi: false,
    isVacancy: true,
  });

  useEffect(() => {
    // restore a locally saved draft after hydration
    void Promise.resolve().then(() => {
      const existing = loadEmployerDraft();
      if (existing) {
        setDraft({
          title: existing.title,
          role: existing.role,
          payMin: existing.payMin,
          payMax: existing.payMax,
          tipPolicy: existing.tipPolicy,
          usesAi: existing.usesAi,
          isVacancy: existing.isVacancy,
        });
      }
    });
  }, []);

  function validate(): Partial<Record<keyof FeaturedForm, string>> {
    const e: Partial<Record<keyof FeaturedForm, string>> = {};
    if (f.business_name.trim().length < 2) e.business_name = 'Business or venue name is required.';
    if (f.contact_name.trim().length < 2) e.contact_name = 'Contact name is required.';
    if (!EMAIL_RE.test(f.contact_email.trim())) e.contact_email = 'Enter a valid email address.';
    if (f.job_title.trim().length < 2) e.job_title = 'Job title is required.';
    if (!f.role) e.role = 'Pick a role.';
    if (f.job_link.trim() && !/^https?:\/\//i.test(f.job_link.trim())) e.job_link = 'Link must start with http:// or https://';
    return e;
  }

  async function onFeatured(e: React.FormEvent) {
    e.preventDefault();
    setServerErr('');
    const v = validate();
    setErrs(v);
    if (Object.keys(v).length || live !== 'live') return;
    setState('sending');
    const t = (s: string) => s.trim() || undefined;
    const r = await submitFeatured({
      business_name: f.business_name.trim(),
      contact_name: f.contact_name.trim(),
      contact_email: f.contact_email.trim(),
      phone: t(f.phone),
      job_title: f.job_title.trim(),
      role: f.role,
      job_link: t(f.job_link),
      notes: t(f.notes),
      botcheck: Boolean(honey.current?.checked),
    });
    if (r.ok) setState('sent');
    else {
      setServerErr(r.error);
      setState('error');
    }
  }

  function saveDraft(e: React.FormEvent) {
    e.preventDefault();
    saveEmployerDraft({ ...draft, updatedAt: new Date().toISOString() });
    setSavedNote(true);
    setTimeout(() => setSavedNote(false), 2500);
  }

  const err = (k: keyof FeaturedForm) =>
    errs[k] ? (
      <span role="alert" className="mt-1 block text-sm font-bold text-danger">
        {errs[k]}
      </span>
    ) : null;

  return (
    <SiteShell>
      <div className="border-b border-line">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="eyebrow text-door">for owners &amp; managers</p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl">Hiring? Get your job seen.</h1>
          <p className="mt-3 max-w-2xl text-lg">
            Post free with clear pay and tips (workers look for that first), or ask for a Featured
            spot when you need to fill a shift fast.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-10 px-4 py-8 sm:px-6">
        {/* Featured request */}
        <section id="featured" aria-labelledby="feat-h">
          <h2 id="feat-h" className="font-display text-3xl">
            Featured listing: $49 CAD / 7 days
          </h2>
          <p className="mt-2">
            We set this up by hand for now: for 7 days your job is pinned to the top of the jobs
            list with a &quot;Featured&quot; badge. Ask below, and we&apos;ll follow up with a $49
            CAD payment link or invoice. <strong>Nothing is charged on this site.</strong>
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            <li>We can only feature a job that is already on 86list. Listings come from public postings (Job Bank and employer careers pages), and we never make up or write a posting for you.</li>
            <li>Featuring changes where your job sits, not what it says: the pay, the apply link and the source stay as posted, and it is not endorsed or verified by us.</li>
            <li>The Featured spot starts once we&apos;ve confirmed payment and set it up (a person does this), and ends by itself after 7 days.</li>
            <li>It does not affect reviews of your place in any way.</li>
          </ul>

          {live === 'checking' ? (
            <p className="mt-4 text-ink-muted" role="status">Checking the line…</p>
          ) : live !== 'live' ? (
            <div className="mt-4 rounded-lg border border-line bg-surface p-4" role="status">
              <p className="font-bold">Featured requests are opening soon.</p>
              <p className="mt-1 text-sm">
                This version of the site can&apos;t take requests yet, so there&apos;s nothing to
                send and nothing is saved.
              </p>
            </div>
          ) : state === 'sent' ? (
            <div className="ticket mt-4 p-5" role="status">
              <p className="font-display text-2xl text-door">order up!</p>
              <h3 className="font-display text-2xl">Heard, chef. Request received.</h3>
              <p className="mt-2">
                Thanks. We&apos;ll follow up by email with a $49 CAD payment link or invoice.
                Nothing has been charged. Once it&apos;s paid, we set up your Featured spot.
              </p>
            </div>
          ) : (
            <form onSubmit={onFeatured} noValidate className="ticket mt-4">
              <div className="border-b border-line bg-surface-2 px-4 py-3 text-sm font-bold uppercase tracking-wide">
                Featured request · $49 CAD · 7 days
              </div>
              <div className="space-y-4 px-4 py-5 sm:px-6">
                <div>
                  <label htmlFor="fb" className={label}>Business / venue name <span className="text-door">*</span></label>
                  <input id="fb" className={input} value={f.business_name} maxLength={100} onChange={(e) => setF({ ...f, business_name: e.target.value })} />
                  {err('business_name')}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fc" className={label}>Your name <span className="text-door">*</span></label>
                    <input id="fc" className={input} value={f.contact_name} maxLength={80} autoComplete="name" onChange={(e) => setF({ ...f, contact_name: e.target.value })} />
                    {err('contact_name')}
                  </div>
                  <div>
                    <label htmlFor="fe" className={label}>Email <span className="text-door">*</span></label>
                    <input id="fe" type="email" className={input} value={f.contact_email} maxLength={120} autoComplete="email" onChange={(e) => setF({ ...f, contact_email: e.target.value })} />
                    {err('contact_email')}
                  </div>
                </div>
                <div>
                  <label htmlFor="fp" className={label}>Phone (optional)</label>
                  <input id="fp" type="tel" className={input} value={f.phone} maxLength={40} autoComplete="tel" onChange={(e) => setF({ ...f, phone: e.target.value })} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fj" className={label}>Job title <span className="text-door">*</span></label>
                    <input id="fj" className={input} value={f.job_title} maxLength={100} onChange={(e) => setF({ ...f, job_title: e.target.value })} />
                    {err('job_title')}
                  </div>
                  <div>
                    <label htmlFor="fr" className={label}>Role <span className="text-door">*</span></label>
                    <select id="fr" className={input} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
                      <option value="">Pick one</option>
                      {Object.entries(roleLabels).map(([k, l]) => (
                        <option key={k} value={k}>{l}</option>
                      ))}
                    </select>
                    {err('role')}
                  </div>
                </div>
                <div>
                  <label htmlFor="fl" className={label}>Link to the posting (optional)</label>
                  <input id="fl" type="url" className={input} value={f.job_link} maxLength={300} placeholder="https://" onChange={(e) => setF({ ...f, job_link: e.target.value })} />
                  {err('job_link')}
                </div>
                <div>
                  <label htmlFor="fn" className={label}>Anything else? (optional)</label>
                  <textarea id="fn" rows={3} maxLength={1000} className="mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-base" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
                </div>
                <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>Leave this empty <input ref={honey} type="checkbox" tabIndex={-1} autoComplete="off" /></label>
                </div>
                {state === 'error' && (
                  <p role="alert" className="rounded-md border border-danger bg-danger-soft px-3 py-2 text-sm font-bold text-danger">
                    {serverErr} Your answers are still here.
                  </p>
                )}
                <button type="submit" disabled={state === 'sending'} className="tap w-full rounded-md border border-door bg-door px-6 py-3 text-lg font-bold text-white hover:bg-door-hover disabled:opacity-60 sm:w-auto">
                  {state === 'sending' ? 'Sending…' : 'Request a Featured spot'}
                </button>
                <p className="text-xs text-ink-muted">
                  We use your contact details only to reply to this request. Asking costs nothing and
                  doesn&apos;t commit you. Details and how to ask us to delete them: <Link href="/privacy/">privacy page</Link>.
                </p>
              </div>
            </form>
          )}
        </section>

        {/* Free builder */}
        <section aria-labelledby="free-h" className="border-t border-line pt-8">
          <h2 id="free-h" className="font-display text-3xl">Free posting builder</h2>
          <p className="mt-2">
            Guided fields so your listing is clear on pay and tips, the stuff workers actually
            look for.
          </p>
          <p className="mark-hl mt-2 inline-block text-sm font-bold">
            Draft tool only: it saves in your browser, not on our server, and does not publish a job.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              'Pay range (hourly or salary). Ontario minimum wage is $17.95/hr',
              'Tip policy: tip-out %, tip pool, whether tips are withheld',
              'AI-use statement for hiring, if you use AI in hiring decisions',
              'Vacancy confirmation (a real opening, not a résumé bank)',
            ].map((item) => (
              <li key={item} className="flex gap-2"><span aria-hidden>✓</span><span>{item}</span></li>
            ))}
          </ul>
          <div className="mt-4 rounded-lg border border-line bg-surface p-4 text-sm">
            <p className="font-bold">Ontario pay transparency</p>
            <p className="mt-1">
              Ontario&apos;s pay-transparency rules for job postings apply to employers with 25 or
              more employees. Expected pay ranges must be shown, and tips are excluded from the
              range. We encourage every venue, small ones too, to share wages and tip policy.
              General minimum wage is $17.95/hr.
            </p>
          </div>

          {!showBuilder ? (
            <button type="button" onClick={() => setShowBuilder(true)} className="tap mt-5 rounded-md border border-line-strong bg-surface px-5 font-bold hover:bg-door-soft">
              Open the draft builder
            </button>
          ) : (
            <form onSubmit={saveDraft} className="ticket mt-5 space-y-4 p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="title" className={label}>Job title</label>
                  <input id="title" required className={input} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="role" className={label}>Role</label>
                  <select id="role" required className={input} value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })}>
                    <option value="">Select role</option>
                    {Object.entries(roleLabels).map(([k, l]) => (
                      <option key={k} value={k}>{l}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="payMin" className={label}>Pay min ($/hr)</label>
                  <input id="payMin" required type="number" step="0.01" min="17.95" className={input} value={draft.payMin} onChange={(e) => setDraft({ ...draft, payMin: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="payMax" className={label}>Pay max ($/hr)</label>
                  <input id="payMax" required type="number" step="0.01" min="17.95" className={input} value={draft.payMax} onChange={(e) => setDraft({ ...draft, payMax: e.target.value })} />
                </div>
              </div>
              <div>
                <label htmlFor="tipPolicy" className={label}>Tip policy</label>
                <input id="tipPolicy" className={input} placeholder="e.g. 100% kept by servers; tip-out 2% of sales" value={draft.tipPolicy} onChange={(e) => setDraft({ ...draft, tipPolicy: e.target.value })} />
              </div>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#16130E]" checked={draft.usesAi} onChange={(e) => setDraft({ ...draft, usesAi: e.target.checked })} />
                We use AI in hiring decisions (disclosure goes on the posting)
              </label>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#16130E]" checked={draft.isVacancy} onChange={(e) => setDraft({ ...draft, isVacancy: e.target.checked })} />
                This is an actual vacancy
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <button type="submit" className="tap rounded-md border border-door bg-door px-5 font-bold text-white">Save draft in this browser</button>
                <button type="button" onClick={() => setShowBuilder(false)} className="tap rounded-md border border-line-strong bg-surface px-5 font-bold">Close</button>
                {savedNote && <span className="text-sm font-bold" role="status">Saved in this browser only.</span>}
              </div>
            </form>
          )}
        </section>

        <section aria-labelledby="faq-h" className="border-t border-line pt-8">
          <h2 id="faq-h" className="font-display text-3xl">FAQ</h2>
          <dl className="mt-4 space-y-4">
            {[
              ['Do I need to disclose tip pools?', 'Not always legally required, but tip-out %, pool rules and whether tips are withheld are exactly what workers filter for.'],
              ['Who must show a pay range under Ontario rules?', 'Employers with 25 or more employees. Tips are excluded from the stated range. Minimum wage is $17.95/hr.'],
              ['What if we use AI to screen résumés?', 'Tick the AI-use box in the builder so the posting carries a clear disclosure.'],
              ['My job isn\'t on 86list. Can I still be featured?', 'Not yet. We only feature postings that already appear on the site from a public source, and we never publish text we wrote for you. Post it on Job Bank first; it shows up after our next sync.'],
              ['Can I reply to a review of my place?', 'Not on the site yet: there are no owner replies. If a review breaks the house rules (names someone, states something false, wrong place), use the report form on the house rules page and a person will read it and take the review down if it breaks a rule.'],
            ].map(([q, a]) => (
              <div key={q} className="rounded-lg border border-line bg-surface p-4">
                <dt className="font-bold">{q}</dt>
                <dd className="mt-1 text-sm">{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="text-center text-sm">
          <Link href="/house-rules/">House rules</Link> · <Link href="/fraud-policy/">Fraud policy</Link> · <Link href="/privacy/">Privacy</Link>
        </p>
      </div>
    </SiteShell>
  );
}
