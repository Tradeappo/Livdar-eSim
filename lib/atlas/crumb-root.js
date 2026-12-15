// The root of the site for an Atlas page in a given language, for the BreadcrumbList
// JSON-LD (lib/atlas/schema.js). It is the same rule as `crumbRoot` in the visible
// breadcrumb (components/atlas/AtlasPage.jsx, pinned by tests/atlas-directory.test.mjs);
// tests/atlas-breadcrumb-jsonld.test.mjs asserts the two trails agree.
//
// /en/, /de/ and /ro/ are real pages. The other Atlas locales publish no eSIM market, so
// their /{lang}/ is a 307 to the English home page; for those the root of the Atlas IS
// their crawl directory /{lang}/atlas/. A locale that serves no Atlas pages at all has no
// in-language root (null).

import { isPublished } from '../markets.js';
import { languagesServed } from './serve-pages.js';

export function atlasRootPath(locale) {
  if (isPublished(locale)) return '/' + locale + '/';
  if (languagesServed().includes(locale)) return '/' + locale + '/atlas/';
  return null;
}

// A model's first crumb is the site root when it is the home crumb atlas-model.js builds
// ({ name: pack.ui.home, href: '/{lang}/' }). Hub and legacy models start with a section
// instead, and get the root prepended. The test is on the href only: a section crumb whose
// label happened to be the brand name must not be mistaken for the root and lose its link.
export function isRootCrumb(crumb, locale) {
  if (!crumb) return false;
  return crumb.href === '/' + locale + '/' || crumb.href === '/';
}

// The breadcrumb trail of an Atlas page, as rendered (components/atlas/AtlasPage.jsx) AND
// as declared in the BreadcrumbList JSON-LD (lib/atlas/schema.js). One derivation for both,
// so the two cannot drift apart.
//
//   - position 1 is the site root, its href resolved by atlasRootPath() (rootHref may be
//     passed in by the renderer; it is the same rule). A model that starts at the root keeps
//     its own root label; any other model gets a 'Livdar' root prepended.
//   - every other crumb keeps the model's own href. For legacy pages that is the section
//     hub (lib/atlas/hub.js hubCrumb: /en/cities/, /de/staedte/ ...), which exists by
//     construction: the hub lists exactly the live pages of its locale and kind, so a live
//     page implies a non-empty hub. tests/atlas-legacy-breadcrumb.test.mjs pins this
//     against the exported hub set. A crumb without an href stays unlinked.
//   - the last crumb is the page itself and is never a link (href null).
//
// Before this, the renderer replaced the href of crumb 0 with the root for EVERY model, so
// on legacy pages the section crumb ("Cities") pointed at /{lang}/ instead of its hub.
export function breadcrumbTrail(model, rootHref = atlasRootPath(model.locale)) {
  const b = model.breadcrumbs || [];
  const own = b.map((c, i) => ({ name: c.name, href: i === b.length - 1 ? null : c.href || null, root: false }));
  const startsAtRoot = b.length > 1 && isRootCrumb(b[0], model.locale);
  return startsAtRoot
    ? [{ name: own[0].name, href: rootHref, root: true }].concat(own.slice(1))
    : [{ name: 'Livdar', href: rootHref, root: true }].concat(own);
}
