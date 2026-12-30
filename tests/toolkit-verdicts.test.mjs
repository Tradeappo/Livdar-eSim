// EV vs petrol and the cruise drink package led with a signed difference
// ("Fuel minus electric -US$120", "Package saves -US$70.00") that a reader can
// take for a saving. They now lead with a verdict and an unsigned amount. The
// electricity tariff field names its unit in the currency chosen.
import test from 'node:test';
import assert from 'node:assert/strict';

import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool } from '../lib/tools-engine/run.js';
import { formatValue, pick, currencySymbol } from '../lib/tools-engine/format.js';
import { labelInState } from '../lib/tools-engine/mode-labels.js';
import { localizeTool, LOCALIZED_PAGES } from '../lib/tools-engine/i18n/index.js';
import { TM } from '../lib/tools-engine/i18n/tm/index.js';

// The result as the page draws it: label and text of the headline and each stat.
function drawn(tool, input, lang) {
  const t = lang ? localizeTool(tool, lang) : tool;
  const r = runTool(tool, input, {});
  assert.ok(r.ok, JSON.stringify(r.errors));
  const opts = { currency: r.input.currency, ...(lang ? { locale: lang } : {}) };
  const fv = (s) => formatValue(s.format, s.format === 'term' ? (t.terms?.[pick(r.values, s.path)] ?? pick(r.values, s.path)) : pick(r.values, s.path), opts);
  return [t.output.headline, ...t.output.stats].map((s) => [s.label, fv(s)]);
}

test('EV vs petrol: the result says which is cheaper and by how much', () => {
  const ev = engineToolBySlug('ev-vs-petrol-cost-calculator');
  const base = { distanceKm: 15000, kwhPer100km: 18, tariff: 0.25, l100km: 7, fuelPrice: 1.6, chargingLossPct: 0, currency: 'USD' };
  const cheapEv = drawn(ev, base);
  assert.deepEqual(cheapEv.slice(0, 2), [['Verdict', 'Electric is cheaper'], ['Cheaper by', 'US$1,005.00']]);
  const cheapFuel = drawn(ev, { ...base, tariff: 0.7 });
  assert.deepEqual(cheapFuel.slice(0, 2), [['Verdict', 'Fuel is cheaper'], ['Cheaper by', 'US$210.00']]);
  assert.deepEqual(drawn(ev, { ...base, tariff: 1.68 * 7 / 18 / 1.05, fuelPrice: 1.68 / 1.05 })[0][1], 'Same cost');
  for (const rows of [cheapEv, cheapFuel]) for (const [, text] of rows) assert.doesNotMatch(text, /^[-+]/);
});

test('cruise drink package: the result says whether the package pays and by how much', () => {
  const pkg = engineToolBySlug('cruise-drink-package-calculator');
  const base = { packagePerDay: 70, days: 7, unitPrice: 12, unitsPerDay: 5, currency: 'USD' };
  const no = drawn(pkg, base);
  assert.deepEqual(no.slice(0, 3), [['Verdict', 'Paying per drink is cheaper'], ['Cheaper by', 'US$70.00'], ['Drinks a day to break even', '5.83']]);
  const yes = drawn(pkg, { ...base, packagePerDay: 89, unitPrice: 13, unitsPerDay: 8 });
  assert.deepEqual(yes.slice(0, 2), [['Verdict', 'The package is cheaper'], ['Cheaper by', 'US$105.00']]);
  assert.equal(drawn(pkg, { ...base, unitPrice: 14 })[0][1], 'Same cost');
  for (const rows of [no, yes]) for (const [, text] of rows) assert.doesNotMatch(text, /^[-+]/);
});

test('verdicts: the translation memory of every language holds the new words', () => {
  // Neither tool has a localized page yet; the memory keeps their pages complete for when they do.
  for (const slug of ['ev-vs-petrol-cost-calculator', 'cruise-drink-package-calculator']) {
    const tool = engineToolBySlug(slug);
    const words = [tool.output.headline.label, tool.output.stats[0].label, ...Object.values(tool.terms)];
    for (const lang of ['de', 'es', 'pl', 'pt', 'ja', 'id', 'ko', 'fr', 'it']) {
      for (const w of words) {
        const local = TM[lang].strings[w];
        assert.ok(local && local !== w, `${lang} ${slug}: ${w}`);
      }
    }
  }
});

test('electricity cost: the price per kWh names the currency chosen', () => {
  const tool = engineToolBySlug('electricity-cost-calculator');
  const tariff = tool.inputs.find((f) => f.name === 'tariff');
  assert.equal(labelInState(tariff, { currency: 'USD' }).suffix, 'US$/kWh');
  assert.equal(labelInState(tariff, { currency: 'EUR' }).suffix, '€/kWh');
  assert.equal(labelInState(tariff, { currency: 'GBP' }).suffix, '£/kWh');
  assert.equal(currencySymbol('JPY'), 'JP¥');
  // Localized pages keep the unit (the euro sign is the same in every language).
  for (const p of LOCALIZED_PAGES.filter((x) => x.enSlug === 'electricity-cost-calculator')) {
    assert.equal(labelInState(localizeTool(tool, p.lang).inputs.find((f) => f.name === 'tariff'), { currency: 'EUR' }, p.lang).suffix, '€/kWh', p.lang);
  }
});

test('electricity cost: the unit writes the currency as the result does, in the page language', () => {
  const tool = engineToolBySlug('electricity-cost-calculator');
  const input = { mode: 'kwh', kwh: 250, tariff: 0.28, days: 30, fixedFee: 0 };
  // The symbol in the unit is the one in the result's amount, for every currency and language.
  const langs = [undefined, ...new Set(LOCALIZED_PAGES.filter((x) => x.enSlug === 'electricity-cost-calculator').map((x) => x.lang))];
  assert.ok(langs.length >= 2);
  for (const lang of langs) {
    for (const currency of ['USD', 'EUR', 'GBP', 'JPY', 'IDR', 'PLN', 'KRW', 'BRL', 'CAD', 'CHF', 'INR']) {
      const t = lang ? localizeTool(tool, lang) : tool;
      const suffix = labelInState(t.inputs.find((f) => f.name === 'tariff'), { ...input, currency }, lang).suffix;
      const sym = suffix.replace(/\/kWh$/, '');
      assert.ok(sym && sym !== suffix, `${lang} ${currency}: ${suffix}`);
      const amount = formatValue('money', 70, { currency, ...(lang ? { locale: lang } : {}) });
      assert.ok(amount.includes(sym), `${lang || 'en'} ${currency}: unit ${suffix}, result ${amount}`);
    }
  }
  // The three the review found: the result writes ￥, Rp and zł, and so does the unit.
  assert.equal(currencySymbol('JPY', 'ja'), '￥');
  assert.equal(currencySymbol('IDR', 'id'), 'Rp');
  assert.equal(currencySymbol('PLN', 'pl'), 'zł');
  assert.equal(currencySymbol('USD'), 'US$');
  assert.equal(currencySymbol('XQQ'), 'XQQ', 'a code Intl does not know is written as the code');
  assert.equal(currencySymbol(''), '');
  // The answer does not change.
  assert.equal(runTool(tool, { mode: 'kwh', kwh: 250, tariff: 0.28, days: 30, fixedFee: 0, currency: 'USD' }, {}).values.total, 70);
});
