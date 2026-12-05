#!/usr/bin/env bash
# Daily-routine tail: build once and deploy to Cloudflare Pages (86list.ca + 86list.pages.dev).
# Run from the repo root AFTER ingest. Requires CLOUDFLARE_API_TOKEN (never printed) and CLOUDFLARE_ACCOUNT_ID.
#   python3 scripts/ingest-jobs/ingest.py
#   python3 scripts/ingest-dinesafe/ingest.py
#   node scripts/sync-reviewed-venues.mjs
#   bash scripts/deploy.sh
# Optional: TAKEDOWN_EMAIL=<address> in the environment shows a public takedown email on /takedown/ and /privacy/ (unset = form only).
set -euo pipefail
: "${CLOUDFLARE_API_TOKEN:?set CLOUDFLARE_API_TOKEN}"
export CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:-b65a9d72bb9cafd87ea3e4a3def4818a}"

npm run build

npx wrangler pages deploy out --project-name 86list --branch main --commit-dirty=true

# Fail-soft: a failed ping must not fail the deploy.
node scripts/ping-indexnow.mjs || echo "indexnow: ping skipped"

echo "deployed: Cloudflare Pages (86list.ca + 86list.pages.dev)"
