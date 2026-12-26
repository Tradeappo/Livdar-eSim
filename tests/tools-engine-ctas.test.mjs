// The "Continue in LIVDAR" buttons: every tool leads into two different
// sections that exist, in the page's language, and the city a tool knows
// reaches the planner.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CTA_BY_SLUG, CTA_KEYS, ATLAS_HUB_LANGS, ctaView, primaryCta, secondaryCta } from '../lib/tools-engine/ctas.js';
import { APP_DESTINATIONS, appDestinationForOption, ctaHref } from '../lib/tools-engine/destinations.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { TOOL_SLUGS } from '../lib/toolkit/registry.js';
import { TOOLKIT_L10N } from '../lib/tools-engine/i18n/index.js';
import { UI } from '../lib/tools-engine/i18n/ui.js';

test('the table names existing tools and two different known sections', () => {
  const known = new Set([...TOOL_SLUGS, ...ENGINE_TOOLS.map((t) => t.slug)]);
  for (const [slug, pair] of Object.entries(CTA_BY_SLUG)) {
    assert.ok(known.has(slug), slug);
    assert.equal(pair.length, 2, slug);
    assert.ok(pair.every((k) => CTA_KEYS.includes(k)) && pair[0] !== pair[1], slug);
  }
  for (const slug of TOOL_SLUGS) assert.ok(CTA_BY_SLUG[slug], `${slug}: an original tool has buttons`);
});

test('the table wins over the tool; a tool outside it keeps its own sections', () => {
  const planner = ENGINE_TOOLS.find((t) => t.slug === 'sightseeing-day-planner');
  assert.deepEqual([primaryCta(planner), secondaryCta(planner)], ['plan', 'walkingTour']);
  const other = ENGINE_TOOLS.find((t) => t.slug === 'hotel-cost-calculator');
  assert.deepEqual([primaryCta(other), secondaryCta(other)], ['stay', 'pulse']);
});

test('a localized page opens the Atlas of its language, or the English one', () => {
  assert.equal(ctaView('atlas').path, '/en/atlas/');
  assert.deepEqual(ctaView('atlas', 'de', UI.de.cta), { path: '/de/atlas/', label: UI.de.cta.atlas[0], line: UI.de.cta.atlas[1] });
  assert.equal(ctaView('atlas', 'ko', UI.ko.cta).path, '/en/atlas/');
  assert.equal(ctaView('nothing'), null);
  for (const lang of Object.keys(UI)) for (const key of CTA_KEYS) {
    const v = ctaView(key, lang, UI[lang].cta);
    assert.ok(v.label && v.line && !/undefined/.test(v.path), `${lang} ${key}`);
  }
  assert.ok(ATLAS_HUB_LANGS.includes('en'));
});

test('the planner link carries a LIVDAR destination, the other links do not change', () => {
  assert.equal(ctaHref('/plan', 'New York'), '/plan?city=New%20York');
  assert.equal(ctaHref('/plan', null), '/plan');
  assert.equal(ctaHref('/#stay', 'Paris'), '/#stay');
});

test('a city chosen from a list is matched to a LIVDAR destination', () => {
  const field = ENGINE_TOOLS.find((t) => t.slug === 'sea-temperature-by-month').inputs.find((f) => f.name === 'city');
  const pick = (label) => appDestinationForOption(field, field.options.find((o) => o.label === label).value);
  assert.equal(pick('Barcelona (ES)').name, 'Barcelona');
  assert.equal(pick('Agadir (MA)'), null);
  assert.equal(appDestinationForOption(field, 'nothing'), null);
  assert.equal(APP_DESTINATIONS.length, 25);
});

test('every tool page template shows the buttons', () => {
  for (const f of ['ToolPage.jsx', 'LocalizedToolPage.jsx']) assert.match(readFileSync(new URL(`../components/toolkit/${f}`, import.meta.url), 'utf8'), /<ContinueButtons slug=/);
});

test('the green button keeps its white text when it is a link', () => {
  const css = readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8');
  assert.match(css, /\.tk a\.tk-btn:not\(\.tk-btn-ghost\) \{ color: #ffffff; \}/);
});

test('every language of an original tool has its own words for both buttons', () => {
  // JSX does not load in node:test, so the words of the languages without an interface pack are read from the source.
  const extra = readFileSync(new URL('../components/toolkit/ContinueButtons.jsx', import.meta.url), 'utf8');
  for (const [slug, langs] of Object.entries(TOOLKIT_L10N)) for (const lang of Object.keys(langs)) for (const key of CTA_BY_SLUG[slug]) {
    const row = extra.match(new RegExp(`^  ${lang}: \\{.*$`, 'm'))?.[0] || '';
    assert.ok(UI[lang]?.cta[key] || row.includes(`${key}: [`), `${slug} ${lang} ${key}`);
  }
});
