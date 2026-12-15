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
// instead, and get the root prepended in the JSON-LD.
export function isRootCrumb(crumb, locale) {
  if (!crumb) return false;
  return crumb.href === '/' + locale + '/' || crumb.href === '/' || crumb.name === 'Livdar';
}
