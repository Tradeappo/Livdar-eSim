// The public holiday pages turn with the year. They showed 2026 on every page although the
// store already carried 2027, because the year was the first one of the store's window.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forCountry, forSubdivision, pageYear, countries, store } from '../lib/atlas/holidays.js';
import { build } from '../lib/atlas/atlas-model.js';
import { withOfficial, officialEntries, parseNames } from '../scripts/atlas/ingest/public-holidays.mjs';
import { applyYear, FAMILIES } from '../scripts/atlas/apply-holiday-year.mjs';
import { atlasSchema } from '../lib/atlas/schema.js';

const LANGS = ['en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'pl', 'ja'];
const at = (iso) => ({ now: new Date(iso + 'T12:00:00Z') });
const PAGES = ['001', '002', '003', '004'].flatMap((n) => JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url), 'utf8')).pages);
const HOLIDAYS = PAGES.filter((p) => FAMILIES.includes(p.family));

test('the page year is the calendar year, and next year from December on', () => {
  assert.equal(pageYear(new Date('2026-11-30T23:59:59Z')), 2026);
  assert.equal(pageYear(new Date('2026-12-01T00:00:00Z')), 2027);
  assert.equal(pageYear(new Date('2027-01-01T00:00:00Z')), 2027);
  assert.equal(forCountry('DE', at('2026-11-30')).year, 2026);
  assert.equal(forCountry('DE', at('2027-01-01')).year, 2027);
  assert.equal(forSubdivision('DE', 'BY', at('2027-01-01')).year, 2027);
  // Past the end of the store the last year it has is shown, never an empty page.
  assert.equal(forCountry('DE', at('2031-06-01')).year, Math.max(...store().store.DE.years));
});

test('every country of a published page has 2027, and no published page still shows 2026', () => {
  assert.equal(HOLIDAYS.length, 55);
  for (const p of HOLIDAYS) {
    for (const [k, v] of Object.entries({ h1: p.h1, title: p.title, description: p.description, caption: p.table.caption, crumb: p.breadcrumbs.at(-1).name, faq: p.faq[0].q })) {
      assert.match(v, /2027/, p.path + ' ' + k);
      assert.doesNotMatch(v, /2026/, p.path + ' ' + k);
    }
    assert.ok(p.table.rows.length && p.table.rows.every((r) => r.cells[0].startsWith('2027-')), p.path);
    const g = atlasSchema(p)['@graph'];
    assert.equal(g.find((x) => x['@type'] === 'WebPage').name, p.title);
    assert.match(g.find((x) => x['@type'] === 'BreadcrumbList').itemListElement.at(-1).name, /2027/);
    assert.match(g.find((x) => x['@type'] === 'FAQPage').mainEntity[0].name, /2027/);
  }
  const h1 = new Map(HOLIDAYS.map((p) => [p.path, p.h1]));
  for (const p of PAGES) {
    for (const l of p.links || []) if (h1.has(l.href)) assert.equal(l.text, h1.get(l.href), p.path);
    for (const c of Object.values(p.cta || {})) if (c && h1.has(c.href)) assert.equal(c.label, h1.get(c.href), p.path);
  }
});

test('the stored pages are what the builder gives, and a second run changes nothing', () => {
  const again = applyYear(PAGES, at('2026-12-31'));
  assert.equal(again.filter((p, i) => p !== PAGES[i]).length, 0);
});

test('a sentence that counts days names every one of them', () => {
  for (const iso of countries()) {
    const d = forCountry(iso, at('2027-01-01'));
    const m = build({ family: 'events.country-holidays', surface: 'pulse', entity: iso, language: 'en', market: 'en-US', keyword: 'x' }, at('2027-01-01'));
    if (m.refused) continue;
    const text = m.paragraphs.join('\n');
    for (const h of [...d.lostToWeekend, ...d.longWeekend]) assert.ok(text.includes(h.names.en || Object.values(h.names)[0]), iso + ' does not name ' + h.date);
    // "more than any other month" is only said when it is so.
    if (d.busiestMonth) {
      const n = (mth) => d.everywhere.filter((h) => Number(h.date.slice(5, 7)) === mth).length;
      for (let i = 1; i <= 12; i += 1) if (i !== d.busiestMonth.month) assert.ok(n(i) < d.busiestMonth.count, iso);
    }
  }
});

test('Spain in 2027 is the list of the state gazette', () => {
  const es = forCountry('ES', at('2027-01-01'));
  assert.equal(es.year, 2027);
  assert.deepEqual(es.everywhere.map((h) => h.date.slice(5)), ['01-01', '01-06', '03-26', '05-01', '10-12', '11-01', '12-06', '12-08', '12-25']);
  // The law gives every community twelve days. In the Canary Islands the twelfth is one per island.
  for (const s of store().store.ES.subdivisions) {
    const d = forSubdivision('ES', s.shortName, at('2027-01-01'));
    assert.equal(d.days.length, s.shortName === 'CN' ? 11 : 12, s.shortName);
    if (s.shortName === 'CN') assert.equal(d.insideOnly.length, 7);
  }
  const page = HOLIDAYS.find((p) => p.path === '/es/dias-festivos/espana/');
  assert.deepEqual(page.sources.map((s) => s.dataset), ['https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-21254']);
});

test('days the aggregation lacks come from the official text, and give way to it', () => {
  assert.ok(forCountry('IT', at('2027-01-01')).everywhere.some((h) => h.date === '2027-10-04'));
  assert.ok(forCountry('ZA', at('2027-01-01')).everywhere.some((h) => h.date === '2027-12-27'));
  for (const e of officialEntries()) assert.ok(/^https:\/\//.test(e.url) && e.authority && e.retrieved, e.country);
  const day = (date) => ({ date, subdivisions: [], names: { en: 'x' } });
  const es = { 2027: [day('2027-01-01')] };
  assert.deepEqual(withOfficial('ES', es, [2026, 2027], officialEntries()), {});
  assert.equal(es[2027].length, 1);
  const it = { 2027: [day('2027-10-04')] };
  assert.deepEqual(withOfficial('IT', it, [2027], officialEntries()), {});
});

test('no name carries the escapes of the file it was read from', () => {
  assert.deepEqual(parseNames('DE Buss-%2C Bettag""",EN Mary%2C Mother of God'), { de: 'Buss-, Bettag', en: 'Mary, Mother of God' });
  assert.doesNotMatch(JSON.stringify(store().store), /%2C|\\"\\"/);
});

test('both pages build in nine languages for both years', () => {
  for (const l of LANGS) for (const day of ['2026-06-01', '2027-06-01']) for (const [family, entity] of [['events.country-holidays', 'ES'], ['events.country-holidays', 'IT'], ['events.subdivision-holidays', 'DE-BY'], ['events.subdivision-holidays', 'ES-CN']]) {
    const m = build({ family, surface: 'pulse', entity, language: l, market: 'en-US', keyword: 'x' }, at(day));
    assert.ok(!m.refused, l + ' ' + entity + ': ' + m.refused);
    assert.ok(m.h1.includes(day.slice(0, 4)));
    assert.doesNotMatch(m.paragraphs.join(' '), /undefined|NaN|\[object/);
  }
});
