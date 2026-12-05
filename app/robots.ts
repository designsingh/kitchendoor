import type { MetadataRoute } from 'next';
import { abs, LAUNCHED } from '@/lib/site';

export const dynamic = 'force-static';

/** Pre-launch: Disallow everything. After launch: Allow, keep private paths out, point at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  if (!LAUNCHED) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] },
    sitemap: abs('/sitemap.xml'),
  };
}
