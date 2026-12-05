#!/usr/bin/env node
/** Fail-soft IndexNow ping (Bing, Yandex, and other IndexNow engines). Never throws the deploy. */
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const ROOT = join(import.meta.dirname, '..');
const conf = JSON.parse(readFileSync(join(ROOT, 'lib/indexnow.json'), 'utf8'));
const key = conf.key;
const host = '86list.ca';
const keyLocation = `https://${host}/${key}.txt`;
const sitemapPath = join(ROOT, 'out/sitemap.xml');

function urlsFromSitemap(xml) {
  return [...xml.matchAll(/<loc>(https:\/\/86list\.ca[^<]+)<\/loc>/g)].map((m) => m[1]);
}

async function main() {
  if (!existsSync(sitemapPath)) {
    console.warn('indexnow: no out/sitemap.xml, skip');
    return;
  }
  // out/sitemap.xml is a sitemap INDEX over out/sitemap/<n>.xml: ping the page URLs, not the child sitemap files (IndexNow takes max 10,000)
  let urls = urlsFromSitemap(readFileSync(sitemapPath, 'utf8'));
  if (urls.some((u) => /\/sitemap\/\d+\.xml$/.test(u))) {
    urls = urls.flatMap((u) => {
      const f = join(ROOT, 'out', u.replace('https://86list.ca/', ''));
      return existsSync(f) ? urlsFromSitemap(readFileSync(f, 'utf8')) : [];
    });
  }
  urls = urls.slice(0, 10000);
  if (!urls.length) {
    console.warn('indexnow: sitemap empty, skip');
    return;
  }
  const body = JSON.stringify({ host, key, keyLocation, urlList: urls });
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body,
  });
  const text = await res.text();
  // 200 = ok, 202 = accepted. 4xx is a real problem but must not fail the deploy.
  console.log(`indexnow: ${res.status} ${urls.length} urls ${text.slice(0, 200)}`);
}

main().catch((e) => {
  console.warn('indexnow: failed (deploy continues):', e?.message || e);
});
