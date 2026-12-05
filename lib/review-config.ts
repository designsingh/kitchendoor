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

/** Optional public email for takedown requests. Empty = we only offer the on-site report form (and say so). */
export const TAKEDOWN_EMAIL = '';
