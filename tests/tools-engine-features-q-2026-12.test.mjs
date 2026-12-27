// Feature additions of December 2026 (package Q) on German regulated tools that
// stay HOLD: every rule comes from an official text read on 27 December 2026
// and is waiting for a domain review. Every expected value below is worked out
// by hand in the comment next to it, never read back from the engine.
//
// Parental benefit: the Elterngeld-Netto from gross pay (§§ 2c, 2e and 2f BEEG)
// with the official 2026 wage tax plan of the Federal Ministry of Finance (PAP
// 2026, the plan § 2e (1) BEEG takes for births in 2027), ElterngeldPlus
// (§ 4a BEEG) and the month rules (§§ 4, 4b and 4c BEEG).
import test from 'node:test';
import assert from 'node:assert/strict';
import { lohnsteuer2026, tarif2026 } from '../lib/tools-engine/families/regeurope/lohnsteuer2026.js';
import { reElterngeldNetto, reElterngeldPlan, reParentalBenefit } from '../lib/tools-engine/families/regeurope/engines.js';
import { ruBikeLeasing, ruBikeSocialSaved } from '../lib/tools-engine/families/regrules/engines.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { isShown, toState } from '../lib/tools-engine/form-state.js';

const run = (tool, over = {}) => {
  const r = runTool(tool, { ...resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' }), ...over });
  assert.ok(r.ok, `${JSON.stringify(over)}: ${r.errorCode} ${r.field}`);
  return r;
};
const fails = (tool, over) => {
  const r = runTool(tool, { ...resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' }), ...over });
  assert.equal(r.ok, false, JSON.stringify(over));
  return r;
};
// The headline and every stat as the page shows them; null when the page leaves the stat out.
const shown = (tool, r) => [tool.output.headline, ...tool.output.stats].map((s) => {
  const v = r.values[s.path];
  if (v == null) return null;
  return formatValue(s.format, s.format === 'term' ? (tool.terms?.[v] ?? v) : v, { currency: r.input.currency, locale: 'en' }).replace(/\s/g, ' ');
});
const visible = (tool, values) => {
  const state = toState(tool, { ...resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' }), ...values });
  return tool.inputs.filter((f) => isShown(f, state)).map((f) => f.name);
};
// The PAP case without any Vorsorgepauschale (no pension or unemployment
// insurance, private health insurance with no basic contributions entered):
// the setting of the BMF's published Arbeitslohngrenzen.
const NO_VSP = { KRV: 1, ALV: 1, PKV: 1, PKPV: 0, PKPVAGZ: 0 };

test('wage tax plan 2026: the tariff of § 32a EStG at each zone boundary', () => {
  // Zone 1 up to 17,799: Y = (X - 12,348) / 10,000, tax = (914.51 Y + 1,400) Y, cut to euros.
  assert.equal(tarif2026(12348).toNumber(), 0); // basic allowance
  assert.equal(tarif2026(12349).toNumber(), 0); // Y 0.0001: 0.14000... -> 0
  assert.equal(tarif2026(12356).toNumber(), 1); // Y 0.0008: (0.731608 + 1,400) x 0.0008 = 1.1206 -> 1
  assert.equal(tarif2026(17799).toNumber(), 1034); // Y 0.5451: 1,898.499401 x 0.5451 = 1,034.872 -> 1,034
  // Zone 2 up to 69,878: Y = (X - 17,799) / 10,000, tax = (173.1 Y + 2,397) Y + 1,034.87.
  assert.equal(tarif2026(17800).toNumber(), 1035); // 0.2397017 + 1,034.87 = 1,035.11 -> 1,035
  assert.equal(tarif2026(69878).toNumber(), 18213); // Y 5.2079: 3,298.48749 x 5.2079 = 17,178.193 + 1,034.87 = 18,213.06
  // Zone 3 up to 277,825: 0.42 X - 11,135.63; zone 4: 0.45 X - 19,470.38.
  assert.equal(tarif2026(69879).toNumber(), 18213); // 29,349.18 - 11,135.63 = 18,213.55
  assert.equal(tarif2026(277825).toNumber(), 105550); // 116,686.50 - 11,135.63 = 105,550.87
  assert.equal(tarif2026(277826).toNumber(), 105551); // 125,021.70 - 19,470.38 = 105,551.32
  assert.equal(tarif2026(300000).toNumber(), 115529); // 135,000 - 19,470.38 = 115,529.62
});

test('wage tax plan 2026: the Arbeitslohngrenzen the BMF publishes for 2026, and one step above each', () => {
  // bmf-steuerrechner.de, Arbeitslohngrenzen 2026 (before any Vorsorgepauschale): classes I and IV 13,614 EUR,
  // II 17,874, III 25,962, V 1,266. Allowances of the tables: 1,230 + 36 = 1,266 (I, IV, V), plus 4,260 in II.
  const year = (STKL, euros) => lohnsteuer2026({ LZZ: 1, RE4: euros * 100, STKL, ...NO_VSP }).LSTLZZ;
  assert.equal(year(1, 13614), 0); // 13,614 - 1,266 = 12,348: the basic allowance
  assert.equal(year(4, 13614), 0);
  assert.equal(year(1, 13622), 100); // 12,356: 1 EUR (zone 1 above)
  assert.equal(year(2, 17874), 0); // 17,874 - 5,526 = 12,348
  assert.equal(year(2, 17882), 100);
  assert.equal(year(3, 25962), 0); // (25,962 - 1,266) / 2 = 12,348 (splitting)
  assert.equal(year(3, 25978), 200); // 24,712 / 2 = 12,356: 1 EUR x 2
  assert.equal(year(5, 1266), 0);
  assert.equal(year(5, 1274), 100); // X 8: tariff at 10 and 6 is 0, at least 14%: 8 x 0.14 = 1.12 -> 1 EUR
  // Monthly: 1,135.17 EUR x 12 = 13,622.04; 13,622.04 - 1,266 = 12,356.04 -> X 12,356 -> 1 EUR a year,
  // 100 cents / 12 = 8.33 -> 8 cents a month.
  assert.equal(lohnsteuer2026({ LZZ: 2, RE4: 113517, STKL: 1, ...NO_VSP }).LSTLZZ, 8);
});

test('wage tax plan 2026: a full monthly case by hand, with the Vorsorgepauschale', () => {
  // Class I, 3,000 EUR a month, statutory health insurance with a 2.9% additional contribution, pension and
  // unemployment insurance. Year 36,000. Pension part 36,000 x 0.093 = 3,348.00; health and care
  // 36,000 x (0.07 + 0.0145 + 0.018) = 3,690.00; together 7,038. Unemployment check: 36,000 x 0.013 = 468.00,
  // 468 + 3,690 capped at 1,900; 3,348 + 1,900 = 5,248 < 7,038, so 7,038 stays. Taxable 36,000 - 1,266 - 7,038
  // = 27,696; Y 0.9897: (171.31707 + 2,397) x 0.9897 = 2,541.8634 + 1,034.87 = 3,576.73 -> 3,576 a year;
  // 357,600 cents / 12 = 29,800: 298.00 EUR a month; no solidarity surcharge below 20,350.
  const r = lohnsteuer2026({ LZZ: 2, RE4: 300000, STKL: 1, KVZ: 2.9 });
  assert.deepEqual([r.VSP, r.ZVE, r.LSTJAHR, r.LSTLZZ, r.SOLZLZZ, r.BK], [7038, 27696, 3576, 29800, 0, 0]);
  // Class III: X = 27,696 / 2 = 13,848, Y 0.15: (137.1765 + 1,400) x 0.15 = 230.58 -> 230, x 2 = 460;
  // 46,000 / 12 = 3,833.33 -> 3,833 cents.
  assert.equal(lohnsteuer2026({ LZZ: 2, RE4: 300000, STKL: 3, KVZ: 2.9 }).LSTLZZ, 3833);
  // Class V, X 27,696: tariff at 34,620 is 5,556 and at 20,772 is 1,762, (5,556 - 1,762) x 2 = 7,588, above
  // 14% (3,877). The comparison with the amount at 14,071 (1,969) plus 42% above it, 1,969 + 13,625 x 0.42
  // = 7,691.5 -> 7,691, keeps the lower 7,588; 758,800 / 12 = 63,233.33 -> 63,233 cents.
  assert.equal(lohnsteuer2026({ LZZ: 2, RE4: 300000, STKL: 5, KVZ: 2.9 }).LSTLZZ, 63233);
  // Class IV with the factor 0.900: 3,576 x 0.9 = 3,218.4 -> 3,218; 321,800 / 12 -> 26,816 cents.
  assert.equal(lohnsteuer2026({ LZZ: 2, RE4: 300000, STKL: 4, af: 1, f: 0.9, KVZ: 2.9 }).LSTLZZ, 26816);
  // Church tax base: 357,600 / 12 = 29,800 cents.
  assert.equal(lohnsteuer2026({ LZZ: 2, RE4: 300000, STKL: 1, KVZ: 2.9, R: 1 }).BK, 29800);
});

test('wage tax plan 2026: the solidarity surcharge zone and child allowances', () => {
  // Class I, 9,000 EUR a month = 108,000. Pension part 101,400 x 0.093 = 9,430.20; health and care capped at
  // 69,750 x 0.1025 = 7,149.375 -> 7,149.37; 16,579.57 -> 16,580. Taxable 108,000 - 1,266 - 16,580 = 90,154;
  // 90,154 x 0.42 - 11,135.63 = 26,729.05 -> 26,729. Surcharge: 5.5% = 1,470.09, but at most 11.9% of
  // (26,729 - 20,350) = 759.101 -> 759.10. Month: 2,672,900 / 12 -> 222,741 cents; 75,910 / 12 -> 6,325 cents.
  const r = lohnsteuer2026({ LZZ: 2, RE4: 900000, STKL: 1, KVZ: 2.9, R: 1 });
  assert.deepEqual([r.LSTJAHR, r.SOLZJ, r.LSTLZZ, r.SOLZLZZ, r.BK], [26729, 759.1, 222741, 6325, 222741]);
  // One child allowance (9,756): 90,154 - 9,756 = 80,398 -> 80,398 x 0.42 - 11,135.63 = 22,631.53 -> 22,631.
  // Surcharge min(1,244.70, 2,281 x 0.119 = 271.439 -> 271.43) = 271.43; 27,143 / 12 -> 2,261 cents. The wage
  // tax itself does not change; the church tax base becomes 2,263,100 / 12 -> 188,591 cents.
  const k = lohnsteuer2026({ LZZ: 2, RE4: 900000, STKL: 1, KVZ: 2.9, R: 1, ZKF: 1 });
  assert.deepEqual([k.JBMG, k.LSTLZZ, k.SOLZLZZ, k.BK], [22631, 222741, 2261, 188591]);
});

test('parental benefit: the Elterngeld-Netto from gross pay (§§ 2c, 2e and 2f BEEG)', () => {
  const base = { gross: 3000, taxClass: 'I', factor: 1, kids: 0, church: 'no', health: 'compulsory', pension: 'yes', work: 'yes', kvz: 2.9 };
  // 3,000 - 102.50 (1,230 / 12) - 298.00 wage tax - 630.00 (21% of 3,000) = 1,969.50.
  assert.deepEqual(reElterngeldNetto(base), { netto: 1969.5, lump: 102.5, incomeTax: 298, soli: 0, churchTax: 0, social: 630, flatPct: 21 });
  // Church tax 8% of 298.00 = 23.84: 1,945.66.
  assert.equal(reElterngeldNetto({ ...base, church: 'yes' }).netto, 1945.66);
  // A civil servant (private health insurance, no pension or unemployment insurance): no Vorsorgepauschale and
  // no flat rates. Taxable 36,000 - 1,266 = 34,734, Y 1.6935: 2,690.14485 x 1.6935 = 4,555.7603 + 1,034.87
  // = 5,590.63 -> 5,590; 559,000 / 12 -> 465.83. 3,000 - 102.50 - 465.83 = 2,431.67.
  assert.equal(reElterngeldNetto({ ...base, health: 'private', pension: 'no', work: 'no' }).netto, 2431.67);
  // A voluntary member at 7,000 EUR: flat rates 10% + 2% = 840.00, none for health and care. Tax: 84,000;
  // 7,812.00 + 7,149.37 -> 14,962; taxable 84,000 - 1,266 - 14,962 = 67,772, Y 4.9973: 3,262.03263 x 4.9973
  // = 16,301.3557 + 1,034.87 = 17,336.23 -> 17,336; 1,733,600 / 12 -> 1,444.66. 7,000 - 102.50 - 1,444.66
  // - 840.00 = 4,612.84.
  const v = reElterngeldNetto({ ...base, health: 'voluntary', gross: 7000 });
  assert.deepEqual([v.incomeTax, v.social, v.netto], [1444.66, 840, 4612.84]);
  // Class V and class IV with a factor use the same steps as the plan (63,233 and 26,816 cents above).
  assert.equal(reElterngeldNetto({ ...base, taxClass: 'V' }).incomeTax, 632.33);
  assert.equal(reElterngeldNetto({ ...base, taxClass: 'IV', factor: 0.9 }).incomeTax, 268.16);
  // Up to 2,000 EUR minijobs and the transition range have another base (§ 2f (2) BEEG): not modelled.
  assert.throws(() => reElterngeldNetto({ ...base, gross: 2000 }), (e) => e.code === 'below_min' && e.field === 'gross');
  assert.equal(reElterngeldNetto({ ...base, gross: 2000.01 }).flatPct, 21);
});

test('parental benefit: ElterngeldPlus and the month plan (§§ 4, 4a, 4b and 4c BEEG)', () => {
  const plan = (o) => reElterngeldPlan({ single: 'couple', basisMonths: 12, plusMonths: 0, otherBasis: 2, otherPlus: 0, bonus: 0, ...o }).plan;
  assert.equal(plan({}), 'ok'); // 12 + 2 partner months
  assert.equal(plan({ basisMonths: 0, plusMonths: 24 }), 'ok'); // 24 ElterngeldPlus months count as 12
  assert.equal(plan({ basisMonths: 10, plusMonths: 4 }), 'ok'); // 10 + 2 = 12, with 2 for the other parent = 14
  assert.equal(plan({ basisMonths: 13 }), 'ownCap'); // over 12 for one parent
  assert.equal(plan({ basisMonths: 12, plusMonths: 4, otherBasis: 0 }), 'ownCap'); // 12 + 2 = 14 for one parent
  assert.equal(plan({ otherBasis: 3 }), 'jointCap'); // 12 + 3 = 15 > 14
  assert.equal(plan({ basisMonths: 1 }), 'tooFew'); // at least 2 months for each parent who claims
  assert.equal(plan({ otherBasis: 1 }), 'tooFew');
  assert.equal(plan({ single: 'single', basisMonths: 14, otherBasis: 0 }), 'ok'); // a single parent takes the partner months
  assert.equal(plan({ single: 'single', basisMonths: 15 }), 'ownCap');
  assert.equal(plan({ otherBasis: 2, bonus: 4 }), 'ok'); // the bonus months come on top
  const v = (o) => reParentalBenefit({ netto: 2000, steps: 'full', ...o }).values;
  // 2,000 -> 1,300 a month; ElterngeldPlus 650 for twice as many months: 12 x 1,300 = 24 x 650 = 15,600 (the
  // worked example of the Familienportal).
  assert.deepEqual([v({}).plus, v({}).planMonths, v({}).planTotal, v({}).plan], [650, 12, 15600, 'ok']);
  assert.deepEqual([v({ basisMonths: 0, plusMonths: 24 }).planMonths, v({ basisMonths: 0, plusMonths: 24 }).planTotal], [24, 15600]);
  // Bonus months count as months, but their amount needs the income while receiving: left out of the total.
  assert.deepEqual([v({ bonus: '4' }).planMonths, v({ bonus: '4' }).planTotal], [16, 15600]);
  assert.equal(v({ basisMonths: 13 }).planTotal, null);
  // ElterngeldPlus between 150 (half of the 300 minimum) and 900 (half of 1,800).
  assert.equal(v({ netto: 100 }).plus, 150);
  assert.equal(v({ netto: 3000 }).plus, 900);
});

test('parental benefit: the page keeps every result it showed, and the gross pay mode adds its own', () => {
  const EN = engineToolBySlug('parental-benefit-calculator');
  // Defaults: 2,000 EUR -> 65%, 1,300; 700 below; 12 months 15,600; the new rows: ElterngeldPlus 650, 12 months
  // in the plan, 15,600 in the plan, the plan fits.
  assert.deepEqual(shown(EN, run(EN)), ['€1,300.00', '65%', '€1,300.00', 'Between the 300 EUR minimum and the 1,800 EUR maximum',
    '€700.00', '€15,600.00', null, '€650.00', '12', '€15,600.00', 'Fits the month rules']);
  // Worked examples: 800 EUR -> 77%, 616; 3,000 EUR -> 1,950 capped at 1,800.
  const ex = exampleResults(EN);
  assert.ok(ex.every((e) => e.ok), 'examples run');
  assert.deepEqual(EN.examples.map((e) => [e.id, run(EN, e.input).values.monthly]), [['base', 1300], ['low', 616], ['cap', 1800]]);
  // Gross pay mode: 1,969.50 -> 65% -> 1,280.175 -> 1,280.18; ElterngeldPlus 640.09; table rows.
  const g = run(EN, { mode: 'gross' });
  assert.deepEqual([g.values.derivedNetto, g.values.monthly, g.values.plus], [1969.5, 1280.18, 640.09]);
  assert.deepEqual(g.values.breakdown.map((x) => [x.item, x.amount]), [['gross', 3000], ['lump', -102.5], ['incomeTax', -298], ['soli', 0], ['social', -630], ['netto', 1969.5]]);
  assert.deepEqual(run(EN).values.breakdown, []);
  fails(EN, { mode: 'gross', gross: 1999 });
  // The gross fields show only in the gross pay mode; the factor with class IV only; child allowances not with V.
  assert.deepEqual(visible(EN, {}), ['mode', 'netto', 'steps', 'single', 'basisMonths', 'plusMonths', 'otherBasis', 'otherPlus', 'bonus', 'currency']);
  assert.deepEqual(visible(EN, { mode: 'gross' }), ['mode', 'gross', 'taxClass', 'kids', 'church', 'health', 'pension', 'work', 'kvz', 'steps', 'single', 'basisMonths', 'plusMonths', 'otherBasis', 'otherPlus', 'bonus', 'currency']);
  assert.ok(visible(EN, { mode: 'gross', taxClass: 'IV' }).includes('factor'));
  assert.ok(!visible(EN, { mode: 'gross', taxClass: 'V' }).includes('kids'));
  assert.ok(!visible(EN, { mode: 'gross', health: 'private' }).includes('kvz'));
  assert.ok(!visible(EN, { single: 'single' }).includes('otherBasis'));
  // New fields beyond the start choice and the gross pay facts sit under More options.
  for (const n of ['factor', 'kids', 'kvz', 'single', 'basisMonths', 'plusMonths', 'otherBasis', 'otherPlus', 'bonus']) {
    assert.equal(EN.inputs.find((f) => f.name === n).advanced, true, n);
  }
  // Still HOLD and regulated; sources registered, official and read on 27 December 2026.
  assert.deepEqual([EN.status, EN.riskClass, EN.simulation], ['HOLD', 'regulated', true]);
  assert.deepEqual(EN.sourceIds, ['beegElterngeld', 'bmfPap2026', 'bmgZusatzbeitrag', 'bmasUebergangsbereich', 'familienportalElterngeld']);
  for (const id of EN.sourceIds) {
    assert.equal(ENGINE_SOURCES[id].commercialReuse, true, id);
    assert.match(ENGINE_SOURCES[id].refresh, /read 2026-12-27/, id);
  }
  assert.ok(EN.method.some((m) => /2026 wage tax plan/.test(m)));
  assert.ok(EN.method.some((m) => /ElterngeldPlus/.test(m)));
  assert.deepEqual(checkTool(EN).failed, ['risk.reviewed'], 'only the domain review is missing');
});

// Statutory pension: the start from a date of birth (§ 235 SGB VI, the BMAS table of retirement ages; § 77 SGB VI
// as the BMAS states it: 0.3% less a month early, 0.5% more a month late) and the net pension after the health and
// care contributions of a compulsorily insured pensioner at the 2026 rates (BMG, BMAS).
test('statutory pension: the regular age and the months early or late from a date of birth', () => {
  const EN = engineToolBySlug('statutory-pension-calculator');
  const birth = (b, start, o = {}) => run(EN, { ageFrom: 'birth', birth: b, start, ...o }).values;
  // Born 15 July 1964: 67, completed at the end of 14 July 2031, so the pension runs from 1 August 2031.
  const a = birth('1964-07-15', '2031-08-01');
  assert.deepEqual([a.regularFrom, a.regularAge, a.startTiming, a.startMonths, a.earliestFrom, a.startCheck, a.monthly],
    ['2031-08-01', [67, 0, 0], 'regular', 0, '2027-08-01', 'regularOrLate', 1913.4]);
  // Born on the 1st: 67 is completed at the end of 30 June 2031, so July (BGB §§ 187 and 188); 63 likewise.
  const first = birth('1964-07-01', '2031-07-01');
  assert.deepEqual([first.regularFrom, first.earliestFrom, first.startMonths], ['2031-07-01', '2027-07-01', 0]);
  // At 63, 48 months early: 1 - 48 x 0.003 = 0.856 (the BMAS table: born 1964, from 63, 14.4% less);
  // 45 x 0.856 = 38.52 points x 42.52 = 1,637.8704 -> 1,637.87.
  const early = birth('1964-07-15', '2027-08-01');
  assert.deepEqual([early.startTiming, early.startMonths, early.factor, early.personal, early.monthly, early.startCheck], ['early', 48, 0.856, 38.52, 1637.87, 'earlyOk']);
  // Any day of the start month counts as the month; one month before 63 is flagged.
  assert.equal(birth('1964-07-15', '2027-08-20').startMonths, 48);
  assert.equal(birth('1964-07-15', '2027-07-01').startCheck, 'beforeEarliest');
  // Born 20 May 1958: 66, from 1 June 2024; from 63 that is 36 months early, 10.8% less (BMAS table): 0.892.
  const y58 = birth('1958-05-20', '2021-06-01');
  assert.deepEqual([y58.regularFrom, y58.regularAge, y58.startMonths, y58.factor], ['2024-06-01', [66, 0, 0], 36, 0.892]);
  // Born 10 March 1960: 66 and 4 months, from 1 August 2026; a start in January 2027 is 5 months late:
  // 1 + 5 x 0.005 = 1.025; 45 x 1.025 = 46.125 x 42.52 = 1,961.235 -> 1,961.24.
  const late = birth('1960-03-10', '2027-01-01');
  assert.deepEqual([late.regularAge, late.regularFrom, late.startTiming, late.startMonths, late.factor, late.monthly], [[66, 4, 0], '2026-08-01', 'late', 5, 1.025, 1961.24]);
  // The staircase edges: 1946 still 65 (from 1 January 2012 for a birth on 31 December 1946), 1947 adds a month.
  assert.deepEqual([birth('1946-12-31', '2012-01-01').regularAge, birth('1946-12-31', '2012-01-01').regularFrom], [[65, 0, 0], '2012-01-01']);
  assert.deepEqual([birth('1947-01-15', '2012-03-01').regularAge, birth('1947-01-15', '2012-03-01').regularFrom], [[65, 1, 0], '2012-03-01']);
  // 29 February: no 29 February in 2031 or 2027, so the age is completed at the end of February; pay from March.
  assert.deepEqual([birth('1964-02-29', '2031-03-01').regularFrom, birth('1964-02-29', '2031-03-01').earliestFrom], ['2031-03-01', '2027-03-01']);
  // In this mode the statutory 0.3% and 0.5% apply, whatever the hidden manual fields hold.
  assert.equal(birth('1964-07-15', '2027-08-01', { earlyPct: 1 }).factor, 0.856);
  fails(EN, { ageFrom: 'birth', birth: '1929-12-31' });
  fails(EN, { ageFrom: 'birth', birth: '1964-07-15', start: '2041-09-01' }); // 121 months late
});

test('statutory pension: the net pension after health and care insurance (KVdR, 2026 rates)', () => {
  const EN = engineToolBySlug('statutory-pension-calculator');
  const v = (o = {}) => run(EN, o).values;
  // 1,913.40: health 7.3% + 2.9% / 2 = 8.75% -> 167.4225 -> 167.42; care 3.6% -> 68.8824 -> 68.88;
  // 1,913.40 - 167.42 - 68.88 = 1,677.10.
  assert.deepEqual([v().kvShare, v().healthContrib, v().careRate, v().careContrib, v().net], [8.75, 167.42, 3.6, 68.88, 1677.1]);
  // Childless: 4.2% -> 80.3628 -> 80.36; net 1,665.62.
  assert.deepEqual([v({ care: 'childless' }).careContrib, v({ care: 'childless' }).net], [80.36, 1665.62]);
  // Two children under 25 counted from the second: 3.6 - 0.5 = 3.1% (BMG: 3 children 3.10%) -> 59.3154 -> 59.32;
  // four or more: 2.6% (BMG: 5 children and more 2.60%).
  assert.deepEqual([v({ under25: 2 }).careRate, v({ under25: 2 }).careContrib, v({ under25: 2 }).net], [3.1, 59.32, 1686.66]);
  assert.equal(v({ under25: 4 }).careRate, 2.6);
  // An insurer at 3.5%: (14.6 + 3.5) / 2 = 9.05% -> 173.1627 -> 173.16.
  assert.equal(v({ kvz: 3.5 }).healthContrib, 173.16);
  // Above the ceiling: 150 points = 6,378.00; contributions on 5,812.50 only: 508.59375 -> 508.59 and 209.25;
  // 6,378.00 - 508.59 - 209.25 = 5,660.16.
  assert.deepEqual([v({ points: 150 }).healthContrib, v({ points: 150 }).careContrib, v({ points: 150 }).net], [508.59, 209.25, 5660.16]);
  // Voluntary or private insurance: not modelled, so no net figure.
  assert.deepEqual([v({ health: 'other' }).net, v({ health: 'other' }).healthContrib], [null, null]);
});

test('statutory pension: the page keeps every result it showed; the new fields and rows only add', () => {
  const EN = engineToolBySlug('statutory-pension-calculator');
  assert.deepEqual(shown(EN, run(EN)), ['€1,913.40', '€22,960.80', '€42.52', '1.00', '45.00', '€0.00', '4.24%',
    null, null, null, null, null, null, '€1,677.10', '€167.42', '8.75%', '€68.88', '3.6%']);
  assert.deepEqual(EN.examples.map((e) => [e.id, run(EN, e.input).values.monthly]), [['base', 1913.4], ['early', 1775.64], ['late', 2028.2]]);
  assert.ok(exampleResults(EN).every((e) => e.ok), 'examples run');
  const birthView = shown(EN, run(EN, { ageFrom: 'birth' }));
  assert.deepEqual(birthView.slice(7, 13), ['Fri 1 Aug 2031', '67 years', 'At the regular age', '0 months', 'Sun 1 Aug 2027', 'At or after the regular age: no reduction']);
  assert.deepEqual(visible(EN, {}), ['points', 'period', 'ageFrom', 'timing', 'health', 'kvz', 'care', 'under25', 'currency']);
  assert.deepEqual(visible(EN, { timing: 'early' }), ['points', 'period', 'ageFrom', 'timing', 'months', 'earlyPct', 'health', 'kvz', 'care', 'under25', 'currency']);
  assert.deepEqual(visible(EN, { ageFrom: 'birth', timing: 'early' }), ['points', 'period', 'ageFrom', 'birth', 'start', 'health', 'kvz', 'care', 'under25', 'currency']);
  assert.deepEqual(visible(EN, { health: 'other' }), ['points', 'period', 'ageFrom', 'timing', 'health', 'currency']);
  for (const n of ['health', 'kvz', 'care', 'under25']) assert.equal(EN.inputs.find((f) => f.name === n).advanced, true, n);
  assert.deepEqual([EN.status, EN.riskClass, EN.simulation], ['HOLD', 'regulated', true]);
  for (const id of EN.sourceIds) assert.equal(ENGINE_SOURCES[id].commercialReuse, true, id);
  for (const id of ['bmasRentenberechnung', 'bmgBeitraege', 'bmgPflegeFinanzierung']) assert.match(ENGINE_SOURCES[id].refresh, /read 2026-12-27/, id);
  assert.ok(EN.method.some((m) => /§ 235 SGB VI/.test(m)) && EN.method.some((m) => /Net pension/.test(m)));
  assert.ok(!EN.limits.some((l) => /retirement age by year of birth is not checked/.test(l)), 'the old limit is gone');
  assert.deepEqual(checkTool(EN).failed, ['risk.reviewed'], 'only the domain review is missing');
});

// Survivor pension: the counted income from gross pay or profit with the flat deductions of § 18b (5) SGB IV
// (40% for employees, 27.5% for civil servants, 39.8% for the self-employed), then the allowance of 1,122.53 EUR
// and the 40% offset as before.
test('survivor pension: the counted income from gross pay or profit (§ 18b SGB IV)', () => {
  const EN = engineToolBySlug('survivor-pension-calculator');
  const v = (o = {}) => run(EN, o).values;
  // Employee, 3,000: 3,000 x 0.60 = 1,800.00; above the allowance 1,800 - 1,122.53 = 677.47; 40% = 270.988
  // -> 270.99; 55% of 1,913.40 = 1,052.37; paid 1,052.37 - 270.99 = 781.38.
  const w = v({ incomeType: 'wages' });
  assert.deepEqual([w.counted, w.deductionPct, w.above, w.offset, w.paid], [1800, 40, 677.47, 270.99, 781.38]);
  // Civil servant, 3,000: x 0.725 = 2,175.00; 1,052.47 above; 420.988 -> 420.99; paid 631.38.
  const c = v({ incomeType: 'civil' });
  assert.deepEqual([c.counted, c.deductionPct, c.offset, c.paid], [2175, 27.5, 420.99, 631.38]);
  // Self-employed, profit 3,000: x 0.602 = 1,806.00; 683.47 above; 273.388 -> 273.39; paid 778.98.
  const s = v({ incomeType: 'self' });
  assert.deepEqual([s.counted, s.deductionPct, s.offset, s.paid], [1806, 39.8, 273.39, 778.98]);
  // At the edge: 1,870.88 x 0.6 = 1,122.528 -> 1,122.53, exactly the allowance: no offset.
  assert.deepEqual([v({ incomeType: 'wages', grossIncome: 1870.88 }).counted, v({ incomeType: 'wages', grossIncome: 1870.88 }).state], [1122.53, 'noOffset']);
  // With one orphan child the allowance is 1,360.64: 1,800 - 1,360.64 = 439.36; 175.744 -> 175.74; paid 876.63.
  assert.equal(v({ incomeType: 'wages', children: 1 }).paid, 876.63);
  // The default (net income entered) and every worked example show what they showed.
  assert.deepEqual(shown(EN, run(EN)), ['€701.38', '€1,052.37', '€1,122.53', '€877.47', '€350.99', '€1,913.40', 'Reduced by the income offset', null, null]);
  assert.deepEqual(EN.examples.map((e) => [e.id, run(EN, e.input).values.paid]), [['base', 701.38], ['child', 796.63], ['low', 1052.37]]);
  assert.deepEqual(visible(EN, {}), ['basis', 'points', 'sharePct', 'incomeType', 'income', 'children', 'currency']);
  assert.deepEqual(visible(EN, { incomeType: 'self' }), ['basis', 'points', 'sharePct', 'incomeType', 'grossIncome', 'children', 'currency']);
  assert.deepEqual([EN.status, EN.riskClass], ['HOLD', 'regulated']);
  assert.deepEqual(EN.sourceIds, ['sgb4Paragraph18b']);
  assert.match(ENGINE_SOURCES.sgb4Paragraph18b.refresh, /read 2026-12-27/);
  assert.ok(EN.method.some((m) => /§ 18b \(5\) SGB IV/.test(m)));
  assert.ok(!EN.limits.some((l) => /are not applied\. Remarriage/.test(l) && /^Net income is your input/.test(l)), 'the old limit is gone');
  assert.deepEqual(checkTool(EN).failed, ['risk.reviewed'], 'only the domain review is missing');
});

// Bike leasing: the 0.25% benefit as the decrees of the Länder of 9 January 2020 set it (1% of a quarter of the
// list price rounded down to full 100 EUR), and the net effect of the salary conversion: tax at the marginal rate the
// reader enters, social contributions with the rates and ceilings in force from 1 January 2027 (pension 18.6%,
// BGBl. 2026 I Nr. 375; ceilings 8,850 and 6,375 EUR, BGBl. 2026 I Nr. 387; unemployment 2.6%; health 14.6% plus
// the additional contribution; care share 1.8%, all paid half by the employee).
test('bike leasing: the benefit rounded as the decrees set it', () => {
  const b = (o) => ruBikeLeasing({ setup: 'conversion', listPrice: 4000, benefitPct: 0.25, rate: 100, insurance: 10, subsidy: 0, months: 36, buyout: 0, ...o }).values.benefit;
  // AOK examples: 4,999 / 4 = 1,249.75 -> 1,200 -> 12 EUR; 2,499 / 4 = 624.75 -> 600 -> 6 EUR.
  assert.deepEqual([b({ listPrice: 4999 }), b({ listPrice: 2499 })], [12, 6]);
  // 3,999 / 4 = 999.75 -> 900 -> 9; 4,000 -> 10; 4,399 / 4 = 1,099.75 -> 1,000 -> 10; under 400 EUR nothing.
  assert.deepEqual([b({ listPrice: 3999 }), b({ listPrice: 4000 }), b({ listPrice: 4399 }), b({ listPrice: 399 })], [9, 10, 10, 0]);
  // 1% of the list price rounded down to full 100 EUR (Rdnr. 1): 3,999 -> 3,900 -> 39; half (2019): 1,999.5 -> 1,900 -> 19.
  assert.deepEqual([b({ listPrice: 3999, benefitPct: 1 }), b({ listPrice: 3999, benefitPct: 0.5 })], [39, 19]);
});

test('bike leasing: the net effect of the salary conversion', () => {
  const EN = engineToolBySlug('bike-leasing-calculator');
  const v = (o = {}) => run(EN, o).values;
  // 4,000 - 110 + 10 = 3,900; 100 less pay: tax 30% = 30.00; contributions 9.3 + 1.3 + 7.3 + 1.45 + 1.8 = 21.15%
  // = 21.15; net 110 - 30 - 21.15 = 58.85; x 36 = 2,118.60; against 4,000: 1,881.40.
  const d = v();
  assert.deepEqual([d.svPay, d.taxSaved, d.socialSaved, d.netCost, d.netTotal, d.netWithBuyout, d.buySaving, d.netState], [3900, 30, 21.15, 58.85, 2118.6, 2118.6, 1881.4, null]);
  // AOK example: list price 4,999, 100 EUR a month all in, 4,000 gross: 4,000 - 100 + 12 = 3,912.
  const aok = v({ listPrice: 4999, rate: 100, insurance: 0 });
  assert.deepEqual([aok.benefit, aok.svPay], [12, 3912]);
  // Ceilings: at 6,400 the health part falls from 6,375 to 6,300 (75), pension from 6,400 to 6,300 (100):
  // 100 x 10.6% + 75 x 10.55% = 10.60 + 7.9125 = 18.5125 -> 18.51; net 110 - 30 - 18.51 = 61.49.
  assert.deepEqual([v({ grossPay: 6400 }).socialSaved, v({ grossPay: 6400 }).netCost], [18.51, 61.49]);
  // At 7,000 only pension and unemployment: 100 x 10.6% = 10.60. At 8,900: 8,850 -> 8,800, 50 x 10.6% = 5.30.
  // At 9,000 both before and after are above both ceilings: nothing saved, net 110 - 30 = 80.
  assert.deepEqual([v({ grossPay: 7000 }).socialSaved, v({ grossPay: 8900 }).socialSaved, v({ grossPay: 9000 }).socialSaved, v({ grossPay: 9000 }).netCost], [10.6, 5.3, 0, 80]);
  // Private health insurance: 10.6% only; no social insurance: nothing.
  assert.deepEqual([v({ insured: 'private' }).socialSaved, v({ insured: 'none' }).socialSaved, v({ insured: 'none' }).netCost], [10.6, 0, 80]);
  // An insurer at 3.5%: 7.3 + 1.75 = 9.05; 9.3 + 1.3 + 9.05 + 1.8 = 21.45. Saxony (care 2.3%): 21.65.
  assert.deepEqual([v({ kvz: 3.5 }).socialSaved, v({ careShare: 2.3 }).socialSaved], [21.45, 21.65]);
  // Employer pays 60: 50 given up, 40 less pay: tax 12, contributions 40 x 21.15% = 8.46, net 29.54;
  // x 36 = 1,063.44; with 400 at the end 1,463.44; against 4,000: 2,536.56.
  const sub = v({ subsidy: 60, buyout: 400 });
  assert.deepEqual([sub.taxSaved, sub.socialSaved, sub.netCost, sub.netTotal, sub.netWithBuyout, sub.buySaving], [12, 8.46, 29.54, 1063.44, 1463.44, 2536.56]);
  // Employer pays 106: 4 given up but a 10 EUR benefit, so the pay rises by 6: tax 6 x 30% = 1.80 more,
  // contributions 6 x 21.15% = 1.269 -> 1.27 more; net 4 + 1.80 + 1.27 = 7.07.
  const more = v({ subsidy: 106 });
  assert.deepEqual([more.svPay, more.taxSaved, more.socialSaved, more.netCost], [4006, -1.8, -1.27, 7.07]);
  // Transition range: 2,050 - 110 + 10 = 1,950 and 2,100 - 100 = 2,000 are not above 2,000: not computed;
  // 2,100.01 - 100 = 2,000.01 is.
  assert.deepEqual([v({ grossPay: 2050 }).netState, v({ grossPay: 2050 }).netCost, v({ grossPay: 2050 }).taxSaved], ['transition', null, 30]);
  assert.equal(v({ grossPay: 2100 }).netState, 'transition');
  assert.deepEqual([v({ grossPay: 2100.01 }).netState, v({ grossPay: 2100.01 }).socialSaved], [null, 21.15]);
  // Without social insurance there is no transition range, but the pay given up cannot exceed the pay.
  assert.deepEqual([v({ insured: 'none', grossPay: 1000 }).netCost, v({ insured: 'none', grossPay: 50 }).netState], [80, 'payTooLow']);
  // The helper on its own: 3,900 -> 3,800 at the defaults.
  assert.equal(ruBikeSocialSaved(3900, 3800), 21.15);
  // Other setups and direct calls without the new inputs show no net effect.
  assert.equal(v({ setup: 'selfEmployed' }).netCost, null);
  assert.equal(ruBikeLeasing({ setup: 'conversion', listPrice: 4000, benefitPct: 0.25, rate: 100, insurance: 10, subsidy: 0, months: 36, buyout: 0 }).values.netCost, null);
});

test('bike leasing: the page keeps every result it showed; the net effect only adds', () => {
  const EN = engineToolBySlug('bike-leasing-calculator');
  assert.deepEqual(shown(EN, run(EN)), ['€10.00', '€120.00', '€360.00', '€110.00', '€3,960.00', '€3,960.00', '€3,960.00', '€0.00',
    'Salary conversion: the list price x the rate you enter, rounded down to whole euros (0.25% is 1% of a quarter of the list price, rounded down to full 100 EUR)',
    '€3,900.00', '€30.00', '€21.15', '€58.85', '€2,118.60', '€2,118.60', '€1,881.40', null]);
  assert.deepEqual(EN.examples.map((e) => [e.id, run(EN, e.input).values.benefit, run(EN, e.input).values.conversion]), [['conversion', 10, 110], ['subsidy', 10, 80], ['self', 0, 110]]);
  assert.ok(exampleResults(EN).every((e) => e.ok), 'examples run');
  assert.deepEqual(visible(EN, {}), ['setup', 'listPrice', 'benefitPct', 'rate', 'insurance', 'subsidy', 'months', 'grossPay', 'taxRate', 'buyout', 'insured', 'kvz', 'careShare', 'currency']);
  assert.deepEqual(visible(EN, { insured: 'private' }), ['setup', 'listPrice', 'benefitPct', 'rate', 'insurance', 'subsidy', 'months', 'grossPay', 'taxRate', 'buyout', 'insured', 'currency']);
  assert.deepEqual(visible(EN, { setup: 'selfEmployed' }), ['setup', 'listPrice', 'rate', 'insurance', 'subsidy', 'months', 'buyout', 'currency']);
  for (const n of ['insured', 'kvz', 'careShare']) assert.equal(EN.inputs.find((f) => f.name === n).advanced, true, n);
  assert.match(EN.inputs.find((f) => f.name === 'taxRate').label, /your own figure/);
  assert.deepEqual([EN.status, EN.riskClass, EN.simulation], ['HOLD', 'regulated', true]);
  for (const id of EN.sourceIds) assert.equal(ENGINE_SOURCES[id].commercialReuse, true, id);
  for (const id of ['bikeDecree2020', 'svevParagraph3', 'aokDienstrad', 'rvBeitragssatz2027', 'svRechengroessen2027', 'baArbeitslosenversicherung']) assert.match(ENGINE_SOURCES[id].refresh, /read 2026-12-27/, id);
  assert.ok(EN.method.some((m) => /Rdnr\. 2/.test(m)) && EN.method.some((m) => /^Net effect/.test(m)));
  assert.ok(!EN.limits.some((l) => /while the 2027 tariff is pending/.test(l)), 'the old limit is gone');
  assert.deepEqual(checkTool(EN).failed, ['risk.reviewed'], 'only the domain review is missing');
});
