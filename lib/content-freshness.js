// Version-controlled publication metadata. Change these values only when the
// corresponding source family is materially edited or re-reviewed. Never derive
// them from the build clock: a sitemap lastmod that moves on every deploy tells
// search engines nothing and teaches them to ignore it.
//
// `destinations` (the legacy /<lang>/esim/<destination>/ pages, sitemap
// <lang>-destinations): every published destination page lost its plan slots,
// select buttons, "View plans" heading and availability button in #123 (merged
// d7028a6, 2026-12-16) and #124 (merged 9670216, 2026-12-16).
export const CONTENT_LAST_MODIFIED = Object.freeze({
  core: '2026-09-21T00:00:00.000Z',
  destinations: '2026-12-16T00:00:00.000Z',
  regions: '2026-09-21T00:00:00.000Z',
  guides: '2026-09-22T00:00:00.000Z',
});

// Per-route overrides for core pages whose visible content changed after their
// family date. Keys are lib/routes.js route keys; each date is the UTC day of
// the main-branch merge commit of the last PR that changed what the page shows
// (all three content locales changed together in each PR). Refactors, test-only
// commits, analytics plumbing and shared site chrome (header/footer/consent
// banner) do not count as a material change of a page.
//
//   home        #104 69aabc4 2026-12-10 (home FAQ, "why" section, V41 copy;
//               after #103 cd66d45 2026-12-10, H1 and purchase-flow copy)
//   esimHub     #104 69aabc4 2026-12-10 (same V41 shell copy as home;
//               #101 343e2cb 2026-12-10 legacy hub description)
//   regionsHub  #58  f6afc57 2026-11-30 (title suffix "| Livdar eSIM" -> "| LIVDAR")
//   guidesHub   #58  f6afc57 2026-11-30 (same title change)
//   privacy     #108 4521612 2026-12-10 (after #107 d3dfd3b 2026-12-10)
//   cookies     #108 4521612 2026-12-10
//
// Not listed, still on their family date: compatibility (core), the region and
// guide pages (regions, guides families).
export const ROUTE_LAST_MODIFIED = Object.freeze({
  home: '2026-12-10T00:00:00.000Z',
  esimHub: '2026-12-10T00:00:00.000Z',
  regionsHub: '2026-11-30T00:00:00.000Z',
  guidesHub: '2026-11-30T00:00:00.000Z',
  privacy: '2026-12-10T00:00:00.000Z',
  cookies: '2026-12-10T00:00:00.000Z',
});

export function lastModifiedFor(family) {
  const value = CONTENT_LAST_MODIFIED[family] || CONTENT_LAST_MODIFIED.core;
  return new Date(value);
}

// The lastmod of one non-Atlas page: its route override when it has one, its
// family date otherwise. An override never moves a page earlier than its family.
export function lastModifiedForRoute(routeKey, family = 'core') {
  const base = lastModifiedFor(family);
  const value = Object.prototype.hasOwnProperty.call(ROUTE_LAST_MODIFIED, routeKey) ? ROUTE_LAST_MODIFIED[routeKey] : null;
  if (!value) return base;
  const override = new Date(value);
  return override > base ? override : base;
}
