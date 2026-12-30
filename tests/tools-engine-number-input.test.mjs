// Typed numbers are read in the language of the page (lib/tools-engine/core.js
// readNumberText, numberFormatOf): "55,000" is 55000 on an English page and
// "1,5" is 1.5 on a German one. Before this, a single comma was always a
// decimal comma, so an English reader's "55,000" a year became 55.
//
// Also: the pay raise and rent increase calculators, whose "given as" switch
// kept the figure typed for the other way (5% became a new pay of 5.00).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { toNumber, readNumberText, readAsText, numberFormatOf, validate } from '../lib/tools-engine/core.js';
import { runTool, resultFor } from '../lib/tools-engine/run.js';
import { engineFunction } from '../lib/tools-engine/engines/index.js';
import { engineToolBySlug, PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { staticState } from '../lib/tools-engine/form-state.js';
import { applyPresets } from '../lib/tools-engine/presets.js';
import { prefillFromQuery } from '../lib/tools-engine/prefill.js';
import { localizeTool } from '../lib/tools-engine/i18n/client.js';
import { readNumber } from '../lib/toolkit/validate.js';

const POINT = ['en', 'ja', 'ko'];
const COMMA = ['de', 'es', 'fr', 'it', 'pl', 'pt', 'ro', 'hu', 'id'];

// The reading this function had before the change (a60e0685), for the
// inputs that must not move.
const legacy = (raw) => {
  const s = raw.trim().replace(/\s/g, '');
  if (s === '') return NaN;
  return /^-?\d+,\d+$/.test(s) ? Number(s.replace(',', '.')) : Number(s.replace(/,/g, ''));
};

test('number format of a page language', () => {
  for (const l of POINT) assert.equal(numberFormatOf(l), 'point', l);
  for (const l of COMMA) assert.equal(numberFormatOf(l), 'comma', l);
  assert.equal(numberFormatOf('pt-BR'), 'comma');
  assert.equal(numberFormatOf('en-GB'), 'point');
  assert.equal(numberFormatOf(undefined), null);
  assert.equal(numberFormatOf('xx'), null);
});

test('decimal point languages (en, ja, ko): comma groups thousands', () => {
  for (const l of POINT) {
    const f = numberFormatOf(l);
    assert.equal(toNumber('55,000', f), 55000, l);
    assert.equal(toNumber('1,234.5', f), 1234.5, l);
    assert.equal(toNumber('1,5', f), 1.5, l); // one or two digits after a single comma: only a decimal
    assert.equal(toNumber('1,25', f), 1.25, l);
    assert.equal(toNumber('12,34,567', f), 1234567, l); // Indian grouping
    assert.equal(toNumber('1,234,567.89', f), 1234567.89, l);
    assert.equal(toNumber('-55,000', f), -55000, l);
    assert.equal(toNumber('0,500', f), 0.5, l); // a leading zero is no thousands group
    assert.equal(toNumber('1.5', f), 1.5, l);
    assert.equal(toNumber('1.500', f), 1.5, l);
  }
});

test('decimal comma languages: comma is the decimal, dot and spaces group', () => {
  for (const l of COMMA) {
    const f = numberFormatOf(l);
    assert.equal(toNumber('1,5', f), 1.5, l);
    assert.equal(toNumber('1.234,5', f), 1234.5, l);
    assert.equal(toNumber('1 234,5', f), 1234.5, l);
    assert.equal(toNumber('1\u00a0234,5', f), 1234.5, `${l} no-break space`);
    assert.equal(toNumber('1\u202f234,5', f), 1234.5, `${l} narrow no-break space`);
    assert.equal(toNumber('55.000', f), 55000, l); // a dot before exactly three digits groups
    assert.equal(toNumber('1.234.567', f), 1234567, l);
    assert.equal(toNumber('1,500', f), 1.5, l); // as before: a comma is the decimal
    assert.equal(toNumber('1.5', f), 1.5, l); // a dot before one or two digits stays a decimal
    assert.equal(toNumber('0.500', f), 0.5, l);
    assert.equal(toNumber('-3,25', f), -3.25, l);
  }
});

test('unknown language: the old reading, except a comma before exactly three digits groups', () => {
  assert.equal(toNumber('55,000'), 55000);
  assert.equal(toNumber('1,000'), 1000);
  assert.equal(toNumber('12,5'), 12.5);
  assert.equal(toNumber('1,2345'), 1.2345);
  assert.equal(toNumber('1,234.5'), 1234.5);
  assert.equal(toNumber('12,34,567'), 1234567);
});

test('text in another locale\'s format is read when it is unambiguous', () => {
  // A dot and a comma together: the last one is the decimal, whatever the page.
  assert.equal(toNumber('1.234,56', 'point'), 1234.56);
  assert.equal(toNumber('1,234.56', 'comma'), 1234.56);
  assert.equal(toNumber('1.234,56'), 1234.56);
  // Several dots in groups of three are thousands everywhere.
  assert.equal(toNumber('1.234.567', 'point'), 1234567);
  // Only the single ambiguous separator follows the page language.
  assert.equal(toNumber('1,500', 'point'), 1500);
  assert.equal(toNumber('1,500', 'comma'), 1.5);
  assert.equal(toNumber('1.500', 'point'), 1.5);
  assert.equal(toNumber('1.500', 'comma'), 1500);
});

test('inputs that already worked read the same in every language', () => {
  const same = ['0', '7', '42', '45000', '300000', '1.5', '0.25', '-3', '-3.5', '-0.75', '.5', '5.', '+4', ' 12 ', '1e3', '2026', '100000'];
  for (const f of ['point', 'comma', null]) {
    for (const s of same) assert.equal(toNumber(s, f), legacy(s), `${JSON.stringify(s)} ${f}`);
    assert.ok(Number.isNaN(toNumber('', f)));
    assert.ok(Number.isNaN(toNumber('   ', f)));
    assert.ok(Number.isNaN(toNumber('abc', f)));
    assert.equal(toNumber(12.5, f), 12.5);
  }
  // The decimal comma that already worked, with one, two or four digits.
  for (const f of ['point', 'comma', null]) for (const s of ['12,5', '6,25', '1,2345']) assert.equal(toNumber(s, f), legacy(s), `${s} ${f}`);
});

test('what the form says it read: only when a thousands separator was taken out', () => {
  assert.equal(readAsText('55,000', 'point'), '55000');
  assert.equal(readAsText('1,234.5', 'point'), '1234.5');
  assert.equal(readAsText('1.234,5', 'comma'), '1234,5');
  assert.equal(readAsText('1 234,5', 'comma'), '1234,5');
  assert.equal(readAsText('55.000', 'comma'), '55000');
  for (const [s, f] of [['1,5', 'point'], ['1,5', 'comma'], ['42', 'point'], ['1.5', 'comma'], ['', 'point'], ['abc', 'point']]) assert.equal(readAsText(s, f), '', `${s} ${f}`);
  assert.equal(readNumberText('55,000', 'point').grouped, true);
  assert.equal(readNumberText('55000', 'point').grouped, false);
});

test('validate reads with the number format it is given', () => {
  const schema = [{ name: 'x', type: 'number' }, { name: 'rows', type: 'list', required: false, item: [{ name: 'v', type: 'number' }] }];
  assert.deepEqual(validate(schema, { x: '55,000', rows: [{ v: '1,5' }] }, { numberFormat: 'point' }), { x: 55000, rows: [{ v: 1.5 }] });
  assert.deepEqual(validate(schema, { x: '55.000', rows: [{ v: '1,500' }] }, { numberFormat: 'comma' }), { x: 55000, rows: [{ v: 1.5 }] });
  assert.throws(() => validate([{ name: 'n', type: 'integer' }], { n: '1,5' }, { numberFormat: 'point' }), (e) => e.code === 'not_an_integer');
});

// ---- Through runTool, as the review saw it ---------------------------------

const run = (slug, patch, lang = 'en') => {
  const tool = lang === 'en' ? engineToolBySlug(slug) : localizeTool(engineToolBySlug(slug), lang);
  return runTool(tool, { ...staticState(tool, lang), ...patch }, { lang });
};

test('salary converter: 55,000 a year is about 4,583.33 a month', () => {
  const r = run('salary-converter', { amount: '55,000', period: 'year' });
  assert.equal(r.ok, true);
  assert.equal(r.values.annual, 55000);
  assert.equal(r.values.monthly, 4583.33);
});

test('date calculator: 1,000 days after 28 December 2026 is 23 September 2029', () => {
  const r = run('date-calculator', { start: '2026-12-28', direction: 'add', amount: '1,000', unit: 'days' });
  assert.equal(r.ok, true);
  assert.equal(r.values.date, '2029-09-23');
});

test('pay raise: 5% on 45,000 is 47,250', () => {
  const r = run('pay-raise-calculator', { current: '45,000', mode: 'percent', change: '5' });
  assert.equal(r.values.next, 47250);
  assert.equal(r.values.difference, 2250);
});

test('overtime, rent, SIP and mortgage read their thousands', () => {
  assert.equal(run('overtime-calculator', { rate: '1,250', regularHours: '40', overtimeHours: '0', multiplier: '1.5' }).values.total, 50000);
  assert.equal(run('rent-increase-calculator', { rent: '1,200', mode: 'percent', change: '4' }).values.next, 1248);
  const sip = run('sip-calculator', { monthly: '5,000' });
  assert.equal(sip.values.finalValue, run('sip-calculator', { monthly: '5000' }).values.finalValue);
  assert.ok(sip.values.finalValue > 1000000);
  const m = run('mortgage-calculator', { price: '450,000', downPayment: '90,000' });
  assert.deepEqual(m.values, run('mortgage-calculator', { price: '450000', downPayment: '90000' }).values);
  assert.ok(m.values.monthly > 1000);
});

test('a decimal comma page: 1,5 is 1.5 and 1.234,5 is 1234.5', () => {
  const de = run('overtime-calculator', { rate: '20', regularHours: '0', overtimeHours: '10', multiplier: '1,5' }, 'de');
  assert.equal(de.values.overtime, 300);
  assert.equal(run('salary-converter', { amount: '1.234,5', period: 'month' }, 'de').values.annual, 14814);
  assert.equal(run('salary-converter', { amount: '55.000', period: 'year' }, 'de').values.annual, 55000);
});

test('the page language decides, not the browser language', () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { language: 'de-DE', languages: ['de-DE', 'de'] }, configurable: true, writable: true });
  try {
    // An English page in a German browser.
    assert.equal(run('salary-converter', { amount: '55,000', period: 'year' }, 'en').values.annual, 55000);
    const tool = engineToolBySlug('salary-converter');
    const r = resultFor(engineFunction(tool.engineId, tool.fn), tool, { ...staticState(tool), amount: '55,000', period: 'year' }, null, 'en');
    assert.equal(r.values.annual, 55000);
    // A German page in an English browser reads the German way.
    Object.defineProperty(globalThis, 'navigator', { value: { language: 'en-US', languages: ['en-US'] }, configurable: true, writable: true });
    assert.equal(run('salary-converter', { amount: '1,500', period: 'year' }, 'de').values.annual, 1.5);
  } finally {
    if (had) Object.defineProperty(globalThis, 'navigator', had);
    else delete globalThis.navigator;
  }
  // Nothing on the reading path looks at the browser's language.
  for (const f of ['lib/tools-engine/core.js', 'lib/tools-engine/run-core.js', 'lib/tools-engine/presets.js', 'lib/toolkit/validate.js']) {
    assert.ok(!/navigator/.test(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')), f);
  }
  // The form reads with the page language: the English page has no `lang`, so it is English.
  const form = fs.readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
  assert.match(form, /const numberLang = lang \|\| 'en';/);
  assert.match(form, /resultFor\(fn, tool, state, places, numberLang\)/);
});

test('prefill from a link reads canonical values exactly as before', () => {
  // Every number in the defaults and worked examples of every tool, written as
  // a link writes it (String: dot decimal, no grouping).
  let checked = 0;
  for (const tool of PAGE_TOOLS) {
    const nums = tool.inputs.filter((f) => f.type === 'number' || f.type === 'integer');
    const sets = [Object.fromEntries(nums.map((f) => [f.name, f.default])), ...(tool.examples || []).map((e) => e.input || {})];
    for (const set of sets) {
      const params = {};
      for (const f of nums) if (typeof set[f.name] === 'number') params[f.name] = String(set[f.name]);
      if (!Object.keys(params).length) continue;
      const { values } = prefillFromQuery(tool, params);
      for (const [k, s] of Object.entries(params)) {
        const f = nums.find((x) => x.name === k);
        const n = legacy(s);
        const fits = Number.isFinite(n) && !(f.type === 'integer' && !Number.isInteger(n)) && !(f.min !== undefined && n < f.min) && !(f.max !== undefined && n > f.max);
        assert.equal(values[k], fits ? n : undefined, `${tool.slug} ${k}=${s}`);
        assert.equal(toNumber(s), legacy(s), `${tool.slug} ${k}=${s}`);
        checked++;
      }
    }
  }
  assert.ok(checked > 1000, `checked ${checked}`);
  // The links of the existing tests and pages.
  const tool = engineToolBySlug('salary-converter');
  assert.deepEqual(prefillFromQuery(tool, { amount: '25', hoursPerWeek: '37.5' }).values, { amount: 25, hoursPerWeek: 37.5 });
});

test('older tools (readNumber) read the page language too', () => {
  assert.equal(readNumber('1,200', { lang: 'en' }).value, 1200);
  assert.equal(readNumber('1,200').value, 1200);
  assert.equal(readNumber('6,5').value, 6.5);
  assert.equal(readNumber('1,805', { lang: 'de' }).value, 1.805);
  assert.equal(readNumber('1.234,5', { lang: 'de' }).value, 1234.5);
  assert.ok(readNumber('1e9').error);
});

// ---- The "given as" switch ---------------------------------------------------

function switching(slug, base, lang = 'en') {
  const tool = lang === 'en' ? engineToolBySlug(slug) : localizeTool(engineToolBySlug(slug), lang);
  const numberFormat = numberFormatOf(lang);
  const set = (s, name, v) => applyPresets(tool, s, name, v, { numberFormat });
  const result = (s) => runTool(tool, s, { lang });
  return { tool, set, result, state: staticState(tool, lang), base };
}

test('pay raise: switching the way the raise is given keeps the same raise', () => {
  const { tool, set, result, state } = switching('pay-raise-calculator');
  // Each way has its own field, which says what it holds.
  const label = (n) => tool.inputs.find((f) => f.name === n).label;
  assert.equal(label('change'), 'Raise (%)');
  assert.equal(label('newPay'), 'New pay');
  let s = state;
  assert.equal(result(s).values.next, 47250);
  s = set(s, 'mode', 'amount');
  assert.equal(s.newPay, '47250');
  assert.deepEqual([result(s).values.next, result(s).values.percent], [47250, 5]);
  // A typed raise is carried over, from the current pay.
  s = set(set(s, 'mode', 'percent'), 'change', '7');
  s = set(s, 'mode', 'amount');
  assert.equal(s.newPay, '48150');
  assert.equal(result(s).values.percent, 7);
  // And back from a new salary: 48,000 on 45,000 is +6.67%, never +48,000%.
  s = set(s, 'newPay', '48,000');
  s = set(s, 'mode', 'percent');
  assert.equal(s.change, '6.67');
  assert.equal(result(s).values.percent, 6.67);
  // Switching back keeps the salary typed (it already means 6.67%).
  s = set(s, 'mode', 'amount');
  assert.equal(s.newPay, '48,000');
  assert.equal(result(s).values.next, 48000);
  // A new current pay is used for the conversion.
  s = set(set(set(s, 'mode', 'percent'), 'current', '60,000'), 'mode', 'amount');
  assert.equal(s.newPay, '64002');
});

test('rent increase: same switch, also on a decimal comma page', () => {
  const en = switching('rent-increase-calculator');
  assert.equal(en.tool.inputs.find((f) => f.name === 'change').label, 'Increase (%)');
  assert.equal(en.tool.inputs.find((f) => f.name === 'newRent').label, 'New monthly rent');
  let s = en.set(en.state, 'mode', 'amount');
  assert.deepEqual([en.result(s).values.next, en.result(s).values.percent], [1248, 4]);
  s = en.set(s, 'newRent', '1,300');
  s = en.set(s, 'mode', 'percent');
  assert.equal(s.change, '8.33');

  const de = switching('rent-increase-calculator', null, 'de');
  assert.equal(de.tool.inputs.find((f) => f.name === 'change').label, 'Erhöhung (%)');
  assert.equal(de.tool.inputs.find((f) => f.name === 'newRent').label, 'Neue Monatsmiete');
  let d = de.set(de.set(de.state, 'change', '2,5'), 'mode', 'amount');
  assert.equal(d.newRent, '1230');
  d = de.set(d, 'newRent', '1.300,50');
  d = de.set(d, 'mode', 'percent');
  assert.equal(d.change, '8,38');
  assert.equal(de.result(d).values.percent, 8.38);
});

test('a switch with nothing to convert from leaves the fields alone', () => {
  const { set, state } = switching('pay-raise-calculator');
  const s = set({ ...state, current: '0' }, 'mode', 'amount');
  assert.equal(s.newPay, state.newPay);
  const t = set({ ...state, change: 'abc' }, 'mode', 'amount');
  assert.equal(t.newPay, state.newPay);
});
