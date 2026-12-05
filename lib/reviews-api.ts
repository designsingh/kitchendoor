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

/** Is the review API reachable from this deploy? */
export function useReviewsLive(): LiveState {
  const [s, setS] = useState<LiveState>('checking');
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
