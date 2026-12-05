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
- Sources: Government of Canada Job Bank (only postings the employer published directly on Job Bank; robots.txt Crawl-delay 5 s is respected) and the Workable public widget API for employers that use it (JOEY Restaurants). Indeed, LinkedIn, Glassdoor and postings Job Bank mirrors from them are never used.
- Rules: GTA locations only, hospitality roles only (cook, chef, prep, dishwasher/kitchen helper, server, bartender, host), dropped after 30 days or past the posting's expiry date, deduped by employer + title + location. Pay is shown only when the posting states it, otherwise "Pay not disclosed".
- Deploy after a refresh: `npm run build`, then push `out/` to the `gh-pages` branch (add an empty `out/.nojekyll`). The build copies `public/CNAME` (`86list.ca`) into `out/CNAME`; leave that file in the deploy so the custom domain keeps working.

## Reviews: switching submissions on

The review form is complete but honest: until a key is configured the Send button reads "Reviews open soon" and nothing is sent or saved. To switch it on, paste a [Web3Forms](https://web3forms.com) access key (free, 250/month, verify an email to get it, no password or dashboard) into `WEB3FORMS_ACCESS_KEY` in `lib/review-config.ts`. Submissions arrive as email to the key's address = the moderation queue. The key is not a secret. Also set `TAKEDOWN_EMAIL` there before going live. Published reviews are added by hand to `reviews` in `lib/data.ts` (typed `Review`); none exist yet. Research notes: `/workspace/86list-research/contribution-patterns.md`.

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
- `/house-rules/` — Review rules, moderation and takedown/reply policy
- `/employers/` — Free builder (localStorage) + $49/7-day Featured placeholder
- `/fraud-policy/` — ESA fraud policy / about

## Owner

Preet Singh
