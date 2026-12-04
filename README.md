# Kitchen Door

Jobs and (soon) anonymous workplace reviews for Toronto & GTA hospitality workers.

**Real data only.** Every job is a real, current public posting pulled by `scripts/ingest-jobs/ingest.py` and linked to its original source. Venues are only the real employers/locations that appear in those postings. Reviews start empty; nothing is invented. The preview runs on GitHub Pages at `/kitchendoor` with `noindex` and `robots.txt` disallow.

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
- Deploy after a refresh: `npm run build`, then push `out/` to the `gh-pages` branch (add an empty `out/.nojekyll`).

## Stack

- Next.js static export (`output: 'export'`) + TypeScript + Tailwind CSS
- Design system: Instrument Serif (display), Inter (UI), JetBrains Mono (pay/tips)

## Run locally

```bash
npm install
npm run dev
# Dev ignores basePath convenience; production paths use /kitchendoor
```

## Static build (GitHub Pages)

```bash
npm ci
npm run build
# Output in ./out — served under /kitchendoor/
```

Config: `basePath` + `assetPrefix` `/kitchendoor`, `trailingSlash: true`, `images.unoptimized: true`.

## Routes

- `/` — Home: hero search, employers hiring now, pay transparency snapshot, jobs + filters (20 per page)
- `/jobs/` — Paginated job list (20 per page, `?page=` query, trailingSlash + basePath friendly)
- `/jobs/[id]/` — Job detail, Apply link to the original source, JobPosting JSON-LD (no review markup), fraud report link, Featured CTA
- `/venues/[id]/` — Real employer location, its open postings, empty review state + anonymous form (kept in the browser until reviews open), Featured CTA
- `/employers/` — Free builder (localStorage) + $49/7-day Featured placeholder
- `/fraud-policy/` — ESA fraud policy / about

## Owner

Preet Singh
