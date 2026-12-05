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

/** Robots meta for a page. Private pages are always noindex; thin pages pass indexable=false. */
export function robotsFor(indexable = true): Metadata['robots'] {
  const on = LAUNCHED && indexable;
  return {
    index: on,
    follow: on,
    googleBot: { index: on, follow: on, ...(on ? { 'max-image-preview': 'large' as const } : {}) },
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

/** Canonical + Open Graph + Twitter + robots, in one place. Images come from the route's opengraph-image. */
export function pageMeta({ title, description, path, indexable = true, type = 'website' }: PageMetaInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: robotsFor(indexable),
    openGraph: { title, description, url: path, siteName: SITE_NAME, locale: 'en_CA', type },
    twitter: { card: 'summary_large_image', title, description },
  };
}
