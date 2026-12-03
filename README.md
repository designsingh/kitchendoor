# Kitchen Door

Workplace intel and jobs for Toronto & GTA hospitality workers — tip handling, pay accuracy, kitchen conditions, and transparent listings.

**Sample data only.** All venues, jobs, and reviews are fictional. Preview is intended for GitHub Pages at `/kitchendoor` with `noindex`.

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

- `/` — Home: hero search, workplace intel, jobs + filters (client-side)
- `/jobs/[id]/` — Job detail + JobPosting JSON-LD + fraud report link
- `/venues/[id]/` — Reviews + anonymous form (localStorage demo)
- `/employers/` — Free builder (localStorage) + $49/7-day Featured placeholder
- `/fraud-policy/` — ESA fraud policy / about

## Owner

Preet Singh
