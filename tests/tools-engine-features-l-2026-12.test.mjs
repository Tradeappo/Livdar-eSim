// Feature additions of December 2026 (package l): the inflation calculator gets
// a Past prices mode. Amount in the To year = amount x index of the To year /
// index of the From year, with the yearly average consumer price index a
// statistics office publishes (lib/tools-engine/data/cpi-annual.js, written by
// scripts/tools-engine/cpi-annual.mjs). Every expected value below is worked
// out by hand in the comment next to it from the published yearly averages
// (BLS CPI-U, Destatis, INSEE, INE, GUS, e-Stat, ONS), never read back from the
// engine: ratio = I(To) / I(From), result = amount x ratio rounded to cents,
// change = (ratio - 1) x 100 to 1 decimal, average = ratio^(1 / years) - 1 to
// 2 decimals. The default mode (a steady rate) must show what it showed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { inflation } from '../lib/tools-engine/engines/plan.js';
import { CPI_ANNUAL } from '../lib/tools-engine/data/cpi-annual.js';
import { toSeries, render, SERIES } from '../scripts/tools-engine/cpi-annual.mjs';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults, outputFor } from '../lib/tools-engine/run.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { isShown, staticState } from '../lib/tools-engine/form-state.js';
import { localizeTool, translateAssumption } from '../lib/tools-engine/i18n/client.js';
import { ENGINE_FAQ, FAQ_L10N } from '../lib/tools-engine/faq.js';

const SLUG = 'inflation-calculator';
const EN = engineToolBySlug(SLUG);
const LANGS = ['de', 'es', 'pl', 'pt', 'fr', 'id'];
const at = (tool, over = {}) => ({ ...resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' }), ...over });
const run = (tool, over = {}) => runTool(tool, at(tool, over));
const ok = (tool, over = {}) => {
  const r = run(tool, over);
  assert.ok(r.ok, `${JSON.stringify(over)}: ${r.errorCode} ${r.field}`);
  return r;
};
const past = (over = {}) => ok(EN, { mode: 'past', ...over }).values;
// The headline and the stats the page shows (outputFor and output.currencyPath, as in the result view).
const shown = (tool, r, lang = 'en') => {
  const o = outputFor(tool.output, r.input);
  const currency = r.values[o.currencyPath] || r.input.currency;
  return [o.headline, ...o.stats].filter((s) => r.values[s.path] != null)
    .map((s) => `${s.label}: ${formatValue(s.format, s.format === 'term' ? (tool.terms?.[r.values[s.path]] ?? r.values[s.path]) : r.values[s.path], { currency, locale: lang })}`.replace(/\s/g, ' '));
};

test('inflation: the default mode (a steady rate) shows what it showed, in English and on every localized page', () => {
  // 1.03^10 = 1.343916379; 1,000 x 1.343916379 = 1,343.92; (1.343916379 - 1) x 100 = 34.4%.
  const r = ok(EN);
  assert.equal(r.input.mode, 'rate');
  assert.deepEqual(r.values, { result: 1343.92, factor: 1.3439, change: 343.92, cumulativePct: 34.4 });
  assert.deepEqual(shown(EN, r), ['Result: €1,343.92', 'Prices up by: 34.4%', 'Factor: 1.344']);
  // 1,000 / 1.343916379 = 744.09.
  assert.equal(ok(EN, { direction: 'today' }).values.result, 744.09);
  assert.equal(exampleResults(EN, null).find((e) => e.id === '10y').resultText, 'Result: €1,343.92');
  // The pages open on the market currency (staticState), as before: same figures.
  const before = {
    de: ['Ergebnis: 1.343,92 €', 'Preise gestiegen um: 34,4 %', 'Faktor: 1,344'],
    es: ['Resultado: 1343,92 €', 'Subida de precios: 34,4 %', 'Factor: 1,344'],
    pl: ['Wynik: 1343,92 zł', 'Wzrost cen: 34,4%', 'Współczynnik: 1,344'],
    pt: ['Resultado: R$ 1.343,92', 'Alta de preços: 34,4%', 'Fator: 1,344'],
    // France opens on 2% a year: 1.02^10 = 1.218994420, 1,000 x 1.218994420 = 1,218.99, 21.9%.
    fr: ['Résultat: 1 218,99 €', 'Hausse des prix: 21,9 %', 'Facteur: 1,219'],
    // Indonesia opens on 1,000,000: 1,000,000 x 1.343916379 = 1,343,916 rupiah.
    id: ['Hasil: Rp 1.343.916', 'Kenaikan harga total: 34,4%', 'Faktor: 1,344'],
  };
  // The worked example of each page, as it read before (the French one keeps 3%).
  const example = {
    de: 'Ergebnis: 1.343,92 €', es: 'Resultado: 1343,92 €', pl: 'Wynik: 1343,92 zł',
    pt: 'Resultado: R$ 1.343,92', fr: 'Résultat : 1 343,92 €', id: 'Hasil: Rp 1.343.916',
  };
  for (const lang of LANGS) {
    const t = localizeTool(EN, lang);
    const r2 = ok(t, { currency: staticState(t, lang).currency });
    assert.deepEqual(shown(t, r2, lang), before[lang], lang);
    assert.equal(exampleResults(t, null).find((e) => e.id === '10y').resultText.replace(/\s/g, ' '), example[lang], lang);
  }
});

test('inflation: past prices by the yearly average index, worked out by hand', () => {
  // BLS CPI-U annual averages (1982-84 = 100): 1990 130.7, 2025 321.943.
  // 321.943 / 130.7 = 2.463221117; 1,000 x 2.463221117 = 2,463.22; prices up 146.3%;
  // 2.463221117^(1/35) = e^(0.901469891 / 35) = 1.026091 -> 2.61% a year.
  let v = past({ index: 'usCpiU', fromYear: 1990, toYear: 2025 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct, v.fromIndex.n, v.toIndex.n, v.currency, v.indexUsed, v.result], [2463.22, 146.3, 2.61, 130.7, 321.943, 'USD', 'usCpiU', null]);
  assert.equal(v.rows.length, 36);
  assert.deepEqual([v.rows[0], v.rows[35]], [{ year: 1990, index: { n: 130.7 } }, { year: 2025, index: { n: 321.943 } }]);
  // The other way: 1,000 dollars of 2025 in 1990 money, 130.7 / 321.943 = 0.405972486 -> 405.97;
  // prices changed by (0.405972486 - 1) x 100 = -59.4%; the yearly average is the same 2.61%.
  v = past({ index: 'usCpiU', fromYear: 2025, toYear: 1990 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct], [405.97, -59.4, 2.61]);
  // The same year: the amount itself, no change, no yearly average (and no chart: one row).
  v = past({ index: 'usCpiU', fromYear: 2005, toYear: 2005 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct, v.rows.length], [1000, 0, null, 1]);
  // Destatis, Verbraucherpreisindex 2020 = 100: 2002 78.1, 2025 121.9. 121.9 / 78.1 = 1.560819462
  // -> 1,560.82, 56.1%; 1.560819462^(1/23) = e^(0.445210980 / 23) = 1.019546 -> 1.95%.
  v = past({ index: 'deVpi', fromYear: 2002, toYear: 2025 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct, v.currency], [1560.82, 56.1, 1.95, 'EUR']);
  // INSEE, IPC base 2025: 2002 68.46, 2025 100. 100 / 68.46 = 1.460706982 -> 1,460.71, 46.1%;
  // e^(0.378920553 / 23) = 1.016611 -> 1.66%.
  v = past({ index: 'frIpc', fromYear: 2002, toYear: 2025 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct], [1460.71, 46.1, 1.66]);
  // INE, IPC base 2025, media anual: 2002 60.036, 2025 100. 100 / 60.036 = 1.665667266 -> 1,665.67,
  // 66.6%; e^(0.510225804 / 23) = 1.022432 -> 2.24%.
  v = past({ index: 'esIpc', fromYear: 2002, toYear: 2025 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct], [1665.67, 66.6, 2.24]);
  // ONS CPIH 2015 = 100: 1990 55.1, 2025 138. 138 / 55.1 = 2.504537205 -> 2,504.54 pounds.
  v = past({ index: 'ukCpih', fromYear: 1990, toYear: 2025 });
  assert.deepEqual([v.pastResult, v.currency], [2504.54, 'GBP']);
  // e-Stat, CPI 2025 = 100: 1990 80.1. 10,000 yen x 100 / 80.1 = 12,484.39; 24.8%;
  // e^(0.221894332 / 35) = 1.006360 -> 0.64%.
  v = past({ index: 'jpCpi', fromYear: 1990, toYear: 2025, amount: 10000 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct, v.currency], [12484.39, 24.8, 0.64, 'JPY']);
});

test('inflation: Poland chains the yearly indices GUS publishes against the year before', () => {
  // GUS, previous year = 100, 1996 to 2025: 119.9 114.9 111.8 107.3 110.1 105.5 101.9 100.8 103.5
  // 102.1 101.0 102.5 104.2 103.5 102.6 104.3 103.7 100.9 100.0 99.1 99.4 102.0 101.6 102.3 103.4
  // 105.1 114.4 111.4 103.6 103.6. Their product / 100^30 = 4.043521502 (multiplied out by hand
  // in decimal): 1,000 zł of 1995 = 4,043.52 zł of 2025; 304.4%; 4.043521502^(1/30)
  // = e^(1.397115971 / 30) = 1.047672 -> 4.77%; the chain is shown with 1995 = 100 -> 404.352.
  let v = past({ index: 'plCpi', fromYear: 1995, toYear: 2025 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct, v.fromIndex.n, v.toIndex.n, v.currency], [4043.52, 304.4, 4.77, 100, 404.352, 'PLN']);
  // One year: 1990 against 1989 = 685.8 -> x 6.858.
  v = past({ index: 'plCpi', fromYear: 1989, toYear: 1990 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.toIndex.n], [6858, 585.8, 685.8]);
  // 1990 to 2025: 4.043521502 x (1991 to 1995: 1.703 x 1.430 x 1.353 x 1.322 x 1.278
  // = 5.566813...) = 22.509743586 -> 22,509.74.
  const r = ok(EN, { mode: 'past', index: 'plCpi', fromYear: 1990, toYear: 2025 });
  assert.equal(r.values.pastResult, 22509.74);
  // Before 1995 the amount is in old złoty: the page says to divide it by 10,000.
  assert.ok(r.assumptions.includes('Prices before 1995 were in old złoty: enter them divided by 10,000, the rate of the denomination of 1 January 1995.'));
  assert.ok(r.assumptions.includes('GUS publishes each year against the year before; the tool chains those yearly indices.'));
  assert.ok(!ok(EN, { mode: 'past', index: 'plCpi', fromYear: 1995 }).assumptions.some((a) => /old złoty/.test(a)));
  // The chain starts in 1949, the base of the 1950 index.
  assert.equal(past({ index: 'plCpi', fromYear: 1949, toYear: 1950 }).pastResult, 1075);
});

test('inflation: a Polish amount from before 30 October 1950 also takes the currency reform of that day, 100 złoty = 3 złoty', () => {
  // Ustawa z dnia 28 października 1950 r. o zmianie systemu pieniężnego (Dz.U. 1950 nr 50 poz. 459),
  // art. 9 ust. 1: sums in old złoty in legal provisions are converted by law "według stosunku
  // 100 złotych dotychczasowych równe 3 złotym"; art. 12: in force from 30 October 1950. With the
  // 10,000 of 1995, an amount from before that day is x 3/100 / 10,000 = x 3 / 1,000,000.
  const NOTE = 'Prices before 30 October 1950 were in złoty from before the currency reform that took effect that day, which converted prices and wages at 100 złoty to 3 złoty: with the denomination of 1995, enter them multiplied by 3 and divided by 1,000,000; a 1950 amount from 30 October on is only divided by 10,000.';
  const notes = (over) => ok(EN, { mode: 'past', index: 'plCpi', ...over }).assumptions;
  // Shown whenever 1949 or 1950 is one of the two years, next to the note of 1995; never from 1951 on.
  for (const [fromYear, toYear] of [[1949, 2025], [1950, 2025], [2025, 1949], [2025, 1950], [1949, 1950], [1950, 1950]]) {
    const a = notes({ fromYear, toYear });
    assert.ok(a.includes(NOTE), `${fromYear} to ${toYear}`);
    assert.ok(a.some((x) => /divided by 10,000, the rate of the denomination of 1 January 1995/.test(x)), `${fromYear} to ${toYear}: 1995`);
  }
  for (const [fromYear, toYear] of [[1951, 2025], [2025, 1951], [1990, 2025], [1995, 2025]]) assert.ok(!notes({ fromYear, toYear }).includes(NOTE), `${fromYear} to ${toYear}`);
  assert.ok(!ok(EN, { mode: 'past', index: 'usCpiU', fromYear: 1949 }).assumptions.includes(NOTE));
  // The index has no step at the reform: 1950 against 1949 is the 107.5 of GUS, for the whole year.
  assert.equal(past({ index: 'plCpi', fromYear: 1949, toYear: 1950 }).pastResult, 1075);
  assert.match(EN.method[2], /Its 1950 index \(107\.5, 1949 = 100\) measures prices only: the currency reform of 30 October 1950 is not a step in the chain/);
  assert.match(EN.limits[3], /a Polish amount from before 1995 divided by 10,000, and one from before 30 October 1950 also multiplied by 3\/100/);
  // Every page of the tool says it in its own language, in the note, the limits and the method.
  for (const lang of LANGS) {
    const t = localizeTool(EN, lang);
    const n = translateAssumption(lang, NOTE);
    assert.notEqual(n, NOTE, lang);
    assert.match(n, /30\D+1950\D[^]*\b3\D[^]*1\D?000\D?000\D[^]*10\D?000/, lang);
    assert.match(t.limits[3], /30\D+1950\D[^]*3\/100/, lang);
    assert.match(t.method[2], /1950\D{1,12}107,5\D+1949 = 100/, lang);
    assert.match(t.method[2], /30\D+1950/, lang);
  }
  // The act, and the regulation that converts pay at the same rate, are sources like the act of 1994.
  assert.ok(EN.sources.some((s) => s.url === 'https://api.sejm.gov.pl/eli/acts/DU/1950/459/text.html' && /^Ustawa z dnia 28 października 1950 r\. o zmianie systemu pieniężnego \(Dz\.U\. 1950 nr 50 poz\. 459\)/.test(s.name)));
  assert.ok(EN.sources.some((s) => s.url === 'https://api.sejm.gov.pl/eli/acts/DU/1950/461/text.pdf' && /\(Dz\.U\. 1950 nr 50 poz\. 461\)/.test(s.name)));
});

test('inflation: a year outside the index is a clear error, never an extrapolation', () => {
  const err = (over) => { const r = run(EN, { mode: 'past', ...over }); return [r.ok, r.errorCode, r.field]; };
  // BLS CPI-U starts in 1913; 2026 has no yearly average yet.
  assert.deepEqual(err({ index: 'usCpiU', fromYear: 1912 }), [false, 'index_year_before_start', 'fromYear']);
  assert.deepEqual(err({ index: 'usCpiU', toYear: 2026 }), [false, 'index_year_not_published', 'toYear']);
  assert.deepEqual(err({ index: 'usCpiU', fromYear: 2026, toYear: 2000 }), [false, 'index_year_not_published', 'fromYear']);
  // INE's base 2025 series starts in 2002, the HICP in 1996, Destatis in 1991, GUS in 1949.
  assert.deepEqual(err({ index: 'esIpc', fromYear: 2001 }), [false, 'index_year_before_start', 'fromYear']);
  assert.deepEqual(err({ index: 'esHicp', fromYear: 1995 }), [false, 'index_year_before_start', 'fromYear']);
  assert.deepEqual(err({ index: 'deVpi', toYear: 1990, fromYear: 2000 }), [false, 'index_year_before_start', 'toYear']);
  assert.deepEqual(err({ index: 'plCpi', fromYear: 1948 }), [false, 'index_year_before_start', 'fromYear']);
  assert.deepEqual(err({ fromYear: 2005.5 }), [false, 'not_an_integer', 'fromYear']);
  // The engine alone, without the data: nothing to compute from.
  assert.throws(() => inflation({ amount: 1000, mode: 'past', index: 'usCpiU', fromYear: 1990, toYear: 2025 }), (e) => e.code === 'invalid_option' && e.field === 'index');
  // The messages say what to do, in every language of the page.
  for (const lang of LANGS) {
    const r = run(localizeTool(EN, lang), { mode: 'past', index: 'usCpiU', fromYear: 1912 });
    assert.equal(r.errorCode, 'index_year_before_start', lang);
  }
});

test('inflation: the result is in the currency of the index, the euro and złoty notes appear only where they apply', () => {
  const ex = exampleResults(EN, null).find((e) => e.id === 'past');
  assert.equal(ex.resultText, 'Same buying power in the To year: US$2,463.22');
  assert.match(ex.inputText, /Calculate with: Past prices;.*Price index: United States: CPI-U;.*From year: 1990.*To year: 2025/);
  const r = ok(EN, { mode: 'past', index: 'deVpi', fromYear: 1995, currency: 'GBP' });
  // The currency select belongs to the steady rate: past prices are in euros for Germany.
  assert.equal(shown(EN, r)[0], 'Same buying power in the To year: €1,716.90'); // 121.9 / 71.0 = 1.716901 -> 1,716.90
  assert.ok(r.assumptions.includes('Prices before 2002 were in national currencies: enter them converted to euros at the fixed rate.'));
  assert.ok(!ok(EN, { mode: 'past', index: 'deVpi', fromYear: 2002 }).assumptions.some((a) => /national currencies/.test(a)));
  assert.ok(!ok(EN, { mode: 'past', index: 'usCpiU', fromYear: 1990 }).assumptions.some((a) => /national currencies|złoty/.test(a)));
  // Each worked example of a market, in its own words and with its own index (by hand above).
  const want = {
    de: 'Gleiche Kaufkraft im Zieljahr: 1.560,82 €', es: 'Mismo poder adquisitivo en el año final: 1665,67 €',
    pl: 'Ta sama siła nabywcza w roku końcowym: 4043,52 zł', fr: 'Même pouvoir d\'achat l\'année d\'arrivée : 1 460,71 €',
    // Brazil and Indonesia by their own index (World Bank series, worked out by hand in the test below).
    pt: 'Mesmo poder de compra no ano final: R$ 2.946,99', id: 'Daya beli yang sama pada tahun akhir: Rp 3.999.601',
  };
  for (const lang of LANGS) {
    const e = exampleResults(localizeTool(EN, lang), null).find((x) => x.id === 'past');
    assert.equal(e.resultText.replace(/\s/g, ' '), want[lang], lang);
  }
});

test('inflation: each page opens Past prices on the index its readers know', () => {
  const idx = (lang) => (lang === 'en' ? EN : localizeTool(EN, lang)).inputs.find((f) => f.name === 'index').default;
  // The Portuguese page (Brazil) and the Indonesian page open on their own country's index.
  assert.deepEqual(['en', ...LANGS].map(idx), ['usCpiU', 'deVpi', 'esIpc', 'plCpi', 'brCpi', 'frIpc', 'idCpi']);
  assert.equal(EN.inputs.find((f) => f.name === 'index').options[0].value, 'usCpiU');
  // The default To year is the last year every index has (2025 when the data were read).
  assert.equal(EN.inputs.find((f) => f.name === 'toYear').default, 2025);
  assert.equal(EN.inputs.find((f) => f.name === 'mode').default, 'rate');
});

test('inflation: each mode shows only its own inputs, and a hidden input changes nothing', () => {
  const rate = at(EN);
  const pastS = at(EN, { mode: 'past' });
  const vis = (s) => EN.inputs.filter((f) => isShown(f, s)).map((f) => f.name);
  assert.deepEqual(vis(rate), ['mode', 'amount', 'ratePct', 'years', 'direction', 'currency']);
  assert.deepEqual(vis(pastS), ['mode', 'amount', 'index', 'fromYear', 'toYear']);
  const a = runTool(EN, rate);
  const b = runTool(EN, { ...rate, index: 'jpCpi', fromYear: 1970, toYear: 1980 });
  assert.deepEqual([b.values, b.assumptions], [a.values, a.assumptions]);
  const c = runTool(EN, pastS);
  const d = runTool(EN, { ...pastS, ratePct: 9, years: 40, direction: 'today', currency: 'JPY' });
  assert.deepEqual([d.values, d.assumptions], [c.values, c.assumptions]);
});

test('inflation: the data module is small, dated, as published and loaded only through the tool', () => {
  const series = Object.entries(CPI_ANNUAL.series);
  assert.equal(series.length, 18);
  assert.match(CPI_ANNUAL.downloaded, /^\d{4}-\d{2}-\d{2}$/);
  for (const [id, s] of series) {
    assert.equal(s.values.length, s.kind === 'yoy' ? s.last - s.first : s.last - s.first + 1, id);
    assert.equal(s.last, 2025, id);
    for (const k of ['office', 'dataset', 'code', 'base', 'currency', 'url', 'licence']) assert.ok(s[k], `${id} ${k}`);
    const base = (s.base.match(/^(\d{4})=100$/) || [])[1];
    // A World Bank series reads 99.9999999999999 in its base year (Indonesia, 2010).
    if (base) assert.ok(Math.abs(s.values[base - s.first] - 100) < 1e-9, `${id} base`);
  }
  // Spot values against the publications: BLS 1913 9.9 and 2025 321.943; Destatis 1991 61.9 and
  // 2025 121.9; e-Stat 1970 27.6; ONS CPI 1988 49.6; GUS 1950 107.5 and 2025 103.6.
  const y = (id, year) => { const s = CPI_ANNUAL.series[id]; return s.values[year - (s.kind === 'yoy' ? s.first + 1 : s.first)]; };
  assert.deepEqual([y('usCpiU', 1913), y('usCpiU', 2025), y('deVpi', 1991), y('deVpi', 2025), y('jpCpi', 1970), y('ukCpi', 1988), y('plCpi', 1950), y('plCpi', 2025)], [9.9, 321.943, 61.9, 121.9, 27.6, 49.6, 107.5, 103.6]);
  assert.ok(statSync(new URL('../lib/tools-engine/data/cpi-annual.js', import.meta.url)).size < 40000);
  // The engine chunk of every tool page does not import the data: the tool definition carries it.
  assert.ok(!/cpi-annual/.test(readFileSync(new URL('../lib/tools-engine/engines/plan.js', import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('import')).join('\n')));
  assert.equal(EN.snapshot, CPI_ANNUAL);
  assert.equal(EN.transform, 'snapshot');
});

test('inflation: the refresh script keeps values as published and stops on a base change or a gap', () => {
  const meta = { id: 't', office: 'o', dataset: 'd', code: 'c', base: '2025=100', currency: 'EUR', kind: 'level', url: 'u', licence: 'l', read: null };
  assert.deepEqual(toSeries(meta, { 2023: 97.12, 2024: 99.07, 2025: 100 }, 2025).values, [97.12, 99.07, 100]);
  // A year after the last full one is left out, never extrapolated.
  assert.equal(toSeries(meta, { 2024: 99.07, 2025: 100, 2026: 101.2 }, 2025).last, 2025);
  assert.throws(() => toSeries(meta, { 2024: 99.07, 2025: 99.9 }, 2025), /changed the base/);
  assert.throws(() => toSeries(meta, { 2022: 92.61, 2024: 99.07, 2025: 100 }, 2025), /2023 missing/);
  const yoy = toSeries({ ...meta, base: 'previous year=100', kind: 'yoy' }, { 1950: 107.5, 1951: 109.6 }, 2025);
  assert.deepEqual([yoy.first, yoy.last, yoy.values], [1949, 1951, [107.5, 109.6]]);
  // The module text the script writes is the module in the repository, value for value.
  const text = render(Object.values(CPI_ANNUAL.series).map((s, i) => ({ ...SERIES[i], ...s })), CPI_ANNUAL.downloaded);
  assert.equal(text, readFileSync(new URL('../lib/tools-engine/data/cpi-annual.js', import.meta.url), 'utf8'));
});

test('inflation: sources registered, page text and questions say what Past prices does', () => {
  const g = checkTool(EN);
  assert.ok(g.passed, JSON.stringify(g.failed));
  assert.equal(EN.simulation, true);
  for (const id of EN.sourceIds) {
    const s = ENGINE_SOURCES[id];
    assert.ok(s, id);
    assert.deepEqual([s.commercialReuse, s.cost, s.state], [true, 0, 'built'], id);
    assert.match(s.refresh, id === 'worldBankCpi' ? /2026-12-28/ : /2026-12-27/, id);
  }
  assert.deepEqual(EN.sourceIds, ['blsCpiU', 'eurostatHicpAind', 'inseeIpc', 'destatisVpi', 'estatCpiJapan', 'gusCpi', 'ineIpc', 'onsCpi', 'worldBankCpi']);
  assert.match(EN.answer, /yearly average index of a statistics office/);
  assert.match(EN.limits.join(' '), /household's own inflation differs/);
  assert.match(EN.limits.join(' '), /no year is extrapolated/);
  const faq = ENGINE_FAQ[SLUG].find((x) => /past years/.test(x.q));
  assert.match(faq.a, /2,463\.22 dollars in 2025/);
  for (const lang of LANGS) {
    const t = localizeTool(EN, lang);
    assert.equal(t.method.length, EN.method.length, lang);
    assert.equal(t.limits.length, EN.limits.length, lang);
    assert.equal(FAQ_L10N[lang][SLUG].length, ENGINE_FAQ[SLUG].length, lang);
    // Every note of Past prices is written in the page's language.
    for (const over of [{ index: 'plCpi', fromYear: 1990 }, { index: 'plCpi', fromYear: 1949 }, { index: 'deVpi', fromYear: 1995 }]) {
      for (const a of ok(t, { mode: 'past', ...over }).assumptions) assert.notEqual(translateAssumption(lang, a), a, `${lang}: ${a}`);
    }
  }
  // The market's own index is named on its page.
  assert.match(localizeTool(EN, 'de').answer, /Verbraucherpreisindex von Destatis/);
  assert.match(localizeTool(EN, 'fr').answer, /Insee/);
  assert.match(localizeTool(EN, 'es').answer, /IPC del INE/);
  assert.match(localizeTool(EN, 'pl').answer, /GUS/);
  assert.doesNotMatch(localizeTool(EN, 'fr').answer, /n'intègre aucune série/);
});

test('inflation: Brazil, India, Indonesia and South Korea by the World Bank series of the national CPI, worked out by hand', () => {
  // World Bank API v2, FP.CPI.TOTL (2010 = 100), read 2026-12-28 (indicator last updated 2026-12-16):
  // Brazil 2005 79.5436673306745, 2025 234.414252669967. 234.414252669967 / 79.5436673306745
  // = 2.946988246034384 -> 1,000 reais of 2005 = 2,946.99 reais of 2025; prices up 194.7%;
  // 2.946988246^(1/20) = e^(1.080784 / 20) = 1.055526 -> 5.55% a year. The index is shown to 6
  // significant digits: 79.5437 and 234.414. (The OECD prices API, 2015 = 100, gives the same
  // ratio to 7 digits: 169.3884 / 57.47848 = 2.946988.)
  let v = past({ index: 'brCpi', fromYear: 2005, toYear: 2025 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct, v.fromIndex.n, v.toIndex.n, v.currency], [2946.99, 194.7, 5.55, 79.5437, 234.414, 'BRL']);
  assert.equal(v.rows.length, 21);
  // India 1990 22.9490075793462, 2025 233.063138328863: ratio 10.155695732 -> 10,155.70 rupees;
  // 915.6%; 10.155695732^(1/35) = e^(2.318035 / 35) = 1.068472 -> 6.85%.
  v = past({ index: 'inCpi', fromYear: 1990, toYear: 2025 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct, v.fromIndex.n, v.toIndex.n, v.currency], [10155.7, 915.6, 6.85, 22.949, 233.063, 'INR']);
  // South Korea 1990 44.5510346637439, 2025 135.002199769989: ratio 3.030282030 -> 3,030.28 won;
  // 203.0%; e^(1.108656 / 35) = 1.032183 -> 3.22%.
  v = past({ index: 'krCpi', fromYear: 1990, toYear: 2025 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct, v.currency], [3030.28, 203, 3.22, 'KRW']);
  // Indonesia 2000 44.0160374374209, 2025 176.046565851866: ratio 3.999600512 -> 1,000,000 rupiah
  // of 2000 = 3,999,600.51 rupiah of 2025; 300.0%; e^(1.386194 / 25) = 1.057014 -> 5.70%.
  v = past({ index: 'idCpi', fromYear: 2000, toYear: 2025, amount: 1000000 });
  assert.deepEqual([v.pastResult, v.pastChangePct, v.pastAvgPct, v.currency], [3999600.51, 300, 5.7, 'IDR']);
  // Each series starts in the first full year of the present currency: the real from 1 July 1994,
  // the won from 10 June 1962, the rupiah of 13 December 1965; India from the first World Bank year.
  const err = (over) => { const r = run(EN, { mode: 'past', ...over }); return [r.ok, r.errorCode, r.field]; };
  assert.deepEqual(['brCpi', 'krCpi', 'idCpi', 'inCpi'].map((index) => CPI_ANNUAL.series[index].first), [1995, 1963, 1966, 1960]);
  for (const [index, y] of [['brCpi', 1994], ['krCpi', 1962], ['idCpi', 1965], ['inCpi', 1959]]) assert.deepEqual(err({ index, fromYear: y }), [false, 'index_year_before_start', 'fromYear'], index);
  // The source, licence and dates are in the data module, the source registry and the page.
  for (const id of ['brCpi', 'inCpi', 'idCpi', 'krCpi']) {
    const s = CPI_ANNUAL.series[id];
    assert.deepEqual([s.base, s.kind, s.digits, s.last, s.retrieved, s.updated, s.url], ['2010=100', 'level', 6, 2025, '2026-12-28', '2026-12-16', 'https://data.worldbank.org/indicator/FP.CPI.TOTL'], id);
    assert.match(s.licence, /CC BY 4\.0/, id);
    assert.ok(EN.terms[id] && EN.inputs.find((f) => f.name === 'index').options.some((o) => o.value === id), id);
  }
  assert.match(ENGINE_SOURCES.worldBankCpi.licence, /License_Type CC BY-4\.0/);
  assert.match(EN.method[3], /India CPI 1960; South Korea CPI 1963, the first full year of the won; Indonesia CPI 1966/);
  assert.match(EN.method[4], /FP\.CPI\.TOTL/);
  assert.ok(EN.sources.some((s) => s.url === 'https://data.worldbank.org/indicator/FP.CPI.TOTL'));
  // The Brazilian and Indonesian pages say it in their language, and no page says the index is missing.
  for (const lang of LANGS) {
    const t = localizeTool(EN, lang);
    for (const id of ['brCpi', 'inCpi', 'idCpi', 'krCpi']) {
      assert.notEqual(t.inputs.find((f) => f.name === 'index').options.find((o) => o.value === id).label, EN.inputs.find((f) => f.name === 'index').options.find((o) => o.value === id).label, `${lang} ${id}`);
      assert.ok(t.terms[id] && t.terms[id] !== EN.terms[id], `${lang} ${id}`);
    }
    assert.match(t.method[3], /1960\D[^]*1963\D[^]*1966\D[^]*1995/, lang);
    assert.match(t.method[4], /FP\.CPI\.TOTL/, lang);
    const all = [t.answer, ...t.limits, ...FAQ_L10N[lang][SLUG].map((x) => x.a)].join(' ');
    assert.ok(!/IPCA do IBGE ainda|BPS belum ada/.test(all), lang);
  }
  assert.match(FAQ_L10N.pt[SLUG][3].a, /R\$ 1\.000 em 2005 custava R\$ 2\.946,99 em 2025/);
  assert.match(FAQ_L10N.id[SLUG][3].a, /Rp1\.000\.000 pada 2000 berharga Rp3\.999\.601 pada 2025/);
});
