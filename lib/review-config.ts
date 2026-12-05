/**
 * Review submissions config.
 *
 * Reviews are stored in our own Cloudflare D1 database through Pages Functions (`/functions/api/*`).
 * The site checks `/api/health` at runtime: on Cloudflare Pages it goes live by itself; anywhere without
 * the API (e.g. the old GitHub Pages deploy) it honestly shows "reviews open soon" and sends nothing.
 * REVIEWS_ENABLED is the kill switch: set to false to close the form everywhere.
 */
export const REVIEWS_ENABLED = true;
export const API_BASE = '/api';

/**
 * Optional public email for takedown requests, read at BUILD time from the TAKEDOWN_EMAIL (or NEXT_PUBLIC_TAKEDOWN_EMAIL)
 * environment variable, e.g. `TAKEDOWN_EMAIL=you@example.com bash scripts/deploy.sh`, or in a gitignored .env.production.local.
 * Unset (or not an email) = we only offer the on-site report form and say so. Never invent an address here.
 */
const rawTakedown = (process.env.TAKEDOWN_EMAIL ?? process.env.NEXT_PUBLIC_TAKEDOWN_EMAIL ?? '').trim();
export const TAKEDOWN_EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(rawTakedown) ? rawTakedown : '';
