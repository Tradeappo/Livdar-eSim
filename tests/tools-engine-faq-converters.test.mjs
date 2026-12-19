// Figures in the questions of the unit converters (celsius-to-fahrenheit,
// kg-to-lbs, km-to-miles, cm-to-inches, grams-to-ounces): each figure quoted
// in an English or localized answer is derived from the engine here, rounded
// the way the page shows it, never copied as a literal.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINE_FAQ, FAQ_L10N } from '../lib/tools-engine/faq.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { sig } from '../lib/tools-engine/format.js';

const run = (slug, input) => {
  const t = engineToolBySlug(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-19' }), ...input });
  assert.ok(r.ok, `${slug} ${r.errorCode}`);
  return r.values;
};

// One case per figure: [slug, question index, input, value picked from the
// result, and an optional number of decimals when the answer gives a fixed
// precision instead of the page's own rounding].
const CASES = [
  ['celsius-to-fahrenheit', 0, { value: 20, from: 'c' }, (v) => v.f.n],
  ['celsius-to-fahrenheit', 0, { value: 30, from: 'c' }, (v) => v.f.n],
  ['celsius-to-fahrenheit', 1, { value: 86, from: 'f' }, (v) => v.c.n],
  ['celsius-to-fahrenheit', 1, { value: 95, from: 'f' }, (v) => v.c.n],
  ['celsius-to-fahrenheit', 1, { value: 20, from: 'c' }, (v) => v.k.n],
  ['celsius-to-fahrenheit', 2, { value: 37, from: 'c' }, (v) => v.f.n],
  ['celsius-to-fahrenheit', 2, { value: 38, from: 'c' }, (v) => v.f.n],
  ['kg-to-lbs', 0, { value: 23, from: 'kg' }, (v) => v.lb.n],
  ['kg-to-lbs', 0, { value: 70, from: 'kg' }, (v) => v.lb.n],
  ['kg-to-lbs', 1, { value: 1, from: 'kg' }, (v) => v.lb.n, 4],
  ['kg-to-lbs', 1, { value: 1, from: 'kg' }, (v) => v.oz.n],
  ['kg-to-lbs', 2, { value: 50, from: 'lb' }, (v) => v.kg.n],
  ['kg-to-lbs', 3, { value: 1, from: 'st' }, (v) => v.kg.n],
  ['kg-to-lbs', 3, { value: 11, from: 'st' }, (v) => v.lb.n],
  ['kg-to-lbs', 3, { value: 11, from: 'st' }, (v) => v.kg.n],
  ['km-to-miles', 0, { value: 100, from: 'km' }, (v) => v.mi.n],
  ['km-to-miles', 1, { value: 5, from: 'km' }, (v) => v.mi.n],
  ['km-to-miles', 1, { value: 10, from: 'km' }, (v) => v.mi.n],
  ['km-to-miles', 1, { value: 1, from: 'km' }, (v) => v.mi.n],
  ['km-to-miles', 2, { value: 1, from: 'mi' }, (v) => v.km.n],
  ['km-to-miles', 2, { value: 26.2, from: 'mi' }, (v) => v.km.n],
  ['km-to-miles', 3, { value: 1, from: 'nmi' }, (v) => v.km.n],
  ['km-to-miles', 3, { value: 100, from: 'km' }, (v) => v.nmi.n],
  ['cm-to-inches', 0, { value: 55, from: 'cm' }, (v) => v.in.n],
  ['cm-to-inches', 0, { value: 1, from: 'cm' }, (v) => v.in.n],
  ['cm-to-inches', 1, { value: 1, from: 'in' }, (v) => v.cm.n],
  ['cm-to-inches', 1, { value: 12, from: 'in' }, (v) => v.cm.n],
  ['cm-to-inches', 2, { value: 6, from: 'ft' }, (v) => v.m.n],
  ['grams-to-ounces', 0, { value: 100, from: 'g' }, (v) => v.oz.n],
  ['grams-to-ounces', 0, { value: 250, from: 'g' }, (v) => v.oz.n],
  ['grams-to-ounces', 1, { value: 1, from: 'oz' }, (v) => v.g.n],
  ['grams-to-ounces', 1, { value: 4, from: 'oz' }, (v) => v.g.n],
  ['grams-to-ounces', 1, { value: 8, from: 'oz' }, (v) => v.g.n],
  ['grams-to-ounces', 2, { value: 1, from: 'lb' }, (v) => v.g.n],
  ['grams-to-ounces', 2, { value: 1, from: 'kg' }, (v) => v.oz.n],
];

// Localized lists may ask the same questions in another order (the ounce
// pages in es, it and pl lead with ounces to grams): map English index to
// local index.
const ORDER = { 'grams-to-ounces': { es: [1, 0, 2, 3], it: [1, 0, 2, 3], pl: [1, 0, 2, 3] } };
const LOCALE = { en: 'en-GB', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', pl: 'pl-PL', pt: 'pt-BR' };

const shown = (n, lang, digits) => {
  const abs = Math.abs(n);
  const d = digits ?? (abs === 0 ? 0 : abs >= 1000 ? 1 : abs >= 1 ? 2 : abs >= 0.01 ? 4 : 6);
  const s = new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: d, useGrouping: false }).format(Math.abs(n));
  return n < 0 ? `minus ${s}` : s;
};

test('the converter figures use the page rounding (sig) in English', () => {
  assert.equal(shown(50.70632030252184, 'en'), sig(50.70632030252184));
  assert.equal(shown(0.621371192237334, 'en'), sig(0.621371192237334));
});

test('every figure in the converter answers comes from the engine, in every language', () => {
  for (const [slug, i, input, pick, digits] of CASES) {
    const n = pick(run(slug, input));
    assert.ok(ENGINE_FAQ[slug][i].a.includes(shown(n, 'en', digits)), `en ${slug} #${i}: ${shown(n, 'en', digits)}`);
    for (const [lang, bySlug] of Object.entries(FAQ_L10N)) {
      const list = bySlug[slug];
      if (!list) continue;
      const li = ORDER[slug]?.[lang]?.[i] ?? i;
      const want = shown(n, lang, digits);
      assert.ok(list[li].a.includes(want), `${lang} ${slug} #${li}: ${want}`);
    }
  }
});

test('the stone, feet and inches figures and the meeting point come from the engine', () => {
  assert.equal(run('kg-to-lbs', { value: 70, from: 'kg' }).stonePounds, '11 st 0.3 lb');
  assert.ok(ENGINE_FAQ['kg-to-lbs'][3].a.includes('11 st 0.3 lb'));
  for (const [cm, text] of [[175, '5 ft 8.9 in'], [180, '5 ft 10.9 in']]) {
    assert.equal(run('cm-to-inches', { value: cm, from: 'cm' }).feetInches, text);
    assert.ok(ENGINE_FAQ['cm-to-inches'][2].a.includes(text));
  }
  const m = run('celsius-to-fahrenheit', { value: -40, from: 'c' });
  assert.equal(m.f.n, -40);
  const zero = run('celsius-to-fahrenheit', { value: 0, from: 'k' });
  const a = ENGINE_FAQ['celsius-to-fahrenheit'][3].a;
  for (const n of [m.c.n, zero.c.n, zero.f.n]) assert.ok(a.includes(shown(n, 'en')), shown(n, 'en'));
});

test('the converter questions exist only where a localized page exists', () => {
  const expected = {
    'celsius-to-fahrenheit': 'de es fr it pl pt',
    'kg-to-lbs': 'de es fr it pl pt',
    'km-to-miles': 'de es fr it pt',
    'cm-to-inches': 'de es fr it pl',
    'grams-to-ounces': 'de es fr it pl',
  };
  for (const [slug, langs] of Object.entries(expected)) {
    const have = Object.keys(FAQ_L10N).filter((l) => FAQ_L10N[l][slug]).sort().join(' ');
    assert.equal(have, langs, slug);
    assert.equal(ENGINE_FAQ[slug].length, 4, slug);
  }
});
