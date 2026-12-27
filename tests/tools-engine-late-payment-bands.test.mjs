// UK fixed sum of the Late Payment of Commercial Debts (Interest) Act 1998,
// s. 5A: the band (40, 70 or 100 pounds) is set by the debt in pounds. A debt in
// another currency is converted at the dated ECB euro reference rates for that
// test only, and a currency without a reference rate gets no guessed band.
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatValue } from '../lib/tools-engine/format.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const slug = 'late-payment-interest-calculator';
const tool = engineToolBySlug(slug);
const run = (input = {}) => {
  const r = runTool(tool, { ...resolveDefaults(tool, { today: '2026-12-26', localZone: 'Europe/Bucharest' }), ...input });
  assert.ok(r.ok, `${slug} ${r.errorCode}`);
  return r;
};
const example = (id) => run(tool.examples.find((e) => e.id === id).input);
const lumpShown = (r) => {
  const s = [tool.output.headline, ...(tool.output.stats || [])].find((x) => x && x.path === 'lump');
  return formatValue(s.format, tool.terms?.[r.values.lump] ?? r.values.lump, { currency: r.input?.currency || 'GBP' });
};

test('late payment: the currency field defaults to pounds and the UK default keeps its band', () => {
  assert.equal(tool.inputs.find((f) => f.name === 'currency').default, 'GBP');
  assert.equal(run().values.lump, 'uk100');
  assert.equal(run({ currency: 'GBP', amount: 10000 }).values.lump, 'uk100');
});

test('late payment: a debt in euros is banded by its value in pounds at the dated ECB rates', () => {
  // 10,000 EUR is 8,384.80 GBP at the ECB rates of 17 December 2026: the 70 pound band, not 100.
  const eur = run({ currency: 'EUR', amount: 10000 });
  assert.equal(eur.values.lump, 'uk70');
  assert.equal(eur.values.amountGbp, 8384.8);
  assert.ok(eur.assumptions.some((a) => a.includes('8,384.80 GBP') && a.includes('17 December 2026')));
  // 1,000 EUR is 838.48 GBP: the 40 pound band, not 70.
  assert.equal(run({ currency: 'EUR', amount: 1000 }).values.lump, 'uk40');
});

test('late payment: a currency without an ECB reference rate gets no guessed band', () => {
  const aed = run({ currency: 'AED' });
  assert.equal(aed.values.lump, 'ukGbpOnly');
  assert.equal(aed.values.amountGbp, null);
  assert.match(lumpShown(aed), /enter the debt in GBP/);
});

test('late payment: the EU and German rules and their examples are unchanged, in euros', () => {
  const eu = example('eu');
  assert.equal(eu.input.currency, 'EUR');
  assert.equal(eu.values.lump, 'eu40');
  const de = example('deB2b');
  assert.equal(de.input.currency, 'EUR');
  assert.equal(de.values.lump, 'de40');
  assert.equal(run({ regime: 'deConsumer', currency: 'EUR' }).values.lump, 'deConsumer');
  // The bands of other rules never read the pound conversion.
  assert.equal(eu.values.amountGbp, null);
});

test('late payment: the limits say which debt the band test reads and that the Act names no conversion day', () => {
  const limits = tool.limits.join(' ');
  assert.match(limits, /not converted for the UK band test: enter the debt in pounds/);
  assert.match(limits, /does not say on which day a debt in another currency is compared with the pound bands/);
  assert.match(tool.method.join(' '), /converted to pounds at the dated ECB euro reference rates for this test only/);
});
