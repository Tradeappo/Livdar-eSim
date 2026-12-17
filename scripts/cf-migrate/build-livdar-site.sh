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

# Data that server-rendered routes read at request time. The 50 MiB city-weather shard is only
# reachable from fully prerendered child sitemaps, so it stays out of the bundle (an invented
# sitemap id of that group returns 500 instead of an empty sitemap).
node scripts/cf-migrate/bundle-runtime-files.mjs --project . --out .open-next \
  --wrangler wrangler.jsonc --require-var LIVDAR_DEPLOY_ENV --max-mb 24 \
  --exclude data/atlas/cohorts/by-group/city-weather-pages.json

# Keep the copied config for the deploy step that follows in the same job.
trap - EXIT
echo "built .open-next for $KIND; deploy with: npx wrangler deploy $([ "$KIND" = staging ] && echo '--env staging')"
