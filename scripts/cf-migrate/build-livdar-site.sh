#!/usr/bin/env bash
# Builds this repository (livdar-site) as a Cloudflare Worker with OpenNext, without changing
# anything the Vercel build uses: the adapter is installed with --no-save and the Cloudflare
# config files are copied from cloudflare/livdar-site/ into the root only for this build.
#
#   scripts/cf-migrate/build-livdar-site.sh staging|production
#
# Then: npx wrangler deploy [--env staging]   (CI only, behind the approval gate)
#       npx wrangler dev --local --port 8799  (local preview; parity.mjs against production)
set -euo pipefail
KIND="${1:?usage: build-livdar-site.sh staging|production}"
case "$KIND" in staging|production) ;; *) echo "kind must be staging or production" >&2; exit 2;; esac
cd "$(dirname "$0")/../.."

# NEXT_PUBLIC_* values are inlined at build time. Vercel injects them from the project settings;
# here they must be in the build environment, or a production Worker would ship without the
# canonical site URL, GTM and Clarity (pages would still render, so nothing else would catch it).
if [ "$KIND" = production ]; then
  for v in NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_GTM_ID NEXT_PUBLIC_CLARITY_ID; do
    if [ -z "${!v:-}" ]; then echo "FAIL $v is not set for the production build" >&2; exit 2; fi
  done
fi

# The legal operator shown on the privacy pages. The record is private: the app repository writes
# this git-ignored file with frontend/scripts/ops/operator-env.js.
[ -s .env.production.local ] || { echo "FAIL .env.production.local with LIVDAR_OPERATOR is missing" >&2; exit 2; }

OPENNEXT_VERSION=1.21.0
WRANGLER_VERSION=4.176.0
[ -d node_modules ] || npm ci
npm i --no-save "@opennextjs/cloudflare@${OPENNEXT_VERSION}" "wrangler@${WRANGLER_VERSION}"

cp cloudflare/livdar-site/wrangler.jsonc wrangler.jsonc
cp cloudflare/livdar-site/open-next.config.ts open-next.config.ts
trap 'rm -f wrangler.jsonc open-next.config.ts' EXIT

# The build kind decides noindex, analytics and the publication gates (lib/deploy-env.js);
# the Worker states it again at runtime through its vars (wrangler.jsonc).
LIVDAR_DEPLOY_ENV="$KIND" npx opennextjs-cloudflare build
node --env-file=.env.production.local scripts/operator-check.mjs .next/server/app

# Data that server-rendered routes read at request time. The 50 MiB city-weather shard is only
# reachable from fully prerendered child sitemaps, so it stays out of the bundle (an invented
# sitemap id of that group returns 500 instead of an empty sitemap).
node scripts/cf-migrate/bundle-runtime-files.mjs --project . --out .open-next \
  --wrangler wrangler.jsonc --require-var LIVDAR_DEPLOY_ENV --max-mb 24 \
  --exclude data/atlas/cohorts/by-group/city-weather-pages.json

# Prerendered pages live in the incremental cache. With the static-assets cache this is a local
# copy into .open-next/assets (no remote write, no KV or R2): without it every prerendered page
# would be rendered again on request.
npx opennextjs-cloudflare populateCache local $([ "$KIND" = staging ] && echo '--env staging')
FILES=$(find .open-next/assets -type f | wc -l)
BIG=$(find .open-next/assets -type f -size +25M | wc -l)
echo "static assets: $FILES files, $BIG over 25 MiB"
if [ "$FILES" -gt 20000 ] || [ "$BIG" -gt 0 ]; then
  echo "FAIL static assets exceed the per-version limits (20,000 files, 25 MiB a file)" >&2
  exit 1
fi

# Keep the copied config for the deploy step that follows in the same job.
trap - EXIT
echo "built .open-next for $KIND; deploy with: npx wrangler deploy $([ "$KIND" = staging ] && echo '--env staging')"
