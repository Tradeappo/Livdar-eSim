// Regressions for calculator defects found by the compliance audit (December
// 2026): a band tested in the wrong currency, figures rounded twice or shown
// with fewer digits than the tool promises, labels that did not match their
// values, and text that contradicted the result.
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatValue, nullHeadline } from '../lib/tools-engine/format.js';
import { engineToolBySlug, ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const tool = (slug) => engineToolBySlug(slug);
const run = (slug, input = {}) => {
  const t = tool(slug);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-26', localZone: 'Europe/Bucharest' }), ...input });
  assert.ok(r.ok, `${slug} ${r.errorCode}`);
  return r;
};
const example = (slug, id) => run(slug, tool(slug).examples.find((e) => e.id === id).input);
const spec = (slug, path) => {
  const o = tool(slug).output;
  return [o.headline, ...(o.stats || [])].find((s) => s && String(s.path) === path);
};
// The value as the page shows it, with the tool's currency and terms.
const shown = (slug, r, path) => {
  const s = spec(slug, path);
  const v = String(path).split('.').reduce((o, k) => o?.[k], r.values);
  return formatValue(s.format, s.format === 'term' ? (tool(slug).terms?.[v] ?? v) : v, { currency: r.input?.currency || 'EUR' });
};

test('1. late payment: the UK fixed sum band is set by the debt in pounds', () => {
  const slug = 'late-payment-interest-calculator';
  assert.equal(tool(slug).inputs.find((f) => f.name === 'currency').default, 'GBP');
  assert.equal(run(slug).values.lump, 'uk100');
  // 10,000 EUR is 8,384.80 GBP at the ECB rate of 17 December 2026: the 70 pound band, not 100.
  const eur = run(slug, { currency: 'EUR', amount: 10000 });
  assert.equal(eur.values.lump, 'uk70');
  assert.equal(eur.values.amountGbp, 8384.8);
  assert.ok(eur.assumptions.some((a) => a.includes('8,384.80 GBP') && a.includes('17 December 2026')));
  assert.equal(run(slug, { currency: 'EUR', amount: 1000 }).values.lump, 'uk40'); // 838.48 GBP
  assert.equal(run(slug, { currency: 'GBP', amount: 10000 }).values.lump, 'uk100');
  // No reference rate: the band is not guessed.
  const aed = run(slug, { currency: 'AED' });
  assert.equal(aed.values.lump, 'ukGbpOnly');
  assert.match(shown(slug, aed, 'lump'), /enter the debt in GBP/);
});

test('2. car cost per km: the figures carry the 4 decimals they are shown with', () => {
  const slug = 'car-cost-per-km-calculator';
  const r = run(slug);
  assert.equal(spec(slug, 'perKm').format, 'money4');
  assert.deepEqual([r.values.perKm, r.values.fuelPerKm], [0.3513, 0.1138]);
  assert.equal(shown(slug, r, 'perKm'), '€0.3513');
});

test('3. EPS: on a loss the antidilutive shares are left out of the diluted share count', () => {
  const v = example('eps-calculator', 'loss').values;
  assert.equal(v.dilutedShares, 8000000);
  assert.equal(v.diluted, v.basic);
  assert.equal(run('eps-calculator').values.dilutedShares, 5000000);
});

test('4. rent affordability: no 50/30/20 row from the gross income when no take-home pay is entered', () => {
  const rules = (input) => run('rent-affordability-calculator', input).values.table.map((x) => x.rule);
  assert.deepEqual(rules({}), ['pct30', 'x40']);
  assert.deepEqual(rules({ netMonthly: 3500 }), ['pct30', 'x40', 'needs']);
  // Chosen on purpose, the rule stays and says it reads high.
  const needs = run('rent-affordability-calculator', { rule: 'needs' });
  assert.ok(needs.values.table.some((x) => x.rule === 'needs'));
  assert.ok(needs.assumptions.some((a) => /gross income/.test(a)));
});

test('5. daily interest: the table follows daily compounding when it is chosen', () => {
  const r = example('daily-interest-calculator', 'savings');
  assert.deepEqual(r.values.rows.map((x) => x.total), [816.17, 827.74, 813.9]);
  assert.equal(r.values.rows[0].total, r.values.total);
  const simple = run('daily-interest-calculator', { ...tool('daily-interest-calculator').examples.find((e) => e.id === 'savings').input, compound: 'no' });
  assert.equal(simple.values.rows[0].total, 800);
});

test('6. payment plan: the start date is labelled as the deposit date when there is one', () => {
  const start = tool('payment-plan-calculator').inputs.find((f) => f.name === 'start');
  assert.equal(start.label, 'First payment (the deposit, if any)');
  assert.match(start.hint, /one interval after the deposit/);
  const base = { total: 12000, installments: 10, interval: 'month', start: '2027-01-31' };
  assert.equal(run('payment-plan-calculator', { ...base, deposit: 2000 }).values.finalDate, '2027-11-30');
  assert.equal(run('payment-plan-calculator', { ...base, deposit: 0 }).values.finalDate, '2027-10-31');
});

test('7. relocation budget and every other tool: no label says the same basis twice', () => {
  const labels = tool('relocation-budget-calculator').inputs.map((f) => f.label);
  assert.ok(labels.includes('Other, per month'));
  for (const t of ENGINE_TOOLS) {
    for (const f of t.inputs || []) assert.ok(!/\b(per [a-z]+), \1\b/.test(f.label || ''), `${t.slug}: ${f.label}`);
  }
});

test('8. bonus proration: the days counted and the days in the period are two stats', () => {
  const slug = 'bonus-proration-calculator';
  const r = run(slug);
  assert.equal(spec(slug, 'worked').label, 'Days counted');
  assert.equal(spec(slug, 'period').label, 'Days in the period');
  assert.deepEqual([r.values.worked, r.values.period, r.values.pct], [275, 365, 75.3]);
});

test('9. confidence interval: the Wilson working and standard error match the Wilson interval', () => {
  const input = { type: 'proportion', level: '95', successes: 520, trials: 1000 };
  const w = run('confidence-interval-calculator', { ...input, method: 'wilson' }).values;
  assert.equal(w.interval, '48.902% to 55.083%');
  assert.match(w.formula, /^\(0\.52 \+ 1\.9600²\/\(2 x 1,000\)/);
  assert.match(w.formula, /= 0\.519923 ± 0\.03091$/); // centre and half width of 48.902% to 55.083%
  assert.equal(w.se, '1.57685 percentage points'); // half width / z
  const d = run('confidence-interval-calculator', { ...input, method: 'wald' }).values;
  assert.equal(d.formula, '0.52 ± 1.9600 x √(0.52 x 0.48 / 1,000) = 0.52 ± 0.03096');
  assert.equal(d.se, '1.57987 percentage points');
});

test('10. margin of error: percentage points only for a share', () => {
  const slug = 'margin-of-error-calculator';
  assert.equal(spec(slug, 'moe').label, 'Margin of error (±)');
  const share = run(slug);
  assert.equal(shown(slug, share, 'moe'), '3.1 percentage points');
  const mean = example(slug, 'mean');
  assert.equal(mean.values.moe.u, undefined);
  assert.equal(shown(slug, mean, 'moe'), '3.86'); // 2.5758 x 15 / √100, in the units of the data
  assert.ok(!/percentage/.test(shown(slug, mean, 'se')));
});

test('11. Bayes: a small probability keeps its significant digits', () => {
  const slug = 'bayes-theorem-calculator';
  const r = example(slug, 'rare');
  assert.equal(r.values.postNotB, 0.001011);
  assert.equal(shown(slug, r, 'postNotB'), '0.001011%');
  assert.equal(shown(slug, r, 'posterior'), '9.02%');
  assert.ok(!/^0\s?%$/.test(formatValue('pctSig', 0.001011, { locale: 'de' })));
});

test('12. big numbers: the scientific notation is rounded, and the check is not labelled twice', () => {
  assert.equal(example('big-number-calculator', 'multiply').values.scientific, '1.21932631125 x 10^38');
  assert.equal(example('big-number-calculator', 'power-of-two').values.scientific, '1.26765060023 x 10^30');
  assert.equal(run('big-number-calculator', { a: '9999999999995000', op: 'multiply', b: '1' }).values.scientific, '1 x 10^16');
  for (const op of ['add', 'subtract', 'multiply']) assert.ok(!/^Check/.test(run('big-number-calculator', { op }).values.check), op);
});

test('13. dividend payout: a loss is not meaningful, and the limits say the same', () => {
  const t = tool('dividend-payout-ratio-calculator');
  const r = run('dividend-payout-ratio-calculator', { netIncome: -1 });
  assert.equal(r.values.payoutPct, null);
  assert.equal(nullHeadline(t.output.headline, r.values, (f, v) => formatValue(f, v), 'Not meaningful'), 'Not meaningful');
  assert.ok(t.limits.some((l) => /loss the ratio is not meaningful/.test(l)));
  assert.ok(!t.limits.some((l) => /negative/i.test(l)));
});

test('14. millionaire: 1 year and 1 month in the singular', () => {
  assert.equal(example('millionaire-calculator', 'young').values.verdict, 'Reached in 36 years and 1 month');
  assert.equal(example('millionaire-calculator', 'thirty').values.verdict, 'Reached in 26 years');
  for (const e of tool('millionaire-calculator').examples) assert.ok(!/\b1 (years|months)\b/.test(example('millionaire-calculator', e.id).values.verdict), e.id);
});

test('15. biweekly mortgage and loan: the saving is the difference of the totals shown', () => {
  const b = example('biweekly-mortgage-calculator', 'basic').values;
  assert.equal(b.interestSaved, 88121.79);
  assert.equal(Math.round((b.interestMonthly - b.interestBiweekly) * 100) / 100, b.interestSaved); // 382,633.47 - 294,511.68
  const s = example('biweekly-mortgage-calculator', 'short').values;
  assert.equal(Math.round((s.interestMonthly - s.interestBiweekly) * 100) / 100, s.interestSaved);
  const plain = example('loan-calculator', 'car').values;
  const extra = example('loan-calculator', 'extra').values;
  assert.equal(extra.interestSaved, 939);
  assert.equal(Math.round((plain.totalInterest - extra.totalInterest) * 100) / 100, extra.interestSaved); // 4,701.80 - 3,762.80
});

test('16. water intake: glasses from the unrounded drinks, and a like for like other reference', () => {
  const slug = 'water-intake-calculator';
  const v = example(slug, 'nasem-hot').values;
  // Drinks 2.7 x 0.8 + 1.5 x 0.75 = 3.285 L: 13.14 glasses, not 3.29 / 0.25 = 13.16.
  assert.deepEqual([v.drinks, v.glasses, v.cups, v.flOz], [3.29, 13.1, 13.9, 111]);
  // EFSA 2.0 L plus the same 1.125 L for exercise.
  assert.equal(v.other, 3.13);
  assert.match(spec(slug, 'other').label, /same exercise/);
  assert.equal(example(slug, 'woman').values.other, 2.7);
});

test('17. BMR: kJ from the unrounded kcal', () => {
  const v = run('bmr-calculator').values;
  assert.deepEqual([v.mifflin, v.mifflinKj, v.harris, v.harrisKj], [1345, 5629, 1408, 5892]); // 1,345.25 x 4.184 = 5,628.53
  assert.deepEqual(v.table.map((x) => x.kj), [5629, 5892]);
  assert.match(tool('bmr-calculator').answer, /1,345 kcal a day \(5,629 kJ\)/);
});

test('18. a zero is shown as 0 in these results, never "-0"', () => {
  const zero = (slug, input, path) => {
    const r = run(slug, input);
    const s = shown(slug, r, path);
    assert.ok(/\d/.test(s) && !/-0(?![.,]?\d*[1-9])/.test(s), `${slug} ${path}: ${s}`);
  };
  zero('retirement-runway-calculator', { savings: 0 }, 'months');
  zero('pass-break-even-calculator', { passPrice: 0 }, 'breakEvenUses');
  zero('residual-income-calculator', { opIncome: -1 }, 'returnPct');
  zero('financial-ratios-calculator', { netIncome: -1 }, 'netMarginPct');
  zero('roic-calculator', { ebit: -1 }, 'roicPct');
  zero('debt-to-capital-ratio-calculator', { equity: -1 }, 'equityToCapitalPct');
  zero('eoq-calculator', { leadDays: 0 }, 'reorderPoint');
});

test('19. winning percentage: wins in a row to reach .600 count the games they add', () => {
  const v = example('winning-percentage-calculator', 'baseball').values;
  assert.equal(v.winsFor600, 6); // 101 / 168 = .601; 100 / 167 = .599
  assert.equal(example('winning-percentage-calculator', 'ties').values.winsFor600, 0);
  for (let w = 0; w <= 12; w += 1) {
    for (let l = 0; l <= 12; l += 1) {
      for (const [ties, tieMode] of [[0, 'half'], [3, 'half'], [3, 'ignore']]) {
        const won = w + (tieMode === 'half' ? ties / 2 : 0);
        const games = tieMode === 'half' ? w + l + ties : w + l;
        if (!games) continue;
        let k = 0;
        while ((won + k) / (games + k) < 0.6) k += 1;
        const r = run('winning-percentage-calculator', { wins: w, losses: l, ties, tieMode, leaderWins: 0, leaderLosses: 0 });
        assert.equal(r.values.winsFor600, k, `${w}-${l}-${ties} ${tieMode}`);
      }
    }
  }
});

test('20. music interval: a compound interval doubles its just ratio for each octave', () => {
  assert.equal(example('music-interval-calculator', 'tenth').values.just, '12:5 (1,515.6 cents)');
  assert.equal(example('music-interval-calculator', 'fifth').values.just, '3:2 (702 cents)');
  const just = (input) => run('music-interval-calculator', input).values.just;
  assert.equal(just({ note1: '0', octave1: 4, note2: '2', octave2: 5 }), '9:4 (1,403.9 cents)');
  assert.equal(just({ note1: '0', octave1: 3, note2: '0', octave2: 5 }), '4:1 (2,400 cents)');
  assert.equal(just({ note1: '0', octave1: 4, note2: '6', octave2: 5 }), '45:16 (1,790.2 cents)');
});

test('21. z-score: the percentile is rounded once', () => {
  const slug = 'z-score-calculator';
  const r = run(slug, { mode: 'value', x: 130, mean: 100, sd: 15 });
  assert.equal(shown(slug, r, 'below'), '97.72%'); // Φ(2) = 0.977250 (0.97724987)
  assert.equal(shown(slug, r, 'above'), '2.28%');
  assert.equal(shown(slug, r, 'between'), '95.45%');
});

test('22. ARV: no unrelated insurance source', () => {
  assert.ok(!tool('arv-calculator').sources.some((s) => /insurance/i.test(`${s.name} ${s.url}`)));
  assert.ok(tool('actual-cash-value-calculator').sources.some((s) => /insurance\.ca\.gov/.test(s.url)));
});

test('23. arithmetic sequence: results to the 12 significant digits the limits promise', () => {
  const slug = 'arithmetic-sequence-calculator';
  assert.ok(tool(slug).limits.some((l) => /12 significant digits/.test(l)));
  const r = example(slug, 'halving');
  assert.equal(shown(slug, r, 'sum'), '1.998046875');
  assert.equal(shown(slug, r, 'term'), '0.001953125');
  assert.equal(shown(slug, r, 'infinite'), '2');
  assert.match(r.values.sumFormula, /= 1\.998046875$/);
  const col = tool(slug).output.table.columns.find((c) => c.path === 'sum');
  assert.equal(formatValue(col.format, r.values.rows[3].sum), '1.875');
  assert.equal(shown(slug, example(slug, 'arithmetic'), 'sum'), '210');
  assert.equal(formatValue('qty12', { n: 1.998046875 }, { locale: 'de' }), '1,998046875');
  assert.equal(formatValue('qty12', { n: 2 ** 100 }), '1.26765060023 x 10^30');
});

test('24. sentence case: caps lock text converts by default, real acronyms stay', () => {
  const slug = 'sentence-case-converter';
  assert.equal(tool(slug).inputs.find((f) => f.name === 'keepAcronyms').default, true);
  for (const r of [run(slug), example(slug, 'caps')]) {
    assert.equal(r.values.result, 'The quick brown fox. It jumps over the lazy dog! I think so.');
    assert.equal(r.values.changed, 17);
  }
  assert.equal(example(slug, 'acronym').values.result, 'The report from NASA is late. I will check.');
  const conv = (text, mode = 'sentence') => run(slug, { mode, text }).values.result;
  assert.equal(conv('I moved to the EU in 2020. THE QUICK BROWN FOX.'), 'I moved to the EU in 2020. The quick brown fox.');
  assert.equal(conv('A REPORT ON THE ECONOMY. a study by NASA and the UK', 'title'), 'A Report on the Economy. A Study by NASA and the UK');
  assert.equal(conv('HELLO. WORLD.'), 'Hello. World.');
});
