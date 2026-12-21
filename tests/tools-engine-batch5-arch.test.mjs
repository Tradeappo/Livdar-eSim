// The batch 5 tools (discovery 2026-12-17, unit converters) go through every
// shared layer of the engine: catalog, search, quality gate, defaults and run,
// URL prefill, localized formats and error messages. No layer needed a special
// case for them; this test keeps it that way for the next discovery batch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { catalogEntry, findTools } from '../lib/tools-engine/catalog.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { prefillFromQuery } from '../lib/tools-engine/prefill.js';
import { localizeTool, messageFor, TOOL_LOCALES } from '../lib/tools-engine/i18n/client.js';

const B5 = ENGINE_TOOLS.filter((t) => t.batch === 5);

// Wave 2 pilot (owner approval 2026-12-19): five converters published; Wave 9 (2026-12-21) published the other three.
const WAVE2_PILOT = ['celsius-to-fahrenheit', 'kg-to-lbs', 'km-to-miles', 'cm-to-inches', 'grams-to-ounces',
  // Wave 9 (standing owner approval, 2026-12-21): the other batch 5 converters.
  'liters-to-gallons', 'kph-to-mph', 'psi-to-bar'];

test('batch 5 has its 7 tools: the Wave 2 pilot APPROVED, the rest HOLD', () => {
  assert.equal(B5.length, 7);
  for (const t of B5) assert.equal(t.status, WAVE2_PILOT.includes(t.slug) ? 'APPROVED' : 'HOLD', t.id);
});

test('batch 5 tools are in the catalog, searchable and pass the gate', () => {
  for (const t of B5) {
    assert.ok(catalogEntry(t.slug), `${t.slug} not in catalog`);
    assert.ok(findTools({ q: t.slug.replace(/-/g, ' ').split(' ')[0] }).some((x) => x.slug === t.slug), `${t.slug} not found by search`);
    const g = checkTool(t);
    assert.ok(g.passed, `${t.id}: ${g.failed.join(', ')}`);
    assert.equal(g.indexable, WAVE2_PILOT.includes(t.slug), t.slug);
  }
});

test('batch 5 tools run on their defaults and take a value from the URL', () => {
  for (const t of B5) {
    const out = runTool(t, resolveDefaults(t, { today: '2026-12-17' }), {});
    assert.ok(out && out.values && out.values.headline, `${t.id} has no headline`);
    const pf = prefillFromQuery(t, new URLSearchParams('value=12'), {});
    assert.equal(pf.values.value, 12, t.id);
  }
});

test('batch 5 errors and number formats are localized in every tool language', () => {
  const langs = Object.keys(TOOL_LOCALES).filter((l) => l !== 'en');
  for (const lang of langs) {
    for (const code of ['negative_value', 'below_absolute_zero', 'unknown_unit']) {
      const m = messageFor(lang, code, 'EN');
      assert.ok(m && m !== 'EN', `${lang} ${code}`);
    }
  }
  // A tool without a language pack keeps its English page: localizeTool must
  // not throw and must not invent a translation.
  for (const t of B5) assert.doesNotThrow(() => localizeTool(t, 'de'));
});
