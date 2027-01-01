// LIVDAR Tools: builds the two data snapshots the tools read in the browser.
//
//   lib/toolkit/data/holidays.json  long weekend planner
//   lib/toolkit/data/climate.json   destination finder by weather
//
// Nothing here is fetched. Every input is a file already in the repository:
// the Atlas public holiday store (OpenHolidays, ODbL), one stored capture of
// the GOV.UK bank holidays feed (Open Government Licence v3.0), the Atlas
// climate normals (NASA POWER) and the Atlas city weather pages that are
// published in English, so every city the finder shows links to a page that
// exists. United States federal holidays are computed from the rules in
// 5 U.S.C. 6103 and the in-lieu rule of Executive Order 11582, and the test
// suite checks them against the dates OPM publishes.
//
// Run: node scripts/toolkit/build-data.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { loadStations, stationFor, withStation } from '../../lib/atlas/climate-stations.js';
import { usFederalHolidays } from '../../lib/toolkit/calc/us-holidays.js';

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const readJson = (p) => JSON.parse(read(p));
const YEARS = [2026, 2027];

// ---------------------------------------------------------------- holidays
function buildHolidays() {
  const atlas = readJson('data/atlas/sources/events/public-holidays.json');
  const countries = {};
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  for (const [iso2, entry] of Object.entries(atlas.store)) {
    const years = {};
    for (const y of YEARS) {
      const list = [];
      for (const h of entry.holidays[String(y)] || []) {
        // Only days kept throughout the country. A regional day is real but
        // cannot be planned around without knowing the reader's region.
        if (!h.everywhere) continue;
        const name = (h.names && (h.names.en || Object.values(h.names)[0])) || 'Public holiday';
        const start = h.date;
        const end = h.endDate || h.date;
        for (let d = new Date(start + 'T00:00:00Z'); d <= new Date(end + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) {
          list.push([d.toISOString().slice(0, 10), name]);
        }
      }
      years[y] = dedupe(list);
    }
    countries[iso2] = {
      name: names.of(iso2),
      source: 'openholidays',
      regionalDaysExcluded: entry.holidays && Object.values(entry.holidays).flat().some((h) => !h.everywhere),
      years,
    };
  }

  // United Kingdom: one entry per bank holiday division, because England and
  // Wales, Scotland and Northern Ireland keep different days.
  const uk = readJson('data/toolkit/captures/gov-uk-bank-holidays-2026-12-15.json');
  const divisions = { 'GB-EAW': ['england-and-wales', 'United Kingdom: England and Wales'], 'GB-SCT': ['scotland', 'United Kingdom: Scotland'], 'GB-NIR': ['northern-ireland', 'United Kingdom: Northern Ireland'] };
  for (const [code, [key, label]] of Object.entries(divisions)) {
    const years = {};
    for (const y of YEARS) {
      years[y] = dedupe(uk[key].events.filter((e) => e.date.startsWith(String(y))).map((e) => [e.date, e.title.replace(/’/g, "'") + (e.notes ? ' (' + e.notes.toLowerCase() + ')' : '')]));
    }
    countries[code] = { name: label, source: 'govuk', regionalDaysExcluded: false, years };
  }

  // United States: federal holidays, observed dates.
  const usYears = {};
  for (const y of YEARS) usYears[y] = usFederalHolidays(y).map((h) => [h.observed, h.name + (h.observed !== h.date ? ' (observed)' : '')]);
  countries.US = { name: 'United States (federal holidays)', source: 'us-federal', regionalDaysExcluded: true, years: usYears };

  const sorted = Object.fromEntries(Object.entries(countries).sort((a, b) => a[1].name.localeCompare(b[1].name, 'en')));
  return {
    builtFrom: 'scripts/toolkit/build-data.mjs',
    years: YEARS,
    sources: {
      openholidays: { name: 'OpenHolidays data set', url: 'https://www.openholidaysapi.org/', licence: 'ODbL 1.0', notice: 'Contains information from the OpenHolidays data set, which is made available here under the Open Database License (ODbL). This file is a derivative database and is also made available under the ODbL 1.0.', attribution: atlas.attribution, capturedOn: atlas.builtOn },
      govuk: { name: 'GOV.UK bank holidays', url: 'https://www.gov.uk/bank-holidays', licence: 'Open Government Licence v3.0', capturedOn: '2026-12-15' },
      'us-federal': { name: 'U.S. federal holidays, 5 U.S.C. 6103', url: 'https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/', licence: 'Public domain (U.S. federal law)', capturedOn: '2026-12-15' },
    },
    countries: sorted,
  };
}

function dedupe(list) {
  const seen = new Map();
  for (const [date, name] of list) {
    if (seen.has(date)) {
      if (!seen.get(date).includes(name)) seen.set(date, seen.get(date) + ' / ' + name);
    } else seen.set(date, name);
  }
  return [...seen.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

// ----------------------------------------------------------------- climate
function buildClimate() {
  // Published English weather pages: entity id to path.
  const pages = new Map();
  for (const f of ['data/atlas/cohorts/cohort-003-pages.json', 'data/atlas/cohorts/cohort-004-pages.json']) {
    for (const p of readJson(f).pages) {
      if (p.locale === 'en' && p.family === 'weather.city-month' && p.path && p.path.startsWith('/en/weather/')) pages.set(String(p.entity), p.path);
    }
  }
  // Population from the city entity shards.
  const index = readJson('data/atlas/entities/cities-index.json');
  const population = new Map();
  for (let i = 0; i < index.shards; i += 1) {
    for (const c of readJson('data/atlas/entities/cities/' + String(i).padStart(2, '0') + '.json')) population.set(String(c.id), c);
  }
  const lines = gunzipSync(readFileSync(new URL('data/atlas/sources/climate/normals-cities.jsonl.gz', root))).toString('utf8').split('\n');
  const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
  const continents = new Map(readJson('data/atlas/entities/countries.json').map((c) => [c.iso2, c.continent]));
  const cities = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const r = JSON.parse(line);
    const path = pages.get(String(r.cityId));
    if (!path) continue;
    const ent = population.get(String(r.cityId));
    if (!ent || !Array.isArray(r.months) || r.months.length !== 12) continue;
    if (r.months.some((m) => typeof m.tmean !== 'number' || typeof m.precipMm !== 'number')) continue;
    const station = stationFor(r.cityId);
    const months = withStation(r.months, station);
    cities.push({
      id: String(r.cityId),
      name: ent.name,
      country: r.iso2,
      countryName: countryNames.of(r.iso2),
      continent: continents.get(r.iso2) || null,
      pop: ent.population || 0,
      path,
      t: months.map((m) => Math.round(m.tmean * 10) / 10),
      p: months.map((m) => Math.round(m.precipMm)),
      ...(station ? { stn: station.name, km: station.km } : {}),
    });
  }
  // The largest published cities, capped per country so one country cannot
  // fill the list on population alone.
  cities.sort((a, b) => b.pop - a.pop);
  const perCountry = new Map();
  const kept = [];
  for (const c of cities) {
    const n = perCountry.get(c.country) || 0;
    if (n >= 6) continue;
    perCountry.set(c.country, n + 1);
    kept.push(c);
    if (kept.length >= 320) break;
  }
  const meta = readJson('data/atlas/sources/climate/normals.json');
  const measured = kept.filter((c) => c.stn).length;
  const wmo = loadStations();
  return {
    builtFrom: 'scripts/toolkit/build-data.mjs',
    source: { name: 'NASA POWER climatology', url: 'https://power.larc.nasa.gov/', licence: meta.licence, attribution: meta.attribution, period: meta.period },
    ...(measured ? { stations: { count: measured, name: wmo.source, url: wmo.url, licence: wmo.licence, period: wmo.period } } : {}),
    meaning: 'Monthly mean temperature (C) and monthly precipitation (mm)' + (measured ? '. Cities with stn: measured at that weather station, ' + wmo.period + '. Other cities:' : '') + ' for the model grid cell of each city, averaged over ' + meta.period + '. A climate normal, not a forecast.',
    cities: kept.map(({ pop, ...rest }) => rest),
  };
}

const holidays = buildHolidays();
writeFileSync(new URL('lib/toolkit/data/holidays.json', root), JSON.stringify(holidays) + '\n');
const climate = buildClimate();
writeFileSync(new URL('lib/toolkit/data/climate.json', root), JSON.stringify(climate) + '\n');
console.log('holidays:', Object.keys(holidays.countries).length, 'calendars; climate:', climate.cities.length, 'cities');
