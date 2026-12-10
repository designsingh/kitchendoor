'use client';

import { useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  againOptions,
  detailQuestions,
  emptyDraft,
  missingRequired,
  payProblems,
  PAY_LIMITS,
  ratedQuestions,
  reviewRoles,
  ReviewDraft,
  TEXT_MAX,
  tipBasisOptions,
  whenOptions,
  ynuOptions,
} from '@/lib/reviews';
import { submitReview, useReviewsLive } from '@/lib/reviews-api';
import { ShareReceipt } from '@/components/ShareReceipt';
import { ReviewRole, WorkAgain } from '@/lib/types';

export type TicketVenue = {
  id: string | null;
  name: string;
  area: string;
  isNew: boolean;
};

/** One big square tap target, native radio underneath (keyboard + screen reader for free). */
function Choice({
  name,
  value,
  checked,
  onChange,
  children,
  className = '',
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`relative block cursor-pointer ${className}`}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        className="tap flex h-full w-full select-none items-center justify-center rounded-md border border-line-strong bg-surface px-3 py-2 text-center text-sm font-medium text-ink no-underline peer-checked:border-door peer-checked:bg-door peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-door"
      >
        {children}
      </span>
    </label>
  );
}

/** Radios can't be un-ticked, so each optional row gets a small "clear" to go back to skipped. */
function ClearButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mt-1 text-xs text-ink-muted underline">
      Clear (skip this one)
    </button>
  );
}

function Q({ n, children, required }: { n: number; children: React.ReactNode; required?: boolean }) {
  return (
    <legend className="mb-2 text-base font-bold text-ink">
      <span className="mr-2 font-normal text-ink-muted">{n}.</span>
      {children}
      {required ? (
        <span className="ml-1 text-door" aria-label="required" title="required">
          *
        </span>
      ) : (
        <span className="ml-2 text-xs font-normal text-ink-muted">(skip if n/a)</span>
      )}
    </legend>
  );
}

export function ReviewTicket({
  venue,
  onChangePlace,
  headingId,
}: {
  venue: TicketVenue;
  onChangePlace?: () => void;
  headingId?: string;
}) {
  const uid = useId();
  const [d, setD] = useState<ReviewDraft>({
    ...emptyDraft,
    venueId: venue.id,
    venueName: venue.name,
    venueArea: venue.area,
    isNewVenue: venue.isNew,
  });
  const [own, setOwn] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [tried, setTried] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const live = useReviewsLive();
  const honey = useRef<HTMLInputElement>(null);

  const payBad = payProblems(d);
  const missing = [...missingRequired(d, own), ...payBad.map((p) => `a valid ${p}`)];
  const set = <K extends keyof ReviewDraft>(k: K, v: ReviewDraft[K]) =>
    setD((prev) => ({ ...prev, [k]: v }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (missing.length > 0 || live !== 'live') return;
    setState('sending');
    const res = await submitReview(d, Boolean(honey.current?.checked));
    if (res.ok) setState('sent');
    else {
      setErrMsg(res.error);
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className="ticket p-6 sm:p-8" role="status">
        <p className="font-display text-2xl text-door">order up!</p>
        <h3 className="mt-1 font-display text-3xl">Heard, chef. Your ticket&apos;s in.</h3>
        <p className="mt-3 max-w-prose">
          Thanks. A person reads every review before it goes on the wall, so it won&apos;t show up
          instantly. We never edit your words: a review either goes up as written or it
          doesn&apos;t (see the{' '}
          <Link href="/house-rules/" className="font-semibold">
            house rules
          </Link>
          ).
        </p>
        <p className="mt-4">
          See what people in your role get paid on the <Link href="/pay/" className="font-semibold">pay by role</Link> page.
        </p>
        <p className="mt-4">
          Know someone who worked there too?{' '}
          <span className="mark-hl">Send them this site. More tickets = more truth.</span>
        </p>
        <ShareReceipt venueId={d.isNewVenue ? null : d.venueId} venueName={d.venueName} />
        {onChangePlace && (
          <button
            type="button"
            onClick={onChangePlace}
            className="tap mt-6 rounded-md border border-line-strong bg-surface px-4 font-bold hover:bg-door-soft"
          >
            Rate another place
          </button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="ticket" aria-labelledby={headingId ?? `${uid}-h`}>
      {/* ticket header */}
      <div className="border-b border-line bg-surface-2 px-4 py-3 text-sm sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="font-bold uppercase tracking-wide">Order ticket · 60 sec</p>
          <p className="text-ink-muted">Server: nobody (anonymous)</p>
        </div>
        <h3
          id={headingId ?? `${uid}-h`}
          className="mt-2 font-display text-2xl leading-tight sm:text-3xl"
        >
          Table: {d.venueName}
        </h3>
        <p className="text-ink-muted">
          {d.venueArea}
          {d.isNewVenue && ' · not on our list yet (we check new places exist before they go up)'}
        </p>
        {onChangePlace && (
          <button
            type="button"
            onClick={onChangePlace}
            className="tap -ml-1 mt-1 px-1 text-sm underline underline-offset-4 hover:text-door"
          >
            Wrong place? Pick another
          </button>
        )}
      </div>

      <div className="space-y-7 px-4 py-6 sm:px-6">
        <p className="text-sm text-ink-muted">
          <span className="text-door">*</span> = needed. Everything else, skip it. Tap, don&apos;t type.
        </p>

        {/* 1 role */}
        <fieldset>
          <Q n={1} required>
            What was your job there?
          </Q>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {reviewRoles.map((r) => (
              <Choice
                key={r.value}
                name={`${uid}-role`}
                value={r.value}
                checked={d.role === r.value}
                onChange={() => set('role', r.value as ReviewRole)}
              >
                {r.label}
              </Choice>
            ))}
          </div>
        </fieldset>

        {/* 2 when */}
        <fieldset>
          <Q n={2}>When?</Q>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {whenOptions.map((w) => (
              <Choice
                key={w.value}
                name={`${uid}-when`}
                value={w.value}
                checked={d.when === w.value}
                onChange={() => set('when', w.value)}
              >
                {w.label}
              </Choice>
            ))}
          </div>
        </fieldset>

        {/* 3 overall */}
        <fieldset>
          <Q n={3} required>
            Overall: how was it, honestly?
          </Q>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <Choice
                key={n}
                name={`${uid}-overall`}
                value={String(n)}
                checked={d.overall === n}
                onChange={() => set('overall', n)}
                className="[&>span]:h-14 [&>span]:text-xl"
              >
                <span aria-hidden className="font-mono">{n}★</span>
                <span className="sr-only">{n} out of 5</span>
              </Choice>
            ))}
          </div>
          <p className="mt-1 flex justify-between text-xs text-ink-muted">
            <span>86 it. Run.</span>
            <span>Best job I&apos;ve had</span>
          </p>
        </fieldset>

        {/* 4-8 rated rows */}
        {ratedQuestions.map((rq, i) => (
          <fieldset key={rq.key}>
            <Q n={4 + i}>{rq.q}</Q>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <Choice
                  key={n}
                  name={`${uid}-${rq.key}`}
                  value={String(n)}
                  checked={d[rq.key] === n}
                  onChange={() => set(rq.key, n as never)}
                >
                  <span className="font-mono">{n}</span>
                </Choice>
              ))}
            </div>
            <p className="mt-1 flex justify-between text-xs text-ink-muted">
              <span>1 = {rq.low}</span>
              <span>5 = {rq.high}</span>
            </p>
            {rq.allowNone && (
              <div className="mt-2 max-w-[14rem]">
                <Choice
                  name={`${uid}-${rq.key}`}
                  value="none"
                  checked={d.tips === 'none'}
                  onChange={() => set('tips', 'none')}
                >
                  {rq.allowNone}
                </Choice>
              </div>
            )}
          </fieldset>
        ))}

        {/* 9 pay (optional, aggregate-only) */}
        <fieldset>
          <Q n={9}>What did the job pay? Only if you want to.</Q>
          <p className="mb-3 text-sm text-ink-muted">
            Real numbers are the most useful thing on this site. They are never shown next to your
            review; only <Link href="/pay/">the median by role</Link>, and only once at least 5 people
            have shared. Skip any box you don&apos;t want to fill.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-bold">
              Base hourly wage (CAD, before tips)
              <input
                inputMode="decimal"
                type="number"
                min={PAY_LIMITS.wageMin}
                max={PAY_LIMITS.wageMax}
                step="0.25"
                value={d.wage}
                onChange={(e) => set('wage', e.target.value)}
                placeholder="e.g. 17.60"
                className="mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-3 text-base font-normal text-ink placeholder:text-ink-muted"
              />
            </label>
            <label className="block text-sm font-bold">
              Average tips per shift (CAD, after tip-out)
              <input
                inputMode="decimal"
                type="number"
                min={0}
                max={PAY_LIMITS.tipsMax}
                step="1"
                value={d.tipsShift}
                onChange={(e) => set('tipsShift', e.target.value)}
                placeholder="e.g. 85"
                className="mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-3 text-base font-normal text-ink placeholder:text-ink-muted"
              />
            </label>
            <label className="block text-sm font-bold">
              Tip-out / tip pool (% of your tips you hand over)
              <input
                inputMode="decimal"
                type="number"
                min={0}
                max={PAY_LIMITS.tipoutMax}
                step="0.5"
                value={d.tipout}
                onChange={(e) => set('tipout', e.target.value)}
                placeholder="e.g. 3"
                className="mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-3 text-base font-normal text-ink placeholder:text-ink-muted"
              />
            </label>
            <label className="block text-sm font-bold">
              Roughly what year did you work there?
              <input
                inputMode="numeric"
                type="number"
                min={PAY_LIMITS.yearMin}
                max={new Date().getFullYear()}
                step="1"
                value={d.year}
                onChange={(e) => set('year', e.target.value)}
                placeholder={String(new Date().getFullYear())}
                className="mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-3 text-base font-normal text-ink placeholder:text-ink-muted"
              />
            </label>
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            If you were the only person in your role there, think twice before sharing pay: a small
            group can be worked out from a number.
          </p>
        </fieldset>

        {/* optional: tips and pay details (one tap each, skip freely) */}
        <fieldset className="rounded-lg border border-line bg-surface-2/40 p-3 sm:p-4">
          <legend className="px-1 text-base font-bold text-ink">
            Tips and pay details
            <span className="ml-2 text-xs font-normal text-ink-muted">(optional: skip any or all)</span>
          </legend>
          <p className="mb-3 text-sm text-ink-muted">
            One tap each, and only if you know. Nothing here is shown next to your review; the site only says things like
            &quot;4 of 6 reviewers say…&quot;, and only once at least 5 people have answered.
          </p>
          <div className="space-y-4">
            <div role="group" aria-labelledby={`${uid}-tb`}>
              <p id={`${uid}-tb`} className="mb-1 text-sm font-bold">Is tip-out worked out on your sales, or on the tips you got?</p>
              <div className="grid grid-cols-3 gap-2">
                {tipBasisOptions.map((o) => (
                  <Choice key={o.value} name={`${uid}-tipbasis`} value={o.value} checked={d.tipBasis === o.value} onChange={() => set('tipBasis', o.value)}>
                    {o.label}
                  </Choice>
                ))}
              </div>
              {d.tipBasis && <ClearButton onClick={() => set('tipBasis', '')} />}
            </div>
            {detailQuestions.map((dq) => (
              <div key={dq.key} role="group" aria-labelledby={`${uid}-${dq.key}`}>
                <p id={`${uid}-${dq.key}`} className="mb-1 text-sm font-bold">{dq.q}</p>
                <div className="grid grid-cols-3 gap-2">
                  {ynuOptions.map((o) => (
                    <Choice key={o.value} name={`${uid}-${dq.key}`} value={o.value} checked={d[dq.key] === o.value} onChange={() => set(dq.key, o.value)}>
                      {o.label}
                    </Choice>
                  ))}
                </div>
                {d[dq.key] && <ClearButton onClick={() => set(dq.key, '')} />}
                {dq.key === 'trialShift' && d.trialShift === 'yes' && (
                  <label className="mt-2 block text-sm font-bold sm:max-w-[16rem]">
                    Roughly how many hours was it? (optional)
                    <input
                      inputMode="decimal"
                      type="number"
                      min={PAY_LIMITS.trialHoursMin}
                      max={PAY_LIMITS.trialHoursMax}
                      step="0.5"
                      value={d.trialHours}
                      onChange={(e) => set('trialHours', e.target.value)}
                      placeholder="e.g. 4"
                      className="mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-3 text-base font-normal text-ink placeholder:text-ink-muted"
                    />
                  </label>
                )}
              </div>
            ))}
          </div>
        </fieldset>

        {/* 10 again */}
        <fieldset>
          <Q n={10} required>
            Would you work there again?
          </Q>
          <div className="grid grid-cols-3 gap-2">
            {againOptions.map((o) => (
              <Choice
                key={o.value}
                name={`${uid}-again`}
                value={o.value}
                checked={d.again === o.value}
                onChange={() => set('again', o.value as WorkAgain)}
              >
                {o.label}
              </Choice>
            ))}
          </div>
        </fieldset>

        {/* 11 text */}
        <div>
          <label htmlFor={`${uid}-text`} className="mb-2 block text-base font-bold">
            <span className="mr-2 font-normal text-ink-muted">11.</span>
            One thing the next person should know
            <span className="ml-2 text-xs font-normal text-ink-muted">(optional)</span>
          </label>
          <textarea
            id={`${uid}-text`}
            rows={4}
            maxLength={TEXT_MAX}
            value={d.text}
            onChange={(e) => set('text', e.target.value)}
            placeholder={'What happened, not what you think of someone.\nSay "the GM", not their name.'}
            className="w-full rounded-md border border-line-strong bg-surface px-3 py-3 text-base text-ink placeholder:text-ink-muted"
            aria-describedby={`${uid}-text-help`}
          />
          <p id={`${uid}-text-help`} className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-ink-muted">
            <span>
              No coworker or manager names, no phone numbers, no links.{' '}
              <Link href="/house-rules/">House rules</Link>
            </span>
            <span>
              {d.text.length}/{TEXT_MAX}
            </span>
          </p>
        </div>

        {/* honeypot: humans never see this */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Leave this empty
            <input ref={honey} type="checkbox" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {/* anonymity + own-experience */}
        <div className="rounded-lg border border-line bg-door-soft/50 p-4 text-sm">
          <p className="font-bold">Anonymous, for real.</p>
          <p className="mt-1">
            We don&apos;t ask for your name, email or an account, and we publish nothing but what
            is on this ticket (the month, never the exact time, and no IP). Nothing online is 100%, though: if
            you&apos;re the only dishwasher on Tuesdays, a detail in your text can give you away.
            Post from your own phone, not the restaurant wifi or the POS.
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={own}
            onChange={(e) => setOwn(e.target.checked)}
            className="mt-1 h-6 w-6 shrink-0 accent-[#16130E]"
          />
          <span>
            This is my own experience working at this place. Nobody paid me or told me what to
            write. <span className="text-door">*</span>
          </span>
        </label>

        {/* submit */}
        <div>
          {tried && missing.length > 0 && (
            <p role="alert" className="mb-3 rounded-md border border-danger bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
              Still need: {missing.join(', ')}.
            </p>
          )}
          {state === 'error' && (
            <p role="alert" className="mb-3 rounded-md border border-danger bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
              {errMsg} Don&apos;t sweat it, your answers are still on the ticket.
            </p>
          )}

          {live === 'live' ? (
            <button
              type="submit"
              disabled={state === 'sending'}
              className="tap w-full rounded-md border border-door bg-door px-6 py-3 text-lg font-bold text-white hover:bg-door-hover disabled:opacity-60 sm:w-auto"
            >
              {state === 'sending' ? 'Firing the ticket…' : 'Fire the ticket'}
            </button>
          ) : live === 'checking' ? (
            <p className="text-sm text-ink-muted" role="status">Checking the pass…</p>
          ) : (
            <>
              <button
                type="submit"
                aria-disabled="true"
                className="tap w-full cursor-not-allowed rounded-lg border border-line bg-surface-2 px-6 py-3 text-lg font-bold text-ink-muted sm:w-auto"
              >
                Reviews open soon
              </button>
              <p className="mt-2 text-sm" role="status">
                <span className="font-bold text-door">heads up:</span> reviews aren&apos;t
                open yet, so nothing you tick here is sent or saved. Have a look around; we&apos;ll
                flip the switch soon.
              </p>
            </>
          )}
          <p className="mt-3 text-xs text-ink-muted">
            Reviews are one person&apos;s experience, not verified facts. We read each one before it
            goes up, never edit the words, and take a review down if it breaks the{' '}
            <Link href="/house-rules/">house rules</Link>.
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            No account, no name, no email. What we do keep (and what we don&apos;t) is on the <Link href="/privacy/">privacy page</Link>.
          </p>
        </div>
      </div>
    </form>
  );
}
