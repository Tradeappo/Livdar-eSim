// Feature additions of December 2026 (batch g): the debt to income ratio
// calculator compares the ratio with common US lender thresholds (36% and 43%,
// the default) or with the French HCSF norm for home loans (an effort rate of at
// most 35%, with a flexibility of 20% of each quarter's new home lending, as the
// Banque de France states it). Every expected value below is worked out by hand
// in the comment next to it, never read back from the engine: ratio = payments /
// income x 100 rounded to 2 decimals, room = threshold x income - payments (never
// below 0), income for a threshold = payments / threshold, rounded to cents.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mpDebtToIncome } from '../lib/tools-engine/families/money_plan/engines.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { localizeTool, translateAssumption } from '../lib/tools-engine/i18n/client.js';
import { ENGINE_FAQ, FAQ_L10N } from '../lib/tools-engine/faq.js';

const SLUG = 'debt-to-income-ratio-calculator';
const EN = engineToolBySlug(SLUG);
const FR = localizeTool(EN, 'fr');
const run = (tool, over = {}) => {
  const r = runTool(tool, { ...resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' }), ...over });
  assert.ok(r.ok, `${JSON.stringify(over)}: ${r.errorCode} ${r.field}`);
  return r;
};
// The headline and every stat as the page shows them; null when the page leaves the stat out.
const shown = (tool, r, lang = 'en') => [tool.output.headline, ...tool.output.stats].map((s) => {
  const v = r.values[s.path];
  if (v == null) return null;
  return formatValue(s.format, s.format === 'term' ? (tool.terms?.[v] ?? v) : v, { currency: r.input.currency, locale: lang }).replace(/\s/g, ' ');
});
const pick = (v, keys) => keys.map((k) => v[k]);
const KEYS = ['backPct', 'band', 'hcsfBand', 'totalDebts', 'room35', 'room36', 'room43', 'incomeFor35', 'incomeFor36'];
const US_TEXT = 'Gross monthly income before tax and minimum monthly payments, the way lenders usually count them. 28%, 36% and 43% are common lender thresholds, not rules.';

test('debt to income: the default reference (US lender thresholds) shows what it showed, on the defaults and on every worked example', () => {
  // Defaults: 1,600 + 350 + 250 + 100 + 0 = 2,300 on 6,000. 2,300 / 6,000 = 38.333...% -> 38.33%;
  // housing 1,600 / 6,000 = 26.666...% -> 26.67%; over 36 up to 43; room 36%: 2,160 - 2,300 < 0 -> 0;
  // room 43%: 2,580 - 2,300 = 280; income for 36%: 2,300 / 0.36 = 6,388.888... -> 6,388.89.
  const r = run(EN);
  assert.equal(r.input.reference, 'lenders');
  assert.deepEqual(shown(EN, r), ['38.33%', '26.67%', 'Over 36% up to 43%: above the 36% guide, within the 43% ceiling some lenders use', null,
    '€2,300.00', null, '€0.00', '€280.00', null, '€6,388.89']);
  assert.deepEqual(r.assumptions, [US_TEXT]);
  // Worked examples: base is the defaults; renter: 2,100 on 8,500 = 24.70588...% -> 24.71% (housing alike);
  // room 36%: 3,060 - 2,100 = 960; room 43%: 3,655 - 2,100 = 1,555; income for 36%: 2,100 / 0.36 = 5,833.33.
  const hand = {
    base: ['38.33%', '26.67%', 'Over 36% up to 43%: above the 36% guide, within the 43% ceiling some lenders use', null, '€2,300.00', null, '€0.00', '€280.00', null, '€6,388.89'],
    renter: ['24.71%', '24.71%', '36% or less: within a common lender guide', null, '€2,100.00', null, '€960.00', '€1,555.00', null, '€5,833.33'],
  };
  assert.deepEqual(EN.examples.map((e) => e.id), Object.keys(hand));
  for (const e of EN.examples) assert.deepEqual(shown(EN, run(EN, e.input)), hand[e.id], e.id);
  const ex = exampleResults(EN);
  assert.ok(ex.every((e) => e.ok), 'examples run');
  assert.match(ex.find((e) => e.id === 'base').resultText, /38\.33%/);
  assert.match(ex.find((e) => e.id === 'renter').resultText, /24\.71%/);
  // Page head unchanged; one method line names the new option; the field sits under More options.
  assert.deepEqual([EN.slug, EN.title, EN.h1], [SLUG, 'DTI Calculator: Debt to Income Ratio, Front and Back End | LIVDAR', 'Debt to income ratio calculator']);
  assert.equal(EN.description, 'Work out your debt to income ratio from gross monthly income and debt payments: front end and back end DTI, compared with common lender thresholds.');
  assert.equal(EN.method.length, 4);
  assert.match(EN.method[3], /French HCSF norm chosen under More options/);
  const ref = EN.inputs.find((f) => f.name === 'reference');
  assert.deepEqual([ref.type, ref.default, ref.advanced, ref.options.map((o) => o.value)], ['select', 'lenders', true, ['lenders', 'hcsf']]);
});

test('debt to income: the HCSF band follows the ratio as displayed, 34.99%, 35.00% and 35.01%', () => {
  // 3,499 / 10,000 = 34.99%, 3,500 / 10,000 = 35.00%, 3,501 / 10,000 = 35.01%;
  // 35,004 / 100,000 = 35.004%, shown 35.00%: still within the norm.
  const cases = [[10000, 3499, 34.99, 'within35'], [10000, 3500, 35, 'within35'], [10000, 3501, 35.01, 'over35'], [100000, 35004, 35, 'within35']];
  for (const [income, housing, pct, band] of cases) {
    const v = mpDebtToIncome({ income, housing, reference: 'hcsf' }).values;
    assert.deepEqual([v.backPct, v.hcsfBand, v.band], [pct, band, null], `${housing} / ${income}`);
    // The US band is unchanged when the US reference is chosen: all four are 36% or less.
    assert.deepEqual([mpDebtToIncome({ income, housing }).values.band, mpDebtToIncome({ income, housing }).values.hcsfBand], ['under36', null]);
  }
  const r = run(EN, { income: 10000, housing: 3501, car: 0, student: 0, cards: 0, other: 0, reference: 'hcsf' });
  assert.equal(shown(EN, r)[3], 'Over 35%: above the French HCSF norm; banks may depart from it for up to 20% of their new home lending each quarter');
  assert.equal(shown(EN, run(EN, { income: 10000, housing: 3500, car: 0, student: 0, cards: 0, other: 0, reference: 'hcsf' }))[3], '35% or less: within the French HCSF norm');
});

test('debt to income: the room before 35% and the income for 35%, by hand, next to the 36% and 43% figures', () => {
  // Base example: 0.35 x 6,000 = 2,100 < 2,300 -> room 0; 2,300 / 0.35 = 6,571.428... -> 6,571.43; 38.33% > 35%.
  // The 36% and 43% figures stay: 0, 280 and 6,388.89 as above.
  let v = mpDebtToIncome({ income: 6000, housing: 1600, car: 350, student: 250, cards: 100, other: 0, reference: 'hcsf' }).values;
  assert.deepEqual(pick(v, KEYS), [38.33, null, 'over35', 2300, 0, 0, 280, 6571.43, 6388.89]);
  // Renter: 0.35 x 8,500 = 2,975 - 2,100 = 875; 2,100 / 0.35 = 6,000; 24.71% within.
  v = mpDebtToIncome({ income: 8500, housing: 2100, reference: 'hcsf' }).values;
  assert.deepEqual(pick(v, KEYS), [24.71, null, 'within35', 2100, 875, 960, 1555, 6000, 5833.33]);
  // French defaults: 750 + 250 = 1,000 on 3,000 = 33.33%; 1,050 - 1,000 = 50; 1,080 - 1,000 = 80;
  // 1,290 - 1,000 = 290; 1,000 / 0.35 = 2,857.142... -> 2,857.14; 1,000 / 0.36 = 2,777.78.
  v = mpDebtToIncome({ income: 3000, housing: 750, car: 250, reference: 'hcsf' }).values;
  assert.deepEqual(pick(v, KEYS), [33.33, null, 'within35', 1000, 50, 80, 290, 2857.14, 2777.78]);
  // No debts: 0%, room 0.35 x 5,000 = 1,750, no income for either threshold.
  v = mpDebtToIncome({ income: 5000, reference: 'hcsf' }).values;
  assert.deepEqual(pick(v, KEYS), [0, null, 'within35', 0, 1750, 1800, 2150, null, null]);
  // The US reference leaves the 35% figures out.
  v = mpDebtToIncome({ income: 3000, housing: 750, car: 250 }).values;
  assert.deepEqual(pick(v, KEYS), [33.33, 'under36', null, 1000, null, 80, 290, null, 2777.78]);
  const a = mpDebtToIncome({ income: 3000, housing: 750, reference: 'hcsf' }).assumptions;
  assert.equal(a.length, 1);
  assert.match(a[0], /at most 35% of net income before income tax/);
  assert.match(a[0], /up to 20% of their new home lending each quarter/);
});

test('debt to income: the French page opens on the HCSF norm, keeps the 36% and 43% rooms, and keeps the US thresholds as an option', () => {
  assert.equal(FR.inputs.find((f) => f.name === 'reference').default, 'hcsf');
  const r = run(FR);
  assert.equal(r.input.reference, 'hcsf');
  // Same figures as the hand values for 1,000 on 3,000 above, in French.
  assert.deepEqual(shown(FR, r, 'fr'), ['33,33 %', '25 %', null, '35 % ou moins : dans la norme du HCSF', '1 000,00 €', '50,00 €', '80,00 €', '290,00 €', '2 857,14 €', '2 777,78 €']);
  assert.notEqual(translateAssumption('fr', r.assumptions[0]), r.assumptions[0], 'the HCSF assumption is translated');
  assert.match(translateAssumption('fr', r.assumptions[0]), /35 % des revenus nets avant impôt/);
  // The income is net before tax, as the norm counts it (the English label stays).
  assert.equal(FR.inputs.find((f) => f.name === 'income').label, 'Revenus mensuels nets avant impôt');
  assert.equal(EN.inputs.find((f) => f.name === 'income').label, 'Gross income per month');
  // The US option gives the French page's former default result.
  const us = run(FR, { reference: 'lenders' });
  assert.deepEqual(shown(FR, us, 'fr'), ['33,33 %', '25 %', '36 % ou moins : sous un repère courant des prêteurs américains', null, '1 000,00 €', null, '80,00 €', '290,00 €', null, '2 777,78 €']);
  assert.notEqual(translateAssumption('fr', us.assumptions[0]), US_TEXT);
  // What counts, for both references: the HCSF norm counts loan payments only, borrower
  // insurance included; the US thresholds also count other debts such as alimony paid.
  assert.equal(FR.inputs.find((f) => f.name === 'other').hint, 'Prêts personnels et autres crédits, assurance comprise ; avec les repères américains, ajoutez les pensions alimentaires versées');
  const a4 = FAQ_L10N.fr[SLUG][3].a.replace(/\s/g, ' ');
  assert.match(a4, /Pour la norme du HCSF, seules les mensualités de crédit comptent, assurance emprunteur comprise : prêt immobilier/);
  assert.match(a4, /Avec les repères des prêteurs américains, le loyer et les pensions alimentaires versées comptent aussi\./);
  // Housing: the mortgage payment with borrower insurance; rent counts as housing with the
  // US thresholds only, not for the HCSF norm.
  assert.equal(FR.intro, 'Saisissez vos revenus mensuels nets avant impôt et la mensualité de chaque crédit. Le logement est la mensualité de votre prêt immobilier, assurance comprise ; le loyer compte avec les repères américains, pas pour la norme du HCSF.');
  assert.equal(FR.inputs.find((f) => f.name === 'housing').hint, 'Mensualité du prêt immobilier avec assurance ; le loyer compte avec les repères américains, pas pour la norme du HCSF');
  // The worked example with housing only, and the housing-only case of answer 2, say the same: with housing as the
  // only payment the two ratios are equal under either reference (December 2026 FAQ pass: the case now names its
  // inputs as housing, which the page defines; rent and the US thresholds stay in the intro, the hint and answer 4).
  assert.deepEqual(exampleResults(FR).map((e) => e.title), ['6 000 de revenus, 2 300 de mensualités', 'Logement seul avec 8 500 de revenus par mois']);
  assert.match(FAQ_L10N.fr[SLUG][1].a.replace(/\s/g, ' '), /Si le logement est votre seule mensualité, sans crédit auto ni autre crédit, les deux sont égaux : 2 100 € de logement pour 8 500 € de revenus donnent 24,71 % pour l'un comme pour l'autre\./);
  // The English page keeps its wording.
  assert.equal(EN.inputs.find((f) => f.name === 'other').hint, 'Personal loans, child support, other loans');
  assert.match(ENGINE_FAQ[SLUG][3].a, /other debts such as personal loans or child support/);
  assert.equal(EN.inputs.find((f) => f.name === 'housing').hint, 'Rent, or mortgage with tax, insurance and HOA');
  assert.equal(EN.intro, 'Enter your gross monthly income and the minimum monthly payment on each debt. Housing is your rent or the full mortgage payment with property tax and insurance.');
  // Head fields unchanged; the description's "marge avant 36 % et 43 %" stays true on the default.
  assert.deepEqual([FR.slug, FR.title, FR.h1], ['calcul-taux-endettement', 'Calcul du taux d\'endettement : part des revenus en crédits | LIVDAR', 'Calcul du taux d\'endettement']);
  assert.equal(FR.description, 'Calculez votre taux d\'endettement à partir de vos revenus mensuels et de vos mensualités de crédit, avec la part du logement et la marge avant 36 % et 43 %.');
  assert.deepEqual([FR.method.length, FR.limits.length], [EN.method.length, EN.limits.length]);
  // Worked examples still show the same ratios on the French page.
  assert.deepEqual(exampleResults(FR).map((e) => e.resultText.replace(/\s/g, ' ')), ['Taux d\'endettement (toutes charges) : 38,33 %', 'Taux d\'endettement (toutes charges) : 24,71 %']);
});

test('debt to income: an unknown reference is refused, by the engine and by the form', () => {
  assert.throws(() => mpDebtToIncome({ income: 6000, housing: 1600, reference: 'eu' }), (e) => e.code === 'invalid_option' && e.field === 'reference');
  const r = runTool(EN, { ...resolveDefaults(EN, {}), reference: 'eu' });
  assert.deepEqual([r.ok, r.errorCode, r.field], [false, 'invalid_option', 'reference']);
});

test('debt to income: the HCSF norm is a registered, cited source; the tool stays a low risk simulation', () => {
  const s = ENGINE_SOURCES.hcsfNorm;
  assert.ok(s, 'registered');
  assert.deepEqual([s.commercialReuse, s.storageRights, s.cost, s.state], [true, false, 0, 'built']);
  assert.match(s.url, /^https:\/\/www\.banque-france\.fr\//);
  assert.match(s.refresh, /read 2026-12-27/);
  assert.match(s.dataset, /35%/);
  assert.match(s.dataset, /20%/);
  assert.deepEqual(EN.sourceIds, ['hcsfNorm']);
  assert.ok(EN.sources.length >= 1 && EN.sources.every((x) => /^https:\/\//.test(x.url) && x.name), 'cited with a name and a link');
  assert.ok(FR.sources.every((x) => !/December|glossary|borrower/.test(x.name)), 'source titles in French on the French page');
  assert.deepEqual([EN.simulation, EN.riskClass], [true, 'low']);
  const gate = checkTool(EN);
  assert.deepEqual(gate.failed, [], gate.failed.join(', '));
});
