// Features added to existing tools in December 2026 (package M): the savings
// bond calculator values a bond someone holds, from its issue month, with
// Treasury's rate history and rules (31 CFR parts 359 and 351). The default
// mode, a bond bought now at rates the reader enters, keeps its results.
//
// Expected values are Treasury's own redemption values, from the Fiscal Data
// dataset "Savings Bonds Value Files" (Bureau of the Fiscal Service, API
// endpoint v2/accounting/od/sb_value, read on 2026-12-27): the table is the
// redemption month (redemp_period), the row the series and issue year
// (series_cd I for Series I, N for Series EE from May 2005; issue_year), the
// column the issue month (issue_jan_amt to issue_dec_amt). A value is that of
// a 25 dollar I bond or of a 25 dollar face EE bond (12.50 dollar principal),
// and 0.00 is a bond that cannot be cashed yet. Other values are worked out
// by hand, as noted next to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { outputFor } from '../lib/tools-engine/run-core.js';
import { isShown } from '../lib/tools-engine/form-state.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { LOCALE_PACKS } from '../lib/tools-engine/i18n/client.js';
import { nfSavingsBond, savingsBondUnitValue, savingsBondModel, iBondCompositeHundredths, BOND_LAST_VALUE_MONTH, BOND_LAST_ISSUE_MONTH } from '../lib/tools-engine/families/natfin/engines.js';
import { SAVINGS_BOND_RATES } from '../lib/tools-engine/data/savings-bond-rates.js';
import { parseIBondPage, parseEeBondPage, checkAgainstFiscalData, render } from '../scripts/tools-engine/savings-bond-rates.mjs';

const SLUG = 'savings-bond-calculator';
const tool = engineToolBySlug(SLUG);
const run = (input = {}) => runTool(tool, { ...resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' }), ...input });
const held = (input) => run({ mode: 'held', ...input });
const code = (r, errorCode, field) => { assert.equal(r.ok, false); assert.equal(r.errorCode, errorCode); assert.equal(r.field, field); };

test('savings-bond-calculator: the default mode and its worked examples keep their results', () => {
  // The results before the held mode was added (also in tests/tools-engine-family-natfin.test.mjs).
  const r = run();
  assert.ok(r.ok);
  assert.equal(r.input.mode, 'project');
  const v = r.values;
  assert.deepEqual([v.value, v.interest, v.penalty, v.ratePct, v.effectivePct, v.annualizedPct, v.topUp], [11612.25, 1612.25, 158.87, 5.51, 5.59, 5.11, null]);
  // No held value in this mode: null, as every engine with modes returns the results of the other mode.
  assert.equal(v.heldValue, null);
  assert.equal(outputFor(tool.output, r.input).headline.path, 'value');
  // Without a mode the engine is the one it was.
  const B = { series: 'I', amount: 10000, months: 36, fixedPct: 1.4, inflationPct: 2.04, eeRatePct: 2.9 };
  assert.deepEqual(nfSavingsBond(B), nfSavingsBond({ ...B, mode: 'project' }));
  const ex = Object.fromEntries(exampleResults(tool, null).map((e) => [e.id, e]));
  assert.equal(ex.i36.resultText, 'Value when cashed, after any penalty: US$11,612.25');
  assert.equal(ex.i60.resultText, 'Value when cashed, after any penalty: US$13,122.89');
  assert.equal(ex.ee20.resultText, 'Value when cashed, after any penalty: US$10,000.00');
  assert.equal(ex.i36.inputText, 'Series: Series I (inflation linked); Amount bought: 10000; Held for: 36 months; I bond fixed rate: 1.4% a year; I bond semiannual inflation rate: 2.04% for 6 months');
  assert.equal(tool.simulation, true);
});

test('savings-bond-calculator: a held bond matches Treasury\'s redemption values', () => {
  // Table 2026-12 (December 2026). Series I, rows 1998 to 2025.
  const I = [['1998-09', 133.10], ['1998-11', 129.75], ['1999-05', 126.51], ['2000-01', 125.05], ['2000-05', 128.75], ['2001-05', 103.52], ['2001-11', 78.89], ['2002-12', 69.10], ['2003-01', 68.81], ['2003-02', 68.53], ['2004-06', 57.36], ['2005-10', 56.79], ['2007-03', 55.27], ['2008-05', 41.22], ['2008-11', 45.34], ['2009-05', 39.96], ['2011-09', 37.82], ['2013-04', 35.89], ['2015-05', 35.09], ['2016-08', 34.86], ['2018-11', 34.55], ['2020-02', 32.75], ['2021-12', 31.17], ['2022-05', 29.93], ['2023-07', 28.31], ['2024-10', 26.98], ['2025-12', 25.77]];
  // Table 2026-12, series N (EE bonds issued from May 2005), rows 2005 to 2025.
  const EE = [['2005-05', 26.42], ['2005-11', 25.88], ['2006-01', 25.74], ['2006-06', 26.50], ['2007-02', 25.37], ['2007-11', 22.07], ['2008-05', 16.20], ['2009-03', 15.72], ['2010-01', 15.34], ['2011-12', 13.70], ['2012-07', 13.65], ['2013-11', 12.76], ['2014-05', 13.26], ['2015-09', 12.95], ['2016-04', 12.71], ['2017-10', 12.68], ['2019-01', 12.66], ['2020-06', 12.63], ['2021-08', 12.60], ['2022-05', 12.58], ['2022-11', 13.54], ['2023-03', 13.45], ['2024-07', 13.25], ['2025-05', 12.96], ['2025-12', 12.74]];
  for (const [issue, value] of I) assert.equal(savingsBondUnitValue('I', issue, '2026-12'), value, `I ${issue}`);
  for (const [issue, value] of EE) assert.equal(savingsBondUnitValue('EE', issue, '2026-12'), value, `EE ${issue}`);
  // Table 2015-11: series I rows 1998, 2005 and 2010; series N rows 2005, 2010 and 2014.
  assert.equal(savingsBondUnitValue('I', '1998-09', '2015-11'), 66.37);
  assert.equal(savingsBondUnitValue('I', '2005-10', '2015-11'), 36.12);
  assert.equal(savingsBondUnitValue('I', '2010-03', '2015-11'), 28.42);
  assert.equal(savingsBondUnitValue('EE', '2005-05', '2015-11'), 17.98);
  assert.equal(savingsBondUnitValue('EE', '2010-03', '2015-11'), 13.41);
  assert.equal(savingsBondUnitValue('EE', '2014-11', '2015-11'), 12.51);
  // Table 2027-05, the last month the rates cover: series I rows 1998 and 2025.
  assert.equal(BOND_LAST_VALUE_MONTH, '2027-05');
  assert.equal(savingsBondUnitValue('I', '1998-09', '2027-05'), 137.02);
  assert.equal(savingsBondUnitValue('I', '2025-11', '2027-05'), 26.36);
  // Table 2026-12, series I row 2026: 0.00 in every month, not yet cashable.
  assert.equal(savingsBondUnitValue('I', '2026-06', '2026-12'), null);

  // The worked example: a 10,000 I bond of May 2022 is 400 units of 25.
  // Table 2026-12, series I row 2022, May: 29.93, so 400 x 29.93 = 11,972.00.
  let r = held({ series: 'I', issueMonth: '5', issueYear: 2022, amount: 10000, valueDate: '2026-12-01' });
  assert.ok(r.ok);
  assert.equal(r.values.heldValue, 11972);
  assert.equal(r.values.value, null);
  assert.equal(r.values.interest, 1972);
  // 55 months old, so the last 3 months are lost: the value without the
  // penalty is the one Treasury pays at 58 months, table 2027-03, series I row
  // 2022, May: 30.19. 400 x (30.19 - 29.93) = 104.00.
  assert.equal(r.values.penalty, 104);
  // (11,972 / 10,000)^(12 / 55) - 1 = 4.005%.
  assert.equal(r.values.annualizedPct, 4.01);
  assert.equal(r.values.heldMonth, 'December 2026');
  assert.equal(r.values.heldNoPenaltyFrom, 'May 2027');
  assert.equal(r.values.heldFinalMonth, 'May 2052');
  // Fixed rate of May 2022: 0.00%; the period from November 2026 earns
  // 0 + 2 x 2.04 = 4.08% (TreasuryDirect, inflation rate of 1 November 2026).
  assert.equal(r.values.heldFixedPct, 0);
  assert.equal(r.values.heldRatePct, 4.08);
  assert.equal(outputFor(tool.output, r.input).headline.path, 'heldValue');
  // The periods: from May 2022 at 9.62% (0 + 2 x 4.81, TreasuryDirect), then
  // from November 2022 at 6.48% (2 x 3.24), worth 25 x (1 + 0.0962 / 2) =
  // 26.2025, rounded 26.20 a unit, 400 x 26.20 = 10,480.00 at its start.
  const p = r.values.heldPeriods;
  assert.equal(p.length, 10);
  assert.deepEqual(p[0], { from: 'May 2022', inflationPct: 4.81, ratePct: 9.62, value: 10000 });
  assert.deepEqual(p[1], { from: 'November 2022', inflationPct: 3.24, ratePct: 6.48, value: 10480 });
  assert.equal(p[9].from, 'November 2026');

  // Valued in November 2026, the first month of a period, the table ends with
  // that period, at the rate of the current period: 4.08%. Table 2026-11,
  // series I row 2022, May: 29.85, so 400 x 29.85 = 11,940.00 paid; table
  // 2027-02, same row: 30.09, the value of November 2026 (3 months earlier),
  // so 400 x 30.09 = 12,036.00 at the start of that period.
  const nov = held({ series: 'I', issueMonth: '5', issueYear: 2022, amount: 10000, valueDate: '2026-11-01' }).values;
  assert.equal(nov.heldValue, 11940);
  assert.equal(nov.heldRatePct, 4.08);
  assert.equal(nov.heldPeriods.length, 10);
  assert.deepEqual(nov.heldPeriods[9], { from: 'November 2026', inflationPct: 2.04, ratePct: 4.08, value: 12036 });
  // Valued in its issue month, a bond shows its first period: its price and
  // its rate, 0.90 + 2 x 1.67 + 0.90 x 1.67 / 100 = 4.25503, rounded 4.26%
  // (TreasuryDirect, fixed rate and inflation rate of 1 May 2026).
  const first = held({ series: 'I', issueMonth: '6', issueYear: 2026, amount: 1000, valueDate: '2026-06-30' }).values;
  assert.equal(first.heldValue, null);
  assert.deepEqual(first.heldPeriods, [{ from: 'June 2026', inflationPct: 1.67, ratePct: 4.26, value: 1000 }]);

  // 31 CFR 359, appendix A: a book-entry I bond of 34.59 issued in May 2001
  // is worth 34.59 / 100 x 101.96 = 35.268, rounded 35.27, in December 2001.
  // Table 2001-12, series I row 2001, May: 25.49, so 101.96 for 100 dollars.
  assert.equal(savingsBondUnitValue('I', '2001-05', '2001-12'), 25.49);
  assert.equal(held({ series: 'I', issueMonth: '5', issueYear: 2001, amount: 34.59, valueDate: '2001-12-10' }).values.heldValue, 35.27);
});

test('savings-bond-calculator: paper and electronic EE bonds, and the value at 20 years', () => {
  // A paper EE bond of 100 face value cost 50 (31 CFR 351.40) and is 4 units.
  // Table 2026-12, series N row 2006, January: 25.74, so 4 x 25.74 = 102.96.
  let r = held({ series: 'EE', eeForm: 'paper', faceValue: '100', issueMonth: '1', issueYear: 2006, valueDate: '2026-12-01' });
  assert.ok(r.ok);
  assert.equal(r.values.heldValue, 102.96);
  assert.equal(r.values.heldPrice, 50);
  assert.equal(r.values.interest, 52.96);
  // At 20 years (January 2026) Treasury raised the unit to 25.00. Without it:
  // table 2025-07 (234 months), series N row 2006, January: 23.21; x (1 +
  // 0.032 / 2) = 23.58136, rounded 23.58; 4 x 23.58 = 94.32, so 100 - 94.32 =
  // 5.68 was added. Tables 2025-12 and 2026-01, same row: 23.52, then 25.00.
  assert.equal(r.values.topUp, 5.68);
  assert.equal(savingsBondUnitValue('EE', '2006-01', '2025-12'), 23.52);
  assert.equal(savingsBondUnitValue('EE', '2006-01', '2026-01'), 25);
  assert.equal(r.values.heldRatePct, 3.2);
  assert.equal(r.values.heldFixedPct, null);
  // The same bond in electronic form, bought for 50: [50 / 100] x (8 x 25.74) = 102.96.
  r = held({ series: 'EE', eeForm: 'electronic', amount: 50, issueMonth: '1', issueYear: 2006, valueDate: '2026-12-01' });
  assert.equal(r.values.heldValue, 102.96);
  assert.equal(r.values.heldPrice, null);
  // Table 2027-05, series N row 2007, May: 25.00, the bond of May 2007 doubled at 20 years.
  assert.equal(savingsBondUnitValue('EE', '2007-05', '2027-05'), 25);
  // May 2005 at 3.50% doubles by itself: table 2024-11 (234 months), series
  // N row 2005, May: 24.57, x 1.0175 = 24.999975, rounded 25.00, nothing added.
  r = held({ series: 'EE', amount: 1000, issueMonth: '5', issueYear: 2005, valueDate: '2025-05-01' });
  assert.equal(r.values.heldValue, 2000);
  assert.equal(r.values.topUp, null);
  // Table 2025-04 (239 months), series N row 2005, May: 24.93; 10 x 8 x 24.93 = 1,994.40.
  assert.equal(held({ series: 'EE', amount: 1000, issueMonth: '5', issueYear: 2005, valueDate: '2025-04-30' }).values.heldValue, 1994.4);
  // Before 20 years the date of the doubling is given.
  assert.equal(held({ series: 'EE', amount: 1000, issueMonth: '1', issueYear: 2010, valueDate: '2026-12-01' }).values.heldDoubleFrom, 'January 2030');
});

test('savings-bond-calculator: the 3-month penalty stops at five years', () => {
  // Issue December 2021. Table 2026-11 (59 months), series I row 2021,
  // December: 30.83, the value of 56 months; table 2026-12 (60 months): 31.17,
  // with all interest; table 2027-02 (62 months): 31.38.
  const at59 = held({ series: 'I', issueMonth: '12', issueYear: 2021, amount: 25, valueDate: '2026-11-30' }).values;
  const at60 = held({ series: 'I', issueMonth: '12', issueYear: 2021, amount: 25, valueDate: '2026-12-01' }).values;
  assert.equal(at59.heldValue, 30.83);
  assert.equal(at60.heldValue, 31.17);
  assert.equal(at60.penalty, null);
  assert.equal(at60.heldNoPenaltyFrom, null);
  assert.equal(at59.heldNoPenaltyFrom, 'December 2026');
  // The penalty at 59 months is the value of 59 months less that of 56. Table
  // 2026-09 (57 months, the value of 54), same row: 30.66. The period from
  // June 2026 earns 0 + 2 x 1.67 = 3.34% (inflation rate of 1 May 2026), so
  // 59 months: 30.66 x 1.0167^(5 / 6) = 31.086, rounded 31.09, and 31.09 -
  // 30.83 = 0.26; 60 months: 30.66 x 1.0167 = 31.172, rounded 31.17, as above.
  assert.equal(at59.penalty, 0.26);
  assert.ok(at59.heldValue + at59.penalty < 31.38);
  // A bond issued before February 2003 can be cashed after 6 months: table
  // 2003-07, series I row 2003, January: 25.25. One issued from February
  // 2003 needs 12: table 2003-08, row 2003, February: 0.00; table 2004-02: 25.84.
  assert.equal(savingsBondUnitValue('I', '2003-01', '2003-07'), 25.25);
  assert.equal(savingsBondUnitValue('I', '2003-02', '2003-08'), null);
  assert.equal(savingsBondUnitValue('I', '2003-02', '2004-02'), 25.84);
  const young = held({ series: 'I', issueMonth: '6', issueYear: 2026, amount: 1000, valueDate: '2026-12-27' });
  assert.ok(young.ok);
  assert.equal(young.values.heldValue, null);
  assert.equal(young.values.heldNote, 'notYet12');
  assert.equal(young.values.heldCashableFrom, 'June 2027');
  assert.equal(tool.terms.notYet12, 'Not cashable before 12 months');
});

test('savings-bond-calculator: the composite rate never goes below zero', () => {
  // TreasuryDirect composite rates: 1.40% fixed and 2.04% inflation give
  // 5.51% (0.0550856 rounded); 0.00% and 4.81% give 9.62%.
  assert.equal(iBondCompositeHundredths(140, 204), 551);
  assert.equal(iBondCompositeHundredths(0, 481), 962);
  // Inflation of -2.78% (May 2009) and -0.80% (May 2015): 0 + 2 x -2.78 and
  // 1.40 - 1.60 - 0.0112 are negative, so the rate is zero (31 CFR 359.39).
  assert.equal(iBondCompositeHundredths(0, -278), 0);
  assert.equal(iBondCompositeHundredths(140, -80), 0);
  // 3.40 - 1.60 - 0.0272 = 1.7728, rounded 1.77%.
  assert.equal(iBondCompositeHundredths(340, -80), 177);
  // Issue May 2008, fixed 0.00%: its period from May 2009 earns nothing, so
  // tables 2009-08 to 2009-12, series I row 2008, May, all read 26.24, and
  // table 2009-07 reads 26.13.
  assert.equal(savingsBondUnitValue('I', '2008-05', '2009-07'), 26.13);
  for (const m of ['2009-08', '2009-09', '2009-10', '2009-11', '2009-12']) assert.equal(savingsBondUnitValue('I', '2008-05', m), 26.24, m);
  const r = held({ series: 'I', issueMonth: '5', issueYear: 2008, amount: 25, valueDate: '2009-09-15' }).values;
  assert.equal(r.heldRatePct, 0);
  assert.deepEqual(r.heldPeriods[2], { from: 'May 2009', inflationPct: -2.78, ratePct: 0, value: 26.24 });
  // Issue May 2015: 0% for 6 months, then 2 x 0.77 = 1.54%: 25.00 x 1.0077^(3 / 6)
  // = 25.096, rounded 25.10 at 12 months (paid as 9). Table 2016-05, series I
  // row 2015, May: 25.10. Without the floor it would be 24.80 x 1.0038 = 24.90.
  assert.equal(savingsBondUnitValue('I', '2015-05', '2016-05'), 25.1);
});

test('savings-bond-calculator: no interest after 30 years (a made-up rate history)', () => {
  // No published bond is 30 years old before September 2028, so a made-up
  // history runs past it: I bond fixed 2.00% and inflation 1.00% from January
  // 2000 (composite 2 + 2 + 0.02 = 4.02%), EE bond 4.00%. Expected values from
  // a separate exact decimal model of 31 CFR 359.39 and 351.35 (Python
  // decimal, rounding half up), the one that matched every value of the
  // Savings Bonds Value Files.
  const model = savingsBondModel({ iBond: [['2000-01', 2.0, 1.0], ['2031-01', 2.0, 1.0]], eeBond: [['2000-01', 4.0], ['2031-01', 4.0]] });
  const v = (series, at) => savingsBondUnitValue(series, '2000-01', at, model);
  assert.equal(v('I', '2029-07'), 80.84); // 354 months
  assert.equal(v('I', '2029-10'), 81.65); // 357
  assert.equal(v('I', '2030-01'), 82.46); // 360: 30 years
  assert.equal(v('I', '2030-07'), 82.46); // 366
  assert.equal(v('I', '2031-01'), 82.46); // 372
  assert.equal(v('EE', '2029-07'), 40.21);
  assert.equal(v('EE', '2030-01'), 41.01);
  assert.equal(v('EE', '2030-07'), 41.01);
  // 3 months at 4.02%: 25 x 1.0201^(1 / 2) = 25 x 1.01 = 25.25 exactly (paid
  // at 6 months, issued before February 2003).
  assert.equal(v('I', '2000-07'), 25.25);
  assert.throws(() => v('I', '2031-08'), { code: 'above_max' });
});

test('savings-bond-calculator: held bond inputs, limits and the months the rates cover', () => {
  code(held({ series: 'EE', issueMonth: '4', issueYear: 2005 }), 'below_min', 'issueMonth');
  code(held({ series: 'EE', issueMonth: '12', issueYear: 2004 }), 'below_min', 'issueYear');
  code(held({ series: 'I', issueMonth: '8', issueYear: 1998 }), 'below_min', 'issueMonth');
  code(held({ series: 'I', issueMonth: '1', issueYear: 1997 }), 'below_min', 'issueYear');
  // Paper EE bonds were sold until December 2011 (31 CFR 351.40).
  code(held({ series: 'EE', eeForm: 'paper', issueMonth: '1', issueYear: 2012 }), 'above_max', 'issueYear');
  assert.ok(held({ series: 'EE', eeForm: 'paper', issueMonth: '12', issueYear: 2011 }).ok);
  // The valuation month cannot come before the issue month.
  code(held({ series: 'I', issueMonth: '1', issueYear: 2020, valueDate: '2019-12-31' }), 'end_before_start', 'valueDate');
  // Rates are announced up to November 2026: bonds issued to April 2027 have a fixed rate.
  assert.equal(BOND_LAST_ISSUE_MONTH, '2027-04');
  code(held({ series: 'I', issueMonth: '5', issueYear: 2027, valueDate: '2027-05-01' }), 'above_max', 'issueMonth');
  // A later month is valued in May 2027. Table 2027-05, series I row 2022, May: 30.70.
  const late = held({ series: 'I', issueMonth: '5', issueYear: 2022, amount: 10000, valueDate: '2028-03-01' });
  assert.equal(late.values.heldValue, 12280);
  assert.equal(late.values.heldMonth, 'May 2027');
  assert.ok(late.assumptions.some((a) => a.includes('valued in May 2027')));
  // Every held result says it is an estimate under Treasury's rules, to confirm in TreasuryDirect.
  assert.match(late.assumptions[0], /^An estimate of the redemption value under Treasury's rules \(31 CFR parts 359 and 351\)/);
  assert.match(late.assumptions[0], /TreasuryDirect/);
});

test('savings-bond-calculator: the form shows each field only where it counts', () => {
  const shown = (name, state) => isShown(tool.inputs.find((f) => f.name === name), { mode: 'project', series: 'I', eeForm: 'electronic', ...state });
  for (const n of ['months', 'fixedPct', 'inflationPct', 'amount']) assert.ok(shown(n, {}), n);
  for (const n of ['issueMonth', 'issueYear', 'valueDate', 'eeForm', 'faceValue']) assert.ok(!shown(n, {}), n);
  assert.ok(shown('eeRatePct', { series: 'EE' }) && !shown('eeRatePct', { series: 'EE', mode: 'held' }));
  for (const n of ['issueMonth', 'issueYear', 'valueDate', 'amount']) assert.ok(shown(n, { mode: 'held' }), n);
  for (const n of ['months', 'fixedPct', 'inflationPct', 'eeForm', 'faceValue']) assert.ok(!shown(n, { mode: 'held' }), n);
  assert.ok(shown('eeForm', { mode: 'held', series: 'EE' }) && shown('amount', { mode: 'held', series: 'EE' }));
  assert.ok(shown('faceValue', { mode: 'held', series: 'EE', eeForm: 'paper' }) && !shown('amount', { mode: 'held', series: 'EE', eeForm: 'paper' }));
  // The new mode is the second option, the date a secondary field.
  assert.equal(tool.inputs[0].name, 'mode');
  assert.equal(tool.inputs[0].default, 'project');
  assert.equal(tool.inputs.find((f) => f.name === 'valueDate').advanced, true);
  assert.deepEqual(tool.inputs.find((f) => f.name === 'faceValue').options.map((o) => o.value), ['50', '75', '100', '200', '500', '1000', '5000', '10000']);
});

test('savings-bond-calculator: rate history, refresh script and sources', () => {
  // The module is the script's own output (not edited by hand).
  const file = readFileSync(new URL('../lib/tools-engine/data/savings-bond-rates.js', import.meta.url), 'utf8');
  assert.equal(render(SAVINGS_BOND_RATES), file);
  assert.deepEqual(SAVINGS_BOND_RATES.iBond[0], ['1998-09', 3.4, 0.62]);
  assert.deepEqual(SAVINGS_BOND_RATES.iBond.at(-1), ['2026-11', 1.4, 2.04]);
  assert.deepEqual(SAVINGS_BOND_RATES.eeBond[0], ['2005-05', 3.5]);
  assert.deepEqual(SAVINGS_BOND_RATES.eeBond.at(-1), ['2026-11', 2.9]);
  // The parsers read the tables as the pages write them, newest first.
  const iPage = '<table><tr><th>Date the fixed rate was set</th><th>Fixed rate</th></tr><tr><td>November 1, 1998</td><td>3.30%</td></tr><tr><td>September 1, 1998</td><td>3.40%</td></tr></table>'
    + '<table><tr><th>Date the inflation rate was set</th><th>Inflation rate</th></tr><tr><td>November 1, 1998</td><td>&minus;0.86%</td></tr><tr><td>September 1, 1998</td><td>0.62%</td></tr></table><h2>Current composite rates</h2>';
  assert.deepEqual(parseIBondPage(iPage), [['1998-09', 3.4, 0.62], ['1998-11', 3.3, -0.86]]);
  assert.throws(() => parseIBondPage(iPage.replace('November 1, 1998</td><td>3.30%', 'May 1, 1999</td><td>3.30%')));
  const eePage = '<p>Date we set the fixed rate for EE bonds</p><p>November 1, 2005 3.20%</p><p>May 1, 2005 3.50%</p><footer>We are Here to Help</footer>';
  assert.deepEqual(parseEeBondPage(eePage), [['2005-05', 3.5], ['2005-11', 3.2]]);
  // Rows of the Fiscal Data dataset I Bonds Interest Rates, read on 2026-12-27.
  const rows = [
    { earning_period: '2009-05', issue_year_month: '2008-05', fixed_rate: '0.00', semi_annual_inflation_rate: '-2.78', combined_rate: '0.00' },
    { earning_period: '2015-05', issue_year_month: '2006-05', fixed_rate: '1.40', semi_annual_inflation_rate: '-0.80', combined_rate: '0.00' },
    { earning_period: '2022-05', issue_year_month: '2022-05', fixed_rate: '0.00', semi_annual_inflation_rate: '4.81', combined_rate: '9.62' },
    { earning_period: '2026-11', issue_year_month: '2026-11', fixed_rate: '1.40', semi_annual_inflation_rate: '2.04', combined_rate: '5.51' },
  ];
  assert.deepEqual(checkAgainstFiscalData(SAVINGS_BOND_RATES.iBond, rows), []);
  assert.equal(checkAgainstFiscalData(SAVINGS_BOND_RATES.iBond, [{ ...rows[3], combined_rate: '5.52' }]).length, 1);
  // Registered sources, reusable, cited by the tool.
  for (const id of ['treasurySavingsBonds', 'cfrSavingsBonds']) {
    assert.ok(ENGINE_SOURCES[id]?.commercialReuse, id);
    assert.ok(tool.sourceIds.includes(id), id);
  }
  // The text no longer says that every bond keeps one rate, and names what is not covered.
  assert.ok(tool.limits.some((l) => l.startsWith('Not covered: EE bonds issued before May 2005, Series E, H and HH bonds and savings notes')));
  assert.ok(!tool.limits.join(' ').includes('paper bonds and HH bonds) follow other rules'));
  assert.ok(tool.method.some((m) => m.includes('94,907 values')));
  assert.ok(tool.answer.includes('11,972.00') && tool.answer.includes('11,612.25'));
  // No localized page of the tool exists yet (2026-12-27): one that is added
  // must translate the new strings, and this count changes with it.
  assert.equal(Object.values(LOCALE_PACKS).filter((p) => p.tools?.[SLUG]).length, 0);
});
