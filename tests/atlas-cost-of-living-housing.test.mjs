// The housing and rent section of the country cost of living pages.
//
// It reads three Eurostat rent series and the housing, water and energy price
// level, and prints each with its dataset code and its exact period. These
// tests pin the values to the source files, the period labels to the capture
// (the rent index is a December 2025 monthly value, the other two are 2025
// annual figures), the omission rule when any measure is missing, the absence
// of any euro rent figure, and that the page head is untouched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from '../lib/atlas/atlas-model.js';
import { housingFor, periodOf, RENT_FILES } from '../lib/atlas/rent.js';
import { atlasSchema, modelText } from '../lib/atlas/schema.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => JSON.parse(readFileSync(new URL(rel, ROOT), 'utf8'));
const normalized = read(RENT_FILES.normalized);
const capture = read(RENT_FILES.capture);
const col = read('data/atlas/sources/cost-of-living/normalized.json');

const registry = [];
const storedByPath = new Map();
for (const c of ['001', '002']) {
  for (const p of read('data/atlas/cohorts/cohort-' + c + '.json').pages) registry.push({ ...p, cohort: p.cohort || c });
  for (const p of read('data/atlas/cohorts/cohort-' + c + '-pages.json').pages) storedByPath.set(p.path, p);
}
const page = (path) => {
  const p = registry.find((x) => x.path === path);
  assert.ok(p, 'no registry page ' + path);
  return p;
};
const housingOf = (m) => m.sections.find((s) => s.id === 'housing') || null;

const TARGETS = {
  GR: '/en/cost-of-living/greece/',
  NO: '/en/cost-of-living/norway/',
  PT: '/en/cost-of-living/portugal/',
  ES: '/en/cost-of-living/spain/',
};
const fmt = (v, d) => new Intl.NumberFormat('en', { maximumFractionDigits: d }).format(v);

for (const [iso2, path] of Object.entries(TARGETS)) {
  test(iso2 + ': housing section answers first with value, unit, exact period and dataset', () => {
    const m = build(page(path));
    assert.ok(!m.refused, m.refused);
    const s = housingOf(m);
    assert.ok(s, 'no housing section on ' + path);
    assert.equal(s.heading, 'Housing and rent in ' + m.entityName);
    // The section sits right after the answer paragraphs.
    assert.equal(m.sections[1], s);

    const r = normalized.countries[iso2].measures;
    const geo = r.rentIndex.providerGeo;
    // Values come from the normalised file and agree with the capture.
    for (const k of ['rentInflation', 'rentIndex', 'housingCostOverburden']) {
      assert.equal(capture.series[k].values[geo], r[k].value, iso2 + ' ' + k + ' capture');
      assert.equal(s.provenance.measures[k].value, r[k].value);
      assert.equal(s.provenance.measures[k].period, capture.series[k].period);
      assert.equal(s.provenance.measures[k].dataset, capture.series[k].dataset);
    }
    assert.equal(s.provenance.priceLevel.value, col.countries[iso2].measures.A0104.value);
    for (const f of s.provenance.files) assert.match(f.gitBlob, /^[0-9a-f]{40}$/);

    const [answer, index, burden, level, noLevel] = s.paragraphs;
    // Answer first: the annual change, in percent, for 2025 against 2024, with the dataset.
    assert.ok(answer.startsWith('Rents paid in '), answer);
    assert.ok(answer.includes(fmt(Math.abs(r.rentInflation.value), 1) + ' percent'), answer);
    assert.ok(answer.includes('in 2025 compared with 2024'), answer);
    assert.ok(answer.includes('prc_hicp_aind'), answer);
    // The index is a December 2025 value against 2015 = 100, not a level.
    assert.equal(capture.series.rentIndex.period, '2025-12');
    assert.ok(index.includes(fmt(r.rentIndex.value, 2) + ' in December 2025'), index);
    assert.ok(index.includes('2015 average is 100'), index);
    assert.ok(index.includes(fmt(Math.round((r.rentIndex.value - 100) * 10) / 10, 1) + ' percent higher than in 2015'), index);
    assert.ok(index.includes('prc_hicp_midx') && index.includes('not a rent level'), index);
    // The overburden definition, inline.
    assert.ok(burden.includes(fmt(r.housingCostOverburden.value, 1) + ' percent of the population'), burden);
    assert.ok(burden.includes('total housing costs exceeded 40 percent of disposable income'), burden);
    assert.ok(burden.includes('ilc_lvho07a') && burden.includes('owners as well as tenants'), burden);
    assert.ok(level.includes(fmt(col.countries[iso2].measures.A0104.value, 1)) && level.includes('prc_ppp_ind'), level);
    assert.ok(noLevel.includes('no monthly rent figure'), noLevel);
  });

  test(iso2 + ': no euro amount, rent range or city figure anywhere in the section or its questions', () => {
    const m = build(page(path));
    const s = housingOf(m);
    const text = [s.heading, ...s.paragraphs, ...m.faq.map((q) => q.q + ' ' + q.a)].join(' ');
    assert.doesNotMatch(text, /€|\bEUR\b|\d[\d.,]*\s*euros?\b|euros?\s*\d/i);
    assert.doesNotMatch(text, /\d+\s*(?:to|-)\s*\d+\s*(?:a|per)\s*month/i);
  });

  test(iso2 + ': title, H1, description, canonical and alternates are unchanged', () => {
    const m = build(page(path));
    const stored = storedByPath.get(path);
    assert.ok(stored);
    for (const k of ['title', 'h1', 'description', 'canonical', 'url', 'path']) assert.equal(m[k], stored[k], k);
    assert.deepEqual(m.alternates, stored.alternates);
  });

  test(iso2 + ': FAQ structured data matches the visible questions exactly', () => {
    const m = build(page(path));
    const faq = atlasSchema(m)['@graph'].find((g) => g['@type'] === 'FAQPage');
    assert.deepEqual(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), m.faq.map((q) => [q.q, q.a]));
    const text = modelText(m);
    for (const q of m.faq) assert.ok(text.includes(q.q) && text.includes(q.a));
    // The existing three questions are kept, the two new ones follow.
    assert.equal(m.faq.length, 5);
    assert.deepEqual(m.faq.slice(0, 3), storedByPath.get(path).faq);
  });
}

test('a country missing one rent measure gets no housing section and keeps its page as it was', () => {
  // Albania and Switzerland have no housing cost overburden rate in the source.
  for (const path of ['/en/cost-of-living/albania/', '/en/cost-of-living/switzerland/']) {
    const m = build(page(path));
    assert.ok(!m.refused);
    assert.equal(housingOf(m), null, path);
    assert.equal(m.sections.length, 1);
    assert.equal(m.faq.length, 3);
    assert.deepEqual(m.faq, storedByPath.get(path).faq);
  }
});

test('housingFor omits on a missing measure, another unit, or a value that disagrees with the capture', () => {
  assert.ok(housingFor('GR'));
  const clone = () => JSON.parse(JSON.stringify(normalized));
  for (const k of ['rentInflation', 'rentIndex', 'housingCostOverburden']) {
    const n = clone();
    delete n.countries.GR.measures[k];
    assert.equal(housingFor('GR', { normalized: n, raw: capture }), null, 'missing ' + k);
  }
  const unit = clone();
  unit.countries.GR.measures.rentIndex.unit = 'eur-per-month';
  assert.equal(housingFor('GR', { normalized: unit, raw: capture }), null);
  const drift = clone();
  drift.countries.GR.measures.rentInflation.value = 11;
  assert.equal(housingFor('GR', { normalized: drift, raw: capture }), null);
  const badPeriod = JSON.parse(JSON.stringify(capture));
  badPeriod.series.rentIndex.period = '2025-Q4';
  assert.equal(housingFor('GR', { normalized, raw: badPeriod }), null);
  assert.equal(housingFor('ZZ'), null);
});

test('period labels: a month stays a month and a year stays a year', () => {
  assert.deepEqual(periodOf('2025-12'), { kind: 'month', year: 2025, month: 12, raw: '2025-12' });
  assert.deepEqual(periodOf('2025'), { kind: 'year', year: 2025, raw: '2025' });
  assert.equal(periodOf('2025-13'), null);
  assert.equal(periodOf(''), null);
});

test('the housing copy exists only in English; other languages render their page unchanged', () => {
  for (const path of ['/de/lebenshaltungskosten/griechenland/', '/pt/custo-de-vida/noruega/', '/es/coste-de-vida/espana/']) {
    const p = registry.find((x) => x.path === path);
    if (!p) continue;
    const m = build(p);
    assert.equal(housingOf(m), null, path);
    assert.deepEqual(m.faq, storedByPath.get(path).faq, path);
  }
});
