import { dsLookup, Env, venuesById } from '../_shared';

/**
 * GET /api/guest-rating?venue=<slug>  ->  { ok, rating, count, url } | { ok: false }
 *
 * "What guests see" half of the venue page comparison, from Google Places API (New).
 * Called only by a real browser on a single venue page view, once the comparison block scrolls into view
 * (never at build time, never on list pages, never for crawlers).
 *
 * Terms + quota protection:
 *  - Google's Places policy lets us store only the place_id. place_id is resolved ONCE per venue with Text Search
 *    (fieldmask places.id only = IDs-only SKU) and kept in D1. A wrong-looking match is verified against the Place Details
 *    name/address and recorded as 'mismatch' (never shown). No-result and mismatch are remembered for 14 days.
 *  - rating + userRatingCount are fetched live from Place Details on every view with a minimal fieldmask. They are NOT stored
 *    anywhere (not D1, not the build, not any cache), and the response is no-store.
 *  - Bots/crawlers (user-agent check) get { ok: false } without touching Google.
 *  - Every paid call first increments a D1 daily counter; past DAILY_CAP the endpoint answers { ok: false } and the page hides
 *    the block. A Google 429 or any other error also just hides the block.
 *  - The key lives in a Pages secret and is never sent to the browser.
 */
const DAILY_CAP = 240; // Google quota is about 300/day; leave headroom for manual testing
const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|preview|fetch|monitor|lighthouse|headless|python|curl|wget|go-http|java|okhttp|axios|node/i;
const RETRY_DAYS = 14;

const hide = (reason: string) =>
  new Response(JSON.stringify({ ok: false, reason }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' },
  });

const tokens = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
    .filter((w) => w && !['the', 'and', 'inc', 'ltd', 'restaurant', 'bar', 'cafe', 'grill', 'kitchen', 'toronto'].includes(w));

async function spend(env: Env): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  const r = await env.DB.prepare('INSERT INTO google_budget (day, n) VALUES (?1, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1 RETURNING n').bind(day).first<{ n: number }>();
  return !!r && r.n <= DAILY_CAP;
}

type Place = { name: string; street: string | null; postal: string | null; city: string };

async function placeFor(env: Env, request: Request, slug: string): Promise<Place | null> {
  const v = venuesById.get(slug);
  if (v) return { name: v.name, street: v.location.street ?? null, postal: v.location.postalCode ?? null, city: v.location.city };
  const d = await dsLookup(env, request, slug);
  return d ? { name: d.n, street: d.st || null, postal: d.p ?? null, city: 'Toronto' } : null;
}

async function g(url: string, init: RequestInit) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 4000);
  try {
    return await fetch(url, { ...init, signal: ctl.signal });
  } finally {
    clearTimeout(t);
  }
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (BOT_RE.test(request.headers.get('user-agent') ?? '') || !request.headers.get('user-agent')) return hide('bot');
  const key = env.GOOGLE_PLACES_API_KEY;
  const slug = new URL(request.url).searchParams.get('venue') ?? '';
  if (!key || !/^[a-z0-9-]{1,120}$/.test(slug)) return hide('off');

  try {
    const place = await placeFor(env, request, slug);
    if (!place) return hide('unknown-venue');

    const row = await env.DB.prepare('SELECT place_id, status, checked_at FROM google_places WHERE venue_slug = ?1').bind(slug).first<{ place_id: string | null; status: string; checked_at: string }>();
    if (row && row.status !== 'ok' && Date.now() - Date.parse(row.checked_at) < RETRY_DAYS * 86400_000) return hide('no-match');

    let placeId = row?.status === 'ok' ? row.place_id : null;
    if (!placeId) {
      if (!(await spend(env))) return hide('quota');
      const q = [place.name, place.street, place.city, 'ON', place.postal].filter(Boolean).join(', ');
      const r = await g('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'places.id' },
        body: JSON.stringify({ textQuery: q, maxResultCount: 1, regionCode: 'CA', languageCode: 'en' }),
      });
      if (!r.ok) return hide('google-error');
      const found = ((await r.json()) as { places?: { id: string }[] }).places?.[0]?.id ?? null;
      if (!found) {
        await env.DB.prepare("INSERT INTO google_places (venue_slug, place_id, status) VALUES (?1, NULL, 'none') ON CONFLICT(venue_slug) DO UPDATE SET place_id = NULL, status = 'none', checked_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')").bind(slug).run();
        return hide('no-match');
      }
      placeId = found;
      await env.DB.prepare("INSERT INTO google_places (venue_slug, place_id, status) VALUES (?1, ?2, 'ok') ON CONFLICT(venue_slug) DO UPDATE SET place_id = ?2, status = 'ok', checked_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')").bind(slug, placeId).run();
    }

    if (!(await spend(env))) return hide('quota');
    // displayName + formattedAddress ride along only to verify the match; rating fields set the SKU anyway.
    const d = await g(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,displayName,formattedAddress' },
    });
    if (!d.ok) return hide('google-error');
    const p = (await d.json()) as { rating?: number; userRatingCount?: number; displayName?: { text?: string }; formattedAddress?: string };

    // verify: a shared name word, and the street number (or postal area) agrees
    const want = new Set(tokens(place.name));
    const got = tokens(p.displayName?.text ?? '');
    const nameOk = want.size === 0 || got.some((w) => want.has(w)) || [...want].some((w) => got.join('').includes(w));
    const addr = (p.formattedAddress ?? '').toLowerCase();
    const num = place.street?.match(/^(\d+)/)?.[1];
    const fsa = place.postal?.replace(/\s/g, '').slice(0, 3).toLowerCase();
    const addrOk = num ? new RegExp(`(^|[^0-9])${num}([^0-9]|$)`).test(addr) : fsa ? addr.replace(/\s/g, '').includes(fsa) : addr.includes(place.city.toLowerCase());
    if (!nameOk || !addrOk) {
      await env.DB.prepare("UPDATE google_places SET status = 'mismatch', checked_at = strftime('%Y-%m-%dT%H:%M:%SZ','now') WHERE venue_slug = ?1").bind(slug).run();
      return hide('no-match');
    }
    if (typeof p.rating !== 'number' || !p.userRatingCount) return hide('no-rating');

    const res = new Response(
      JSON.stringify({
        ok: true,
        rating: p.rating,
        count: p.userRatingCount,
        url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.displayName?.text ?? place.name)}&query_place_id=${encodeURIComponent(placeId)}`,
      }),
      { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' } }
    );
    return res;
  } catch {
    return hide('error');
  }
};
