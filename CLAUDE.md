# Livdar-eSim - livdar.com

**This repository is PUBLIC.** Never commit a private metric (query, click, impression,
session), a secret, or an internal report here, and never put one in a PR description, issue or
Actions log.

## What it is

The livdar.com site, including the **Atlas** programmatic city/country pages for travel and
relocation. LIVDAR is an Urban Life OS: Walking Tour, Pulse, Atlas, Travel, Relocation.

**The repository name is historical. The eSIM product is retired - never optimise, promote or
reintroduce it.** Existing eSIM pages are maintained as retired, non-promotional reference only.

## Stack and hosting

Next.js (App Router) + React. `next.config.mjs`. livdar.com runs on Cloudflare: Worker `livdar-site`
(this repository) behind the Worker `livdar-origin-fallback`; Atlas routes are served by the
`livdar-atlas` worker. Vercel is retired (2026-12-30): a merge to `main` deploys nothing, publishing
is an explicit upload of a Worker version.

**A merge to `main` is not an Atlas R2 release.** The R2 Atlas content is published separately;
see `docs/atlas-r2-maintenance.md` and the `atlas-factory` skill in `seo-data`.

## Verify

```
npm ci
npm test          # node --test tests/*.test.mjs - 105 test files
npm run build     # the real publication gate: quality-gate.mjs, atlas/qa.mjs --preview --ci, next build
```

Also `npm run publication:check`, `npm run gsc:check`, `npm run dashcheck`.

**The build enforces an SEO regression gate:** any change to an indexed title, description, H1
or canonical must be declared in `scripts/seo-regression.mjs` `ALLOWED_DRIFT`. A drift that is
not declared fails the build - that is the gate working, not a bug to route around.

## Atlas

Expansion is **HOLD**. Cohorts 001-004 = 250+250+1000+5000 pages; the live R2 manifest was last
observed at 6,812 pages / 77 sitemaps. HOLD permits diagnosis, keyword discovery, scoped
improvement of existing pages and unpublished qualified drafts - not a new cohort, not bulk
republication, and never blanket deletion, noindex or redirect. Documentation:
`docs/atlas.md`, `docs/atlas-scale.md`, `docs/atlas-scale-limits.md`,
`docs/atlas-private-publication-gate.md`.

## FinOps and deployment guardrails

@AGENTS.md

Apply the FinOps and deployment guardrails before performing infrastructure or build operations.
The mandatory portfolio rule set is `docs/finops/AGENT-GUARDRAILS.md`: read it before any database, secret or production operation.
Read `docs/finops/TOOLKIT-CLOUDFLARE.md` before touching the Toolkit's hosting.

## Portfolio rules (do not restate them here - read them where they live)

- `Tradeappo/seo-data` is the private department repository and holds the shared engineering
  context: `docs/CONSTITUTION.md` (permanent principles), `docs/MEMORY.md` (durable facts),
  `docs/VERIFICATION.md` (the deterministic check for every repo), `docs/STATE.md` (what is
  blocked right now). Read them from `seo-data` when it is in the session; do not copy them here.
- **$0 additional spend.** No paid services, no new keys, no DNS / payment / customer-database
  changes. Owner-only actions are owner-only.
- Never commit or print a secret value. Never put a private metric (query, click, impression,
  session) in a public repository, issue, PR or Actions log.
- Merged, deployed and verified-live are three different states. Say which one you reached.
  Never bypass CI or platform protections.
- Substantial work - a new feature, a complex API integration, a migration, anything touching
  payments, auth or architecture - goes through the `spec-workflow` skill in `seo-data`
  (`specs/<NNN-slug>/{spec,plan,tasks}.md`). A bug fix, a copy change or a metadata fix does not:
  the test is the acceptance criterion.
