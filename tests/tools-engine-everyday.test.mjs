// Everyday engine (batch 6, discovery round B of 2026-12-17): values checked
// against published references (ISO 8601 calendars, Meeus Astronomical
// Algorithms ch. 49, the Japanese era start dates) and hand computation.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../lib/tools-engine/engines/everyday.js';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { MESSAGES } from '../lib/tools-engine/format.js';
import { heldOrRecorded, isRecordedApproval, APPROVED_TOOL_COUNT } from './helpers/approval-state.mjs';

const close = (a, b, eps = 0.005) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);
const v = (r) => r.values || r;

test('percentage: every question, and division by zero refused', () => {
  close(v(e.percentage({ mode: 'of', a: 15, b: 80 })).pctOf, 12);
  close(v(e.percentage({ mode: 'whatPct', a: 12, b: 80 })).isWhat, 15);
  close(v(e.percentage({ mode: 'change', a: 80, b: 100 })).change, 25);
  close(v(e.percentage({ mode: 'subtract', a: 25, b: 120 })).minus, 90);
  assert.throws(() => e.percentage({ mode: 'whatPct', a: 1, b: 0 }), /division_by_zero/);
});

test('ISO week numbers at year boundaries', () => {
  assert.equal(v(e.weekNumber({ date: '2026-12-31' })).label, '2026-W53');
  assert.equal(v(e.weekNumber({ date: '2027-01-01' })).label, '2026-W53');
  assert.equal(v(e.weekNumber({ date: '2021-01-03' })).label, '2020-W53');
  assert.equal(v(e.weekNumber({ date: '2024-12-30' })).label, '2025-W01');
  assert.equal(v(e.weekNumber({ date: '2026-12-31' })).weeksInYear, 53);
});

test('Japanese eras: both directions and the year of two eras', () => {
  const y = v(e.japaneseEra({ mode: 'fromYear', year: 1989, today: '2026-12-17' }));
  assert.match(y.headline, /昭和64年.*平成元年/);
  assert.equal(v(e.japaneseEra({ mode: 'fromEra', era: 'reiwa', eraYear: 8, today: '2026-12-17' })).western, 2026);
  assert.equal(v(e.japaneseEra({ mode: 'fromEra', era: 'heisei', eraYear: 2, today: '2026-12-17' })).western, 1990);
  assert.throws(() => e.japaneseEra({ mode: 'fromEra', era: 'heisei', eraYear: 32, today: '2026-12-17' }), /after_era_end/);
  assert.throws(() => e.japaneseEra({ mode: 'fromYear', year: 1850, today: '2026-12-17' }), /before_meiji/);
});

test('age: month stepping with end of month clamp and leap birthdays', () => {
  assert.deepEqual(v(e.age({ birth: '2000-02-29', at: '2026-12-17' })).ymd, [26, 9, 18]);
  assert.deepEqual(v(e.age({ birth: '1990-01-31', at: '1990-03-01' })).ymd, [0, 1, 1]);
  assert.equal(v(e.age({ birth: '1990-06-15', at: '2026-12-17' })).years, 36);
});

test('loan and compound interest match the closed forms', () => {
  close(v(e.loanSchedule({ amount: 20000, ratePct: 6, years: 5 })).payment, 386.66);
  const extra = v(e.loanSchedule({ amount: 25000, ratePct: 7, years: 5, extraMonthly: 100 }));
  assert.ok(extra.interestSaved > 0 && extra.monthsSaved > 0);
  close(v(e.loanSchedule({ amount: 1200, ratePct: 0, years: 1 })).payment, 100);
  close(v(e.compoundInterest({ principal: 10000, monthly: 200, ratePct: 5, years: 10, compounding: 'monthly' })).balance, 47526.55, 0.02);
  close(v(e.compoundInterest({ principal: 1000, monthly: 0, ratePct: 10, years: 1, compounding: 'yearly' })).balance, 1100);
});

test('sales tax: add and remove are inverse', () => {
  const add = v(e.salesTax({ mode: 'add', amount: 100, ratePct: 20 }));
  close(add.gross, 120); close(add.tax, 20);
  const rem = v(e.salesTax({ mode: 'remove', amount: 120, ratePct: 20 }));
  close(rem.net, 100); close(rem.taxShareOfGross, 16.67, 0.01);
});

test('moon phases agree with published times within minutes', () => {
  const m = v(e.moonPhase({ date: '2024-01-25' }));
  assert.equal(m.phase, 'full');
  assert.ok(m.upcoming.some((u) => u.date === '2024-01-25' && /^17:5\d/.test(u.time)));
  assert.equal(v(e.moonPhase({ date: '2026-12-17' })).nextFull, '2026-12-24');
});

test('generic maths engine functions', () => {
  close(v(e.circle({ known: 'radius', value: 5 })).area, 78.5398, 0.001);
  assert.equal(v(e.romanNumerals({ mode: 'toRoman', number: 1994 })).roman, 'MCMXCIV');
  assert.throws(() => e.romanNumerals({ mode: 'fromRoman', roman: 'IIII' }), /invalid_roman/);
  assert.equal(v(e.fractions({ a: '1 1/2', op: 'add', b: '3/4' })).simplified, '9/4');
  assert.equal(v(e.numberBase({ value: 'FF', from: 16, to: 2 })).decimal, '255');
});

test('batch 6 tools pass the gate, run their defaults and examples, and every error has a message', () => {
  const b6 = PAGE_TOOLS.filter((t) => t.batch === 6);
  assert.equal(b6.length, 8);
  for (const t of b6) {
    assert.ok(heldOrRecorded(t), t.slug + ' is ' + t.status + ' without a recorded approval');
    assert.ok(checkTool(t, PAGE_TOOLS).passed, t.slug);
    for (const ex of t.examples) {
      const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-17' }), ...ex.input }, {});
      assert.ok(r.ok, `${t.slug} ${ex.id} ${r.errorCode} ${r.field}`);
    }
    assert.ok(runTool(t, resolveDefaults(t, { today: '2026-12-17' }), {}).ok, `${t.slug} defaults`);
    if (t.slug === 'percentage-calculator') assert.equal(runTool(t, { mode: 'whatPct', a: 1, b: 0 }, {}).errorCode, 'division_by_zero');
    {
    }
  }
  for (const code of ['division_by_zero', 'invalid_roman', 'invalid_fraction', 'invalid_number_base', 'after_era_end', 'before_meiji']) assert.ok(MESSAGES[code], code);
});

test('localized results: keys, spans and years read in the page language', async () => {
  const { localizeTool } = await import('../lib/tools-engine/i18n/client.js');
  const { formatValue } = await import('../lib/tools-engine/format.js');
  const { engineToolBySlug } = await import('../lib/tools-engine/tools.js');
  const show = (slug, lang, path) => {
    const t = lang === 'en' ? engineToolBySlug(slug) : localizeTool(engineToolBySlug(slug), lang);
    const r = runTool(t, resolveDefaults(t, { today: '2026-12-17' }), {});
    const spec = [t.output.headline, ...(t.output.stats || [])].find((s) => s.path === path);
    const v = r.values[path];
    return formatValue(spec.format, spec.format === 'term' ? (t.terms?.[v] ?? v) : v, { currency: r.input.currency || 'EUR', locale: lang });
  };
  assert.equal(show('moon-phase', 'en', 'phase'), 'First quarter');
  assert.notEqual(show('moon-phase', 'de', 'phase'), 'First quarter');
  assert.equal(show('age-calculator', 'en', 'ymd'), '36 years, 6 months, 2 days');
  // An age counts its years with 세 in Korean (36세), a duration with 년.
  assert.equal(show('age-calculator', 'ko', 'ymd'), '36세 6개월 2일');
  assert.equal(show('age-calculator', 'ja', 'ymd'), '36歳6か月2日');
  assert.equal(show('japanese-era-converter', 'ja', 'western'), '1990');
  assert.equal(show('percentage-calculator', 'en', 'headline'), '12');
});

test('batch 8: discounts stack by multiplication, never by addition', () => {
  const r = v(e.discount({ price: 80, pct: 30, extraPct: 20 }));
  close(r.final, 44.8); close(r.effectivePct, 44); close(v(e.discount({ price: 80, pct: 30 })).final, 56);
});

test('batch 8: shoe sizes match the standard charts and round trip', () => {
  const r = v(e.shoeSize({ system: 'eu', size: 42 }));
  assert.equal(r.uk, 8); assert.equal(r.usM, 9); assert.equal(r.usW, 10.5);
  const f = v(e.shoeSize({ system: 'footCm', size: 26 }));
  assert.equal(f.uk, 7.5); assert.equal(f.usM, 8.5);
  assert.equal(v(e.shoeSize({ system: 'uk', size: 8 })).eu, 42);
  assert.throws(() => e.shoeSize({ system: 'eu', size: 5 }), /below_min/);
});

test('batch 8: prorated rent by each method, capped at one month', () => {
  const r = v(e.proratedRent({ rent: 1200, date: '2026-02-20', mode: 'moveIn', method: 'actual' }));
  assert.equal(r.days, 9); close(r.amount, 385.71);
  close(v(e.proratedRent({ rent: 950, date: '2026-03-10', mode: 'moveOut', method: 'banker' })).amount, 316.67);
  close(v(e.proratedRent({ rent: 1000, date: '2026-01-01', mode: 'moveIn', method: 'banker' })).amount, 1000);
});

test('batch 8: sleep cycles wrap around midnight', () => {
  const r = v(e.sleepCycles({ mode: 'wakeAt', time: '06:30' }));
  assert.equal(r.best, '22:45'); assert.equal(r.rows[2].time, '00:15');
  assert.equal(v(e.sleepCycles({ mode: 'sleepAt', time: '23:00' })).best, '06:45');
});

test('batch 8 tools pass the gate and run their examples', () => {
  const b8 = PAGE_TOOLS.filter((t) => t.batch === 8);
  assert.equal(b8.length, 4);
  for (const t of b8) {
    assert.ok(checkTool(t, PAGE_TOOLS).passed, t.slug);
    for (const ex of t.examples) assert.ok(runTool(t, { ...resolveDefaults(t, { today: '2026-12-18' }), ...ex.input }, {}).ok, `${t.slug} ${ex.id}`);
  }
});

test('batch 9: bra size by EN 13402-3 and the label conversions', () => {
  const r = v(e.braSize({ unit: 'cm', underbust: 73, bust: 89 }));
  assert.equal(r.eu, '75C'); assert.equal(r.uk, '34C'); assert.equal(r.us, '34C'); assert.equal(r.fr, '90C'); assert.equal(r.it, '2C'); assert.equal(r.au, '12C');
  assert.deepEqual(r.sisters.map((s) => s.eu), ['70D', '80B']);
  const big = v(e.braSize({ unit: 'cm', underbust: 80, bust: 102 }));
  assert.equal(big.eu, '80F'); assert.equal(big.uk, '36E'); assert.equal(big.us, '36DDD (F)');
  assert.equal(v(e.braSize({ unit: 'in', underbust: 31, bust: 36 })).eu, '80A');
  assert.throws(() => e.braSize({ unit: 'cm', underbust: 80, bust: 85 }), /below_min/);
});

test('batch 9: ROI and annualized return', () => {
  const r = v(e.roi({ invested: 10000, returned: 15000, years: 5 }));
  close(r.roiPct, 50); close(r.cagrPct, 8.45); assert.equal(r.yearly.length, 5); close(r.yearly[4].value, 15000);
  assert.equal(v(e.roi({ invested: 2000, returned: 2600, years: 0 })).cagrPct, null);
  close(v(e.roi({ invested: 1000, returned: 500, years: 1 })).roiPct, -50);
});

test('batch 9: debt payoff months and interest', () => {
  const r = v(e.debtPayoff({ balance: 5000, aprPct: 22, payment: 150, extra: 50 }));
  assert.deepEqual(r.payoff, [4, 4, 0]); close(r.interest, 2798.05, 0.01);
  assert.deepEqual(r.extraPayoff, [2, 10, 0]); close(r.extraInterestSaved, 1048.17, 0.01);
  assert.deepEqual(v(e.debtPayoff({ balance: 1200, aprPct: 0, payment: 100 })).payoff, [1, 0, 0]);
  assert.throws(() => e.debtPayoff({ balance: 5000, aprPct: 22, payment: 90 }), /below_min/);
});

test('batch 9 tools pass the gate and run their examples', () => {
  const b9 = PAGE_TOOLS.filter((t) => t.batch === 9);
  assert.equal(b9.length, 3);
  for (const t of b9) {
    assert.ok(checkTool(t, PAGE_TOOLS).passed, t.slug);
    for (const ex of t.examples) assert.ok(runTool(t, { ...resolveDefaults(t, {}), ...ex.input }, {}).ok, `${t.slug} ${ex.id}`);
  }
});

test('batch 10: durations parse and add, race times read mm:ss', () => {
  assert.equal(e.parseDuration('1:30', 'a'), 5400); assert.equal(e.parseDuration('1.5', 'a'), 5400); assert.equal(e.parseDuration('1h 30m', 'a'), 5400);
  assert.equal(e.parseDuration('50:00', 't', 'ms'), 3000);
  assert.throws(() => e.parseDuration('abc', 'a'), /invalid_time/);
  assert.equal(v(e.timeCalc({ a: '2:45:30', op: 'add', b: '1h 20m' })).result, '4:05:30');
  assert.equal(v(e.timeCalc({ a: '1:00', op: 'subtract', b: '1:30' })).result, '-0:30:00');
});

test('batch 10: 24 hour clock, pace and Riegel, home affordability', () => {
  const c = v(e.clock24({ time: '00:45' })); assert.equal(c.h12, '12:45 AM'); assert.equal(c.military, '0045');
  assert.equal(v(e.clock24({ time: '12:05' })).h12, '12:05 PM');
  const p = v(e.runPace({ distance: 10, unit: 'km', time: '50:00' }));
  assert.equal(p.paceKm, '5:00 /km'); assert.equal(p.paceMi, '8:03 /mi'); close(p.kmh, 12);
  assert.equal(p.races[2].samePace, '1:45:29'); assert.equal(p.races[2].riegel, '1:50:19');
  const h = v(e.homeAffordability({ income: 90000, debts: 400, down: 40000, ratePct: 6.5, years: 30 }));
  close(h.payment, 2100); close(h.principalInterest + h.taxIns, 2100, 0.02); close(h.price, 310781.48, 0.05);
  assert.throws(() => e.homeAffordability({ income: 10000, debts: 2000, down: 0, ratePct: 6, years: 30 }), /below_min/);
  // A down payment whose tax and insurance alone exceed the budget: no loan,
  // and the price stops where tax and insurance equal the 2,100 budget.
  const big = v(e.homeAffordability({ income: 90000, debts: 400, down: 2000000, ratePct: 6.5, years: 30 }));
  close(big.loan, 0); close(big.price, 1680000); close(big.taxIns, 2100); close(big.payment, 2100);
  assert.ok(big.table.every((row) => Math.abs(row.price - 1680000) < 0.01));
});

test('batch 10 tools pass the gate and run their examples', () => {
  const b10 = PAGE_TOOLS.filter((t) => t.batch === 10);
  assert.equal(b10.length, 4);
  for (const t of b10) {
    assert.ok(checkTool(t, PAGE_TOOLS).passed, t.slug);
    for (const ex of t.examples) assert.ok(runTool(t, { ...resolveDefaults(t, {}), ...ex.input }, {}).ok, `${t.slug} ${ex.id}`);
  }
});
