// Shared helpers for 86list Pages Functions. No route handlers in this file.
import generated from '../lib/generated/jobs.json';
import reviewed from '../lib/generated/reviewed-venues.json';
import venuesArchive from '../lib/generated/venues-archive.json';
import venueRedirectsJson from '../lib/generated/venue-redirects.json';

import { shardOf } from '../lib/dshash.mjs';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  GOOGLE_PLACES_API_KEY?: string;
  ADMIN_KEY?: string;
  RL_SALT?: string;
}

type GenVenue = { id: string; name: string; location: { neighbourhood?: string | null; city: string; street?: string | null; postalCode?: string | null } };
type GenVenueFull = GenVenue & { officialSite?: string | null; sources?: string[] };
const redirects = (venueRedirectsJson as { redirects?: Record<string, string> }).redirects ?? {};
const liveVenues = (generated as unknown as { venues: GenVenueFull[] }).venues;
const reviewedVenues = reviewed as unknown as GenVenueFull[];
const archivedVenues = Object.values(
  (venuesArchive as { venues?: Record<string, GenVenueFull> }).venues ?? {}
).filter((v) => !redirects[v.id]);
// Live postings + reviewed archives + retired venue pages (redirected ones use /place/ + dsLookup instead)
const venueList = [...liveVenues, ...reviewedVenues, ...archivedVenues];
type GenJob = { id: string; title: string; employer: string; venueId: string | null };
export const jobsById = new Map(((generated as unknown as { jobs: GenJob[] }).jobs).map((j) => [j.id, j] as const));
export const venuesById = new Map(venueList.map((v) => [v.id, v] as const));

export const ROLES = ['line-cook', 'prep-cook', 'dishwasher', 'chef', 'server', 'bartender', 'host', 'barista', 'counter', 'other-boh', 'other-foh'];
export const WHENS = ['now', 'under-1y', '1-3y'];
export const AGAIN = ['yes', 'maybe', 'no'];
/** Optional one-tap answers on the review form ("Tips and pay details"). null/blank = skipped. */
export const YNU = ['yes', 'no', 'unsure'];
export const TIP_BASIS = ['sales', 'tips', 'unsure'];

export function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
      ...extra,
    },
  });
}

export const bad = (error: string, status = 400) => json({ ok: false, error }, status);

/** Read a small JSON body (max 8 KB). Requires application/json so cross-site form posts can't hit us without CORS. */
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const ct = request.headers.get('content-type') ?? '';
  if (!ct.includes('application/json')) return null;
  const text = await request.text();
  if (text.length > 8192) return null;
  try {
    const v = JSON.parse(text);
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** One of `allowed`, null if blank (skipped), undefined if anything else. */
export function choice(v: unknown, allowed: string[]): string | null | undefined {
  if (v === undefined || v === null || v === '') return null;
  return typeof v === 'string' && allowed.includes(v) ? v : undefined;
}

/** Trimmed string or null; rejects over-long input by returning undefined. */
export function str(v: unknown, max: number): string | null | undefined {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v !== 'string') return undefined;
  const s = v.replace(/\u0000/g, '').trim();
  if (!s) return null;
  return s.length > max ? undefined : s;
}

export function rating(v: unknown): number | null | undefined {
  if (v === undefined || v === null || v === '' || v === 0) return null;
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5 ? n : undefined;
}

const enc = new TextEncoder();

async function hmacHex(key: string, msg: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, enc.encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** IPv6 clients rotate addresses inside their /64, so rate-limit on the /64 prefix; IPv4 as-is. */
function netKey(ip: string): string {
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.split('::');
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const full = ip.includes('::') ? [...h, ...Array(8 - h.length - t.length).fill('0'), ...t] : h;
  return full.slice(0, 4).map((x) => x.toLowerCase().padStart(4, '0')).join(':') + '::/64';
}

/** Daily-rotating, irreversible rate-limit key. The raw IP is never stored or logged. */
export async function rateKey(request: Request, env: Env): Promise<string> {
  const ip = netKey(request.headers.get('cf-connecting-ip') ?? 'unknown');
  const day = new Date().toISOString().slice(0, 10);
  return (await hmacHex(env.RL_SALT || 'rl-salt-missing', `${ip}|${day}`)).slice(0, 32);
}

/** true if this key already made `limit` rows in `table` within the last `minutes`. */
export async function overLimit(env: Env, table: 'reviews' | 'venue_suggestions' | 'reports' | 'featured_requests', key: string, limit: number, minutes: number): Promise<boolean> {
  const since = new Date(Date.now() - minutes * 60_000).toISOString().slice(0, 19) + 'Z';
  const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE rl_key = ?1 AND created_at >= ?2`)
    .bind(key, since)
    .first<{ n: number }>();
  return (row?.n ?? 0) >= limit;
}

export const newId = () => crypto.randomUUID();

/** Constant-time admin key check (Authorization: Bearer <key>). */
export async function isAdmin(request: Request, env: Env): Promise<boolean> {
  const expected = env.ADMIN_KEY;
  if (!expected || expected.length < 32) return false;
  const got = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!got) return false;
  // compare HMACs of both so length differences don't leak timing
  const [a, b] = await Promise.all([hmacHex(expected, got), hmacHex(expected, expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export type ReviewRow = {
  id: string;
  venue_slug: string | null;
  suggestion_id: string | null;
  venue_name: string;
  role: string;
  worked_when: string | null;
  overall: number;
  pay: number | null;
  tips: number | null;
  tips_none: number;
  scheduling: number | null;
  management: number | null;
  safety: number | null;
  again: string;
  body: string | null;
  status: string;
  created_at: string;
};

/** Public shape: month only, no precise time, no rate-limit key. */
export function publicReview(r: ReviewRow) {
  return {
    id: r.id,
    venueId: r.venue_slug,
    venueName: r.venue_name,
    role: r.role,
    when: r.worked_when ?? undefined,
    overall: r.overall,
    pay: r.pay ?? undefined,
    tips: r.tips_none ? 'none' : r.tips ?? undefined,
    scheduling: r.scheduling ?? undefined,
    management: r.management ?? undefined,
    safety: r.safety ?? undefined,
    again: r.again,
    text: r.body ?? undefined,
    postedDate: r.created_at.slice(0, 7),
  };
}

/** Site-wide flood guard, independent of IP (some networks rotate egress IPs per request). */
export async function floodGuard(env: Env, table: 'reviews' | 'venue_suggestions' | 'reports' | 'featured_requests', limit: number, minutes: number): Promise<boolean> {
  const since = new Date(Date.now() - minutes * 60_000).toISOString().slice(0, 19) + 'Z';
  const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE created_at >= ?1`).bind(since).first<{ n: number }>();
  return (row?.n ?? 0) >= limit;
}

/** Number in [min, max], null if blank, undefined if invalid. */
export function num(v: unknown, min: number, max: number, decimals = 2): number | null | undefined {
  if (v === undefined || v === null || v === '') return null;
  const n = typeof v === 'string' ? Number(v) : v;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < min || n > max) return undefined;
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

/** Short lowercase label from ?from= (campaign attribution only). Anything odd becomes null. */
export function sourceLabel(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const s = v.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
  return s || null;
}

export function median(xs: number[]): number {
  const a = [...xs].sort((x, y) => x - y);
  const m = a.length / 2;
  return a.length % 2 ? a[(a.length - 1) / 2] : (a[m - 1] + a[m]) / 2;
}

/** Published figures are rounded to the nearest quarter dollar so one odd number can't identify anyone. */
export const roundQuarter = (n: number) => Math.round(n * 4) / 4;

/** Minimum number of approved pay points before any aggregate is shown (city-wide per role, or per venue+role). */
export const PAY_FLOOR = 5;

export function slugify(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'place';
}

/** A venue from the DineSafe directory (static JSON shards shipped with the deploy), or null. */
export type DsRecord = { id: string; n: string; st: string; u?: string; p?: string; k: string; t: string; ts?: string; a?: 1; i: DsInspection[] };
export type DsInspection = { d: string; s: string; i?: [string, string?][]; o?: string };
export async function dsLookup(env: Env, request: Request, id: string): Promise<DsRecord | null> {
  if (!/^[a-z0-9-]{1,120}$/.test(id)) return null;
  const res = await env.ASSETS.fetch(new URL(`/data/ds/s/${shardOf(id)}.json`, request.url));
  if (!res.ok) return null;
  const shard = (await res.json()) as Record<string, DsRecord>;
  return shard[id] ?? null;
}
