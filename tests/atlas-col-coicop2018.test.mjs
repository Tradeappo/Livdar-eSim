// Country cost of living: COICOP 2018 category labels and the ingest's HICP period.
//
// - prc_ppp_ind_1 publishes its analytical categories on COICOP 2018. A0108 is
//   "Information and communication" (devices and software as well as phone and
//   internet services), A0109 "Recreation, sport and culture" and A0111
//   "Restaurants and accommodation services". The plain-language labels must
//   not describe a narrower category than the one the index measures, in any of
//   the nine languages.
// - The ingest takes the inflation period from the HICP payload and from
//   nowhere else. A payload without a period must yield no period at all (fail
//   closed), never the price level year or any other borrowed value.
//
// The HICP payloads below are synthetic. Nothing here touches the network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACKS } from '../lib/atlas/atlas-model.js';
import { BASKET } from '../lib/atlas/cost-of-living.js';
import { run } from '../scripts/atlas/ingest/cost-of-living.mjs';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));
const snapshot = read('data/atlas/sources/cost-of-living/eurostat-prc-ppp-ind-1-2025.json');
const LANGS = ['en', 'de', 'es', 'fr', 'it', 'nl', 'pl', 'pt', 'ja'];

test('source: the snapshot names the COICOP 2018 categories these labels describe', () => {
  assert.equal(snapshot.categories.A0108, 'Information and communication');
  assert.equal(snapshot.categories.A0109, 'Recreation, sport and culture');
  assert.equal(snapshot.categories.A0111, 'Restaurants and accommodation services');
});

// The official COICOP 2018 term (or its plain short form) each label must start with.
const TERM = {
  A0108: {
    en: 'Information and communication', de: 'Information und Kommunikation', es: 'Información y comunicación',
    fr: 'Information et communication', it: 'Informazione e comunicazione', nl: 'Informatie en communicatie',
    pl: 'Informacja i komunikacja', pt: 'Informação e comunicação', ja: '情報・通信',
  },
  A0109: {
    en: 'Recreation, sport and culture', de: 'Freizeit, Sport und Kultur', es: 'Ocio, deporte y cultura',
    fr: 'Loisirs, sport et culture', it: 'Tempo libero, sport e cultura', nl: 'Vrije tijd, sport en cultuur',
    pl: 'Rekreacja, sport i kultura', pt: 'Lazer, esporte e cultura', ja: '娯楽・スポーツ・文化',
  },
  A0111: {
    en: 'Restaurants and accommodation', de: 'Restaurants und Unterkünfte', es: 'Restaurantes y alojamiento',
    fr: 'Restaurants et hébergement', it: 'Ristoranti e alloggio', nl: 'Restaurants en accommodatie',
    pl: 'Restauracje i zakwaterowanie', pt: 'Restaurantes e hospedagem', ja: '外食と宿泊',
  },
};
// COICOP 1999 wording that is narrower than the 2018 category.
const OLD = [
  'Phone and internet', 'Telefon und Internet', 'Teléfono e internet', 'Téléphone et internet', 'Telefono e internet',
  'Telefoon en internet', 'Telefon i internet', 'Telefone e internet', '電話とインターネット',
  'Recreation and culture', 'Freizeit und Kultur', 'Ocio y cultura', 'Loisirs et culture', 'Tempo libero e cultura',
  'Vrije tijd en cultuur', 'Rekreacja i kultura', 'Lazer e cultura', '娯楽と文化',
  'Restaurants and hotels', 'Restaurants und Hotels', 'Restaurantes y hoteles', 'Restaurants et hôtels',
  'Ristoranti e alberghi', 'Restaurants en hotels', 'Restauracje i hotele', 'Restaurantes e hotéis',
];

test('labels: A0108, A0109 and A0111 name the COICOP 2018 category in all nine languages', () => {
  for (const [code, byLang] of Object.entries(TERM)) {
    assert.ok(BASKET[code].startsWith(byLang.en), code + ': ' + BASKET[code]);
    for (const lang of LANGS) {
      const label = PACKS[lang].basket[code];
      assert.ok(label && label.startsWith(byLang[lang]), lang + ' ' + code + ': ' + label);
    }
  }
  for (const lang of LANGS) {
    const all = JSON.stringify(PACKS[lang].basket);
    for (const old of OLD) assert.ok(!all.includes(old), lang + ' still has ' + old);
  }
  assert.ok(!OLD.some((o) => JSON.stringify(BASKET).includes(o)));
});

test('labels: every basket category keeps a label in every language', () => {
  for (const lang of LANGS) for (const code of Object.keys(BASKET)) assert.ok(PACKS[lang].basket[code], lang + ' ' + code);
});

test('stored cohort models carry no COICOP 1999 category label', () => {
  for (const c of ['001', '002', '003', '004']) {
    const text = readFileSync(new URL('data/atlas/cohorts/cohort-' + c + '-pages.json', ROOT), 'utf8');
    for (const old of OLD) assert.ok(!text.includes(old), 'cohort ' + c + ' still has ' + old);
  }
});

// Synthetic HICP payloads: values for countries the Eurostat price level
// snapshot covers, including EL (Greece), which must map to GR.
const hicpFixture = (extra = {}) => ({
  provider: 'Eurostat', dataset: 'prc_hicp_aind', unit: 'RCH_A_AVG', providerUpdated: '2031-02-01',
  values: { EL: 1.5, DE: -0.4, PT: 2.25 },
  ...extra,
});
const NOW = new Date('2026-12-15T00:00:00Z');

test('ingest: the inflation period comes from the HICP payload, never from the price level year', () => {
  const r = run({ now: NOW, payloads: { hicp: hicpFixture({ period: '2031' }) } });
  assert.equal(r.inflationSource.period, '2031');
  assert.equal(r.inflationSource.dataset, 'prc_hicp_aind');
  for (const iso of ['GR', 'DE', 'PT']) {
    assert.equal(r.countries[iso].annualInflationPeriod, '2031', iso);
    assert.equal(r.countries[iso].annualInflationDataset, 'prc_hicp_aind', iso);
  }
  assert.equal(r.countries.GR.annualInflationPercent, 1.5);
  assert.equal(r.countries.DE.annualInflationPercent, -0.4);
  // A country without a rate has no period either.
  const without = Object.values(r.countries).filter((c) => c.annualInflationPercent == null);
  assert.ok(without.length > 0);
  for (const c of without) assert.equal(c.annualInflationPeriod, null, c.iso2);
  // The price level year is still its own, and differs from the HICP period here.
  assert.equal(String(r.countries.GR.measures.A01.observedAt), snapshot.period);
});

test('ingest: an HICP payload without a period fails closed (no period anywhere, no borrowed year)', () => {
  const noPeriod = hicpFixture();
  assert.ok(!('period' in noPeriod));
  for (const hicp of [noPeriod, hicpFixture({ period: null }), hicpFixture({ period: '' }), hicpFixture({ period: '2031-Q1' })]) {
    const r = run({ now: NOW, payloads: { hicp } });
    assert.equal(r.inflationSource.period, null, JSON.stringify(hicp.period));
    for (const [iso, c] of Object.entries(r.countries)) assert.equal(c.annualInflationPeriod, null, iso + ' ' + JSON.stringify(hicp.period));
    // The rate itself is still ingested; only its date is withheld, and the
    // country page then prints no inflation sentence.
    assert.equal(r.countries.GR.annualInflationPercent, 1.5);
    assert.ok(!JSON.stringify(Object.values(r.countries).map((c) => c.annualInflationPeriod)).includes(snapshot.period));
  }
});

test('ingest: without overrides run() reproduces the committed store', () => {
  // Run on the store's own ingest date, so the comparison does not depend on
  // the day the suite runs (ingestedAt is stamped from the injected clock).
  const stored = read('data/atlas/sources/cost-of-living/normalized.json');
  const r = run({ now: new Date(stored.generatedAt) });
  assert.deepEqual(r.inflationSource, stored.inflationSource);
  for (const [iso, c] of Object.entries(stored.countries)) {
    assert.equal(r.countries[iso].annualInflationPeriod, c.annualInflationPeriod, iso);
    assert.deepEqual(r.countries[iso].measures, c.measures, iso);
  }
});
