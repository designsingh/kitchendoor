// postbuild: writes out/_headers (Cloudflare Pages). While not launched, every response carries
// X-Robots-Tag: noindex. After launch only /admin/* does. Reads the same flag as lib/site.ts.
import { readFileSync, writeFileSync, existsSync } from 'fs';

const env = process.env.NEXT_PUBLIC_LAUNCHED;
const launched = env !== undefined ? env === 'true' : JSON.parse(readFileSync('lib/launch.json', 'utf8')).launched === true;

const common = `  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`;
// next/og writes extensionless PNGs; make sure they are served as images.
const og = ['/opengraph-image', '/pay/opengraph-image', '/pay/:role/opengraph-image', '/venues/:id/opengraph-image', '/jobs/:slug/opengraph-image', '/guides/:slug/opengraph-image']
  .map((p) => `${p}\n  Content-Type: image/png\n  Cache-Control: public, max-age=86400\n`)
  .join('\n');
const admin = `/admin/*
  X-Robots-Tag: noindex, nofollow, noarchive
  Cache-Control: no-store
  X-Frame-Options: DENY
`;
const body = launched
  ? `/*\n${common}\n/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n\n${og}\n${admin}`
  : `/*\n  X-Robots-Tag: noindex, nofollow\n${common}\n/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n\n${og}\n${admin}`;

if (!existsSync('out')) throw new Error('out/ not found: run after next build');
writeFileSync('out/_headers', body);
console.log(`write-headers: launched=${launched} -> out/_headers ${launched ? '(no site-wide noindex)' : '(site-wide noindex)'}`);
