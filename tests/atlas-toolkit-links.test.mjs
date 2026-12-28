import test from 'node:test';
import assert from 'node:assert/strict';
import { TOOLKIT_LINKS, FAMILY_TOOL, toolkitLinkFor, withToolkitLink } from '../lib/atlas/toolkit-links.js';

test('every Toolkit target is a /<lang>/toolkit/<slug>/ path in the language it is listed under, with an anchor', () => {
  for (const [tool, byLang] of Object.entries(TOOLKIT_LINKS)) {
    for (const [lang, [href, text]] of Object.entries(byLang)) {
      assert.match(href, new RegExp('^/' + lang + '/toolkit/[a-z0-9-]+/$'), tool + ' ' + lang);
      assert.ok(text && text.length < 60 && !/[\u2013\u2014\u2212]/.test(text), tool + ' ' + lang);
    }
  }
  for (const tool of Object.values(FAMILY_TOOL)) assert.ok(TOOLKIT_LINKS[tool], tool);
});

test('a weather page gets one Toolkit link in its own language, appended after the related links', () => {
  const model = { family: 'weather.city-month', locale: 'de', links: [{ href: '/de/wetter/berlin/', text: 'Berlin' }] };
  const links = withToolkitLink(model);
  assert.equal(links.length, 2);
  assert.deepEqual(links[0], model.links[0]);
  assert.equal(links[1].href, '/de/toolkit/celsius-in-fahrenheit/');
  assert.equal(links[1].text, 'Celsius in Fahrenheit umrechnen');
  assert.equal(model.links.length, 1, 'the model is not mutated');
});

test('no cross language link, no link for unlisted families, no duplicate', () => {
  assert.equal(toolkitLinkFor({ family: 'weather.city-month', locale: 'nl' }), null);
  assert.equal(toolkitLinkFor({ family: 'cost-of-living.country', locale: 'fr' }), null);
  assert.equal(toolkitLinkFor({ family: 'rankings.index', locale: 'en' }), null);
  const m = { family: 'events.country-holidays', locale: 'en', links: [{ href: '/en/toolkit/business-days-calculator/', text: 'x' }] };
  assert.equal(withToolkitLink(m).length, 1);
  assert.deepEqual(withToolkitLink({ family: 'sport.city-season', locale: 'en', links: [] }), []);
});
