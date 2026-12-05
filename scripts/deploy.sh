#!/usr/bin/env bash
# Daily-routine tail: build once, deploy to Cloudflare Pages and to the GitHub Pages branch.
# Run from the repo root AFTER ingest. Requires CLOUDFLARE_API_TOKEN (never printed) and CLOUDFLARE_ACCOUNT_ID.
#   python3 scripts/ingest-jobs/ingest.py
#   node scripts/sync-reviewed-venues.mjs
#   bash scripts/deploy.sh          # build + wrangler pages deploy + gh-pages push
set -euo pipefail
: "${CLOUDFLARE_API_TOKEN:?set CLOUDFLARE_API_TOKEN}"
export CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:-b65a9d72bb9cafd87ea3e4a3def4818a}"

npm run build

# 1) Cloudflare Pages (static + /functions + D1 binding from wrangler.toml)
npx wrangler pages deploy out --project-name 86list --branch main --commit-dirty=true

# 2) GitHub Pages (86list.ca still points here until the nameservers move to Cloudflare).
#    There is no API on that host: the site detects that and says reviews/featured requests are opening soon.
touch out/.nojekyll
echo "86list.ca" > out/CNAME
TMP=$(mktemp -d)
cp -r out/. "$TMP/"
rm -rf "$TMP/_headers"   # Cloudflare-only file
git fetch -q origin gh-pages
git worktree add -q -f "$TMP-wt" origin/gh-pages --detach
( cd "$TMP-wt" && git rm -rq . && cp -r "$TMP/." . && git add -A \
  && { git diff --cached --quiet || { git -c user.name="86list bot" -c user.email="noreply@86list.ca" commit -qm "Deploy $(date -u +%FT%TZ)"; git push -q origin HEAD:gh-pages; }; } )
git worktree remove --force "$TMP-wt"
rm -rf "$TMP"
echo "deployed: pages.dev + gh-pages"
