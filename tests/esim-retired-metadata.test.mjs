import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { destinationContent, publishedDestinationIds } from '../lib/content/index.js';
import { getDestination, localizedName } from '../lib/destinations.js';
import { routes } from '../lib/routes.js';
import { buildBaseline } from '../scripts/seo-baseline.mjs';
import { ALLOWED_DRIFT, compareBaselines } from '../scripts/seo-regression.mjs';

// The eSIM offer is retired. The destination pages stay as a reference, so their
// <title> and meta description (and the OpenGraph, Twitter and Article JSON-LD
// fields derived from them) must read as reference notes, not as a product pitch.

const LOCALES = ['en', 'de', 'ro'];

// Wording that sells or implies a purchase. Negations such as "Nothing here is for
// sale" / "Hier wird nichts verkauft" are deliberately not matched.
const SELLING = {
  en: [/\bbuy/i, /\bplans?\b/i, /paperwork/i, /fast data/i, /\bskip/i, /\bcheap/i, /\bdeal\b/i, /roaming bills/i, /\btrap\b/i, /\binstall/i, /\bactivate/i, /travel esim/i, /\bthe one\b/i],
  de: [/kauf(?!t\b)/i, /\btarif/i, /behördengang/i, /schnell/i, /überspring/i, /günstig/i, /vorbei/i, /\bfalle\b/i, /lohnt/i, /reise-esim/i, /ohne sim-formulare/i],
  ro: [/cumpăr/i, /\bplan/i, /rapid/i, /ieftin/i, /fără factur/i, /fără surprize/i, /ofert/i, /\bnoi\b/i],
};
// Title and description each say the page is a retired / archived eSIM reference.
const RETIRED_MARKER = {
  en: { title: /\(retired eSIM\)$/, description: /^Retired eSIM notes on / },
  de: { title: /\(eSIM-Archiv\)$/, description: /^eSIM-Archiv \(eingestellt\) zu/ },
  ro: { title: /\(arhivă eSIM\)$/, description: /^Arhivă eSIM \(retrasă\) pentru / },
};
const NOT_FOR_SALE = { en: 'Nothing is sold here.', de: 'Hier wird nichts verkauft.', ro: 'Aici nu se vinde nimic.' };
// Names the copy may use for a destination besides its localized name.
const NAME_ALIAS = {
  en: { 'united-arab-emirates': ['UAE'], 'united-states': ['USA'], 'united-kingdom': ['UK'] },
  de: { 'united-arab-emirates': ['VAE'] },
  ro: { 'united-arab-emirates': ['Dubai'] },
};

function pages() {
  const out = [];
  LOCALES.forEach((locale) =>
    publishedDestinationIds(locale).forEach((id) => {
      const dest = getDestination(id);
      out.push({ locale, id, dest, c: destinationContent(locale, id), path: routes.destination(locale, dest) });
    })
  );
  return out;
}

test('every published retired destination page is covered (45 across en, de, ro)', () => {
  const all = pages();
  assert.equal(all.length, 45);
  assert.deepEqual(
    LOCALES.map((l) => all.filter((p) => p.locale === l).length),
    [19, 16, 10]
  );
});

test('retired destination titles and descriptions carry no selling or purchase wording', () => {
  for (const { locale, path, c } of pages()) {
    for (const [field, value] of [['title', c.title], ['description', c.metaDescription]]) {
      for (const re of SELLING[locale]) {
        assert.ok(!re.test(value), path + ' ' + field + ' matches selling pattern ' + re + ': ' + value);
      }
    }
  }
});

test('retired destination titles and descriptions say the page is a retired reference', () => {
  for (const { locale, path, c } of pages()) {
    assert.match(c.title, RETIRED_MARKER[locale].title, path + ' title is not marked as retired');
    assert.match(c.metaDescription, RETIRED_MARKER[locale].description, path + ' description is not marked as retired');
    assert.ok(c.metaDescription.endsWith(NOT_FOR_SALE[locale]), path + ' description does not say nothing is for sale');
  }
});

test('retired destination titles and descriptions name the destination and carry no prices or volumes', () => {
  for (const { locale, id, path, dest, c } of pages()) {
    const names = [localizedName(dest, locale), ...((NAME_ALIAS[locale] || {})[id] || [])];
    assert.ok(names.some((n) => c.title.includes(n)), path + ' title does not name the destination: ' + c.title);
    assert.ok(names.some((n) => c.metaDescription.includes(n)), path + ' description does not name the destination');
    assert.ok(!/\d/.test(c.title.replace(/\bO2\b/, '')), path + ' title carries a number (price or volume?)');
    assert.ok(!/[€$£]|\blei\b|\bGB\b|\d+\s?(%|euro|eur|usd)/i.test(c.title + ' ' + c.metaDescription), path + ' metadata carries a price or data volume');
  }
});

test('retired destination titles and descriptions stay within snippet length bounds', () => {
  for (const { path, c } of pages()) {
    assert.ok(c.title.length <= 60, path + ' title is ' + c.title.length + ' characters');
    assert.ok(c.metaDescription.length >= 110 && c.metaDescription.length <= 158, path + ' description is ' + c.metaDescription.length + ' characters');
  }
  const titles = pages().map((p) => p.c.title);
  assert.equal(new Set(titles).size, titles.length, 'duplicate retired destination titles');
});

test('only retired eSIM destination heads differ from the recorded baseline, and only in title and description', () => {
  const before = JSON.parse(readFileSync(new URL('../reports/seo-baseline.json', import.meta.url), 'utf8'));
  const after = buildBaseline();
  // Indexability depends on the deployment environment, as in the quality gate.
  const envFields = before.indexable !== after.indexable ? new Set(['robots', 'indexable']) : new Set();
  const changed = [];
  for (const [path, a] of Object.entries(before.pages)) {
    const b = after.pages[path];
    assert.ok(b, 'URL disappeared: ' + path);
    for (const field of Object.keys(a)) {
      if (envFields.has(field)) continue;
      if (JSON.stringify(a[field]) !== JSON.stringify(b[field])) changed.push(path + ' ' + field);
    }
  }
  const expectedPaths = pages().map((p) => p.path).sort();
  assert.deepEqual(Object.keys(after.pages).sort(), Object.keys(before.pages).sort(), 'URL set changed');
  // The Romanian head orthography fixes have their own declaration; those pages may
  // differ only in the declared head fields and are left out of the check below.
  // Pinned to the exact five paths and three fields, so another entry that happens
  // to list one of these paths cannot stand in for it.
  const ORTHO_PATHS = [
    '/ro/ghiduri/esim-vs-roaming/', '/ro/ghiduri/how-esim-works/', '/ro/regiuni/balkans/',
    '/ro/regiuni/caribbean/', '/ro/regiuni/central-america/',
  ];
  const orthoEntries = ALLOWED_DRIFT.filter((d) => JSON.stringify([...d.paths].sort()) === JSON.stringify(ORTHO_PATHS));
  assert.equal(orthoEntries.length, 1, 'expected exactly one ALLOWED_DRIFT entry for the Romanian head orthography fixes');
  const ortho = orthoEntries[0];
  assert.deepEqual(ortho.fields, ['title', 'description', 'h1']);
  const orthoChanged = changed.filter((c) => ortho.paths.includes(c.split(' ')[0]));
  orthoChanged.forEach((c) => assert.match(c, / (title|titleLength|description|descriptionLength|h1)$/, 'unexpected change: ' + c));
  changed.splice(0, changed.length, ...changed.filter((c) => !ortho.paths.includes(c.split(' ')[0])));
  // The strict consent rewrite of the privacy and cookie policies has its own
  // declaration and may change only the body word count of exactly those six pages.
  // The correction of 28 December 2026 also changes the description of the three
  // cookie policies ("Three are necessary"), declared in an entry of its own.
  const LEGAL_PATHS = ['/en/privacy/', '/en/cookies/', '/de/datenschutz/', '/de/cookies/', '/ro/confidentialitate/', '/ro/cookie-uri/'];
  const COOKIE_PATHS = ['/en/cookies/', '/de/cookies/', '/ro/cookie-uri/'];
  const legalEntries = ALLOWED_DRIFT.filter((d) => JSON.stringify([...d.paths].sort()) === JSON.stringify([...LEGAL_PATHS].sort()));
  assert.equal(legalEntries.length, 1, 'expected exactly one ALLOWED_DRIFT entry for the strict consent policy rewrite');
  assert.deepEqual(legalEntries[0].fields, ['editorialWords']);
  const cookieEntries = ALLOWED_DRIFT.filter((d) => JSON.stringify([...d.paths].sort()) === JSON.stringify([...COOKIE_PATHS].sort()));
  assert.equal(cookieEntries.length, 1, 'expected exactly one ALLOWED_DRIFT entry for the cookie policy descriptions');
  assert.deepEqual(cookieEntries[0].fields, ['description']);
  changed.filter((c) => LEGAL_PATHS.includes(c.split(' ')[0])).forEach((c) => {
    const cookiePage = COOKIE_PATHS.includes(c.split(' ')[0]);
    assert.match(c, cookiePage ? / (editorialWords|description|descriptionLength)$/ : / editorialWords$/, 'unexpected change: ' + c);
  });
  changed.splice(0, changed.length, ...changed.filter((c) => !LEGAL_PATHS.includes(c.split(' ')[0])));
  const changedPaths = [...new Set(changed.map((c) => c.split(' ')[0]))].sort();
  assert.deepEqual(changedPaths, expectedPaths, 'changed pages are not exactly the retired destination pages');
  changed.forEach((c) => assert.match(c, /^\/(en|de|ro)\/esim\/[^/]+\/ (title|titleLength|description|descriptionLength)$/, 'unexpected change: ' + c));
  // The declaration covers exactly these paths, and the gate passes.
  const entry = ALLOWED_DRIFT.find((d) => d.paths.includes('/en/esim/japan/'));
  assert.ok(entry, 'no ALLOWED_DRIFT entry for the retired destination pages');
  assert.deepEqual(entry.fields, ['title', 'description']);
  assert.deepEqual([...entry.paths].sort(), expectedPaths);
  const result = compareBaselines(before, after, { allowIndexingMismatch: envFields.size > 0 });
  assert.equal(result.ok, true, (result.failures || []).join('\n'));
});
