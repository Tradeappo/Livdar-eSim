# SEO architecture of the engine tools

- **One URL per tool**: `/en/toolkit/{slug}/`, the same base as the published
  Toolkit. Slugs are checked against the published ones (no collision).
- **Modes are not URLs**: six research candidates (for example flight duration,
  fuel economy conversion) are modes of a parent tool.
- **No geographic cartesian pages**: places are chosen inside the tool. Airport,
  city and country pages belong to the Atlas entity owners; a research candidate
  that would compete with them is held (`HOLD_ATLAS_COLLISION`).
- **Existing owners win**: 14 candidates are served by a published Toolkit or
  Atlas tool and get no new page.
- **Indexability**: a URL becomes indexable only when the owner sets
  `APPROVED` and the quality gate passes (20 checks: metadata, slug, engine,
  content, sources and licences, CTA, related links, risk review, functional
  run). Until then the page is `noindex,follow`, which crawlers can read.
- **Sitemap**: `lib/toolkit/sitemap.js` is unchanged and lists only the 10
  published tools and the hub. The manifest marks `sitemap=false` for every
  engine URL.
- **Metadata**: title, description and H1 per tool from the registry, self
  canonical via `buildMetadata`, JSON-LD WebApplication and BreadcrumbList.
- **Content**: short answer, worked examples computed by the engine at build
  time, method, limits, sources, all in the HTML (folds, closed by default).
- **Hreflang** (2026-12-17): 26 localized pages in 7 languages exist
  (`LOCALIZATION.md`). Alternates (language versions plus x-default English)
  are emitted in metadata and in the sitemap only for approved localizations
  (`publishedToolAlternates`); none is approved, so the English output is
  unchanged. Previews show the alternates of every routed version.
- **Canonical**: every engine and localized page is self canonical; a
  localized page never points its canonical at English.
- **Sitemaps** (2026-12-17): `en-toolkit` unchanged (10 tools and the hub,
  plus approved engine tools once published). A `{lang}-toolkit` sitemap is
  added per language only when that language has an approved page.
- **Internal linking**: each engine page links its related tools (same
  language on localized pages), the hub, the other language versions (nav on
  the page) and two LIVDAR sections: the primary CTA (`cta`) and a secondary
  CTA chosen by family (`lib/tools-engine/ctas.js`), never the same section;
  the quality gate checks both.
- **Geographic variants** (`lib/tools-engine/variants.js`): three families
  (airport to airport, symmetric; city to city time, directional; city to
  nearest airport, blocked because Atlas owns it). Candidates come only from
  `data/tools-engine/variant-seeds.json`; a symmetric pair has one canonical
  URL (codes in alphabetical order); duplicates, identical entities, pairs under
  100 km and unknown entities are blocked. No variant is routed or listed.
- **Context into the app**: a tool's city, when it is one of the 25 LIVDAR
  destinations, is handed to the app through its shared destination key on
  livdar.com, so "Find a stay in Tokyo" opens Stay on Tokyo.
