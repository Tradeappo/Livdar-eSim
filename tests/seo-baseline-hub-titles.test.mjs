// The three hub types (esim, regions, guides) have no content document, so their title and
// description are built from UI strings. The baseline generator used to rebuild them with its
// own ' | Livdar eSIM' suffix while the page served ' | LIVDAR', so the baseline recorded a
// title no hub actually served and could not see a real hub-title change.
//
// Both now take the title from lib/seo.js hubHead(); the description stays ui().hubMeta[hub],
// which hubHead() returns unchanged (tests/esim-hub-accuracy.test.mjs pins the page reading it).
// generateMetadata in app/[lang]/[...slug]/page.jsx is a Next.js module that cannot be imported
// under node --test, so these tests pin (1) that the generator's hub heads equal hubHead() for
// all nine hubs, and (2) that the page builds every hub title from hubHead() and its
// description from the same string table, with no hard-coded hub title of its own.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildBaseline } from '../scripts/seo-baseline.mjs';
import { hubHead, HUB_TITLE_SUFFIX } from '../lib/seo.js';
import { routes } from '../lib/routes.js';
import { ui } from '../lib/content/ui.js';

const HUBS = [
  ['esimHub', 'esim'],
  ['regionsHub', 'regions'],
  ['guidesHub', 'guides'],
];
const LOCALES = ['en', 'de', 'ro'];
const fresh = buildBaseline();

test('the baseline generator records the nine hub heads from hubHead()', () => {
  let seen = 0;
  for (const [type, hub] of HUBS) {
    for (const lang of LOCALES) {
      const path = routes[type](lang);
      const page = fresh.pages[path];
      assert.ok(page, path + ' missing from the generated baseline');
      assert.equal(page.type, type);
      const head = hubHead(lang, hub);
      assert.equal(page.title, head.title, path + ' title');
      assert.equal(page.description, head.description, path + ' description');
      assert.equal(head.description, ui(lang).hubMeta[hub], path + ' hubHead description is the string table');
      assert.equal(page.h1, head.h1, path + ' h1');
      assert.ok(page.title.endsWith(HUB_TITLE_SUFFIX), path + ' title suffix');
      assert.ok(!page.title.includes('Livdar eSIM'), path + ' still carries the retired suffix');
      seen++;
    }
  }
  assert.equal(seen, 9);
  assert.equal(Object.values(fresh.pages).filter((p) => HUBS.some(([t]) => t === p.type)).length, 9);
});

test('the page builds every hub title from hubHead() and its description from the string table', () => {
  const src = readFileSync(new URL('../app/[lang]/[...slug]/page.jsx', import.meta.url), 'utf8');
  for (const [, hub] of HUBS) {
    assert.match(src, new RegExp("title: hubHead\\(lang, '" + hub + "'\\)\\.title"), hub + ' title');
    assert.match(src, new RegExp('description: t\\.hubMeta\\.' + hub + ','), hub + ' description');
    assert.doesNotMatch(src, new RegExp('t\\.nav\\.' + hub + " \\+ '"), hub + ' has a hard-coded title again');
  }
});
