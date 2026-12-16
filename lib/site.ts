import type { Metadata } from 'next';
import launch from './launch.json';

/**
 * THE LAUNCH FLAG. While false: every page is noindex/nofollow, robots.txt is Disallow: /, and
 * the X-Robots-Tag header is sent. Flip `launched` in lib/launch.json (or set NEXT_PUBLIC_LAUNCHED=true
 * for one build) to go public. Nothing else needs to change. See README "Launching".
 */
export const LAUNCHED: boolean =
  process.env.NEXT_PUBLIC_LAUNCHED !== undefined
    ? process.env.NEXT_PUBLIC_LAUNCHED === 'true'
    : launch.launched === true;

export const SITE_URL = 'https://86list.ca';
export const SITE_NAME = '86list';

/** Pages with fewer real items than this are noindex and left out of the sitemap, even after launch. */
export const MIN_ITEMS_TO_INDEX = 3;

export const abs = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** Document <title> suffix from app/layout.tsx (`template: '%s | 86list'`). Full title must stay ≤ TITLE_MAX. */
export const TITLE_SUFFIX = ' | 86list';
export const TITLE_MAX = 65;
export const TITLE_BODY_MAX = TITLE_MAX - TITLE_SUFFIX.length; // 56

/**
 * Keep a page-title body short enough that `body + " | 86list"` is ≤ maxTotal.
 * Truncates on a word boundary (no mid-word cuts); strips trailing punctuation before the ellipsis.
 */
export function fitTitle(body: string, maxTotal = TITLE_MAX): string {
  const maxBody = Math.max(8, maxTotal - TITLE_SUFFIX.length);
  const s = body.replace(/\s+/g, ' ').trim();
  if (s.length <= maxBody) return s;
  const budget = maxBody - 1; // room for …
  const cut = s.slice(0, budget);
  const at = cut.lastIndexOf(' ');
  const base = (at >= Math.floor(budget * 0.45) ? cut.slice(0, at) : cut).replace(/[\s,;:·|/_(\-–—]+$/u, '');
  return `${base || cut.slice(0, budget)}…`;
}

/** First variant that fits under the body budget; otherwise word-truncate the last (usually shortest) variant. */
export function pickTitle(variants: string[], maxTotal = TITLE_MAX): string {
  const maxBody = Math.max(8, maxTotal - TITLE_SUFFIX.length);
  return variants.find((t) => t.replace(/\s+/g, ' ').trim().length <= maxBody) ?? fitTitle(variants[variants.length - 1] ?? '', maxTotal);
}

/** Robots meta for a page. Before launch: noindex,nofollow. After launch, thin pages (indexable=false) are noindex,follow
 *  so crawlers still pass through their links. Private pages (admin) set their own robots. */
export function robotsFor(indexable = true): Metadata['robots'] {
  const index = LAUNCHED && indexable;
  const follow = LAUNCHED;
  return {
    index,
    follow,
    googleBot: { index, follow, ...(index ? { 'max-image-preview': 'large' as const } : {}) },
  };
}

type PageMetaInput = {
  title: string;
  description: string;
  path: string;
  /** false for thin pages: noindex even after launch */
  indexable?: boolean;
  type?: 'website' | 'article';
};

/** Canonical + Open Graph + Twitter + robots, in one place. Images come from the route's opengraph-image.
 *  Titles are fitted so the document title (`%s | 86list`) stays ≤ 65 characters. */
export function pageMeta({ title, description, path, indexable = true, type = 'website' }: PageMetaInput): Metadata {
  // place-shell tokens must pass through unchanged for Functions HTML assembly
  const t = title.includes('@@') ? title : fitTitle(title);
  return {
    title: t,
    description,
    alternates: { canonical: path },
    robots: robotsFor(indexable),
    openGraph: { title: t, description, url: path, siteName: SITE_NAME, locale: 'en_CA', type },
    twitter: { card: 'summary_large_image', title: t, description },
  };
}
