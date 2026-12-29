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
//   home        2026-12-29 (the sample cards are labelled as samples). Earlier:
//               #104 69aabc4 2026-12-10 (home FAQ, "why" section, V41 copy;
//               after #103 cd66d45 2026-12-10, H1 and purchase-flow copy)
//   esimHub     #139 05d6fe2 2026-12-17 (advisor provider/price cell, trip card
//               and the unreachable plan drawer, modal and filter-sheet markup
//               de-promoted or removed; after #138 4219b53 2026-12-16, which
//               removed the sample plan grid with its prices, the provider
//               carousel with the provider names and "View sample plans", and
//               #137 baec7b0 2026-12-16, which neutralised the hub's
//               plan-shopping copy and the plan counter. #128 c25f0cc
//               2026-12-16 rewrote the 45 retired destination titles and
//               descriptions the hub renders as its directory cards.
//               Earlier: #104 69aabc4 2026-12-10 same V41 shell copy as home;
//               #101 343e2cb 2026-12-10 legacy hub description)
//   regionsHub  #58  f6afc57 2026-11-30 (title suffix "| Livdar eSIM" -> "| LIVDAR")
//   guidesHub   #58  f6afc57 2026-11-30 (same title change)
//   privacy     2026-12-29 (the privacy settings link in every footer; after 2026-12-28 accounts, Cloudflare, Neon, Resend, Formspree, outside videos,
//               contact hello@livdar.com, unconfirmed retention and transfer statements
//               removed; after #155 2026-12-26 and #108 4521612 2026-12-10). The date is
//               the planned merge day: if the merge lands on another UTC day, set that day.
//   cookies     2026-12-29 (the privacy settings link; after 2026-12-28 livdar_media, livdar_session, outside videos, Clarity's own
//               domains; after #155 2026-12-26 and #108 4521612)
//
// Not listed, still on their family date: compatibility (core) and the guide
// pages (guides family). Region pages: see PAGE_LAST_MODIFIED below.
export const ROUTE_LAST_MODIFIED = Object.freeze({
  home: '2026-12-29T00:00:00.000Z',
  esimHub: '2026-12-17T00:00:00.000Z',
  regionsHub: '2026-11-30T00:00:00.000Z',
  guidesHub: '2026-11-30T00:00:00.000Z',
  privacy: '2026-12-29T00:00:00.000Z',
  cookies: '2026-12-29T00:00:00.000Z',
});

// Per-page overrides for pages of a family whose visible content changed after
// the family date, keyed family -> locale -> page id (region id for `regions`).
// Same rule as above: the UTC day of the main-branch merge commit of the last PR
// that changed what that page shows.
//
// Region pages (renderRegion) show the region name, one tile per destination of
// the region (localized name; a link when the destination is published in that
// locale, a dimmed tile otherwise) and the region copy. All three PRs below
// merged on 2026-09-22 UTC, after the `regions` family date:
//
//   #11 55d0e34 2026-09-22 10:11Z  German umlauts (lib/destinations.js and
//       lib/content/de/regions.js): de region names Südostasien and Südamerika;
//       de destination names Türkei, Großbritannien, Österreich, Rumänien,
//       Dänemark (europe), Südkorea (asia), Ägypten, Südafrika, Äthiopien
//       (africa); Ägypten in the de africa copy. en and ro text unchanged.
//   #9  c03d9d6 2026-09-22 08:47Z  published canada, mexico (north-america),
//       india (asia), indonesia, vietnam (southeast-asia) in en and de, so those
//       tiles became links on the en and de region pages.
//   #12 aab305c 2026-09-22 10:18Z  published spain, greece, italy (europe) in en.
//
// Not listed, still on the family date: every ro region page, and the en/de
// pages of central-america, caribbean, middle-east, oceania, balkans (plus
// south-america and africa in en).
const D20260922 = '2026-09-22T00:00:00.000Z';
export const PAGE_LAST_MODIFIED = Object.freeze({
  regions: Object.freeze({
    de: Object.freeze({
      europe: D20260922, // #11
      asia: D20260922, // #11, #9
      'southeast-asia': D20260922, // #11, #9
      'south-america': D20260922, // #11
      africa: D20260922, // #11
      'north-america': D20260922, // #9
    }),
    en: Object.freeze({
      europe: D20260922, // #12
      asia: D20260922, // #9
      'southeast-asia': D20260922, // #9
      'north-america': D20260922, // #9
    }),
  }),
});

const own = (obj, key) => obj != null && typeof key === 'string' && Object.prototype.hasOwnProperty.call(obj, key);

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

// The lastmod of one page of a family (e.g. a region page): its per-locale page
// override when it has one, its family date otherwise. Only own keys count, so
// "constructor" or "__proto__" never resolve to a prototype member, and an
// override never moves a page earlier than its family.
export function lastModifiedForPage(family, locale, pageId) {
  const base = lastModifiedFor(family);
  const byLocale = own(PAGE_LAST_MODIFIED, family) ? PAGE_LAST_MODIFIED[family] : null;
  const pages = own(byLocale, locale) ? byLocale[locale] : null;
  const value = own(pages, pageId) ? pages[pageId] : null;
  if (typeof value !== 'string') return base;
  const override = new Date(value);
  return override > base ? override : base;
}
