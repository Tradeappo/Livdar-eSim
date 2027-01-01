# Atlas R2 maintenance

Scoped maintenance of existing Atlas page models in R2: metadata corrections to pages that are
already published. No cohort expansion, additions, deletions, retirement, Worker deploy or DNS change.

## Read this before adding a release specification

- **Staging and production share one bucket.** On `migrate/atlas-cloudflare`, `cloudflare/wrangler.toml`
  binds `ATLAS_R2` to the same bucket `livdar-atlas-data` in both `env.staging` (`livdar-atlas-staging`)
  and `env.production` (`livdar-atlas`). The uploader writes through the *staging* Worker ingest
  endpoint, but every "staging" write is a **production data write**: the production Worker serves the
  same objects as soon as `atlas/manifest.json` flips. Treat any apply as a production release. The
  bindings are intentionally not changed by this tooling.
- **A push of `data/atlas/r2-maintenance/release.json` to `main` applies automatically.** The workflow
  `atlas-r2-maintenance.yml` runs the dry run and then the apply in the same job when that file changes
  in a push to `main`. Merging a PR that adds or edits it is the release decision. A manual
  `workflow_dispatch` compares only, unless `apply` is set to true.
- **The `atlas-cloudflare-staging` GitHub environment must require reviewers.** The release job uses it
  so the ingest secrets are only released after an explicit approval. Configure *Required reviewers*
  (and prevent self-review) in the repository's environment settings; without it, a merge applies
  with no second human gate.

## Release specification

`data/atlas/r2-maintenance/release.json` (only keys below are accepted, anything else is refused):

```json
{
  "baseVersion": "20261130T145536Z",
  "upload": ["atlas/pages/en/cost-of-living/example/model.json"],
  "delete": [],
  "fields": ["head.title", "head.og.title", "head.twitter.title", "jsonld.WebPage.name", "model.title"],
  "note": "optional string, at most 500 characters"
}
```

- `baseVersion`: the live manifest version; anything else is refused as stale.
- `upload`: 1-500 unique existing model keys matching
  `atlas/pages/<ll>/<segment>/.../model.json` (segments `[A-Za-z0-9_-]`). The export must differ from the
  live bucket in exactly these keys.
- `delete`: must be `[]`.
- `fields`: required field allowlist, a non-empty subset of
  `head.title`, `head.description`, `head.og.title`, `head.og.description`, `head.twitter.title`,
  `head.twitter.description`, `jsonld.WebPage.name`, `jsonld.WebPage.description` (the WebPage node of
  `jsonld["@graph"]`), `model.title`, `model.description`, `model.links`.
- `links`: required when `fields` contains `model.links`, refused otherwise. Maps upload keys to the
  exact internal-link swaps of that page: `{"<upload key>": [{"from": "/ll/old/", "to": "/ll/new/"}]}`
  (synthetic example), 1 to `MAX_LINK_SWAPS_PER_PAGE` (2) pairs per page, keys must be in `upload`,
  each pair exactly `{from,to}`, `from !== to`, no repeated `from` or `to`, and at most
  `MAX_LINK_SWAPS_PER_RELEASE` (30) pairs in the whole release, summed over all pages. Upload allows
  500 keys, so without the release-wide cap one maintenance release could carry up to 1,000 swaps;
  a larger internal-link programme belongs in a reviewed export/registry change, not in maintenance.

### Internal-link swaps (`model.links`)

A swap replaces an entry of the page's `model.links`; it never adds or removes one. Enforced in
`cloudflare/maintenance-core.mjs` (`validateLinkSpec`, `diffLinks`) before any write:

- the list length is unchanged and at most 2 entries differ; every differing entry must match one
  listed `{from,to}` pair by value, and every listed pair must be applied exactly once;
- each changed entry keeps the same key set in the same order, and every key other than `href` and
  `text` (for example `family`, `reason`) is identical, so the link relation is preserved;
- the new `href` matches `^/[a-z]{2}/([A-Za-z0-9_-]+/)+$` (relative, no scheme, `//`, query, fragment,
  dot segments, whitespace or percent-encoding), uses the source page's language prefix, is not the
  page itself, appears once in the page's list after the swap, and is an existing page in the complete
  live listing that the export also contains (no target that is being added or removed);
- the target is **indexable by the export's own data** (`isIndexableRecord`): its exported record has
  that exact path, kind `data`, `hub` or `directory`, a self canonical `https://livdar.com<path>`, no
  `noindex`/`none` robots (string or `{index:false}` on the record, head or model, or a `noindex` flag),
  no redirect field (`redirect`, `redirectTo`, `redirect_to`, `location`) or non-200 `status`, and it is
  listed as a `<loc>` in an exported sitemap. Unknown or unparseable records are refused;
- **eSIM is retired**: a swap may not target an `/<ll>/esim/` or `/<ll>/esims/` path, and a link entry
  that carries an `esim` key (any value) may not be swapped at all, because `esim` is a non-mutable key
  and would otherwise carry over to a non-eSIM target;
- the new `text`, when present, is non-empty plain text of at most 300 characters under the same
  character rules as the head fields.

After apply, live verification checks the swaps **inside the rendered related-links list only**
(`<ul class="atlas-links">`, rendered by `components/atlas/AtlasPage.jsx`; `relatedLinksMatch`):
exactly one such list must exist, each new `href` (relative or `https://livdar.com` absolute) must be in
it and each replaced `href` must be absent from it (unless the reviewed model still lists that href in
another entry). Matching hrefs in the header, CTA, breadcrumb, table or body do not count. Otherwise
the release rolls back.

Link text language: the target is forced to the source page's language prefix; the label itself is
reviewed plain text and is not machine-checked for language.

#### Link swaps do not change `lastmod`

A maintenance release never changes `lastmod`: the record's `lastmod` is outside the field vocabulary
(a changed value is refused as a non-allowlisted change) and sitemaps are not in the maintenance upload
scope, so their `<lastmod>` stays as published. This is deliberate and matches the existing policy for
metadata maintenance (`docs/seo-scale-runbook.md`: lastmod only after a material edit or review, never
a build time). Replacing at most two related-links entries is navigation maintenance, not a material
change of the page's own content, so bumping `lastmod` would be a fake freshness signal. A change that
does warrant a new `lastmod` (rewritten content or data) goes through the regular export and sitemap
release path, not through maintenance.

#### Title and description maintenance does not change `lastmod`

The same rule covers metadata-only maintenance: a release that changes only `title` and/or
`description` (and the OG, Twitter and WebPage JSON-LD fields derived from them) keeps the record's
`lastmod` and the sitemap `<lastmod>` unchanged. Precedents: #71 (30 English cost of living titles and
descriptions), #94 (five Spanish salary titles), #95 (salary descriptions), #96 (the matching salary title
fix that stopped claiming a statutory minimum wage for countries without one in the data) and the five
German salary titles that now state the year and the model's net and gross pay (the same figures the
description and first paragraph already show), and the truthfulness snippets of three tool pages
(`/en/tools/compare-cities/` and `/de/rechner/staedte-vergleich/` show national price levels, not
city prices; `/de/rechner/reisekosten-rechner/` is a holiday budget estimate, not a business-travel
expense calculator), and the answer-led title and description of `/pt/custo-de-vida/portugal/` (the gap
to the EU average on the Eurostat index the page shows), and the travel budget tool snippets in
English, French, Japanese, Spanish and Portuguese (an indicative trip budget on national price levels,
not city prices, as on the German page). A snippet correction is not a
change of the page's content. A change to the body (paragraphs, facts, tables, FAQ) or to the underlying
data is a material edit: it updates `lastmod` and goes through the regular export and sitemap release.

For every in-scope model the old (backup) and new JSON are compared field by field. After removing
the allowlisted fields, the rest of the model must be identical (deep, key order included); any other
difference, a field appearing or disappearing, a non-string or empty value, a value containing
`<`, `>` or any character of the Unicode classes Cc, Cf, Cs, Co, Cn, Zl or Zp (controls, zero-width,
bidi and TAG characters, soft hyphen, lone surrogates, private use, unassigned, line/paragraph
separators), or at least one
changed field missing, is refused before any write. Derived fields present in the model (OG, Twitter,
WebPage JSON-LD, `model.*`) must equal the new `head.title` / `head.description` whenever the derived
field or its source is allowlisted, and the source field must exist. Backup and export bytes must be
the exporter's canonical compact JSON (`JSON.stringify(JSON.parse(body)) === body`, no duplicate keys
or padding) and at most 256 KiB per model. Path, kind and
canonical must also be unchanged.

## Backups

Exact old PUBLIC page model bytes and the live manifest must be saved in
`data/atlas/r2-maintenance/backups/<baseVersion>/atlas/...` by the authorized agent. Every backup must
match the current bucket ETag; an inexact reconstruction is refused. Do not copy private metrics,
secrets or customer data into this public repository.

## Run flow

The existing staging Worker ingest credential is used only against its exact HTTPS origin. Tooling
changes on `main` run a read-only authenticated probe, no page writes. No write can occur on a PR or a
tooling-only merge. On a release the workflow exports, compares all current page/sitemap keys and
prints a deterministic plan (dry run): keys sorted, old/new md5, live manifest etag, base and next
version (the next version is recomputed at apply time) and, per key, the changed allowlisted fields
with old and new public values. The same plan is written to the job's step summary on success and on
failure, including `FAILED - ROLLBACK INCOMPLETE`, with recovery instructions.

The export is built in the `export` job, which has no secrets and installs with
`npm ci --ignore-scripts`; the release job installs nothing, downloads that export as an artifact and
runs the uploader (Node built-ins only) with the ingest secrets. Actions are pinned to commit SHAs and
checkouts do not persist credentials.

The apply writes models, then the versioned manifest, then `atlas/manifest.json` last, and checks the
public HTML and current version. Writes plus live verification are bounded by a 20-minute deadline,
well under the 45-minute job timeout; on expiry the release rolls back and writes the summary.
Ingest error responses are never echoed. Rollback restores original bytes after a write/readback or live
verification failure where no concurrent change occurred. It is not a transactional storage protocol:
a runner crash or concurrent writer can require manual recovery from the backups and the step summary.
A verified real release and credential probe are still necessary before declaring autonomous release
complete. No new credentials, paid services, Worker deploy, DNS, retirement or cohort expansion.

## Replacing a reviewed list of whole objects

`scripts/atlas/r2-release.mjs` replaces exactly the objects of a list in
`data/atlas/r2-maintenance/lists/` (key, md5 of the live object, sha256 of the new one). It
compares by default and writes only with `--backup`, `--apply` or `--restore`. Each list needs
its own approval. In a checkout of the release commit:

```
npm ci --ignore-scripts
node scripts/atlas/shard-manifests.mjs && node scripts/atlas/export-cloudflare.mjs
node scripts/atlas/r2-release.mjs --list LIST --commit SHA --base VERSION             # compare
node scripts/atlas/r2-release.mjs --list LIST --commit SHA --base VERSION --backup    # then --apply
```

VERSION is the live manifest version; after one list is applied, the next one uses the new
version. For the weather list, first set `REVISED_AT` in `apply-station-weather.mjs` to the
release time, export, run with `--refresh`, and commit both files: that commit is SHA.
