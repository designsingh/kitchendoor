# 86list

Jobs and (soon) anonymous workplace reviews for Toronto & GTA hospitality workers.

**Real data only.** Every job is a real, current public posting pulled by `scripts/ingest-jobs/ingest.py` and linked to its original source. Venues are only the real employers/locations that appear in those postings. Reviews start empty; nothing is invented. The preview runs at [https://86list.ca](https://86list.ca) with `noindex` and `robots.txt` disallow.

## Refreshing job data

```bash
python3 scripts/ingest-jobs/ingest.py          # full run: list pages + new detail pages (~5 s per Job Bank request)
python3 scripts/ingest-jobs/ingest.py --quick  # list pages only; reuses cached detail pages
npm run build                                  # rebuild ./out with the new lib/generated/jobs.json
```

- Output: `lib/generated/jobs.json` (`generatedAt`, `sources`, `jobs`, `venues`). Commit it with the rebuild.
- Detail-page cache: `scripts/ingest-jobs/state/` (gitignored), so daily runs only fetch new postings.
- Sources: Government of Canada Job Bank (only postings the employer published directly on Job Bank; robots.txt Crawl-delay 5 s is respected) and employer careers boards on public ATS APIs whose robots.txt and published terms allow it: Workable widget API (JOEY, LOCAL Public Eatery), Greenhouse Job Board API (Soho House), Breezy HR public feed (The Monocle Café). To add an employer, add its slug to `WORKABLE_ACCOUNTS`, `GREENHOUSE_BOARDS` or `BREEZY_COMPANIES` in `ingest.py`; only GTA food-and-beverage / front-of-house titles pass `classify()`. Each source is independent and fails soft: if one is down the rest still publish, and that source's last good postings are carried over for up to 3 days. ATS postings carry a `feed` field, no `validThrough` (they drop when they leave the board; capped at 180 days old), and are deduped against Job Bank (Job Bank wins). **Not used:** SmartRecruiters (robots.txt `Disallow: /` for generic crawlers: Oliver & Bonacini, Eataly, Hotel X), Workday (MLSE), UltiPro, iCIMS, and Indeed, LinkedIn, Glassdoor or postings Job Bank mirrors from them.
- Rules: GTA locations only, hospitality roles only (cook, chef, prep, dishwasher/kitchen helper, server, bartender, host), dropped after 30 days or past the posting's expiry date, deduped by employer + title + location. Pay is shown only when the posting states it, otherwise "Pay not disclosed".
- Deploy after a refresh: `npm run build`, then `npx wrangler pages deploy out --project-name 86list --branch main` (see below). Legacy GitHub Pages: push `out/` to `gh-pages` with `.nojekyll`; `public/CNAME` is only for that and is harmless on Cloudflare.

## Reviews: storage on Cloudflare (D1 + Pages Functions)

Reviews are stored in our own Cloudflare D1 database (`86list`, id `d3318d91-a0c0-4c96-a438-1a43366356f2`) and served by Pages Functions in `/functions`, deployed alongside the static export. No third-party form service.

- Schema: `migrations/0001_reviews.sql` (`reviews`, `venue_suggestions`, `reports`). Status is `pending` / `approved` / `rejected`. No names, emails or raw IPs: `rl_key` is an HMAC of the IP's network + date with the `RL_SALT` secret, rotating daily, used only for light rate limiting. There's also a site-wide flood guard.
- Public API: `GET /api/health`, `POST /api/reviews` (listed venue or `new_venue`), `POST /api/venues` (suggest a place), `POST /api/reports` (takedown/dispute), `GET /api/reviews?venue=<slug>` and `GET /api/reviews` (board). GET returns **approved only**, month-level dates.
- Moderation: `/admin/` (noindex) + `GET /api/admin/queue`, `POST /api/admin/moderate` (approve/reject/resolve; text is never edited). Auth: `Authorization: Bearer <ADMIN_KEY>` (a Pages secret; Cloudflare Access is not used).
- The client checks `/api/health` at runtime. On Cloudflare the form is live; anywhere without the API (the old GitHub Pages deploy) it says "reviews open soon" and sends nothing. Kill switch: `REVIEWS_ENABLED` in `lib/review-config.ts`. `TAKEDOWN_EMAIL` there is optional; while empty, `/house-rules/` offers only the on-site report form and says so.
- Venue validation uses the venue list bundled at deploy time: `lib/generated/jobs.json` plus `lib/generated/reviewed-venues.json` (venues with any pending/approved review, kept even after their postings expire), so redeploy after each job refresh.
- Featured requests: `POST /api/featured` -> `featured_requests` table, listed in `/admin/` (mark contacted / close). Nothing is charged on-site; we follow up with a $49 CAD payment link or invoice.

### Daily routine and deploy

Order matters (needs `CLOUDFLARE_API_TOKEN` in the env, never printed; `CLOUDFLARE_ACCOUNT_ID=b65a9d72bb9cafd87ea3e4a3def4818a`):

```bash
python3 scripts/ingest-jobs/ingest.py            # refresh lib/generated/jobs.json
node scripts/sync-reviewed-venues.mjs            # D1 -> lib/generated/reviewed-venues.json (keeps venues that have reviews)
git add lib/generated && git commit -m "Refresh Job Bank listings" && git push origin main
bash scripts/deploy.sh                           # build, wrangler pages deploy (86list.pages.dev), push out/ to gh-pages (86list.ca until DNS moves)
```

- `scripts/deploy.sh` builds once, runs `npx wrangler pages deploy out --project-name 86list --branch main`, then pushes the same `out/` to `gh-pages` with `CNAME` (86list.ca) and `.nojekyll`. Once the 86list.ca nameservers move to Cloudflare and the custom domain is attached to the Pages project, drop the gh-pages half.
- The GitHub Pages build has no `/api`: the site detects that and shows "reviews / Featured requests opening soon" instead of a live form.
- Only run `npx wrangler d1 migrations apply 86list --remote` when `migrations/` changed. Secrets (`ADMIN_KEY`, `RL_SALT`) are Pages secrets, set once with `wrangler pages secret put`.
- `sync-reviewed-venues.mjs` never fails the run: if D1 is unreachable it keeps the existing archive and warns.

### Pay data, featured pins, suggestions, sources

- **Pay data** (migration 0004): optional wage / tips per shift / tip-out % / year on the ticket. Only aggregates leave the DB: `GET /api/pay` (city-wide) and `GET /api/pay?venue=slug`, medians shown only at n >= 5 approved points per role (rounded to $0.25). Shown at `/pay/` and on venue pages. The admin queue shows each review's pay fields for moderation.
- **Featured pins**: admin page > "Featured pins" (or `POST /api/admin/pins`). The ref must be a real job id or venue slug. The site reads `GET /api/pins` client-side, so expiry works live, no redeploy. Pin only after payment is confirmed.
- **User-suggested venues**: approving a suggestion in admin gives it a slug and moves its reviews onto it. The page appears at the next sync + deploy (the daily routine already does both).
- **`?from=label`**: kept in sessionStorage and stored on the review as `src` (a-z0-9-, max 24 chars). Admin shows counts by source.
- **Web Analytics**: Cloudflare Web Analytics (cookieless) is enabled from the dashboard (Workers & Pages > 86list > Metrics); the API token cannot create RUM sites.

## Launching (search indexing) and the SEO engine

**Everything is noindex until the launch flag is flipped.** One flag, `lib/launch.json`:

```json
{ "launched": false }
```

| | `launched: false` (now) | `launched: true` |
|---|---|---|
| `<meta name="robots">` | `noindex, nofollow` on every page | `index, follow` (thin pages and `/admin/` stay noindex) |
| `robots.txt` | `Disallow: /` | `Allow: /`, `Disallow: /admin/ /api/`, `Sitemap: https://86list.ca/sitemap.xml` |
| `X-Robots-Tag` header (`out/_headers`, written by `scripts/write-headers.mjs` after every build) | `noindex, nofollow` on everything | only on `/admin/*` |

**To launch:** set `"launched": true` in `lib/launch.json`, open a PR, merge, then `bash scripts/deploy.sh`. For a one-off preview build without committing: `NEXT_PUBLIC_LAUNCHED=true npm run build`. Then follow `/workspace/86list-growth/launch-checklist.md` (domain on Cloudflare, Search Console, sitemap). To roll back, set it to `false` and redeploy (de-indexing already-crawled pages takes time).

What the build generates, all from real data (`lib/seo.ts`):

- **Job pages** `/jobs/<id>/`: `JobPosting` JSON-LD (title, description, datePosted, validThrough, employmentType, baseSalary when stated, hiringOrganization, jobLocation, `directApply: false`, original Job Bank or employer careers link in `sameAs`). A posting whose `validThrough` has passed at build time gets no JobPosting, a visible "expired" notice, noindex, and no sitemap entry. The page also checks the date in the browser, since it is static between deploys.
- **Landing pages** `/jobs/<role>/`, `/jobs/<city>/`, `/jobs/<role>-in-<city>/`. Copy (title, H1, intro) is built from the actual postings (counts, employers, stated wages), so no two are alike. Role-in-city pages exist only with 3+ jobs. Any landing page with fewer than `MIN_ITEMS_TO_INDEX` (3, in `lib/site.ts`) items is built but noindex and left out of the sitemap.
- **Venue pages**: `LocalBusiness` JSON-LD; `AggregateRating` only when `lib/generated/review-stats.json` (written by `scripts/sync-reviewed-venues.mjs` from approved D1 reviews) has data for that venue. Indexed when the venue has a current job or an approved review.
- **Pay pages** `/pay/` and `/pay/<role>/`: honest empty states; indexed per role only when 3+ current postings state a wage. Community medians load live (n >= 5).
- `app/sitemap.ts` (`/sitemap.xml`, with lastmod), canonical URLs on `https://86list.ca`, Open Graph/Twitter tags, `app/icon.svg` + `favicon.ico` + `apple-icon.png`, and lo-fi order-ticket share cards (`opengraph-image.tsx` in `/`, `/pay`, `/pay/[role]`, `/venues/[id]`, `/jobs/[slug]`; fonts in `assets/fonts`).
- After a review is sent, a receipt-style share card (venue name off by default; Web Share API, copy link fallback). `?from=share` is stored as the source.
- Check: `npm run build && node scripts/check-structured-data.mjs` validates all JobPosting/LocalBusiness markup (required + recommended fields), that expired jobs have none, and that every sitemap URL is built, canonical, and indexable. Set `SEO_TODAY=YYYY-MM-DD` to simulate a build date and test expiry.

Daily routine is unchanged (ingest, sync, commit `lib/generated`, deploy): the sitemap, landing pages and expiry are all recomputed on each build.

## Design direction

Deliberately lo-fi, like a cook or server made it: order-ticket and receipt cards, Special Elite + IBM Plex Mono + Caveat (handwriting accent), dashed rules, marker highlight, underlined links, no rounded corners or shadows, door orange as a sparing accent. Tokens live in `app/globals.css`. Keep: body text >= 16px, contrast >= 4.5:1, tap targets >= 44px.

## Stack

- Next.js static export (`output: 'export'`) + TypeScript + Tailwind CSS
- Fonts: Special Elite (display), IBM Plex Mono (everything else), Caveat (accent)

## Run locally

```bash
npm install
npm run dev
```

## Static build (GitHub Pages)

```bash
npm ci
npm run build
# Output in ./out — served at the domain root (https://86list.ca)
```

Config: `trailingSlash: true`, `images.unoptimized: true`. No `basePath` or `assetPrefix` — the site is served from the 86list.ca root. `public/CNAME` contains `86list.ca`.

## Routes

- `/` — Home, reviews-first: venue search (92 real venues) + "add a place" -> 60-second order-ticket review form, "the board" (real counts, honest empty recent-reviews), what we ask, jobs + filters lower down
- `/jobs/[id]/` — Job detail, Apply link to the original source, JobPosting JSON-LD (no review markup), fraud report link
- `/venues/[id]/` — Real employer location, its open postings, empty review state + the same review ticket
- `/house-rules/` — Review rules, moderation, takedown/reply policy + report form
- `/admin/` — Private moderation queue (admin key; noindex)
- `/employers/` — Free builder (localStorage) + $49/7-day Featured placeholder
- `/fraud-policy/` — ESA fraud policy / about

## Owner

Preet Singh
