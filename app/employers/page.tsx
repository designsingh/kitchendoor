'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { roleLabels } from '@/lib/filters';
import { loadEmployerDraft, saveEmployerDraft } from '@/lib/demo-storage';

export default function EmployersPage() {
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
  }, []);

  function saveDraft(e: React.FormEvent) {
    e.preventDefault();
    saveEmployerDraft({
      ...draft,
      updatedAt: new Date().toISOString(),
    });
    setSavedNote(true);
    setTimeout(() => setSavedNote(false), 2500);
  }

  const inputClass =
    'mt-1.5 h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-door';

  return (
    <SiteShell>
      <div className="border-b border-line bg-gradient-to-b from-door-soft/80 to-cream">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-door">
            For employers
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl text-ink sm:text-5xl">
            Post jobs workers can trust.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">
            Free Ontario-aware posting builder with pay ranges, tip policy, and AI-use disclosure —
            plus a Featured boost when you need to fill a shift fast.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-3xl text-ink">Free posting builder</h2>
            <span className="rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
              Always free
            </span>
          </div>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Guided fields so your listing is transparent on pay and tips — the intel hospitality
            workers actually search for.
          </p>
          <p className="mt-3 rounded-lg bg-warning-soft px-3 py-2 text-xs font-medium text-warning inline-block">
            Demo: not saved to a server — localStorage only.
          </p>

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <ul className="space-y-3 text-sm text-ink-soft">
              {[
                'Pay range (hourly or salary) — Ontario minimum wage $17.95/hr',
                'Tip policy: tip-out %, tip pool, whether tips are withheld',
                'AI-use statement for hiring (Bill 149-style disclosure)',
                'Vacancy confirmation (real opening, not a résumé bank)',
                'Shift meal, scheduling notice, and employment type',
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-0.5 text-success" aria-hidden>
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-xl border border-warning/30 bg-warning-soft/60 p-5">
              <h3 className="text-sm font-semibold text-warning">Ontario 2026 pay transparency</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Ontario’s pay-transparency rules for job postings apply to{' '}
                <strong className="text-ink">employers with 25 or more employees</strong>. Expected
                compensation ranges must be shown;{' '}
                <strong className="text-ink">tips are excluded from the pay range</strong>. Kitchen
                Door still encourages every venue — including smaller ones — to disclose wages and
                tip policy. Current Ontario general minimum wage is{' '}
                <span className="font-mono font-semibold text-ink">$17.95/hr</span>.
              </p>
            </div>
          </div>

          {!showBuilder ? (
            <button
              type="button"
              onClick={() => setShowBuilder(true)}
              className="mt-8 inline-flex h-12 items-center rounded-xl bg-door px-6 text-sm font-semibold text-white shadow-door hover:bg-door-hover"
            >
              Create free job posting
            </button>
          ) : (
            <form onSubmit={saveDraft} className="mt-8 space-y-4 rounded-xl border border-line bg-surface-2 p-5">
              <h3 className="font-display text-xl text-ink">Draft posting</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="title" className="text-sm font-medium text-ink-soft">
                    Job title
                  </label>
                  <input
                    id="title"
                    required
                    className={inputClass}
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="role" className="text-sm font-medium text-ink-soft">
                    Role
                  </label>
                  <select
                    id="role"
                    required
                    className={inputClass}
                    value={draft.role}
                    onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  >
                    <option value="">Select role</option>
                    {Object.entries(roleLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="payMin" className="text-sm font-medium text-ink-soft">
                    Pay min ($/hr)
                  </label>
                  <input
                    id="payMin"
                    required
                    type="number"
                    step="0.01"
                    min="17.95"
                    className={inputClass}
                    value={draft.payMin}
                    onChange={(e) => setDraft({ ...draft, payMin: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="payMax" className="text-sm font-medium text-ink-soft">
                    Pay max ($/hr)
                  </label>
                  <input
                    id="payMax"
                    required
                    type="number"
                    step="0.01"
                    min="17.95"
                    className={inputClass}
                    value={draft.payMax}
                    onChange={(e) => setDraft({ ...draft, payMax: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="tipPolicy" className="text-sm font-medium text-ink-soft">
                  Tip policy
                </label>
                <input
                  id="tipPolicy"
                  className={inputClass}
                  placeholder="e.g. 100% kept by servers; tip-out 2% of sales"
                  value={draft.tipPolicy}
                  onChange={(e) => setDraft({ ...draft, tipPolicy: e.target.value })}
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-ink-soft">
                <input
                  type="checkbox"
                  checked={draft.usesAi}
                  onChange={(e) => setDraft({ ...draft, usesAi: e.target.checked })}
                />
                We use AI in hiring decisions (disclosure will appear on the posting)
              </label>
              <label className="flex items-center gap-2 text-sm text-ink-soft">
                <input
                  type="checkbox"
                  checked={draft.isVacancy}
                  onChange={(e) => setDraft({ ...draft, isVacancy: e.target.checked })}
                />
                This is an actual vacancy
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="h-11 rounded-lg bg-door px-5 text-sm font-semibold text-white hover:bg-door-hover"
                >
                  Save draft locally
                </button>
                <button
                  type="button"
                  onClick={() => setShowBuilder(false)}
                  className="h-11 rounded-lg border border-line px-5 text-sm font-medium text-ink-soft"
                >
                  Close
                </button>
                {savedNote && (
                  <span className="text-sm font-medium text-success" role="status">
                    Draft saved in this browser. Demo: not saved to a server.
                  </span>
                )}
              </div>
            </form>
          )}
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
            <h2 className="font-display text-3xl text-ink">Featured listing</h2>
            <p className="mt-3 text-ink-soft">
              Optional paid boost when you need top placement. No payment processing in this demo.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ink-soft">
              {[
                'Top placement above standard listings for 7 days',
                'Featured badge on the job card',
                'Venue spotlight on the homepage intel strip',
                'View analytics (placeholder in demo)',
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-door" aria-hidden>
                    ★
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border-2 border-door bg-gradient-to-br from-door-soft to-surface p-6 shadow-door sm:p-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-door">
                Featured tier
              </p>
              <p className="mt-3 font-display text-5xl text-ink">
                $49
                <span className="ml-2 font-ui text-lg font-medium text-ink-muted">/ 7 days</span>
              </p>
              <p className="mt-2 text-sm text-ink-muted">Per featured listing. Cancel anytime.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                alert('Demo: not saved — payment is not wired. No charges will be made.')
              }
              className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-xl bg-door text-sm font-semibold text-white hover:bg-door-hover"
            >
              Upgrade to Featured
            </button>
            <p className="mt-3 text-center text-xs text-ink-muted">
              Demo: not saved — no payment processing
            </p>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-3xl text-ink">FAQ</h2>
          <div className="mt-6 space-y-4">
            {[
              {
                q: 'Do I need to disclose tip pools?',
                a: 'Not always legally required, but tip-out %, pool rules, and whether tips are withheld are exactly what Kitchen Door workers filter for.',
              },
              {
                q: 'Who must show a pay range under Ontario 2026 rules?',
                a: 'Employers with 25 or more employees. Tips are excluded from the stated pay range. Minimum wage is $17.95/hr.',
              },
              {
                q: 'What if we use AI to screen résumés?',
                a: 'Use the builder’s AI-use checkbox so the posting includes a clear disclosure statement.',
              },
            ].map((item) => (
              <div key={item.q} className="rounded-xl border border-line bg-surface p-5">
                <h3 className="font-semibold text-ink">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-10 text-center text-sm text-ink-muted">
          <Link href="/fraud-policy/" className="font-semibold text-door">
            Fraud policy
          </Link>
        </p>
      </div>
    </SiteShell>
  );
}
