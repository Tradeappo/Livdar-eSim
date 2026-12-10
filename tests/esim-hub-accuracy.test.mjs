import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ui } from '../lib/content/ui.js';

// The eSIM product is retired (PR #58) and its destination pages say plans are not on sale.
// The eSIM hub metadata must describe it as a legacy reference: no inflated destination
// count ("over 120" when the sitemaps list far fewer) and no purchase language.

const BUY = {
  en: /\bbuy(ing)?\b|\bpurchas|\border now\b|\bshop\b/i,
  de: /\bkauf(en|st|t)?\b|\bbevor du\b|\bbestell/i,
  ro: /cumpăr|cumper|cumpar|\bcomand/i,
};

test('eSIM hub description makes no destination count claim and no purchase claim', () => {
  for (const l of ['en', 'de', 'ro']) {
    const d = ui(l).hubMeta.esim;
    assert.equal(typeof d, 'string', l + ' has no eSIM hub description');
    assert.ok(d.length >= 50 && d.length <= 160, l + ' eSIM hub description length ' + d.length);
    assert.ok(!/\d/.test(d), l + ' eSIM hub description states a number: ' + d);
    assert.ok(!/120/.test(d), l + ' eSIM hub description repeats the 120 destinations claim');
    assert.ok(!BUY[l].test(d), l + ' eSIM hub description uses purchase language: ' + d);
    assert.ok(d.includes(ui(l).legacyEsim), l + ' eSIM hub description does not say it is the retired legacy reference');
  }
});

test('eSIM hub metadata and CollectionPage read the description from the string table', () => {
  const page = readFileSync(new URL('../app/[lang]/[...slug]/page.jsx', import.meta.url), 'utf8');
  assert.ok((page.match(/description: t\.hubMeta\.esim/g) || []).length >= 2,
    'the eSIM hub no longer takes its description from ui().hubMeta.esim');
  assert.ok(!/120/.test(page.match(/esimHub[\s\S]{0,400}/)?.[0] || ''), 'page.jsx hard codes a 120 claim near the hub');
});
