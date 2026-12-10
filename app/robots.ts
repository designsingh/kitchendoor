import type { MetadataRoute } from 'next';
import { abs, LAUNCHED } from '@/lib/site';

export const dynamic = 'force-static';

/** Search and AI answer-engine crawlers we name explicitly so the policy is unambiguous: all allowed, same private paths.
 *  Nothing here is blocked on purpose: 86list wants to be found and quoted by search and answer engines, and its pages are
 *  public information (job postings, official-source guides, anonymous reviews). A named group replaces the `*` group for that
 *  bot, so the private-path rules are repeated in each. */
const NAMED_BOTS = [
  'Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot',
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'PerplexityBot', 'Perplexity-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'Google-Extended', 'Applebot-Extended',
];
const PRIVATE = ['/admin/', '/api/'];

/** Pre-launch: Disallow everything. After launch: Allow, keep private paths out, point at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  if (!LAUNCHED) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: NAMED_BOTS, allow: '/', disallow: PRIVATE },
    ],
    sitemap: abs('/sitemap.xml'),
  };
}
