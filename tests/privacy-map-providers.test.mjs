// The privacy policies name every provider that delivers map tiles or pictures in the app.
import test from 'node:test';
import assert from 'node:assert/strict';
import { legalContent } from '../lib/content/index.js';

test('en, de and ro name the same map and picture providers in one paragraph', () => {
  for (const locale of ['en', 'de', 'ro']) {
    const paragraphs = JSON.stringify(legalContent(locale, 'privacy')).split('","');
    const found = paragraphs.filter((p) => p.includes('jsDelivr') && p.includes('OpenFreeMap'));
    assert.equal(found.length, 1, locale);
    for (const name of ['Unsplash', 'OpenStreetMap', 'OpenFreeMap', 'Miami', 'U.S. Geological Survey', 'Pexels', 'Wikimedia Commons']) {
      assert.ok(found[0].includes(name), locale + ' does not name ' + name);
    }
  }
});
