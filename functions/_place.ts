// Server-rendered directory pages (/place/<id>/ and /places/<fsa>/). Static Next pages can't cover ~14,000 venues
// (Cloudflare Pages allows 20,000 files per deploy and each static page is ~5 files), so these are rendered on request from
// the static JSON shards in /data/ds/. They reuse the site chrome by fetching the built shell page (/place-shell/) and
// swapping in tokens, so CSS, nav and footer always match the current build. Scripts are stripped: no hydration, so these
// pages ship zero framework JS. One tiny inline script (below) loads reviews and the guest-vs-staff block.
import type { DsInspection, DsRecord, Env } from './_shared';

const SITE = 'https://86list.ca';
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// order must match KIND_CODE in scripts/build-directory.mjs
export const KIND_ORDER = ['restaurant', 'takeout', 'cafe', 'bakery', 'bar', 'banquet', 'caterer', 'foodcourt', 'club', 'icecream', 'truck', 'boat', 'other'];
const KIND_ONE: Record<string, string> = {
  restaurant: 'restaurant', takeout: 'take-out', cafe: 'café', bakery: 'bakery', bar: 'bar / pub', banquet: 'banquet hall', caterer: 'caterer',
  foodcourt: 'food court', club: 'private club', icecream: 'ice cream', truck: 'food truck', boat: 'cruise boat', other: 'food business',
};

const STATUS: Record<string, { label: string; cls: string }> = {
  Pass: { label: 'Pass', cls: 'bg-success-soft text-success' },
  'Conditional Pass': { label: 'Conditional pass', cls: 'bg-warning-soft text-warning' },
  Closed: { label: 'Closed notice', cls: 'bg-danger-soft text-danger' },
  'Temporarily Not Operating': { label: 'Temporarily not operating', cls: 'bg-surface-2 text-ink' },
};
const SEV: Record<string, string> = { C: 'crucial', S: 'significant', M: 'minor' };

export function fmtDate(d: string) {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-CA', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });
}

export function inspectionHtml(i: DsInspection): string {
  const st = STATUS[i.s] ?? { label: i.s, cls: 'bg-surface-2 text-ink' };
  const list = i.i?.length
    ? `<ul class="mt-2 space-y-1 text-sm">${i.i
        .map(([t, v]) => `<li>${esc(t)}${v ? ` <span class="whitespace-nowrap text-xs text-ink-muted">(${SEV[v]})</span>` : ''}</li>`)
        .join('')}</ul>`
    : `<p class="mt-2 text-sm text-ink-muted">No infractions listed for this visit.</p>`;
  return `<li class="rounded-md border border-line bg-surface p-3"><p class="flex flex-wrap items-center gap-2"><time class="font-bold" datetime="${i.d}">${fmtDate(i.d)}</time><span class="px-2 py-0.5 text-xs font-bold ${st.cls}">${esc(st.label)}</span>${i.o ? `<span class="text-xs text-ink-muted">Outcome on record: ${esc(i.o)}</span>` : ''}</p>${list}</li>`;
}

export const attribution = () =>
  `Inspection data: <a href="https://open.toronto.ca/dataset/dinesafe/" rel="noopener">City of Toronto DineSafe</a> (Toronto Public Health). Contains information licensed under the <a href="https://www.toronto.ca/city-government/data-research-maps/open-data/open-data-licence/" rel="noopener">Open Government Licence – Toronto</a>. 86list is not affiliated with or endorsed by the City of Toronto. <a href="https://www.toronto.ca/community-people/health-wellness-care/health-programs-advice/food-safety/dinesafe/" rel="noopener">How DineSafe inspections work</a>.`;

export function inspectionsSection(r: DsRecord): string {
  const n = r.i.length;
  const first = r.i.slice(0, 3).map(inspectionHtml).join('');
  const rest = r.i.slice(3);
  const since = r.i.at(-1)!.d;
  return `<section class="mt-8" aria-labelledby="insp-h">
<h2 id="insp-h" class="font-display text-2xl sm:text-3xl">Health inspections (DineSafe)</h2>
<p class="mt-1 text-sm text-ink-muted">${n} ${n === 1 ? 'inspection' : 'inspections'} on the City of Toronto record since ${fmtDate(since)}, newest first. Straight from the City, not our opinion. Most places pick up a minor infraction here and there.</p>
<ol class="mt-3 space-y-2">${first}</ol>
${rest.length ? `<details class="mt-2"><summary class="tap cursor-pointer font-bold underline underline-offset-4">Show ${rest.length} older ${rest.length === 1 ? 'inspection' : 'inspections'}</summary><ol class="mt-2 space-y-2">${rest.map(inspectionHtml).join('')}</ol></details>` : ''}
<p class="mt-3 text-xs text-ink-muted">${attribution()}</p>
</section>`;
}

const typeNote = (r: DsRecord) =>
  r.ts === 'dinesafe' ? `${r.t} (type from the City's records)` : r.ts === 'name' ? `${r.t} (our guess from the name)` : 'Food business (type not listed)';

export function address(r: DsRecord) {
  return [r.st, r.u ? r.u : null, `Toronto, ON`, r.p].filter(Boolean).join(', ');
}

/** Guests-vs-staff block: hidden until the browser script has both halves. The Google half is fetched live; see functions/api/guest-rating.ts. */
export const guestBlock = (id: string) => `<div id="gs-sentinel" aria-hidden="true" style="height:1px"></div><section id="gs-block" class="mt-8 hidden" aria-labelledby="gs-h" data-venue="${esc(id)}">
<h2 id="gs-h" class="font-display text-2xl sm:text-3xl">Front of house vs back of house</h2>
<p class="mt-1 text-sm text-ink-muted">Guests rate the plate. Staff know the schedule, the tips and the walk-in.</p>
<div class="mt-3 grid gap-3 sm:grid-cols-2">
<div class="rounded-lg border border-line bg-surface p-4"><p class="eyebrow text-ink-muted">guests say</p><p class="mt-1 font-display text-2xl" id="gs-g"></p></div>
<div class="rounded-lg border border-line bg-door-soft p-4"><p class="eyebrow">staff say</p><p class="mt-1 font-display text-2xl" id="gs-s"></p></div>
</div>
<p class="mt-2 text-xs text-ink-muted">Guest numbers from <a id="gs-link" href="https://www.google.com/maps" rel="noopener nofollow" target="_blank">Google Maps</a>, fetched live. Staff numbers are 86list tickets, read by a person before they go up.</p>
</section>`;

/** Public review shape used by SSR + the inline client script (matches functions/api/reviews.ts). */
export type PlaceReview = {
  id: string;
  role: string;
  overall: number;
  again?: string;
  text?: string;
  postedDate: string;
};

const ROLE_LABEL: Record<string, string> = {
  'line-cook': 'Line cook', 'prep-cook': 'Prep cook', dishwasher: 'Dishwasher', chef: 'Chef / sous',
  server: 'Server', bartender: 'Bartender', host: 'Host', barista: 'Barista', counter: 'Counter / cashier',
  'other-boh': 'Back of house', 'other-foh': 'Front of house',
};
const AGAIN_LABEL: Record<string, string> = { yes: 'Yes', maybe: 'Maybe', no: 'No' };

function pluralTickets(n: number) {
  return `${n.toLocaleString('en-CA')} staff ${n === 1 ? 'ticket' : 'tickets'}`;
}

/**
 * Server-rendered review list markup (same classes as clientScript).
 * Pass null when D1 was unavailable (leave the list empty for the client to fill).
 * Pass [] for a successful empty query (honest empty state in HTML). Never invent tickets.
 */
export function reviewsHtml(reviews: PlaceReview[] | null): { sum: string; list: string; ssr: boolean } {
  if (reviews === null) return { sum: '', list: '', ssr: false };
  if (!reviews.length) {
    return {
      sum: '',
      list: `<p class="rounded-lg border border-line bg-surface px-4 py-6 text-center text-sm">No tickets on the spike yet. Nobody has fired one for this place, and we will never make one up. Be the first.</p>`,
      ssr: true,
    };
  }
  const avg = reviews.reduce((a, r) => a + r.overall, 0) / reviews.length;
  const sum = `${avg.toFixed(1)}/5 overall · ${pluralTickets(reviews.length)}`;
  const list = reviews
    .map((r) => {
      const role = ROLE_LABEL[r.role] || r.role;
      const again = r.again ? `<p class="mt-2 text-sm">Work there again: ${esc(AGAIN_LABEL[r.again] || r.again)}</p>` : '';
      const text = r.text ? `<p class="mt-3 whitespace-pre-line">${esc(r.text)}</p>` : '';
      return `<article class="ticket p-4"><header class="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2"><p class="font-bold">${esc(role)} · ${r.overall}/5</p><span class="text-xs text-ink-muted">${esc(r.postedDate)}</span></header>${again}${text}</article>`;
    })
    .join('');
  return { sum, list, ssr: true };
}

/**
 * Inline script: guest block + reviews hydration.
 * When the server already rendered #rev-list (data-ssr="1"), do not wipe or rebuild it — only seed window.__staff
 * for the guest comparison. When SSR was empty/unavailable, fetch as before.
 */
export const clientScript = (id: string, ssrReviews: PlaceReview[] | null = null) => `<script>(function(){var id=${JSON.stringify(id)};
var roles={'line-cook':'Line cook','prep-cook':'Prep cook',dishwasher:'Dishwasher',chef:'Chef / sous',server:'Server',bartender:'Bartender',host:'Host',barista:'Barista',counter:'Counter / cashier','other-boh':'Back of house','other-foh':'Front of house'};
var again={yes:'Yes',maybe:'Maybe',no:'No'};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function plural(n,a,b){return n.toLocaleString('en-CA')+' '+(n===1?a:b)}
function paint(rs){
  var box=document.getElementById('rev-list'),sum=document.getElementById('rev-sum');if(!box)return;
  window.__staff=rs;
  if(box.getAttribute('data-ssr')==='1')return; // server HTML already shows the tickets / empty state
  box.textContent='';
  if(!rs.length){box.appendChild(el('p','rounded-lg border border-line bg-surface px-4 py-6 text-center text-sm','No tickets on the spike yet. Nobody has fired one for this place, and we will never make one up. Be the first.'));return}
  var avg=rs.reduce(function(a,r){return a+r.overall},0)/rs.length;
  if(sum)sum.textContent=avg.toFixed(1)+'/5 overall · '+plural(rs.length,'staff ticket','staff tickets');
  rs.forEach(function(r){var a=el('article','ticket p-4'),h=el('header','flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2');
    h.appendChild(el('p','font-bold',(roles[r.role]||r.role)+' · '+r.overall+'/5'));h.appendChild(el('span','text-xs text-ink-muted',r.postedDate));a.appendChild(h);
    if(r.again)a.appendChild(el('p','mt-2 text-sm','Work there again: '+(again[r.again]||r.again)));
    if(r.text)a.appendChild(el('p','mt-3 whitespace-pre-line',r.text));box.appendChild(a)})
}
var ssr=${JSON.stringify(ssrReviews)};
var staff=ssr?Promise.resolve({ok:true,reviews:ssr}):fetch('/api/reviews?venue='+encodeURIComponent(id)).then(function(r){return r.json()}).catch(function(){return null});
staff.then(function(d){paint(d&&d.ok?d.reviews:[])});
function showGuest(){
  // live Google rating, fetched only now that the block is near the viewport; never stored, never cached
  fetch('/api/guest-rating?venue='+encodeURIComponent(id),{cache:'no-store'}).then(function(r){return r.json()}).catch(function(){return null}).then(function(g){
    if(!g||!g.ok)return; // bot, quota, 429, no match, error: block stays hidden
    staff.then(function(){
      var rs=(window.__staff||[]);
      var gs=document.getElementById('gs-g'),ss=document.getElementById('gs-s');
      gs.textContent=g.rating.toFixed(1)+'\\u2605 from '+plural(g.count,'Google review','Google reviews');
      ss.textContent=rs.length?(rs.reduce(function(a,r){return a+r.overall},0)/rs.length).toFixed(1)+' from '+plural(rs.length,'staff ticket','staff tickets'):'No staff tickets yet';
      document.getElementById('gs-link').href=g.url;document.getElementById('gs-block').classList.remove('hidden')
    })
  })
}
var sent=document.getElementById('gs-sentinel');
if(sent){if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();showGuest()}},{rootMargin:'300px'});io.observe(sent)}else showGuest()}
})();</script>`;

export function placeBody(r: DsRecord, reviews: PlaceReview[] | null = null): string {
  const area = r.p ? r.p.slice(0, 3) : '';
  const rev = reviewsHtml(reviews);
  return `<div class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
<a href="/#rate" class="tap inline-flex items-center text-sm">← Back to search</a>
<header class="relative mt-3 rounded-lg border border-line bg-surface p-5 sm:p-6">
<p class="eyebrow text-door">staff reviews · pay · tips</p>
<h1 class="mt-1 font-display text-3xl sm:text-4xl">${esc(r.n)} staff reviews</h1>
<p class="mt-2">${esc(address(r))}</p>
<p class="mt-3 text-sm"><strong>${esc(typeNote(r))}</strong>${area ? ` · <a href="/places/${area}/">more places in ${area}</a>` : ''}</p>
<p class="mt-3 text-xs leading-relaxed text-ink-muted">Listed from Toronto's public DineSafe food-premises inspections. Not hiring right now as far as we know, but if you've worked here, your ticket counts.</p>
</header>
<aside id="ticket-prompt" aria-label="Leave a ticket" class="relative mt-5 rounded-lg border border-line bg-door-soft p-4 sm:p-5">
<p class="eyebrow text-ink">worked here?</p>
<h2 class="mt-1 font-display text-2xl leading-tight sm:text-3xl">Leave a ticket about ${esc(r.n)}</h2>
<p class="mt-1 text-sm">1 minute · anonymous · no sign-up · mostly one tap per question.</p>
<a href="/?venue=${encodeURIComponent(r.id)}#rate" class="tap mt-3 inline-flex w-full items-center justify-center rounded-md border border-door bg-door px-5 py-3 text-lg font-bold text-white no-underline hover:bg-door-hover sm:w-auto">Start my ticket →</a>
</aside>
${guestBlock(r.id)}
<section class="mt-8" aria-labelledby="rev-h">
<h2 id="rev-h" class="font-display text-2xl sm:text-3xl">What people say</h2>
<p id="rev-sum" class="mt-1 text-sm font-bold">${esc(rev.sum)}</p>
<div id="rev-list" class="mt-3 space-y-3" data-ssr="${rev.ssr ? '1' : '0'}">${rev.list}</div>
</section>
${inspectionsSection(r)}
</div>`;
}

export const placeLd = (r: DsRecord, reviews: PlaceReview[] = []) => {
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': r.k === 'bar' ? 'BarOrPub' : r.k === 'cafe' ? 'CafeOrCoffeeShop' : r.k === 'bakery' ? 'Bakery' : r.k === 'icecream' ? 'IceCreamShop' : r.k === 'restaurant' || r.k === 'takeout' ? 'Restaurant' : 'FoodEstablishment',
    '@id': `${SITE}/place/${r.id}/`,
    name: r.n,
    url: `${SITE}/place/${r.id}/`,
    address: { '@type': 'PostalAddress', ...(r.st ? { streetAddress: r.st } : {}), addressLocality: 'Toronto', addressRegion: 'ON', ...(r.p ? { postalCode: r.p } : {}), addressCountry: 'CA' },
  };
  if (reviews.length >= 1) {
    const avg = reviews.reduce((a, x) => a + x.overall, 0) / reviews.length;
    ld.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Math.round(avg * 10) / 10,
      ratingCount: reviews.length,
      bestRating: 5,
      worstRating: 1,
    };
  }
  return ld;
};

export const breadcrumb = (items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
});

/** Title body only; shell template adds " | 86list". Keep full document title ≤ 65 chars. */
const TITLE_BODY_MAX = 56;
const fitTitleBody = (body: string) => {
  const s = body.replace(/\s+/g, ' ').trim();
  if (s.length <= TITLE_BODY_MAX) return s;
  const cut = s.slice(0, TITLE_BODY_MAX - 1);
  const at = cut.lastIndexOf(' ');
  const base = (at >= 24 ? cut.slice(0, at) : cut).replace(/[\s,;:·|/_(\-–—]+$/u, '');
  return `${base || cut}…`;
};
const pickTitleBody = (variants: string[]) =>
  variants.find((t) => t.replace(/\s+/g, ' ').trim().length <= TITLE_BODY_MAX) ?? fitTitleBody(variants[variants.length - 1] ?? '');

export const placeTitle = (r: DsRecord) => {
  const area = r.p ? `${r.p.slice(0, 3)}, Toronto` : 'Toronto';
  return pickTitleBody([
    `${r.n} staff reviews, pay & tips (${area})`,
    `${r.n} staff reviews & pay (${area})`,
    `${r.n} staff reviews (${area})`,
    `${r.n} staff reviews`,
    `${r.n} reviews`,
  ]);
};
export const placeDescription = (r: DsRecord, reviews: PlaceReview[] = []) => {
  const last = r.i[0];
  const insp = `${r.i.length} City of Toronto DineSafe ${r.i.length === 1 ? 'inspection' : 'inspections'} on record, latest ${fmtDate(last.d)}.`;
  if (reviews.length >= 1) {
    const avg = reviews.reduce((a, x) => a + x.overall, 0) / reviews.length;
    return `${reviews.length} staff ${reviews.length === 1 ? 'review' : 'reviews'} of ${r.n} on ${r.st}, Toronto (${avg.toFixed(1)}/5). Pay, tips, scheduling and management from people who worked there. ${insp}`;
  }
  return `Worked at ${r.n} on ${r.st}, Toronto? No staff reviews yet. Leave the first anonymous one on pay, tips, scheduling and management. ${insp}`;
};

/** Area page (/places/M6G/): every place we list in a postal area, with real links so crawlers can reach every venue page. */
export function areaBody(fsa: string, list: [string, string, string, number, number][]): string {
  const rows = list
    .map(([id, name, street, k, st]) => `<li class="border-t border-line"><a href="${st ? '/venues/' : '/place/'}${id}/" class="tap flex flex-col px-3 py-2 sm:flex-row sm:items-baseline sm:justify-between"><span class="font-bold">${esc(name)}</span><span class="text-sm text-ink-muted">${esc(street)} · ${esc(KIND_ONE[KIND_ORDER[k]] ?? 'place')}</span></a></li>`)
    .join('');
  return `<div class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
<a href="/places/" class="tap inline-flex items-center text-sm">← All postal areas</a>
<header class="relative mt-3 rounded-lg border border-line bg-surface p-5 sm:p-6">
<p class="eyebrow text-door">the book, page ${fsa}</p>
<h1 class="mt-1 font-display text-3xl sm:text-4xl">Restaurants, cafés and bars in ${fsa}, Toronto</h1>
<p class="mt-2 text-sm">${list.length} places in this postal area from the City of Toronto's DineSafe inspection list. Tap one to read tickets, see its health inspections, or leave your own.</p>
</header>
<ul class="mt-5 border-x border-b border-line bg-surface">${rows}</ul>
<p class="mt-4 text-xs text-ink-muted">${attribution()}</p>
</div>`;
}

/* ───────── shell assembly ───────── */
export type ShellInput = { title: string; description: string; path: string; robots: string; body: string; ld: unknown[]; script?: string };

export async function renderShell(env: Env, request: Request, s: ShellInput, status = 200): Promise<Response> {
  const res = await env.ASSETS.fetch(new URL('/place-shell/', request.url));
  if (!res.ok) return new Response('Shell missing', { status: 500 });
  let html = await res.text();
  // no hydration: drop framework scripts and their preloads
  html = html.replace(/<script\b(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, '').replace(/<link\b[^>]*\bas="script"[^>]*>/g, '').replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g, '');
  const t = esc(s.title), d = esc(s.description);
  html = html
    .replace(/<meta name="robots" content="[^"]*"\/?>/, `<meta name="robots" content="${s.robots}"/>`)
    .replace(/<meta name="googlebot" content="[^"]*"\/?>/, `<meta name="googlebot" content="${s.robots}"/>`)
    .replace(/@@T@@/g, t)
    .replace(/@@D@@/g, d)
    .replace(/https:\/\/86list\.ca\/place-shell\/?/g, SITE + s.path)
    .replace('@@BODY@@', () => s.body);
  const ld = s.ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('');
  html = html.replace('</head>', () => ld + '</head>');
  if (s.script) html = html.replace('</body>', () => s.script + '</body>');
  return new Response(html, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': status === 200 ? 'public, max-age=600, s-maxage=3600' : 'no-store',
      ...(s.robots.includes('noindex') ? { 'x-robots-tag': 'noindex, follow' } : {}),
    },
  });
}
