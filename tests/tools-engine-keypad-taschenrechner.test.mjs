// Keypad mode of the scientific calculator, its de page (Taschenrechner, HOLD),
// localized number text ('numText') and the empty headline fallback.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { UI, LOCALE_PACKS, localizeTool, localizedPage, isLocalizationApproved } from '../lib/tools-engine/i18n/index.js';

const sci = ENGINE_TOOLS.find((t) => t.slug === 'scientific-calculator');
const calc = (expr) => runTool(sci, { ...resolveDefaults(sci, { today: '2026-12-20' }), expr });

test('scientific calculator: the expression field is a keypad field', () => {
  const f = sci.inputs.find((x) => x.name === 'expr');
  assert.equal(f.keypad, true);
  assert.equal(f.type, 'text');
});

test('every keypad key inserts text the engine reads', () => {
  const src = readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
  const block = src.slice(src.indexOf('const KEYPAD = ['), src.indexOf('];', src.indexOf('const KEYPAD = [')));
  const keys = [...block.matchAll(/\['([^']+)'(?:, '([^']+)')?\]/g)].map((m) => m[2] || m[1]).filter((k) => k !== 'clear' && k !== 'back');
  assert.deepEqual(keys, ['(', ')', '÷', '7', '8', '9', '×', '√(', '4', '5', '6', '-', '^2', '1', '2', '3', '+', '%', '0', 'dec', 'π', '^', '!']);
  // Each key in a short expression typed with keys only (dec as a point and as a comma).
  const use = { '(': '(2 + 3)', ')': '(2 + 3)', '÷': '6 ÷ 3', '×': '2 × 3', '√(': '√(16)', '-': '7 - 2', '^2': '3^2', '+': '1 + 2', '%': '50% × 8', π: 'π × 2', '^': '2^3', '!': '5!' };
  for (const k of keys) {
    for (const dec of ['.', ',']) {
      const expr = k === 'dec' ? `1${dec}5 × 2` : use[k] || `${k} + 1`;
      assert.equal(calc(expr).ok, true, expr);
    }
  }
  assert.equal(calc('3,5 ÷ 0,5').values.result, '7');
  assert.equal(calc('sqrt(16) + 3^2').values.result, '13');
});

test('numText: English unchanged, local separators elsewhere', () => {
  assert.equal(formatValue('numText', '1234567.89 + sin(30) x 2.5'), '1234567.89 + sin(30) x 2.5');
  assert.equal(formatValue('numText', '24.5', { locale: 'de' }), '24,5');
  assert.equal(formatValue('numText', 'sin(30) x 2.5', { locale: 'de' }), 'sin(30) x 2,5');
  assert.equal(formatValue('numText', '24.5', { locale: 'ja' }), '24.5');
});

test('de Taschenrechner page exists, is engine backed and was released with scientific-calculator (Wave 12)', () => {
  const p = localizedPage('de', 'taschenrechner');
  assert.ok(p);
  assert.equal(p.enSlug, 'scientific-calculator');
  assert.equal(isLocalizationApproved(p), true);
  const de = localizeTool(sci, 'de');
  assert.equal(de.name, 'Taschenrechner');
  const ex = exampleResults(de);
  assert.equal(ex.length, 3);
  assert.ok(ex.every((e) => e.ok));
  assert.equal(ex[0].resultText, 'Ergebnis: 24,5');
  assert.equal(LOCALE_PACKS.de.tools['scientific-calculator'].terms.Degrees, 'Grad');
});

test('keypad and empty headline strings exist in every UI language', () => {
  for (const [lang, ui] of Object.entries(UI)) {
    for (const k of ['keypad', 'keyClear', 'keyBack', 'notMeaningful']) assert.ok(ui[k] && typeof ui[k] === 'string', `${lang}.${k}`);
  }
});

test('a headline the engine leaves empty reads as not meaningful, not as a blank', () => {
  const pe = ENGINE_TOOLS.find((t) => t.slug === 'price-to-earnings-ratio-calculator');
  const ex = exampleResults(pe);
  assert.equal(ex.find((e) => e.id === 'loss').resultText, 'P/E ratio: Not meaningful');
  assert.equal(ex.find((e) => e.id === 'basic').resultText, 'P/E ratio: 25');
});
