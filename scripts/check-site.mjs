// Post-build SEO checks over out/ (run: node scripts/check-site.mjs). Exits 1 on any hard failure.
//   - every indexable page has a self-referencing canonical, a unique <title>, a unique meta description, no hreflang clash
//   - every internal link (a href, same-site) resolves to a file in out/ or to a Functions route (/place/<id>/, /places/<fsa>/, /api/...)
//   - every indexable page is in the sitemap and every sitemap URL exists and is indexable
//   - exactly one <h1> on every indexable page
// Dynamic directory pages (/place/<id>/, /places/<fsa>/) are rendered at request time, so they are checked against the shards instead.
import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

const OUT = 'out';
const SITE = 'https://86list.ca';
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const htmlFiles = walk(OUT).filter((f) => f.endsWith('/index.html') || f === `${OUT}/index.html`);
const urlOf = (f) => f.slice(OUT.length).replace(/index\.html$/, '') || '/';

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const problems = [];
const warn = [];
const titles = new Map(), descs = new Map();
const pages = new Map();
for (const f of htmlFiles) {
  const url = urlOf(f);
  if (url.startsWith('/_') || url === '/404/' || url === '/place-shell/') continue;
  const html = readFileSync(f, 'utf8');
  const robots = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '';
  const indexable = !/noindex/.test(robots);
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  const hreflang = /hreflang=/.test(html);
  pages.set(url, { indexable, title, desc, canon, h1s, html });
  if (!indexable) continue;
  if (canon !== SITE + url) problems.push(`canonical: ${url} -> ${canon}`);
  if (!title) problems.push(`no title: ${url}`);
  if (!desc) problems.push(`no description: ${url}`);
  if (desc && (desc.length < 50)) warn.push(`short description (${desc.length}): ${url}`);
  if (desc && desc.length > 320) warn.push(`long description (${desc.length}): ${url}`);
  if (h1s !== 1) problems.push(`h1 count ${h1s}: ${url}`);
  if (hreflang) warn.push(`hreflang present: ${url}`);
  (titles.get(title) ?? titles.set(title, []).get(title)).push(url);
  (descs.get(desc) ?? descs.set(desc, []).get(desc)).push(url);
}
for (const [t, us] of titles) if (us.length > 1) problems.push(`duplicate title "${t}": ${us.slice(0, 5).join(', ')}${us.length > 5 ? ` (+${us.length - 5})` : ''}`);
for (const [d, us] of descs) if (us.length > 1) problems.push(`duplicate description "${d.slice(0, 60)}…": ${us.slice(0, 5).join(', ')}${us.length > 5 ? ` (+${us.length - 5})` : ''}`);

// sitemap vs indexable pages
const sm = existsSync(`${OUT}/sitemap/0.xml`) ? [...readFileSync(`${OUT}/sitemap/0.xml`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, '')) : [];
const smSet = new Set(sm);
for (const u of sm) {
  const p = pages.get(u);
  if (u.startsWith('/places/') && u !== '/places/') continue; // function-rendered
  if (!p) problems.push(`sitemap URL has no page: ${u}`);
  else if (!p.indexable) problems.push(`sitemap URL is noindex: ${u}`);
}
for (const [u, p] of pages) if (p.indexable && !smSet.has(u)) warn.push(`indexable page not in sitemap: ${u}`);

// internal links
const fsas = new Set(existsSync('public/data/ds/a') ? readdirSync('public/data/ds/a').map((f) => f.replace('.json', '')) : []);
const venueRedirects = existsSync('lib/generated/venue-redirects.json')
  ? JSON.parse(readFileSync('lib/generated/venue-redirects.json', 'utf8')).redirects ?? {}
  : {};
const resolvable = (path) => {
  const clean = path.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return true;
  if (/^\/(api|_next|data)\//.test(clean)) return true;
  if (clean.startsWith('/place/')) return true; // dynamic, validated against the shards below
  const m = clean.match(/^\/places\/([A-Z0-9]{3})\/$/);
  if (m) return fsas.has(m[1]);
  const venueM = clean.match(/^\/venues\/([^/]+)\/?$/);
  if (venueM && venueRedirects[venueM[1]]) return true; // Cloudflare Pages _redirects → /place/
  if (pages.has(clean.endsWith('/') ? clean : clean + '/')) return true;
  return existsSync(join(OUT, clean)) && statSync(join(OUT, clean)).isFile();
};
const broken = new Map();
const placeLinks = new Set();
for (const [url, p] of pages) {
  for (const m of p.html.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
    let h = decode(m[1]);
    if (/^(mailto:|tel:|javascript:|#)/.test(h)) continue;
    if (/^https?:\/\//.test(h)) { if (!h.startsWith(SITE)) continue; h = h.slice(SITE.length) || '/'; }
    if (!h.startsWith('/')) continue;
    if (h.startsWith('/place/')) placeLinks.add(h.split('#')[0].split('?')[0]);
    if (!resolvable(h)) (broken.get(h) ?? broken.set(h, []).get(h)).push(url);
  }
}
// /place/<id>/ links must exist in the directory shards (or be a merged alias)
const aliases = existsSync('lib/generated/place-aliases.json') ? JSON.parse(readFileSync('lib/generated/place-aliases.json', 'utf8')) : {};
const { shardOf } = await import('../lib/dshash.mjs');
for (const l of placeLinks) {
  const id = l.replace(/^\/place\//, '').replace(/\/$/, '');
  if (aliases[id]) { problems.push(`link to merged place (should be /venues/${aliases[id]}/): ${l}`); continue; }
  const f = `public/data/ds/s/${shardOf(id)}.json`;
  if (!existsSync(f) || !(id in JSON.parse(readFileSync(f, 'utf8')))) problems.push(`broken /place/ link: ${l}`);
}
for (const [h, from] of broken) problems.push(`broken link ${h}  (on ${from.slice(0, 3).join(', ')}${from.length > 3 ? ` +${from.length - 3}` : ''})`);

const indexableCount = [...pages.values()].filter((p) => p.indexable).length;
console.log(`check-site: ${pages.size} pages, ${indexableCount} indexable, ${sm.length} sitemap URLs`);
for (const w of warn) console.log(`  warn: ${w}`);
for (const p of problems) console.log(`  FAIL: ${p}`);
console.log(problems.length ? `check-site: ${problems.length} problem(s)` : 'check-site: OK');
process.exit(problems.length ? 1 : 0);
