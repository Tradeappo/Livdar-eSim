// Results the engines write as text, on memory pages
// (lib/tools-engine/i18n/result-text.js): formulas keep their signs and get
// the reader's number separators, sentences are translated by template, and
// no reachable text of a RESULT_TEXT tool stays in English.
import test from 'node:test';
import assert from 'node:assert/strict';
import { formulaText, textTemplate, textKey, translateResultText, resultTextIn } from '../lib/tools-engine/i18n/result-text.js';
import { RESULT_TEXT, RESULT_RUNS, NEUTRAL_TEXT, eligiblePairs } from '../lib/tools-engine/i18n/auto/eligible.js';
import { choiceRuns, textValues, writesEnglishText } from '../lib/tools-engine/i18n/auto/tm.js';
import { LOCALE_PACKS, LOCALIZED_PAGES, localizeTool, clientL10n } from '../lib/tools-engine/i18n/index.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

test('result text: a formula needs no translation, only the number separators', () => {
  for (const s of ['2 x π x 10 = 62.83', 'c = √(a² + b²)', 'tan θ = 0.5', '1 : 25,000', null]) assert.ok(formulaText(s), String(s));
  for (const s of ['GCF of 4', 'Add the parts', 'Yes']) assert.ok(!formulaText(s), s);
  assert.equal(translateResultText({}, 'de', '4 x 1,234.5 = 4,938'), '4 x 1.234,5 = 4.938');
  assert.equal(translateResultText({}, 'ja', '4 x 1,234.5'), '4 x 1,234.5');
});

test('result text: one template answers for every number, the sign included', () => {
  assert.deepEqual(textTemplate('LCD of 4 and -6 is 1,200'), { template: 'LCD of {1} and {2} is {3}', numbers: ['4', '-6', '1,200'] });
  assert.equal(textKey('Add the parts'), 'Add the parts');
  const dict = { 'LCD of {1} and {2} is {3}': 'kgV von {1} und {2}: {3}' };
  assert.equal(translateResultText(dict, 'de', 'LCD of 4 and -6 is 1,200'), 'kgV von 4 und -6: 1.200');
  // No entry: the audit sees null, the reader the original sentence.
  assert.equal(translateResultText(dict, 'de', 'Add the parts'), null);
  assert.equal(resultTextIn(dict, 'de', 'Add the parts'), 'Add the parts');
  assert.equal(translateResultText(dict, 'de', null), null);
});

test('result text: every translation keeps exactly the numbers of its template', () => {
  const marks = (s) => (s.match(/\{\d+\}/g) || []).sort().join();
  for (const [lang, pack] of Object.entries(LOCALE_PACKS)) {
    for (const [en, local] of Object.entries(pack.assumptions || {})) if (/\{\d+\}/.test(en)) assert.equal(marks(local), marks(en), `${lang}: ${en}`);
  }
});

test('result text: the listed tools write text, and their pages carry its translations', () => {
  const listed = new Set(eligiblePairs().map((p) => p.enSlug));
  for (const slug of RESULT_TEXT) {
    assert.ok(engineToolBySlug(slug), slug);
    assert.ok(listed.has(slug), `${slug} has no localized page`);
    assert.ok(!NEUTRAL_TEXT[slug], `${slug} is in both lists`);
    assert.ok(!writesEnglishText(engineToolBySlug(slug)), slug);
  }
  for (const slug of Object.keys(RESULT_RUNS)) assert.ok(RESULT_TEXT.includes(slug), slug);
});

// The page as the reader gets it: market defaults, examples and choices, with
// the texts the page ships (clientL10n), and number inputs at values the
// collector does not use.
const PROBES = [3, 12, -4, 0.75, 145, 98765];
test('result text: no English sentence reaches the reader', () => {
  let checked = 0;
  const missing = new Set();
  for (const p of LOCALIZED_PAGES.filter((x) => x.generated === 'tm' && RESULT_TEXT.includes(x.enSlug))) {
    const tool = localizeTool(engineToolBySlug(p.enSlug), p.lang);
    assert.equal(tool.resultText, true, `${p.lang}:${p.enSlug}`);
    const { assumptions } = clientL10n(p.lang, p.enSlug);
    const d = resolveDefaults(tool, { today: '2026-12-26', localZone: 'Europe/Berlin', nowTime: '09:00' });
    const base = [d, ...(tool.examples || []).map((e) => ({ ...d, ...e.input })), ...choiceRuns(tool, d)];
    const numbers = tool.inputs.filter((f) => f.type === 'number' || f.type === 'integer');
    for (const input of [...base, ...base.flatMap((r) => numbers.flatMap((f) => PROBES.map((v) => ({ ...r, [f.name]: v }))))]) {
      let r;
      try { r = runTool(tool, input, {}); } catch { continue; }
      if (!r.ok) continue;
      for (const [where, v] of textValues(tool, r.values)) {
        if (v == null) continue;
        checked++;
        if (translateResultText(assumptions, p.lang, v) === null) missing.add(`${p.lang}:${p.enSlug} ${where}: ${textKey(v)}`);
      }
    }
  }
  assert.ok(checked > 1000);
  assert.deepEqual([...missing], []);
});
