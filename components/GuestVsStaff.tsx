'use client';

import { useEffect, useRef, useState } from 'react';
import { API_BASE } from '@/lib/review-config';

type Guest = { rating: number; count: number; url: string };
const n = (x: number) => x.toLocaleString('en-CA');

/**
 * "Front of house vs back of house": what guests say on Google Maps next to what staff say on 86list.
 * Fetched in the browser on a single venue page view only (never at build time, never on list pages), and hidden
 * completely if Google has no match, the daily quota is spent, or anything fails. The Google rating never goes into JSON-LD.
 */
export function GuestVsStaff({ venueId, staff }: { venueId: string; staff: { n: number; avg: number } | null }) {
  const [g, setG] = useState<Guest | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let alive = true;
    // Live fetch (Google's terms: nothing but the place_id may be stored), so only start once the block is near the viewport.
    const load = () =>
      fetch(`${API_BASE}/guest-rating?venue=${encodeURIComponent(venueId)}`, { cache: 'no-store' })
        .then((r) => r.json())
        .then((d: { ok?: boolean } & Partial<Guest>) => {
          if (alive && d.ok && typeof d.rating === 'number' && d.count) setG({ rating: d.rating, count: d.count, url: d.url! });
        })
        .catch(() => {}); // 429 / quota / bot / no match: block stays hidden
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      load();
      return () => {
        alive = false;
      };
    }
    const io = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) {
        io.disconnect();
        load();
      }
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, [venueId]);
  if (!g) return <div ref={sentinel} aria-hidden="true" style={{ height: 1 }} />;
  return (
    <section className="mt-8" aria-labelledby="gs-h">
      <h2 id="gs-h" className="font-display text-2xl sm:text-3xl">Front of house vs back of house</h2>
      <p className="mt-1 text-sm text-ink-muted">Guests rate the plate. Staff know the schedule, the tips and the walk-in.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="border-2 border-ink bg-surface p-4">
          <p className="font-hand text-2xl leading-none text-ink-muted">guests say</p>
          <p className="mt-1 font-display text-2xl">
            {g.rating.toFixed(1)}★ from {n(g.count)} Google {g.count === 1 ? 'review' : 'reviews'}
          </p>
        </div>
        <div className="border-2 border-ink bg-[#FFE45C] p-4">
          <p className="font-hand text-2xl leading-none">staff say</p>
          <p className="mt-1 font-display text-2xl">
            {staff ? `${staff.avg.toFixed(1)} from ${n(staff.n)} staff ${staff.n === 1 ? 'ticket' : 'tickets'}` : 'No staff tickets yet'}
          </p>
        </div>
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        Guest numbers from{' '}
        <a href={g.url} target="_blank" rel="noopener nofollow">Google Maps</a>, fetched live. Staff numbers are 86list tickets, read by a person before they go up.
      </p>
    </section>
  );
}
