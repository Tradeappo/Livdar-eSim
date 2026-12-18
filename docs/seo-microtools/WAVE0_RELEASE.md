# Wave 0 release runbook (Toolkit, 22 APPROVED engine tools)

Owner approval: 2026-12-18, Wave 0 only (22 APPROVED engine tools and their eligible localized pages), one production deployment, after the checks below. No other wave, tool or page is covered.

## How production serves the Toolkit (read from Cloudflare, 2026-12-18)

- `livdar.com/*` runs through the Worker `livdar-origin-fallback`. On the apex host it sends `/en/toolkit`, `/en/toolkit/*`, `/toolkit-assets/*` and `/sitemap/en-toolkit.xml` to the assets-only Worker `livdar-toolkit` (service binding `TOOLKIT`); everything else goes to the Vercel origin, with an R2 snapshot fallback.
- Localized Toolkit paths (`/de/toolkit/...`, `/fr/toolkit/...` and the rest) are not sent to `livdar-toolkit`. Locales that are not a live eSIM market (es, fr, it, pl, pt, ja, ko, id) answer 307 to `/en/` in the front Worker; `/de/toolkit/...` reaches Vercel.
- So the English part of Wave 0 is a new static export uploaded to `livdar-toolkit`. A merge to `main` is not needed and is not part of this release (it would ship unrelated changes).
- The localized pages need, in the same release or a later one: the front Worker routing those paths and their language sitemaps to `livdar-toolkit`, the sitemap index listing them, and the approvals in `APPROVED_LOCALIZATIONS`. Until then the export must keep `APPROVED_LOCALIZATIONS` empty, so no English page carries hreflang to a URL that redirects.

## Roles

- Release branch, approvals (`scripts/tools-engine/approve.mjs --write`) and the export: the integration session, on the owner's confirmation in its own session.
- Upload to `livdar-toolkit` and any change to `livdar-origin-fallback`: the Cloudflare migration session only.
- Independent verification and the post-release checks: the research session.

## Checks before the upload

1. Exact commit of the release branch, recorded with the artifact.
2. `node scripts/tools-engine/verify-toolkit-artifact.mjs <artifact>`: 0 findings. It checks that the page set is the original tools, the hub and the 22 APPROVED tools (no HOLD or BLOCKED page), one self canonical on livdar.com per page, indexable robots meta, hreflang only to pages in the artifact, JSON-LD that parses and no internal Toolkit link to a page outside the artifact.
3. `npm test`, the quality gate, dashcheck, i18n audit, strategic data gate on the build output, bundle budget (integration session).
4. Browser check of the 22 pages and the hub at 390 and 1280 px on the artifact served locally: result rendered, no console error, no overflow, FAQ present, figures of the worked examples matching the engine.
5. Sitemap `/sitemap/en-toolkit.xml` in the artifact: the hub, the original tools and the 22 tools, nothing else.
6. Analytics: the pages load Google Tag Manager only after the Consent Mode defaults; the container forwards `tool_view`, `tool_start`, `tool_complete` and `internal_cta_click` with `tool_id` to GA4; Clarity and the affiliate loader wait for consent.
7. Cost: assets-only Worker; static asset requests are free (FINOPS_COST_MODEL.md). No new resource, plan or binding.

## Upload and live checks

1. Record the current `livdar-toolkit` version before the upload (2026-12-18 16:11 UTC: version 1 at 100 percent).
2. Upload the artifact as a new version; deploy it at 100 percent (assets-only, no canary needed for static files, or a short canary if the migration session prefers).
3. Live checks on livdar.com: the 22 URLs and the hub answer 200 from `x-livdar-origin: toolkit`, no `x-robots-tag: noindex`, robots meta `index, follow`, canonical self; the 10 original tools unchanged; a HOLD URL (for example `/en/toolkit/sip-calculator/`) still 404; `/sitemap/en-toolkit.xml` lists the new URLs; one tool event reaches GA4 DebugView or Realtime after consent.

## Rollback

- Toolkit content: redeploy the previous `livdar-toolkit` version at 100 percent (`wrangler versions deploy <previous version id>@100%`, run by the migration session). Static files only: the rollback is immediate and needs no rebuild.
- Front Worker (only if the localized routing was changed): redeploy its previous version at 100 percent; the cutover version notes already name the version to return to.
- Any error or 5xx from `livdar-toolkit` already falls back to the previous path (Vercel), where the 22 tools answer 404: a failure removes the new pages, it does not break the site.
- After a rollback: resubmit nothing; the sitemap returns to its previous content with the old version.
