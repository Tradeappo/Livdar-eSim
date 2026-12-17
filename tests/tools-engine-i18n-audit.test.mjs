// Every string a reader sees on a localized engine tool page is translated:
// page text, labels, options, units, results, examples, assumptions, warnings
// and every error message. See lib/tools-engine/i18n/audit.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditAll, loadPlaces, wordless } from '../lib/tools-engine/i18n/audit.js';
import { MESSAGES } from '../lib/tools-engine/format.js';
import { MESSAGES_L10N } from '../lib/tools-engine/i18n/ui.js';
import { LOCALE_PACKS, localizeTool } from '../lib/tools-engine/i18n/client.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { autonym } from '../lib/tools-engine/i18n/locales.js';

const DASHES = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/;

test('i18n audit: no English string left on any localized engine page', async () => {
  const gaps = auditAll({ places: await loadPlaces() });
  assert.deepEqual(gaps.slice(0, 10), [], `${gaps.length} gaps`);
});

test('i18n audit: every engine message exists in every pack language, without dash variants', () => {
  for (const lang of Object.keys(LOCALE_PACKS)) {
    for (const code of Object.keys(MESSAGES)) {
      const m = MESSAGES_L10N[lang][code];
      assert.ok(m && m !== MESSAGES[code], `${lang} ${code}`);
      assert.ok(!DASHES.test(m), `${lang} ${code} has a dash variant`);
    }
  }
});

test('i18n audit: the wordless rule keeps units and codes, flags words', () => {
  for (const s of ['km/h', 'L/100 km', '%', 'kWh', 'EUR', 'mpg (US)', 'IATA']) assert.ok(wordless(s), s);
  for (const s of ['hours', '% of price', 'Distance']) assert.ok(!wordless(s), s);
});

test('i18n: suffixes, hints and empty tables are translatable for new tools', () => {
  const base = engineToolBySlug(Object.keys(LOCALE_PACKS.de.tools)[0]);
  const f = base.inputs[0];
  const fake = { ...LOCALE_PACKS.de.tools[base.slug], suffixes: { [f.name]: 'Stunden' }, hints: { [f.name]: 'Hinweis' } };
  const saved = LOCALE_PACKS.de.tools[base.slug];
  LOCALE_PACKS.de.tools[base.slug] = fake;
  try {
    const t = localizeTool(base, 'de');
    assert.equal(t.inputs[0].suffix, 'Stunden');
    assert.equal(t.inputs[0].hint, 'Hinweis');
  } finally {
    LOCALE_PACKS.de.tools[base.slug] = saved;
  }
});

test('i18n: language versions are listed under their own names', () => {
  assert.equal(autonym('de'), 'Deutsch');
  assert.equal(autonym('id'), 'Bahasa Indonesia');
  assert.equal(autonym('ja'), '日本語');
  assert.equal(autonym('en'), 'English');
});
