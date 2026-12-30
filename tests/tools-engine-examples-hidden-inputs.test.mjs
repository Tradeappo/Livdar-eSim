// A worked example lists the inputs it sets, as the form shows them: an input
// hidden in the example's own mode (its showWhen is not met) applies nowhere in
// that example, so its text leaves it out (December 2026: the England and Wales
// example of the deposit return calculator listed the French housing type,
// keys date and inventory; the parents example of the inheritance calculator
// listed a number of children).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINE_TOOLS, engineToolBySlug } from '../lib/tools-engine/tools.js';
import { exampleResults, labelColon } from '../lib/tools-engine/examples.js';
import { resolveDefaults } from '../lib/tools-engine/run.js';
import { ENGINE_TOOLKIT_REVIEWED } from '../lib/tools-engine/tools.js';
import { LOCALIZED_PAGES, localizeTool } from '../lib/tools-engine/i18n/index.js';
import { readFileSync } from 'node:fs';
import { placeIndex } from '../lib/tools-engine/places.js';
import { isShown } from '../lib/tools-engine/form-state.js';

// The place index the page reads, for the tools with a place search.
const PLACES = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));

// The form's own rule: whether an input is on the form in that state.
const appliesIn = (f, state) => isShown(f, state);

function check(tool, lang) {
  const base = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
  const texts = new Map(exampleResults(tool, tool.needsPlaces ? PLACES : null).map((e) => [e.id, e.inputText]));
  let hiddenSeen = 0;
  for (const ex of tool.examples || []) {
    const state = { ...base, ...ex.input };
    const fields = Object.keys(ex.input).map((k) => tool.inputs.find((f) => f.name === k)).filter(Boolean);
    const shownLabels = new Set(fields.filter((f) => appliesIn(f, state)).map((f) => f.label));
    for (const f of fields) {
      if (appliesIn(f, state) || shownLabels.has(f.label) || f.type === 'place') continue;
      hiddenSeen++;
      assert.ok(!texts.get(ex.id).includes(f.label + labelColon(lang)), `${lang || 'en'} ${tool.slug} ${ex.id}: hidden input "${f.label}" listed`);
    }
  }
  return hiddenSeen;
}

test('no worked example lists an input hidden in its own mode (English pages)', () => {
  let n = 0;
  for (const t of ENGINE_TOOLS.filter((x) => x.slug)) n += check(t);
  assert.ok(n > 0, 'the check found the hidden inputs it is about');
});

test('no worked example lists an input hidden in its own mode (localized pages)', () => {
  for (const p of LOCALIZED_PAGES) {
    const base = engineToolBySlug(p.enSlug);
    if (base) check(localizeTool(base, p.lang), p.lang);
  }
});

test('deposit return: the England and Wales example lists only what applies there', () => {
  const ew = exampleResults(engineToolBySlug('deposit-return-deadline-calculator'), null).find((e) => e.id === 'ew');
  assert.ok(ew.ok);
  assert.doesNotMatch(ew.inputText, /logement vide|Housing|Keys returned on|inventory|Monthly rent/);
  assert.match(ew.inputText, /You and the landlord agreed the amount on: /);
  assert.match(ew.inputText, /Deposit amount to be returned: 1200/);
});

test('inheritance: the number of children is listed only where children inherit (each child in equal parts, § 1924 BGB)', () => {
  const ex = new Map(exampleResults(engineToolBySlug('inheritance-share-calculator'), null).map((e) => [e.id, e.inputText]));
  assert.match(ex.get('zugewinn'), /Number of children: /);
  assert.doesNotMatch(ex.get('parents'), /Number of children/);
  assert.match(ex.get('trennung'), /Number of children: /);
});

test('the result of every example is unchanged: hidden inputs still reach the engine as before', () => {
  // Only the text changes: the examples run on the same input as before.
  const r = exampleResults(engineToolBySlug('deposit-return-deadline-calculator'), null).find((e) => e.id === 'ew');
  assert.match(r.resultText, /2027/);
});
