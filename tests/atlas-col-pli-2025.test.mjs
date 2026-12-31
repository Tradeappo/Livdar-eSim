// Country cost of living: Eurostat prc_ppp_ind_1 (2025), the inflation year and
// the A01 label.
//
// - The price level indices come from prc_ppp_ind_1, the successor of the
//   discontinued prc_ppp_ind, reference year 2025. The normalised store must
//   carry exactly the captured values and that provenance.
// - The inflation sentence is dated with the HICP series' own period, never
//   with the price level year, and says nothing when the period is unknown.
// - A01 is Eurostat's "actual individual consumption", which includes services
//   such as health and education paid for by government; no language may label
//   it as only what a household buys.
// - The stored cohort models carry the generator's output for the country cost
//   of living pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build, PACKS } from '../lib/atlas/atlas-model.js';
import { store, forCountry, BASKET } from '../lib/atlas/cost-of-living.js';
import { SOURCES } from '../lib/atlas/sources/registry.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));
const DIR = 'data/atlas/sources/cost-of-living/';
const snapshot = read(DIR + 'eurostat-prc-ppp-ind-1-2025.json');
const hicp = read(DIR + 'eurostat-hicp-2025.json');
const normalized = read(DIR + 'normalized.json');
const EUROSTAT_TO_ISO2 = { EL: 'GR', UK: 'GB' };
// Outside the Eurostat reuse licence, so captured but never stored
// (tests/atlas-eurostat-reuse.test.mjs).
const NOT_REUSABLE = new Set(['US', 'JP', 'UK', 'XK']);

const CORRECTED = new Set(read('tests/fixtures/eurostat-reuse-pages.json'));
const registry = [];
const stored = new Map();
for (const c of ['001', '002', '003', '004']) {
  for (const p of read('data/atlas/cohorts/cohort-' + c + '.json').pages) registry.push({ ...p, cohort: p.cohort || c });
  for (const p of read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages) stored.set(p.path, p);
}
const colPages = registry.filter((p) => p.family === 'cost-of-living.country');
const pageOf = (path) => registry.find((p) => p.path === path);

test('snapshot: prc_ppp_ind_1, reference year 2025, from the public Eurostat API', () => {
  assert.equal(snapshot.provider, 'Eurostat');
  assert.equal(snapshot.dataset, 'prc_ppp_ind_1');
  assert.equal(snapshot.indic_ppp, 'PLI_EU27_2020');
  assert.equal(snapshot.period, '2025');
  assert.ok(snapshot.providerUpdated.startsWith('2026-12-17'), snapshot.providerUpdated);
  assert.ok(snapshot.endpoint.startsWith('https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_ppp_ind_1?'));
  assert.equal(snapshot.categories.A01, 'Actual individual consumption');
  assert.equal(snapshot.attribution, 'Source: Eurostat, prc_ppp_ind_1');
  // Countries only: the EU and euro area aggregates are not countries.
  for (const row of Object.values(snapshot.values)) for (const geo of Object.keys(row)) assert.match(geo, /^[A-Z]{2}$/);
});

test('normalised store: every Eurostat value equals the snapshot and carries prc_ppp_ind_1 / 2025', () => {
  let n = 0;
  for (const [measure, row] of Object.entries(snapshot.values)) {
    for (const [geo, value] of Object.entries(row)) {
      if (NOT_REUSABLE.has(geo)) continue;
      const iso2 = EUROSTAT_TO_ISO2[geo] || geo;
      const r = normalized.countries[iso2]?.measures?.[measure];
      assert.ok(r, iso2 + ' ' + measure);
      assert.equal(r.value, value, iso2 + ' ' + measure);
      assert.equal(r.sourceRef, 'prc_ppp_ind_1');
      assert.equal(String(r.observedAt), '2025');
      n++;
    }
  }
  assert.equal(n, 546); // 39 countries, 14 measures
  // Nothing in the store still cites the discontinued dataset.
  assert.doesNotMatch(JSON.stringify(normalized.countries), /"prc_ppp_ind"/);
  assert.equal(normalized.ingests[0].source, 'eurostat-prc-ppp-ind-1');
  assert.equal(normalized.ingests[0].quality.failed, 0);
  assert.match(SOURCES['cost-of-living-verified'].dataset, /^prc_ppp_ind_1 /);
  const listed = read('data/atlas/sources.json');
  const entry = (Array.isArray(listed) ? listed : listed.sources).find((s) => s.id === 'cost-of-living-verified');
  assert.equal(entry.dataset, 'prc_ppp_ind_1');
  assert.ok(entry.url.endsWith('/prc_ppp_ind_1'));
});

test('normalised store: the inflation rate carries the HICP period, not the price level year', () => {
  assert.equal(hicp.dataset, 'prc_hicp_aind');
  assert.equal(normalized.inflationSource.period, hicp.period);
  let withRate = 0;
  for (const [iso2, c] of Object.entries(normalized.countries)) {
    if (c.annualInflationPercent == null) {
      assert.equal(c.annualInflationPeriod, null, iso2);
      continue;
    }
    withRate++;
    assert.equal(c.annualInflationPeriod, hicp.period, iso2);
    assert.equal(c.annualInflationDataset, 'prc_hicp_aind', iso2);
    assert.equal(forCountry(iso2).annualInflationPeriod, hicp.period, iso2);
  }
  assert.ok(withRate >= 30, String(withRate));
});

const inflationLine = (m) => m.paragraphs.find((p) => /prices (rose|fell|were close to flat)/.test(p));

test('inflation sentence: dated with the HICP period even when the price level year differs', () => {
  const gr = store().countries.GR;
  const saved = gr.annualInflationPeriod;
  try {
    gr.annualInflationPeriod = '2031';
    const m = build(pageOf('/en/cost-of-living/greece/'));
    const line = inflationLine(m);
    assert.ok(line.includes('over the year to 2031'), line);
    assert.ok(!line.includes('2025'), line);
    // The price level paragraph keeps its own year.
    assert.ok(m.paragraphs[0].includes('measured for 2025'), m.paragraphs[0]);
    // A later inflation period is the only case where "drifted since recorded" is true.
    assert.ok(line.includes('drifted a little since they were recorded'), line);
  } finally {
    gr.annualInflationPeriod = saved;
  }
});

test('inflation sentence: same year as the price level, so no drift claim', () => {
  const m = build(pageOf('/en/cost-of-living/greece/'));
  const line = inflationLine(m);
  assert.equal(line, 'Greece: prices rose ' + normalized.countries.GR.annualInflationPercent + ' percent over the year to ' + hicp.period + '.');
});

test('inflation sentence: a rate without a stored period says nothing rather than borrowing a year', () => {
  const gr = store().countries.GR;
  const saved = gr.annualInflationPeriod;
  try {
    gr.annualInflationPeriod = null;
    const m = build(pageOf('/en/cost-of-living/greece/'));
    assert.equal(inflationLine(m), undefined);
    assert.ok(!m.paragraphs.some((p) => p.includes('No annual inflation series')));
  } finally {
    gr.annualInflationPeriod = saved;
  }
});

test('every country page that prints an inflation rate prints the HICP period with it', () => {
  for (const p of colPages) {
    const m = build(p);
    if (m.refused) continue;
    const inf = normalized.countries[p.entity]?.annualInflationPercent;
    if (inf == null) continue;
    const expected = PACKS[p.language].col[inf < 0 ? 'deflation' : 'inflation'];
    assert.ok(expected, p.language);
    const text = m.paragraphs.join(' ');
    assert.ok(text.includes(hicp.period), p.path);
  }
});

const OLD_A01 = [
  'Everything a household buys', 'Alles, was ein Haushalt kauft', "Tout ce qu'achète un ménage",
  'Todo lo que compra un hogar', 'Tutto quello che compra una famiglia', 'Tudo o que uma família compra',
  'Alles wat een huishouden koopt', 'Wszystko, co kupuje gospodarstwo domowe', '家計が買うもの全体',
];
const TERM = {
  en: 'Actual individual consumption', de: 'Tatsächlicher Individualverbrauch', fr: 'Consommation individuelle effective',
  es: 'Consumo individual efectivo', it: 'Consumi individuali effettivi', pt: 'Consumo individual efetivo',
  nl: 'Werkelijke individuele consumptie', pl: 'Faktyczne spożycie indywidualne', ja: '現実個別消費',
};

test('A01 is labelled actual individual consumption in every language', () => {
  assert.ok(BASKET.A01.startsWith('Actual individual consumption'));
  for (const [lang, term] of Object.entries(TERM)) {
    const label = PACKS[lang].basket.A01;
    assert.ok(label.startsWith(term), lang + ': ' + label);
    for (const old of OLD_A01) assert.ok(!label.includes(old), lang);
  }
});

test('stored cost of living models: generator output, accurate label, no borrowed year', () => {
  let n = 0;
  for (const p of colPages) {
    const s = stored.get(p.path);
    assert.ok(s, p.path);
    const m = build(p);
    if (m.refused) continue;
    // Pages outside the correction of 30 December 2026 keep the rank, the
    // neighbours and the count of the scale as they were published.
    const position = (x) => CORRECTED.has(p.path) ? x : { ...x, paragraphs: x.paragraphs.slice(0, -4) };
    for (const k of ['title', 'description', 'h1', 'paragraphs', 'facts', 'table']) assert.deepEqual(position(s)[k], position(m)[k], p.path + ' ' + k);
    const text = JSON.stringify(s);
    for (const old of OLD_A01) assert.ok(!text.includes(old), p.path);
    n++;
  }
  assert.ok(n >= 190, String(n));
});
