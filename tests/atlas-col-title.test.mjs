// The English cost of living title and snippet state the gap to the reference
// basket. These tests pin the arithmetic of that gap, the wording on both
// scales, the length limits a search result shows, and the country name in
// the snippet matching the one in the title.
import test from 'node:test';
import assert from 'node:assert/strict';
import { colGap, headingName } from '../lib/atlas/atlas-model.js';
import en from '../lib/atlas/content/lang/en.js';

const H = 'Cost of living in Switzerland';

test('colGap: zero gap on both scales', () => {
  assert.deepEqual(colGap(100, 'index-eu27-100', 2024), { ref: 'eu', pct: 0, year: 2024 });
  assert.deepEqual(colGap(1, 'ratio-us-1', 2025), { ref: 'us', pct: 0, year: 2025 });
  assert.equal(colGap(100.4, 'index-eu27-100', 2024).pct, 0);
});

test('colGap: EU index is points from 100, US ratio is percent from 1', () => {
  assert.equal(colGap(184.3, 'index-eu27-100', 2024).pct, 84);
  assert.equal(colGap(46.8, 'index-eu27-100', 2024).pct, -53);
  assert.equal(colGap(0.31, 'ratio-us-1', 2025).pct, -69);
  assert.equal(colGap(1.12, 'ratio-us-1', 2025).pct, 12);
});

test('title: EU unit, US unit and zero gap', () => {
  assert.equal(en.col.title(H, colGap(184.3, 'index-eu27-100', 2024)), 'Cost of living in Switzerland: 84% above EU average (2024)');
  assert.equal(en.col.title('Cost of living in Greece', colGap(83, 'index-eu27-100', 2024)), 'Cost of living in Greece: 17% below EU average (2024)');
  assert.equal(en.col.title('Cost of living in Thailand', colGap(0.31, 'ratio-us-1', 2025)), 'Cost of living in Thailand: 69% below US prices (2025)');
  assert.equal(en.col.title('Cost of living in X', colGap(100, 'index-eu27-100', 2024)), 'Cost of living in X: level with EU average (2024)');
  assert.equal(en.col.title('Cost of living in X', colGap(1, 'ratio-us-1', 2025)), 'Cost of living in X: level with US prices (2025)');
  // Without a gap the old title stands.
  assert.equal(en.col.title(H), H + ': what the price level actually says');
});

test('title: drops the year rather than run past 60 characters', () => {
  const t = en.col.title('Cost of living in the Netherlands', colGap(121, 'index-eu27-100', 2024));
  assert.equal(t, 'Cost of living in the Netherlands: 21% above EU average');
  assert.ok(t.length <= 60);
});

test('description: wording on both scales, subject form, at most 160 characters', () => {
  const nl = en.col.description({ c: 'Netherlands', named: 'the Netherlands', value: '121', year: 2024, ...colGap(121, 'index-eu27-100', 2024) });
  assert.match(nl, /^Prices in the Netherlands are 21% above the EU average: price level 121 \(EU = 100\) for 2024/);
  const th = en.col.description({ c: 'Thailand', named: 'Thailand', value: '0.31', year: 2025, ...colGap(0.31, 'ratio-us-1', 2025) });
  assert.match(th, /^Prices in Thailand are 69% below US prices: price level 0\.31 \(US = 1\) for 2025/);
  assert.doesNotMatch(th, /below the US\b/);
  const zero = en.col.description({ c: 'X', named: 'X', value: '100', year: 2024, ...colGap(100, 'index-eu27-100', 2024) });
  assert.match(zero, /are level with the EU average/);
  // The longest English name in any cost of living cohort, at the largest gap.
  const long = en.col.description({ c: 'Bosnia and Herzegovina', named: 'Bosnia and Herzegovina', value: '184.3', year: 2024, ...colGap(184.3, 'index-eu27-100', 2024) });
  for (const d of [nl, th, zero, long]) assert.ok(d.length <= 160, d.length + ': ' + d);
});

test('headingName: the snippet names the country as the title does', () => {
  assert.equal(headingName('Cost of living in the Netherlands', 'the Netherlands', 'Netherlands', 'en'), 'the Netherlands');
  assert.equal(headingName('Cost of living in Greece', 'Greece', 'Greece', 'en'), 'Greece');
  // The keyword said turkey, the CLDR name is Türkiye: the title keeps Turkey.
  assert.equal(headingName('Cost of living in Turkey', 'Türkiye', 'Türkiye', 'en'), 'Turkey');
  assert.equal(headingName('Cost of living in the United Kingdom', 'the United Kingdom', 'UK', 'en'), 'the United Kingdom');
  assert.equal(headingName('Cost of living in the Czech Republic', 'Czechia', 'Czechia', 'en'), 'the Czech Republic');
});
