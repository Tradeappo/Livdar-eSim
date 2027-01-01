// Family opendata: every engine checked against values worked out by hand
// from concrete rows of the dated snapshots (captured on 19 December 2026),
// every worked answer on the pages reproduced, and the snapshots themselves
// checked: dated, sourced, licensed, no missing or out of range value.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  odSelic as selicE, odSeaTemperature as sstE, odFrostDates as frostE, odFreezeDate, odSchoolHolidays as schoolE, odEmbassy as embassyE, odAurora as auroraE,
  odDipolePole, odGeomagneticLatitude, odDarkHours, odCurrency,
} from '../lib/tools-engine/families/opendata/engines.js';
import { SELIC, SST, FREEZE, SCHOOL, EMBASSIES, AURORA, SNAPSHOT } from '../lib/tools-engine/families/opendata/data.js';
import { TOOLS, ART } from '../lib/tools-engine/families/opendata/tools.js';
import { FX_RATES } from '../lib/tools-engine/data/fx-rates.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { schemaField } from '../lib/tools-engine/core.js';

const cur = () => schemaField('currency', 'select', { label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }, { value: 'BRL', label: 'BRL' }] });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...d, ...ex });
  assert.equal(r.ok, true, `${slug} ${id}: ${r.errorCode} ${r.field}`);
  return r;
};
const raw = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const SLUGS = ['selic-monetary-correction-calculator', 'sea-temperature-by-month', 'frost-date-calculator', 'school-holidays-by-country', 'embassy-finder', 'aurora-viewing-planner', 'currency-converter'];
const SNAPSHOTS = { SELIC, SST, FREEZE, SCHOOL, EMBASSIES, AURORA };
// The engines read the snapshot the tool definition carries.
const odSelic = (v) => selicE({ ...v, snapshot: SNAPSHOT.selic });
const odSeaTemperature = (v) => sstE({ ...v, snapshot: SNAPSHOT.sst });
const odFrostDates = (v) => frostE({ ...v, snapshot: SNAPSHOT.freeze });
const odSchoolHolidays = (v) => schoolE({ ...v, snapshot: SNAPSHOT.school });
const odEmbassy = (v) => embassyE({ ...v, snapshot: SNAPSHOT.embassies });
const odAurora = (v) => auroraE({ ...v, snapshot: SNAPSHOT.aurora });
const close = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);

test('opendata: 7 tools, ids OD001 to OD007, batch 29, HOLD, dated sources, art, family links', () => {
  const tools = TOOLS(cur);
  assert.deepEqual(tools.map((t) => t.slug), SLUGS);
  assert.deepEqual(tools.map((t) => t.id), ['OD001', 'OD002', 'OD003', 'OD004', 'OD005', 'OD006', 'OD007']);
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 29); assert.equal(t.family, 'open-data');
    assert.ok(ART[t.slug]?.length === 2, t.slug);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, `${t.slug} title`);
    assert.ok(t.description.length >= 70 && t.description.length <= 170, `${t.slug} description`);
    assert.notEqual(t.h1, t.title);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, `${t.slug} method`);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, `${t.slug} limits`);
    assert.ok(t.examples.length >= 2 && t.examples.length <= 3, `${t.slug} examples`);
    // The data date and the not live caution are on every page.
    // The converter shows the date of its own ECB rates (tested below).
    if (t.slug !== 'currency-converter') assert.match(t.intro, /19 December 2026/, `${t.slug} data date`);
    assert.match(`${t.intro} ${t.limits.join(' ')}`, /Not live data/, `${t.slug} caution`);
    for (const id of t.sourceIds) assert.ok(ENGINE_SOURCES[id]?.commercialReuse, `${t.slug} source ${id}`);
    assert.ok(t.sources.length >= 1 && t.sources.every((s) => /^https:\/\//.test(s.url)), `${t.slug} sources`);
    // Linked to and from at least one other tool of the family.
    assert.ok(t.related.some((s) => SLUGS.includes(s)), `${t.slug} links to the family`);
    assert.ok(tools.some((o) => o.slug !== t.slug && o.related.includes(t.slug)), `${t.slug} linked from the family`);
  }
  const selic = tools[0];
  assert.equal(selic.riskClass, 'regulated'); assert.equal(selic.simulation, true); assert.equal(selic.productCurrency, 'BRL');
  assert.match(selic.limits.join(' '), /Not the Receita Federal method/);
  for (const t of tools.slice(1)) assert.equal(t.riskClass, 'low', t.slug);
  const reg = ENGINE_TOOLS.find((t) => t.slug === 'selic-monetary-correction-calculator');
  assert.equal(reg.inputs.find((f) => f.name === 'currency').default, 'BRL');
  assert.match(tool('frost-date-calculator').limits.join(' '), /Europe and the rest of the world are out of scope/);
  assert.match(tool('embassy-finder').intro, /In an emergency, open the live GOV\.UK page/);
  assert.match(tool('school-holidays-by-country').method.join(' '), /ODbL/);
  assert.match(tool('aurora-viewing-planner').limits.join(' '), /No aurora forecast, Kp value or probability/);
  // The data travel with the tool definition, not in the shared engine chunk.
  for (const t of tools) assert.equal(t.transform, 'snapshot', t.slug);
  assert.ok(!/toolkit\/data|\.json/.test(readFileSync(new URL('../lib/tools-engine/families/opendata/engines.js', import.meta.url), 'utf8').split('\n').filter((l) => /^import /.test(l)).join('\n')), 'engines.js imports no snapshot');
  assert.throws(() => selicE({ amount: 1, start: '2025-01-01', end: '2025-01-31' }), /carries no snapshot/);
});

// ---- Snapshots -------------------------------------------------------------------------------

test('opendata snapshots: dated, sourced, licensed, built by a script, no NaN or missing values', () => {
  for (const [name, s] of Object.entries(SNAPSHOTS)) {
    assert.equal(s.asOf, '2026-12-19', name);
    assert.match(s.builtFrom, /^scripts\/toolkit\/[a-z-]+\.py$/, name);
    assert.match(s.capture, /^data\/toolkit\/captures\/.+-2026-12-19\.json$/, name);
    assert.ok(s.source?.name && /^https:\/\//.test(s.source.url) && s.source.licence && s.source.attribution, `${name} source`);
    assert.ok(s.meaning?.length > 40 && s.caution?.length > 40, `${name} meaning and caution`);
    assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(s)), `${name} no NaN`);
  }
  for (const f of ['selic-monthly', 'sea-temperature', 'freeze-dates-us', 'school-holidays', 'uk-embassies', 'aurora-links']) {
    assert.ok(!/\bNaN\b|[\u2010-\u2015\u2212]/.test(raw(`lib/toolkit/data/${f}.json`)), f);
  }
});

test('opendata snapshot ranges: Selic, sea temperature, freeze dates, school holidays, embassies, aurora', () => {
  // Selic: one row per month from July 1994, no gap, plausible monthly rates.
  assert.equal(SELIC.first, '1994-07'); assert.equal(SELIC.last, '2026-11');
  assert.equal(SELIC.months.length, (2026 - 1994) * 12 + 11 - 6);
  SELIC.months.forEach(([ym, r], i) => {
    const m = 6 + i;
    assert.equal(ym, `${1994 + Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, '0')}`);
    assert.ok(r > 0 && r < 10, `${ym} ${r}`);
  });
  // Sea temperature: 40 to 80 cities, 12 means each between -2 and 35 C, cell within 35 km.
  assert.ok(SST.cities.length >= 40 && SST.cities.length <= 80, `${SST.cities.length} cities`);
  for (const c of SST.cities) {
    assert.equal(c.c.length, 12, c.name);
    assert.ok(c.c.every((t) => typeof t === 'number' && t >= -2 && t <= 35), c.name);
    assert.ok(c.cell.km >= 0 && c.cell.km <= 35, c.name);
    assert.ok(Math.abs(c.cell.lat - c.lat) <= 0.5 && Math.abs(c.cell.lon - c.lon) <= 0.5, c.name);
    assert.ok(c.samples.every((n) => n >= 140), `${c.name} samples`);
  }
  // Freeze dates: valid MM-DD; in spring 10% is the latest date, in fall the earliest.
  assert.ok(FREEZE.stations.length >= 40);
  const md = (s, season) => { const m = Number(s.slice(0, 2)); const d = Number(s.slice(3)); const shift = season === 'spring' ? (m >= 8 ? -12 : 0) : (m <= 6 ? 12 : 0); return (m + shift) * 31 + d; };
  for (const s of FREEZE.stations) {
    assert.match(s.id, /^USW\d{8}$/);
    for (const t of ['t32', 't28']) {
      for (const p of ['10', '50', '90']) {
        assert.match(s[t].lastSpring[p], /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
        assert.match(s[t].firstFall[p], /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
        assert.ok(s[t].seasonDays[p] > 0 && s[t].seasonDays[p] <= 366, `${s.id} ${t} ${p}`);
      }
      assert.ok(md(s[t].lastSpring['10'], 'spring') >= md(s[t].lastSpring['50'], 'spring') && md(s[t].lastSpring['50'], 'spring') >= md(s[t].lastSpring['90'], 'spring'), `${s.id} ${t} spring order`);
      assert.ok(md(s[t].firstFall['10'], 'fall') <= md(s[t].firstFall['50'], 'fall') && md(s[t].firstFall['50'], 'fall') <= md(s[t].firstFall['90'], 'fall'), `${s.id} ${t} fall order`);
    }
    // A hard freeze (28F) comes later in fall than a light one (32F) at the same risk.
    assert.ok(md(s.t28.firstFall['50'], 'fall') >= md(s.t32.firstFall['50'], 'fall'), `${s.id} 28F after 32F`);
  }
  // School holidays: ordered dates inside their window, known region codes.
  for (const [iso, c] of Object.entries(SCHOOL.countries)) {
    const codes = new Set(c.regions.map(([k]) => k));
    for (const w of SCHOOL.windows) {
      for (const p of c.periods[w.id]) {
        assert.ok(p.s <= p.e && p.s >= w.from && p.s <= w.to, `${iso} ${p.n} ${p.s}`);
        assert.ok(p.e < '2029-01-01', `${iso} ${p.n} end`);
        for (const r of [...(p.r || []), ...(p.p || [])]) assert.ok(codes.has(r), `${iso} ${r}`);
      }
    }
  }
  assert.ok(!('CH' in SCHOOL.countries));
  // Embassies: every country points at existing offices, every page under GOV.UK.
  for (const [k, list] of Object.entries(EMBASSIES.countries)) assert.ok(list.length && list.every((i) => EMBASSIES.offices[i]), k);
  assert.ok(EMBASSIES.offices.every((o) => /^British /.test(o.name) && /^[a-z0-9-]+$/.test(o.slug) && /^20\d\d-\d\d-\d\d$/.test(o.updated)));
  assert.match(EMBASSIES.source.licence, /Open Government Licence v3\.0/);
  // Aurora: official links checked on the capture date, IGRF-14 degree 1 terms as published.
  assert.ok(AURORA.links.length >= 5 && AURORA.links.every((l) => /^https:\/\//.test(l.url) && l.checked === '2026-12-19'));
  assert.deepEqual([AURORA.dipole.g10, AURORA.dipole.g11, AURORA.dipole.h11], [-29350.0, -1410.3, 4545.5]);
  assert.ok(AURORA.cities.every((c) => Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180));
});

// ---- 1. Selic -------------------------------------------------------------------------------

test('selic: the product of the monthly rates, checked against the raw BCB capture', () => {
  // Raw rows of the capture (dd/mm/yyyy, rate as text), 2025: 1.01 0.99 0.96 1.06 1.14 1.10 1.28 1.16 1.22 1.28 1.05 1.22.
  const rows = JSON.parse(raw('data/toolkit/captures/bcb-sgs-4390-2026-12-19.json')).filter((r) => r.data.endsWith('/2025'));
  assert.deepEqual(rows.map((r) => Number(r.valor)), [1.01, 0.99, 0.96, 1.06, 1.14, 1.1, 1.28, 1.16, 1.22, 1.28, 1.05, 1.22]);
  const hand = rows.reduce((f, r) => f * (1 + Number(r.valor) / 100), 1);
  close(hand, 1.143328, 5e-7, 'factor by hand');
  const v = odSelic({ amount: 10000, start: '2025-01-01', end: '2025-12-31' }).values;
  assert.equal(v.factor, 1.143328); assert.equal(v.corrected, 11433.28); assert.equal(v.correction, 1433.28);
  assert.equal(v.accumulatedPct, 14.3328); assert.equal(v.months, 12); assert.equal(v.firstRate, 1.01); assert.equal(v.lastRate, 1.22);
  // A single month is its own rate; any day of the month selects the whole month.
  const one = odSelic({ amount: 1000, start: '2026-11-30', end: '2026-11-01' });
  assert.equal(one.values.months, 1); assert.equal(one.values.corrected, 1009.7);
  assert.equal(odSelic({ amount: 0, start: '2025-01-01', end: '2025-12-31' }).values.corrected, 0);
  // Year rows compound inside each year: 2020 to 2024.
  const five = odSelic({ amount: 20000, start: '2020-01-01', end: '2024-12-31' }).values;
  close(five.rows.reduce((f, r) => f * (1 + r.pct / 100), 1), five.factor, 2e-4, 'years compound to the period');
  assert.equal(five.corrected, 30230.11);
});

test('selic: errors outside the snapshot and the worked answer', () => {
  const bad = (input, code, field) => assert.throws(() => odSelic({ amount: 100, start: '2025-01-01', end: '2025-12-31', ...input }), (e) => e.code === code && e.field === field);
  bad({ start: '1994-06-30' }, 'below_min', 'start');
  bad({ end: '2026-12-01' }, 'above_max', 'end');
  bad({ start: '2027-01-01', end: '2027-02-01' }, 'above_max', 'start');
  bad({ start: '2025-06-01', end: '2025-05-31' }, 'end_before_start', 'end');
  bad({ amount: -1 }, 'below_min', 'amount');
  const r = runEx('selic-monetary-correction-calculator', 'y2025');
  assert.equal(r.values.corrected, 11433.28);
  assert.match(tool('selic-monetary-correction-calculator').answer, /factor of 1\.143328: the amount becomes 11,433\.28 reais, a correction of 1,433\.28 \(14\.33%\)/);
  assert.equal(runEx('selic-monetary-correction-calculator').values.corrected, 11433.28, 'defaults are the worked answer');
});

// ---- 2. Sea temperature -------------------------------------------------------------------------

test('sea temperature: monthly mean recomputed by hand from the raw OISST capture (Barcelona)', () => {
  const cap = JSON.parse(raw(SST.capture));
  const bcn = cap.cities.find((c) => String(c.geonameId) === '3128760');
  const city = SST.cities.find((c) => c.id === '3128760');
  assert.deepEqual(city.cell, { lat: bcn.cell.lat, lon: bcn.cell.lon, km: bcn.cell.km });
  for (const m of [1, 2, 5, 8]) {
    // Mean of each year's sampled days of the month, then the mean of the 30 years.
    const years = [];
    for (let y = 1991; y <= 2020; y += 1) {
      const vals = cap.dates.map((d, i) => [d, bcn.values[i]]).filter(([d, v]) => v !== null && d.startsWith(`${y}-${String(m).padStart(2, '0')}`)).map(([, v]) => v);
      assert.ok(vals.length >= 1, `${y}-${m}`);
      years.push(vals.reduce((a, b) => a + b, 0) / vals.length);
    }
    const mean = Math.round((years.reduce((a, b) => a + b, 0) / 30) * 10) / 10;
    assert.equal(city.c[m - 1], mean, `month ${m}`);
  }
  const v = odSeaTemperature({ city: '3128760', month: 'aug' }).values;
  assert.deepEqual(v.c, { n: city.c[7], u: '°C' });
  assert.equal(v.f.n, Math.round((city.c[7] * 9 / 5 + 32) * 10) / 10);
  assert.equal(v.warmest.n, Math.max(...city.c)); assert.equal(v.coldest.n, Math.min(...city.c));
  assert.equal(v.rows.length, 12);
  assert.throws(() => odSeaTemperature({ city: 'nowhere', month: 'aug' }), (e) => e.code === 'invalid_option');
  assert.throws(() => odSeaTemperature({ city: '3128760', month: 'august' }), (e) => e.code === 'invalid_option');
});

test('sea temperature: the worked answer and the examples', () => {
  const t = tool('sea-temperature-by-month');
  const city = SST.cities.find((c) => c.id === '3128760');
  const aug = runEx('sea-temperature-by-month', 'aug').values;
  const feb = runEx('sea-temperature-by-month', 'feb').values;
  assert.equal(aug.c.n, city.c[7]); assert.equal(feb.c.n, city.c[1]);
  const n = (x) => x.toFixed(1);
  assert.ok(t.answer.includes(`${n(city.c[7])}°C`) && t.answer.includes(`${n(city.c[1])}°C`), 'answer uses the snapshot values');
  assert.ok(t.answer.includes(`${city.cell.km} km`), 'answer gives the cell distance');
});

// ---- 3. Frost dates -----------------------------------------------------------------------------

test('frost dates: New York City Central Park rows of the NCEI normals', () => {
  const s = FREEZE.stations.find((x) => x.id === 'USW00094728');
  assert.deepEqual(s.t32.lastSpring, { 10: '04-09', 50: '03-30', 90: '03-14' });
  assert.deepEqual(s.t32.firstFall, { 10: '11-06', 50: '11-20', 90: '12-06' });
  assert.deepEqual(s.t32.seasonDays, { 10: 257, 50: 236, 90: 217 });
  const v = odFrostDates({ station: 'USW00094728', threshold: '32', risk: '50', year: 2027 }).values;
  assert.equal(v.lastSpring, '2027-03-30'); assert.equal(v.firstFall, '2027-11-20');
  // 30 March (day 89 of 2027) to 20 November (day 324): 324 - 89 - 1 = 234 days between them.
  assert.equal(v.frostFreeDays, 234); assert.equal(v.seasonDays, 236);
  assert.deepEqual(v.rows.map((r) => [r.risk, r.lastSpring, r.firstFall]), [['p10', '2027-04-09', '2027-11-06'], ['p50', '2027-03-30', '2027-11-20'], ['p90', '2027-03-14', '2027-12-06']]);
  // In a leap year both dates move one day later in the year, so the count is the same.
  assert.equal(odFrostDates({ station: 'USW00094728', threshold: '32', risk: '50', year: 2028 }).values.frostFreeDays, 234);
  const safe = runEx('frost-date-calculator', 'safe').values;
  assert.equal(safe.lastSpring, '2027-04-09'); assert.equal(safe.firstFall, '2027-11-06'); assert.equal(safe.frostFreeDays, 210);
  const t = tool('frost-date-calculator');
  assert.match(t.answer, /Tuesday 30 March to Saturday 20 November, 234 days between them/);
  assert.match(t.answer, /spring date to 9 April and the fall date to 6 November/);
});

test('frost dates: dates that cross the new year, Albany 28F, errors', () => {
  assert.equal(odFreezeDate('12-22', 2027, 'spring'), '2026-12-22');
  assert.equal(odFreezeDate('03-01', 2027, 'spring'), '2027-03-01');
  assert.equal(odFreezeDate('01-01', 2027, 'fall'), '2028-01-01');
  assert.equal(odFreezeDate('11-15', 2027, 'fall'), '2027-11-15');
  const alb = runEx('frost-date-calculator', 'albany').values;
  assert.equal(alb.lastSpring, '2027-04-16'); assert.equal(alb.firstFall, '2027-10-28'); assert.equal(alb.seasonDays, 193);
  for (const s of FREEZE.stations) {
    for (const risk of ['10', '50', '90']) {
      const v = odFrostDates({ station: s.id, threshold: '32', risk, year: 2027 }).values;
      assert.ok(v.lastSpring < v.firstFall && v.frostFreeDays > 0, `${s.id} ${risk}`);
    }
  }
  assert.throws(() => odFrostDates({ station: 'USW00003017', threshold: '32', risk: '50', year: 2027 }), (e) => e.code === 'invalid_option', 'Denver was left out');
  assert.throws(() => odFrostDates({ station: 'USW00094728', threshold: '30', risk: '50', year: 2027 }), (e) => e.code === 'invalid_option');
  assert.throws(() => odFrostDates({ station: 'USW00094728', threshold: '32', risk: '50', year: 2025 }), (e) => e.code === 'below_min');
});

// ---- 4. School holidays -------------------------------------------------------------------------

test('school holidays: Bavaria 2026 to 2027, counted by hand', () => {
  const v = odSchoolHolidays({ country: 'DE', window: '2026-27', regionDE: 'DE-BY' }).values;
  assert.deepEqual(v.rows.map((r) => [r.name, r.from, r.to, r.days]), [
    ['Summer Holidays', '2026-08-03', '2026-09-14', 43], ['Autumn Holidays', '2026-11-02', '2026-11-06', 5],
    ['Repentance Day', '2026-11-18', '2026-11-18', 1], ['Christmas Holidays', '2026-12-24', '2027-01-08', 16],
    ['Spring Holidays', '2027-02-08', '2027-02-12', 5], ['Easter Holidays', '2027-03-22', '2027-04-02', 12],
    ['Pentecost Holidays', '2027-05-18', '2027-05-28', 11],
  ]);
  // 43 + 5 + 1 + 16 + 5 + 12 + 11 = 93 days, no overlap.
  assert.equal(v.calendarDays, 93); assert.equal(v.periods, 7); assert.equal(v.longestName, 'Summer Holidays'); assert.equal(v.longestDays, 43);
  assert.ok(v.rows.every((r) => r.where === 'Bavaria'));
  assert.match(tool('school-holidays-by-country').answer, /93 calendar days in all/);
  assert.equal(runEx('school-holidays-by-country').values.calendarDays, 93, 'defaults are the worked answer');
});

test('school holidays: overlapping periods counted once, regions, no data, errors', () => {
  // Portugal lists three summer starts for different school levels: the union counts each day once.
  const pt = odSchoolHolidays({ country: 'PT', window: '2026-27' }).values;
  const summer = pt.rows.filter((r) => r.name === 'Summer holidays');
  assert.equal(summer.length, 3);
  const span = (Date.parse('2027-09-12') - Date.parse('2027-06-05')) / 86400000 + 1;
  const others = pt.rows.filter((r) => r.name !== 'Summer holidays').reduce((a, r) => a + r.days, 0);
  assert.equal(pt.calendarDays, span + others);
  // All of Germany: periods with several regions name them.
  const de = odSchoolHolidays({ country: 'DE', window: '2026-27', regionDE: 'all' }).values;
  assert.ok(de.periods > 7 && de.rows.some((r) => r.where.includes('Bavaria, Hesse') || r.where.includes(',')));
  const none = odSchoolHolidays({ country: 'FR', window: '2027-28', regionFR: 'all' }).values;
  assert.equal(none.status, 'none'); assert.equal(none.calendarDays, 0); assert.equal(none.firstStart, null);
  assert.throws(() => odSchoolHolidays({ country: 'CH', window: '2026-27' }), (e) => e.code === 'invalid_option');
  assert.throws(() => odSchoolHolidays({ country: 'DE', window: '2025-26' }), (e) => e.code === 'invalid_option');
  assert.throws(() => odSchoolHolidays({ country: 'DE', window: '2026-27', regionDE: 'FR-IDF' }), (e) => e.code === 'invalid_option' && e.field === 'regionDE');
  // Atlas links only where the public holiday page exists (checked read only on 19 December 2026).
  assert.equal(SCHOOL.countries.DE.atlas, '/en/public-holidays/germany/');
  assert.equal(SCHOOL.countries.ZA.atlas, '/en/public-holidays/south-africa/');
  assert.deepEqual(Object.keys(SCHOOL.countries).filter((k) => SCHOOL.countries[k].atlas).sort(), ['DE', 'ZA']);
  assert.deepEqual(tool('school-holidays-by-country').sources.slice(1, 3).map((s) => s.url), ['https://livdar.com/en/public-holidays/germany/', 'https://livdar.com/en/public-holidays/south-africa/']);
});

test('school holidays: the United Kingdom is set locally, so no dates and the official lookups', () => {
  const t = tool('school-holidays-by-country');
  assert.ok(t.inputs[0].options.some((o) => o.value === 'GB' && o.label === 'United Kingdom'));
  assert.ok(!('GB' in SCHOOL.countries), 'no UK dates in the data set copy');
  const r = runTool(t, { ...resolveDefaults(t, { today: '2027-01-15' }), country: 'GB' });
  assert.equal(r.ok, true);
  // No invented national dates: no period, no day count, no date anywhere.
  assert.deepEqual(r.values.rows, []);
  for (const k of ['periods', 'calendarDays', 'firstStart', 'lastEnd', 'longestName', 'longestDays']) assert.equal(r.values[k], null, k);
  assert.doesNotMatch(JSON.stringify(r.values), /\d{4}-\d{2}-\d{2}/);
  assert.equal(t.terms[r.values[t.output.headline.ifNull]], 'Set locally: no national dates');
  assert.deepEqual(r.values.setLocally.map((n) => n.nation), ['England', 'Wales', 'Scotland', 'Northern Ireland']);
  const lookups = r.values.setLocally.map((n) => n.lookup).join(' ');
  for (const host of ['gov.uk/school-term-holiday-dates', 'gov.wales/approved-school-term-dates', 'mygov.scot/school-term-and-holiday-dates', 'education-ni.gov.uk/articles/school-holidays']) assert.ok(lookups.includes(host), host);
  for (const host of ['www.gov.uk/school-term-holiday-dates', 'www.gov.wales/approved-school-term-dates-2027-2028', 'www.mygov.scot/school-term-and-holiday-dates/', 'www.education-ni.gov.uk/articles/school-holidays']) assert.ok(t.sources.some((s) => s.url === `https://${host}`), host);
  // The school year does not apply to the UK, so it is off the form there.
  assert.ok(!t.inputs.find((f) => f.name === 'window').showWhen.in.includes('GB'));
  // Every other country keeps its dates and no lookup table.
  assert.deepEqual(runEx('school-holidays-by-country').values.setLocally, []);
  assert.match(t.answer, /United Kingdom has no national dates/);
});

// ---- 5. Embassy finder --------------------------------------------------------------------------

test('embassy finder: France and Japan from the GOV.UK copy', () => {
  const r = odEmbassy({ country: 'France' });
  const v = r.values;
  assert.equal(v.main, 'British Embassy Paris'); assert.equal(v.offices, 4);
  assert.deepEqual(v.rows.map((x) => x.name), ['British Embassy Paris', 'British Consulate Bordeaux', 'British Consulate Marseille', 'British Consulate Paris']);
  assert.equal(v.page, 'https://www.gov.uk/world/organisations/british-embassy-paris');
  assert.equal(v.updated, '2026-01-05'); assert.equal(v.phone, 'notListed');
  assert.equal(v.contact, 'https://www.contact.service.csd.fcdo.gov.uk/posts/france/british-embassy-paris');
  assert.match(v.address, /^35, rue du Faubourg St Honoré, Paris/);
  assert.match(r.assumptions[0], /In an emergency use the live GOV\.UK page/);
  const jp = runEx('embassy-finder', 'japan').values;
  assert.equal(jp.main, 'British Embassy Tokyo'); assert.equal(jp.offices, 2);
  assert.match(tool('embassy-finder').answer, /For France the copy lists 4 offices: the British Embassy Paris, 35, rue du Faubourg St Honoré, Paris, whose GOV\.UK page was last updated on 5 January 2026/);
  assert.throws(() => odEmbassy({ country: 'Atlantis' }), (e) => e.code === 'invalid_option');
  for (const c of Object.keys(EMBASSIES.countries)) {
    const x = odEmbassy({ country: c }).values;
    assert.ok(x.main && /^https:\/\/www\.gov\.uk\/world\/organisations\//.test(x.page), c);
  }
});

// ---- 6. Aurora ----------------------------------------------------------------------------------

test('aurora: IGRF-14 dipole pole and geomagnetic latitude by hand', () => {
  // B0 = sqrt(29350^2 + 1410.3^2 + 4545.5^2) = 29733.37 nT; pole latitude = asin(29350 / B0) = 80.79 N;
  // pole longitude = atan2(-4545.5, 1410.3) = -72.76 (72.76 W).
  const pole = odDipolePole(-29350.0, -1410.3, 4545.5);
  close(pole.lat, 80.789, 0.001, 'pole latitude'); close(pole.lon, -72.763, 0.001, 'pole longitude');
  close(odGeomagneticLatitude(pole.lat, pole.lon, pole), 90, 1e-9, 'at the pole');
  close(odGeomagneticLatitude(-pole.lat, pole.lon + 180, pole), -90, 1e-9, 'at the antipode');
  // Oulu 65.012 N, 25.468 E: sin(gm) = sin(65.012)sin(80.789) + cos(65.012)cos(80.789)cos(98.231) = 62.26.
  close(odGeomagneticLatitude(65.012, 25.468, pole), 62.26, 0.01, 'Oulu');
});

test('aurora: darkness from the NOAA solar code, the worked answer and the warnings', () => {
  // Equator near the equinox: the sun is below -0.833 degrees for 24 - 2 x 90.8 / 15 = 11.9 hours.
  close(odDarkHours(0, 0, '2027-03-20', -0.833), 11.89, 0.05, 'equator');
  assert.equal(odDarkHours(90, 0, '2027-12-15', -18), 24);
  assert.equal(odDarkHours(90, 0, '2027-06-15', -6), 0);
  const r = runEx('aurora-viewing-planner');
  assert.equal(r.values.darkMinutes, 902); assert.equal(r.values.geomagneticLat, 62.3); assert.equal(r.values.darkMonths, 8);
  assert.deepEqual(r.values.rows.filter((x) => x.nautical === 0).map((x) => x.month), ['may', 'jun', 'jul', 'aug']);
  assert.deepEqual(r.warnings, []);
  const t = tool('aurora-viewing-planner');
  assert.match(t.answer, /for 15 h 02 min \(nautical darkness\), and 8 months of the year give at least an hour of it; from May to August there is none\. Oulu lies at a geomagnetic latitude of 62\.3 degrees/);
  // Darkness levels nest: astronomical within nautical within civil.
  for (const x of r.values.rows) assert.ok(x.astronomical <= x.nautical && x.nautical <= x.civil, x.month);
  const tromso = runEx('aurora-viewing-planner', 'tromso');
  assert.equal(tromso.values.geomagneticLat, 67.5);
  const edi = runEx('aurora-viewing-planner', 'edinburgh').values;
  assert.equal(edi.darkMinutes, 0); assert.equal(edi.season, 'noDark');
  assert.deepEqual(odAurora({ city: 'custom', lat: 78.22, lon: 15.65, month: 'jun', darkness: 'civil' }).warnings, ['midnight_sun']);
  assert.deepEqual(odAurora({ city: 'custom', lat: 78.22, lon: 15.65, month: 'dec', darkness: 'civil' }).warnings, ['polar_night']);
  assert.throws(() => odAurora({ city: 'custom', lat: 91, lon: 0, month: 'dec', darkness: 'civil' }), (e) => e.code === 'above_max' && e.field === 'lat');
  assert.throws(() => odAurora({ city: '643492', month: 'dec', darkness: 'pitch' }), (e) => e.code === 'invalid_option');
  // No forecast of any kind in the result.
  assert.ok(!/probab|Kp|forecast value/i.test(JSON.stringify(r.values)));
});

// ---- Currency converter -----------------------------------------------------------------------------

// Round rates, so the test does not depend on the date of the ECB snapshot.
const FXS = { date: '2026-01-02', rates: { EUR: 1, USD: 1.25, GBP: 0.8, JPY: 160, IDR: 20000, INR: 100 } };
const fx = (o) => odCurrency({ amount: 100, from: 'USD', to: 'EUR', snapshot: FXS, ...o }).values;

test('currency converter: euro, cross and inverse rates, markup, small amounts, errors', () => {
  const v = fx();
  assert.deepEqual([v.converted, v.rateText, v.inverseText, v.date, v.withMarkup], ['\u20ac80.00', '1 USD = 0.8 EUR', '1 EUR = 1.25 USD', '2026-01-02', null]);
  assert.equal(fx({ from: 'GBP', to: 'INR' }).converted, '\u20b912,500.00'); // 100 / 0.8 x 100
  assert.equal(fx({ from: 'EUR', to: 'JPY' }).converted, 'JP\u00a516,000');
  const m = fx({ markupPct: 3 });
  assert.deepEqual([m.converted, m.withMarkup, m.markupCost], ['\u20ac80.00', '\u20ac77.60', '\u20ac2.40']);
  const p = fx({ amount: 10.01, from: 'EUR', markupPct: 2.5 }); // 10.01 - 9.76 = 0.25
  assert.deepEqual([p.converted, p.withMarkup, p.markupCost], ['\u20ac10.01', '\u20ac9.76', '\u20ac0.25']);
  // Ties, amounts near the smallest unit and currencies without decimals: what is shown adds up, and never reads 0.
  const n = (x) => Number(x.replace(/[^\d.]/g, ''));
  for (const from of Object.keys(FX_RATES.rates)) for (const to of Object.keys(FX_RATES.rates)) for (const amount of [0.1, 1, 25, 200, 1500, 5000]) for (const markupPct of [0.5, 3, 5, 25]) {
    const r = odCurrency({ amount, from, to, markupPct, snapshot: FX_RATES }).values;
    assert.ok(n(r.converted) > 0, `${amount} ${from} ${to}`);
    assert.ok(Math.abs(n(r.withMarkup) + n(r.markupCost) - n(r.converted)) <= 1e-9 * Math.max(1, n(r.converted)), `${amount} ${from} ${to} ${markupPct}: ${r.converted} ${r.withMarkup} ${r.markupCost}`);
  }
  const won = { date: '2026-01-02', rates: { EUR: 1, KRW: 1440, JPY: 172.8, HUF: 365.68 } };
  assert.equal(odCurrency({ amount: 1, from: 'KRW', to: 'JPY', snapshot: won }).values.converted, '0.12 JPY');
  assert.equal(odCurrency({ amount: 100, from: 'EUR', to: 'HUF', snapshot: won }).values.converted, 'HUF\u00a036,568.00');
  assert.equal(fx({ amount: 1, from: 'IDR' }).converted, '0.00005 EUR');
  assert.equal(fx({ amount: 0 }).converted, '\u20ac0.00');
  assert.equal(v.rows.find((r) => r.from === 'US$1,000.00').to, '\u20ac800.00');
  assert.throws(() => fx({ to: 'AED' }), (e) => e.code === 'invalid_option' && e.field === 'to');
  assert.throws(() => fx({ from: 'toString' }), (e) => e.code === 'invalid_option');
  assert.throws(() => fx({ amount: -1 }), (e) => e.code === 'below_min');
  assert.throws(() => fx({ amount: NaN }), (e) => e.code === 'required');
});

test('currency converter: the page offers exactly the published rates and shows their date', () => {
  const t = tool('currency-converter');
  const codes = (n) => t.inputs.find((i) => i.name === n).options.map((o) => o.value).sort();
  assert.deepEqual(codes('from'), Object.keys(FX_RATES.rates).sort());
  assert.deepEqual(codes('to'), codes('from'));
  for (const o of t.inputs[1].options) assert.match(o.label, /^[A-Z]{3} - ./, 'a name for ' + o.value);
  const year = FX_RATES.date.slice(0, 4);
  for (const s of [t.intro, t.method[0], t.limits[0]]) assert.ok(s.includes(`${Number(FX_RATES.date.slice(8))} `) && s.includes(year), s);
  assert.equal(runEx('currency-converter', 'usd-eur').values.date, FX_RATES.date);
});
