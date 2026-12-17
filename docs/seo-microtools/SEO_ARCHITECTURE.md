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
- **Hreflang**: not added. The Toolkit is English only; hreflang will come with
  real localized pages.
- **Geographic variants** (`lib/tools-engine/variants.js`): three families
  (airport to airport, symmetric; city to city time, directional; city to
  nearest airport, blocked because Atlas owns it). Candidates come only from
  `data/tools-engine/variant-seeds.json`; a symmetric pair has one canonical
  URL (codes in alphabetical order); duplicates, identical entities, pairs under
  100 km and unknown entities are blocked. No variant is routed or listed.
- **Context into the app**: a tool's city, when it is one of the 25 LIVDAR
  destinations, is handed to the app through its shared destination key on
  livdar.com, so "Find a stay in Tokyo" opens Stay on Tokyo.
