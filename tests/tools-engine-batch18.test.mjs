import { test } from 'node:test';
import assert from 'node:assert/strict';
import { latePaymentInterest, stampDuty, takeHomePay, LATE_REGIMES, SDLT_STANDARD, SDLT_FTB, TAKE_HOME_MODULES } from '../lib/tools-engine/engines/batch18.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { ENGINE_FAQ } from '../lib/tools-engine/faq.js';
import { heldOrRecorded } from './helpers/approval-state.mjs';

const SLUGS = ['late-payment-interest-calculator', 'stamp-duty-calculator', 'take-home-pay-calculator'];
const v = (r) => r.values;
const LATE = { amount: 10000, dueDate: '2027-01-29', paidDate: '2027-04-29' };

test('late payment interest: simple interest per day on a 365 day year, by rule', () => {
  assert.deepEqual([LATE_REGIMES.uk.ref, LATE_REGIMES.eu.ref, LATE_REGIMES.deB2b.ref], [4, 2.9, 2.02], 'first half 2027 snapshot read 2026-12-21');
  assert.deepEqual([LATE_REGIMES.uk.margin, LATE_REGIMES.eu.margin, LATE_REGIMES.deB2b.margin, LATE_REGIMES.deConsumer.margin], [8, 8, 9, 5]);
  const uk = v(latePaymentInterest({ regime: 'uk', ...LATE }));
  assert.deepEqual([uk.days, uk.ratePct, uk.interest, uk.total, uk.daily, uk.lump, uk.refUsed], [90, 12, 295.89, 10295.89, 3.2877, 'uk100', 'refUk']);
  assert.deepEqual(uk.table.map((r) => r.interest), [98.63, 197.26, 295.89, 591.78, 1200]);
  assert.deepEqual([v(latePaymentInterest({ regime: 'eu', ...LATE })).interest, v(latePaymentInterest({ regime: 'deB2b', ...LATE })).interest, v(latePaymentInterest({ regime: 'deConsumer', ...LATE })).interest], [268.77, 271.73, 173.1]);
  const gov = v(latePaymentInterest({ regime: 'uk', amount: 1000, dueDate: '2026-01-01', paidDate: '2026-02-20', refRatePct: 0.5 }));
  assert.deepEqual([gov.ratePct, gov.daily, gov.days, gov.interest, gov.refUsed, gov.lump], [8.5, 0.2329, 50, 11.64, 'refOwn', 'uk70'], 'GOV.UK example: 85 a year, 23p a day');
  assert.equal(v(latePaymentInterest({ regime: 'uk', amount: 999.99, ...{ dueDate: '2026-01-01', paidDate: '2026-01-02' } })).lump, 'uk40');
  assert.equal(v(latePaymentInterest({ regime: 'deConsumer', ...LATE })).lump, 'deConsumer');
  assert.equal(v(latePaymentInterest({ regime: 'deB2b', ...LATE, refRatePct: -0.88 })).ratePct, 8.12, 'a negative base rate is allowed');
  assert.throws(() => latePaymentInterest({ regime: 'uk', ...LATE, paidDate: '2026-09-30' }), (e) => e.code === 'end_before_start' && e.field === 'paidDate');
  assert.throws(() => latePaymentInterest({ regime: 'fr', ...LATE }), /invalid_option/);
});

test('stamp duty: GOV.UK bands, first-time buyer relief, higher rates, non-resident surcharge', () => {
  assert.deepEqual(SDLT_STANDARD.map((b) => b[1]), [0, 2, 5, 10, 12]);
  assert.deepEqual(SDLT_FTB, [[300000, 0], [500000, 5]]);
  const home = v(stampDuty({ price: 295000, buyer: 'home' }));
  assert.deepEqual([home.tax, home.effectivePct, home.ratesUsed], [4750, 1.61, 'standard'], 'GOV.UK example');
  assert.deepEqual(home.table.map((r) => [r.rate, r.portion, r.tax]), [[0, 125000, 0], [2, 125000, 2500], [5, 45000, 2250]]);
  const ftb = v(stampDuty({ price: 500000, buyer: 'ftb' }));
  assert.deepEqual([ftb.tax, ftb.reliefSaving, ftb.ratesUsed], [10000, 5000, 'ftb'], 'GOV.UK example');
  assert.equal(v(stampDuty({ price: 300000, buyer: 'ftb' })).tax, 0);
  const over = v(stampDuty({ price: 500001, buyer: 'ftb' }));
  assert.deepEqual([over.tax, over.ratesUsed, over.reliefSaving], [15000.05, 'ftbOver', 0], 'no relief above 500,000');
  const add = v(stampDuty({ price: 300000, buyer: 'additional' }));
  assert.deepEqual([add.tax, add.surchargeTax, add.ratesUsed], [20000, 15000, 'higher'], 'HMRC example');
  assert.deepEqual(add.table.map((r) => r.rate), [5, 7, 10]);
  assert.equal(v(stampDuty({ price: 295000, buyer: 'home', nonResident: true })).tax, 10650);
  assert.equal(v(stampDuty({ price: 400000, buyer: 'ftb', nonResident: true })).tax, 13000, '2% on 400,000 plus 5% on 100,000');
  assert.equal(v(stampDuty({ price: 2000000 })).tax, 153750);
  assert.throws(() => stampDuty({ price: 39999 }), (e) => e.code === 'below_min' && e.field === 'price');
  assert.throws(() => stampDuty({ price: 300000, buyer: 'company' }), /invalid_option/);
});

test('take-home pay: UK module 2026 to 2027, taper above 100,000, employee NI', () => {
  const uk = TAKE_HOME_MODULES.uk;
  assert.deepEqual([uk.year, uk.personalAllowance, uk.taperFrom, uk.bands.map((b) => b.slice(0, 2)), uk.ni], ['2026-27', 12570, 100000, [[37700, 20], [125140, 40], [Infinity, 45]], { primary: 12570, upper: 50270, main: 8, above: 2 }]);
  const a = v(takeHomePay({ gross: 35000 }));
  assert.deepEqual([a.tax, a.ni, a.netYear, a.netMonth, a.netWeek, a.band, a.marginalPct], [4486, 1794.4, 28719.6, 2393.3, 552.3, 'basic', 28]);
  const b = v(takeHomePay({ gross: 60000 }));
  assert.deepEqual([b.tax, b.ni, b.netYear, b.netMonth, b.band, b.marginalPct], [11432, 3210.6, 45357.4, 3779.78, 'higher', 42]);
  const c = v(takeHomePay({ gross: 110000 }));
  assert.deepEqual([c.personalAllowance, c.tax, c.ni, c.netYear, c.marginalPct], [7570, 33432, 4210.6, 72357.4, 62], 'allowance tapered');
  const d = v(takeHomePay({ gross: 150000 }));
  assert.deepEqual([d.personalAllowance, d.tax, d.ni, d.netYear, d.band], [0, 53703, 5010.6, 91286.4, 'additional']);
  assert.equal(v(takeHomePay({ gross: 125140 })).personalAllowance, 0);
  assert.equal(v(takeHomePay({ gross: 100001 })).personalAllowance, 12570, 'the allowance falls by 1 for every whole 2');
  const low = v(takeHomePay({ gross: 12000 }));
  assert.deepEqual([low.tax, low.ni, low.netYear, low.band], [0, 0, 12000, 'none']);
  const m = v(takeHomePay({ gross: 3000, period: 'month' }));
  assert.deepEqual([m.grossYear, m.tax, m.ni, m.netMonth], [36000, 4686, 1874.4, 2453.3]);
  assert.deepEqual(m.table.map((r) => r.period), ['year', 'month', 'week']);
  assert.throws(() => takeHomePay({ country: 'scotland', gross: 30000 }), (e) => e.code === 'invalid_option' && e.field === 'country');
  assert.throws(() => takeHomePay({ gross: 30000, period: 'day' }), (e) => e.code === 'invalid_option' && e.field === 'period');
});

test('batch 18 FAQ figures come from the engines', () => {
  const has = (slug, i, ...parts) => { for (const p of parts) assert.ok(ENGINE_FAQ[slug][i].a.includes(p), `${slug} #${i}: ${p}`); };
  has('late-payment-interest-calculator', 0, '12%', '3.29', '295.89');
  has('late-payment-interest-calculator', 2, '2.02%', '11.02%', '7.02%');
  has('stamp-duty-calculator', 0, '4,750', '1.61%');
  has('stamp-duty-calculator', 1, '10,000');
  has('stamp-duty-calculator', 2, '20,000', '5,000');
  has('take-home-pay-calculator', 0, '4,486.00', '1,794.40', '28,719.60', '2,393.30', '552.30');
  has('take-home-pay-calculator', 1, '11,432.00', '9,730', '3,210.60', '45,357.40', '3,779.78');
  has('take-home-pay-calculator', 2, '62%', '7,570');
});

test('batch 18 tools: HOLD, regulated, quality gate, sources, currency, simulation flag, defaults and examples run', () => {
  for (const slug of SLUGS) {
    const t = engineToolBySlug(slug);
    assert.ok(t, slug + ' is registered');
    // late-payment-interest-calculator: 2027 values reviewed on 2026-12-21, released on 1 January 2027; the UK
    // payroll and tax tools stay HOLD (owner rule).
    const released = slug === 'late-payment-interest-calculator';
    assert.equal(t.status, released ? 'APPROVED' : 'HOLD', slug + ' starts as HOLD');
    assert.equal(t.riskClass, 'regulated', slug);
    if (released) assert.equal(t.domainReview, true, slug);
    else assert.notEqual(t.domainReview, true, slug + ': no domain review recorded yet');
    assert.ok(heldOrRecorded(t), slug);
    assert.deepEqual(checkTool(t, { today: '2026-12-19' }).checks.filter((c) => !c.pass).map((c) => c.id), released ? [] : ['risk.reviewed'], slug);
    assert.ok(t.sourceIds.length > 0, slug);
    for (const id of t.sourceIds) assert.ok(ENGINE_SOURCES[id]?.commercialReuse, slug + ' ' + id);
    assert.equal(t.simulation, true, slug);
    const cur = t.inputs.find((f) => f.name === 'currency');
    if (slug === 'late-payment-interest-calculator') {
      assert.equal(t.productCurrency, undefined, 'generic: every currency');
      assert.ok(cur.options.length > 100);
    } else {
      assert.equal(t.productCurrency, 'GBP', slug);
      assert.deepEqual([cur.default, cur.fixed, cur.options.map((o) => o.value)], ['GBP', true, ['GBP']], slug + ' currency fixed to GBP');
    }
    assert.ok(ENGINE_FAQ[slug]?.length >= 3, slug + ' has questions');
    const d = resolveDefaults(t, { today: '2026-12-19' });
    assert.equal(runTool(t, d).ok, true, slug + ' defaults');
    for (const e of t.examples) assert.equal(runTool(t, { ...d, ...e.input }).ok, true, slug + '/' + e.id);
  }
  assert.match(engineToolBySlug('stamp-duty-calculator').intro, /Scotland/);
  assert.match(engineToolBySlug('take-home-pay-calculator').intro, /Scotland .*not covered/);
  assert.deepEqual(engineToolBySlug('take-home-pay-calculator').inputs.find((f) => f.name === 'country').options.map((o) => o.value), ['uk'], 'only the UK module is built');
  const late = engineToolBySlug('late-payment-interest-calculator');
  assert.equal(late.inputs.find((f) => f.name === 'refRatePct').required, false, 'the snapshot rate can be overridden');
  assert.equal(runTool(late, { ...resolveDefaults(late, { today: '2026-12-19' }), refRatePct: 4 }).values.ratePct, 12);
});

test('late payment interest: the reference rate follows the dates (legal review, 30 December 2026)', () => {
  // Due 31 October 2026, paid 30 December 2026: the second half 2026 rates, not the 2027 snapshot.
  const h2 = { amount: 10000, dueDate: '2026-10-31', paidDate: '2026-12-30' };
  const uk = v(latePaymentInterest({ regime: 'uk', ...h2 }));
  assert.deepEqual([uk.ratePct, uk.refRatePct, uk.refUsed, uk.interest], [11.75, 3.75, 'refUkH2026', 193.15]);
  assert.deepEqual([v(latePaymentInterest({ regime: 'eu', ...h2 })).ratePct, v(latePaymentInterest({ regime: 'deB2b', ...h2 })).ratePct], [10.4, 10.52]);
  // Across 1 January 2027: the EU and Germany split by half year, the UK keeps the rate fixed when the interest started.
  const across = { amount: 10000, dueDate: '2026-11-30', paidDate: '2027-02-28' };
  const eu = v(latePaymentInterest({ regime: 'eu', ...across }));
  assert.deepEqual([eu.refUsed, eu.ratePct, eu.interest], ['refEuSplit', 10.9, 264.52], '31 days at 10.40% plus 59 days at 10.90%');
  assert.equal(v(latePaymentInterest({ regime: 'deB2b', ...across })).refUsed, 'refDeSplit');
  const ukA = v(latePaymentInterest({ regime: 'uk', ...across }));
  assert.deepEqual([ukA.ratePct, ukA.refUsed, ukA.interest], [11.75, 'refUkH2026', 289.73]);
  // Outside 1 July 2026 to 30 June 2027: the nearest known rate, flagged next to the result and in the assumptions.
  const out = latePaymentInterest({ regime: 'eu', amount: 10000, dueDate: '2027-05-31', paidDate: '2027-08-29' });
  assert.equal(out.values.refUsed, 'refEuOutside');
  assert.ok(out.assumptions.some((a) => a.includes('outside the half years the tool knows')));
  assert.equal(v(latePaymentInterest({ regime: 'uk', amount: 1000, dueDate: '2026-01-01', paidDate: '2026-01-31' })).refUsed, 'refUkOutside');
  // A rate the reader enters applies to the whole delay.
  assert.equal(v(latePaymentInterest({ regime: 'eu', ...across, refRatePct: 3 })).interest, 271.23);
  // Every reference label the engine can return has a text on the page.
  const terms = engineToolBySlug('late-payment-interest-calculator').terms;
  for (const k of ['refEu', 'refDe', 'refUk', 'refOwn', 'refEuH2026', 'refDeH2026', 'refUkH2026', 'refEuSplit', 'refDeSplit', 'refEuOutside', 'refDeOutside', 'refUkOutside']) assert.ok(terms[k], k);
});
