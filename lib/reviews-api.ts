'use client';

import { useEffect, useState } from 'react';
import { API_BASE, REVIEWS_ENABLED } from './review-config';
import { Review } from './types';
import type { ReviewDraft } from './reviews';

export type LiveState = 'checking' | 'live' | 'off';

let healthPromise: Promise<boolean> | null = null;

function checkHealth(): Promise<boolean> {
  if (!REVIEWS_ENABLED) return Promise.resolve(false);
  if (!healthPromise) {
    healthPromise = fetch(`${API_BASE}/health`, { cache: 'no-store' })
      .then(async (r) => r.ok && ((await r.json()) as { reviews?: boolean }).reviews === true)
      .catch(() => false);
  }
  return healthPromise;
}

/** Is the review API reachable from this deploy? Reviews are live on 86list.ca, so the page starts in the open state (the
 *  static HTML must not claim "reviews aren't open yet") and only flips to 'off' if the health check fails. */
export function useReviewsLive(): LiveState {
  const [s, setS] = useState<LiveState>(REVIEWS_ENABLED ? 'live' : 'off');
  useEffect(() => {
    let alive = true;
    checkHealth().then((ok) => alive && setS(ok ? 'live' : 'off'));
    return () => {
      alive = false;
    };
  }, []);
  return s;
}

export type SubmitResult = { ok: true } | { ok: false; error: string };

const FROM_KEY = '86list.from';

function sanitizeFrom(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
}

/** Persist a campaign label for this tab. Use on CTA clicks so client navigations that drop ?from= still attribute the ticket. */
export function rememberFrom(label: string): void {
  if (typeof window === 'undefined') return;
  const clean = sanitizeFrom(label);
  if (!clean) return;
  try {
    sessionStorage.setItem(FROM_KEY, clean);
  } catch {
    /* private mode / blocked storage */
  }
}

/** Campaign label from ?from= (e.g. ?from=gbc). Remembered for this tab only, sent only as an aggregate source. */
export function getFrom(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const q = new URLSearchParams(window.location.search).get('from');
    if (q) sessionStorage.setItem(FROM_KEY, sanitizeFrom(q));
    return sessionStorage.getItem(FROM_KEY) || undefined;
  } catch {
    return undefined;
  }
}

export async function submitReview(d: ReviewDraft, honeypot: boolean): Promise<SubmitResult> {
  const payload = {
    venue_id: d.isNewVenue ? undefined : d.venueId,
    new_venue: d.isNewVenue ? { name: d.venueName, area: d.venueArea } : undefined,
    role: d.role,
    when: d.when || undefined,
    overall: d.overall,
    pay: d.pay || undefined,
    tips: d.tips || undefined,
    scheduling: d.scheduling || undefined,
    management: d.management || undefined,
    safety: d.safety || undefined,
    again: d.again,
    text: d.text.trim() || undefined,
    wage_hourly: d.wage.trim() || undefined,
    tips_per_shift: d.tipsShift.trim() || undefined,
    tipout_pct: d.tipout.trim() || undefined,
    tip_basis: d.tipBasis || undefined,
    mgr_tip_share: d.mgrShare || undefined,
    tip_breakdown: d.tipBreakdown || undefined,
    trial_shift: d.trialShift || undefined,
    trial_hours: d.trialShift === 'yes' ? d.trialHours.trim() || undefined : undefined,
    pay_on_time: d.payOnTime || undefined,
    worked_year: d.year.trim() || undefined,
    from: getFrom(),
    own_experience: true,
    botcheck: honeypot || undefined,
  };
  try {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (res.ok && body.ok) return { ok: true };
    return { ok: false, error: body.error || "That didn't go through. Try again." };
  } catch {
    return { ok: false, error: "That didn't go through (bad signal?). Your answers are still here: try again." };
  }
}

export type PublicReview = Review & { venueName?: string };
export type Board = { recent: PublicReview[]; total: number; places: number };

/** Approved reviews only; null if the API isn't there. */
export function useApprovedReviews(venueId: string): PublicReview[] | null {
  const [r, setR] = useState<PublicReview[] | null>(null);
  useEffect(() => {
    let alive = true;
    checkHealth().then(async (ok) => {
      if (!ok) return;
      try {
        const res = await fetch(`${API_BASE}/reviews?venue=${encodeURIComponent(venueId)}`, { cache: 'no-store' });
        const b = (await res.json()) as { ok: boolean; reviews: PublicReview[] };
        if (alive && b.ok) setR(b.reviews);
      } catch {
        /* stay null: honest empty state */
      }
    });
    return () => {
      alive = false;
    };
  }, [venueId]);
  return r;
}

export function useBoard(): Board | null {
  const [b, setB] = useState<Board | null>(null);
  useEffect(() => {
    let alive = true;
    checkHealth().then(async (ok) => {
      if (!ok) return;
      try {
        const res = await fetch(`${API_BASE}/reviews`, { cache: 'no-store' });
        const j = (await res.json()) as Board & { ok: boolean };
        if (alive && j.ok) setB({ recent: j.recent, total: j.total, places: j.places });
      } catch {
        /* ignore */
      }
    });
    return () => {
      alive = false;
    };
  }, []);
  return b;
}

export async function submitReport(p: { review_id?: string; venue?: string; reason: string; contact?: string }): Promise<SubmitResult> {
  try {
    const res = await fetch(`${API_BASE}/reports`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(p),
    });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    return res.ok && body.ok ? { ok: true } : { ok: false, error: body.error || "That didn't go through." };
  } catch {
    return { ok: false, error: "That didn't go through. Try again." };
  }
}

export type FeaturedPayload = {
  business_name: string;
  contact_name: string;
  contact_email: string;
  phone?: string;
  job_title: string;
  role: string;
  job_link?: string;
  notes?: string;
  botcheck?: boolean;
};

export async function submitFeatured(p: FeaturedPayload): Promise<SubmitResult> {
  try {
    const res = await fetch(`${API_BASE}/featured`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(p),
    });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    return res.ok && body.ok ? { ok: true } : { ok: false, error: body.error || "That didn't go through. Try again." };
  } catch {
    return { ok: false, error: "That didn't go through (bad signal?). Your answers are still here: try again." };
  }
}

export type PayRole = {
  role: string;
  n: number;
  wageMedian: number | null;
  tipsMedian: number | null;
  tipsN: number;
  tipoutMedian: number | null;
  tipoutN: number;
};
/** Optional "Tips and pay details" answers, aggregated per venue. A field is null until enough reviewers have answered. */
export type YesCount = { n: number; yes: number } | null;
export type ReviewDetails = {
  tipBasis: { n: number; sales: number; tips: number } | null;
  managersShare: YesCount;
  breakdownShown: YesCount;
  trialShift: YesCount;
  paidOnTime: YesCount;
};
export type PayData = { floor: number; scope: 'gta' | 'venue'; totalPoints: number; roles: PayRole[]; details?: ReviewDetails };

/** Aggregated pay (never individual numbers). null until loaded or if the API isn't there. */
export function usePay(venue?: string): PayData | null {
  const [d, setD] = useState<PayData | null>(null);
  useEffect(() => {
    let alive = true;
    checkHealth().then(async (ok) => {
      if (!ok) return;
      try {
        const res = await fetch(`${API_BASE}/pay${venue ? `?venue=${encodeURIComponent(venue)}` : ''}`, { cache: 'no-store' });
        const j = (await res.json()) as PayData & { ok: boolean };
        if (alive && j.ok) setD(j);
      } catch {
        /* honest empty state */
      }
    });
    return () => {
      alive = false;
    };
  }, [venue]);
  return d;
}

export type Pins = { jobs: Set<string>; venues: Set<string> };
const NO_PINS: Pins = { jobs: new Set(), venues: new Set() };

/** Active featured pins (expiry enforced by the API, so no redeploy is needed). Empty where there's no API. */
export function usePins(): Pins {
  const [p, setP] = useState<Pins>(NO_PINS);
  useEffect(() => {
    let alive = true;
    checkHealth().then(async (ok) => {
      if (!ok) return;
      try {
        const res = await fetch(`${API_BASE}/pins`);
        const j = (await res.json()) as { ok: boolean; jobs: string[]; venues: string[] };
        if (alive && j.ok) setP({ jobs: new Set(j.jobs), venues: new Set(j.venues) });
      } catch {
        /* no pins */
      }
    });
    return () => {
      alive = false;
    };
  }, []);
  return p;
}

/** A job is featured if it, or its venue, has an active pin. */
export const isPinned = (p: Pins, job: { id: string; venueId: string | null }) =>
  p.jobs.has(job.id) || (job.venueId !== null && p.venues.has(job.venueId));
