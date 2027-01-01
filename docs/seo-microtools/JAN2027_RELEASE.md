# Toolkit release, 1 January 2027

## What shipped

Source: `release/toolkit-2027-values` at `d46a6652f41132a5de201695070602dda5ee4b8e`.

- Dated 2027 reference values:
  - Late payment interest: EU 2.90 %, DE 2.02 %, UK 4.00 % for the first half of 2027. The second half of 2026 is kept, and interest across the two halves is split by the dates entered.
  - Motorway vignettes: 2027 prices.
- Long-tail examples and related links.
- The embed gallery, with seven frame heights re-measured after the form changes.
- Two new tools, published and linked but held out of the search index for now: `late-payment-interest-calculator` and `motorway-vignette-checker`.
  - They are served with `noindex, follow` and a self-canonical, and are not in `en-toolkit.xml`.
  - To release them, remove the slug from `INDEX_HOLD` in `lib/tools-engine/routing.js`, then build, verify and upload as usual.

## Cloudflare

| | |
|---|---|
| Worker | `livdar-toolkit` |
| Live version | `9c03450b-bc23-4bde-a883-824a150bbd70` (uploaded without traffic 2026-12-31 00:38:24Z) |
| Switched to 100 % | 2027-01-01 07:01:15Z |
| Previous version (rollback) | `8d12860f-1c74-430e-a814-cdda438c117f` |
| Cache purge | none needed |

Rollback: `wrangler versions deploy 8d12860f-1c74-430e-a814-cdda438c117f@100% --name livdar-toolkit -y`,
then purge the zone cache if stale copies persist.

## Checks

- **Before the switch:**
  - generators, gates and translation checks all exit 0;
  - full suite 4229 tests, 4215 pass, 0 fail, 14 skipped;
  - production export 2769 files, 1314 pages, semantic digest `efa2deda…66b8`, matched by two independent builds;
  - non-author technical review passed.
- **Live, about five minutes after the switch:**
  - both new pages answer 200 with `noindex, follow` and a self-canonical;
  - 27 sampled pages in several languages match the export in robots, canonical and title, with no stale copies;
  - `en-toolkit.xml` has 924 locations and is byte-identical to the export;
  - the embed gallery shows the new heights.
- **Not submitted:** no sitemap resubmission and no IndexNow request for this release.

## Known follow-ups

- `scripts/tools-engine/verify-toolkit-artifact.mjs` should accept pages in `INDEX_HOLD` (it currently accepts `noindex` only for embeds and staging).
- Flight arrival embed: one select state is 2 px taller than the wide frame; raise `wide` to 780 with the next change to `lib/toolkit/embeds.js`.
- Hungarian annual vignettes bought from 1 July 2027 run for 365 days; the periods and the fixed-date sentences must change by purchase date before then.
- The consent banner change (Reject with the same style as Accept all) reaches the Toolkit export in the next wave.
