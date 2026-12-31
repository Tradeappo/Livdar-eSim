// The World Bank price level of every country, by one rule.
//
//   node scripts/atlas/ingest/worldbank-price-level.mjs           report
//   node scripts/atlas/ingest/worldbank-price-level.mjs --write   fetch and store the capture
//
// The price level is the PPP conversion factor over the official exchange rate, United
// States = 1. The two series are published separately, and the first version of this source
// divided the latest value of each. That put 2025 prices over a 2022 exchange rate for
// Sudan and made it the most expensive country in the world (2.15), and it divided euros by
// leva for Bulgaria. So the capture keeps both series by year, together with the two GDP
// series of the same provider, and priceLevels() decides country by country:
//
//   same year     both series have a value for the same year, and that year is the figure's
//   age           the year is at most MAX_AGE years before the newest year of the capture
//   currency      GDP in dollars over GDP in PPP dollars is the same ratio by another road,
//                 worked out by the World Bank with its own conversion factor. More than
//                 TOLERANCE apart means two currencies or an official rate nobody trades at.
//                 A change to the euro is put right with the official conversion rate, and
//                 then has to pass the same test
//   break         less than MAX_STEP times up or down on the year before
//   range         the range of the quality gate (lib/atlas/sources/quality.js)
//
// A country that fails has no figure, and the reason is kept with it.
import { readFileSync, writeFileSync } from 'node:fs';
import { RANGES } from '../../../lib/atlas/sources/quality.js';

const ROOT = new URL('../../../', import.meta.url);
export const CAPTURE = 'data/atlas/sources/cost-of-living/worldbank-price-level-series.json';
export const API = 'https://api.worldbank.org/v2/country/all/indicator/';
export const SERIES = { ppp: 'PA.NUS.PPP', rate: 'PA.NUS.FCRF', gdpUsd: 'NY.GDP.MKTP.CD', gdpPpp: 'NY.GDP.MKTP.PP.CD' };
export const MAX_AGE = 2;
export const TOLERANCE = 0.1;
export const MAX_STEP = 1.35;
// Official and irrevocable: Council Regulation (EC) 2866/98 and its amendments. Needed only
// while the provider has one series in euros and the other still in the old currency.
export const EURO_CONVERSION = { BGR: { factor: 1.95583, currency: 'leva' } };
export const REASONS = ['no-common-year', 'too-old', 'currency', 'break', 'range'];

const round = (x) => Math.round(x * 10000) / 10000;
const apart = (a, b) => Math.max(a / b, b / a) - 1;

/** One country: `{ value, year, derivation }`, or `{ reason, detail }` when no figure is safe. */
export function priceLevel(iso3, rows, newest) {
  const ratio = (y) => (rows[y]?.ppp && rows[y]?.rate ? rows[y].ppp / rows[y].rate : null);
  const years = Object.keys(rows).map(Number).filter((y) => ratio(y)).sort((a, b) => a - b);
  if (!years.length) return { reason: 'no-common-year', detail: 'no year with both a PPP factor and an exchange rate' };
  const year = years.at(-1);
  if (year < newest - MAX_AGE) return { reason: 'too-old', detail: 'the last year with both series is ' + year, year };
  const check = (y) => (rows[y]?.gdpUsd && rows[y]?.gdpPpp ? rows[y].gdpUsd / rows[y].gdpPpp : null);
  const expected = check(year);
  let factor = 1;
  const agrees = (f) => expected && apart(ratio(year) * f, expected) <= TOLERANCE;
  if (!agrees(1)) {
    const euro = EURO_CONVERSION[iso3];
    if (euro && agrees(euro.factor)) factor = euro.factor;
    else return { reason: 'currency', detail: 'price level ' + round(ratio(year)) + ' against ' + (expected ? round(expected) : 'nothing') + ' from GDP, ' + year, year };
  }
  const value = round(ratio(year) * factor);
  const before = ratio(year - 1);
  if (before && Math.max(ratio(year) / before, before / ratio(year)) > MAX_STEP) return { reason: 'break', detail: round(before * factor) + ' in ' + (year - 1) + ', ' + value + ' in ' + year, year };
  const range = RANGES['ratio-us-1'];
  if (value < range.min || value > range.max) return { reason: 'range', detail: String(value), year };
  const base = 'PPP conversion factor divided by the official exchange rate, both from the World Bank, for ' + year;
  return {
    value, year,
    derivation: factor === 1 ? base : base + '. The first is in euros and the second in ' + EURO_CONVERSION[iso3].currency + ', so the ratio is multiplied by the fixed conversion rate of ' + factor + ' per euro',
  };
}

/** Every country of a capture: the figures, and the ones without, with the reason. */
export function priceLevels(capture) {
  const newest = Math.max(...Object.values(capture.countries).flatMap((c) => Object.keys(c.years).filter((y) => c.years[y].ppp && c.years[y].rate).map(Number)));
  const values = {}; const excluded = {};
  for (const [iso3, c] of Object.entries(capture.countries)) {
    const r = priceLevel(iso3, c.years, newest);
    (r.reason ? excluded : values)[iso3] = r;
  }
  return { newest, values, excluded };
}

export async function fetchCapture({ from, to, fetchJson, known }) {
  const countries = {};
  let updated = null;
  for (const [key, id] of Object.entries(SERIES)) {
    const [meta, rows] = await fetchJson(API + id + '?format=json&per_page=5000&date=' + from + ':' + to);
    if (meta.pages !== 1) throw new Error(id + ': the answer has more than one page');
    updated = meta.lastupdated;
    for (const r of rows) {
      const iso3 = r.countryiso3code;
      if (r.value == null || !known(iso3)) continue;
      ((countries[iso3] ||= { name: r.country.value, years: {} }).years[r.date] ||= {})[key] = r.value;
    }
  }
  return {
    capturedOn: new Date().toISOString().slice(0, 10),
    provider: 'World Bank', providerUpdated: updated,
    dataset: Object.values(SERIES).join(', '),
    endpoint: API + '{indicator}?format=json&date=' + from + ':' + to,
    unitMeaning: 'ppp and rate: local currency per international dollar and per US dollar. gdpUsd and gdpPpp: current US dollars and current international dollars.',
    licence: 'CC BY 4.0',
    attribution: 'World Bank, International Comparison Program, CC BY 4.0',
    caveat: 'This is a whole economy price level, not a consumption basket, and it is a weaker measure than the Eurostat index. It is worked out at the official exchange rate.',
    countries: Object.fromEntries(Object.entries(countries).sort(([a], [b]) => a.localeCompare(b))),
  };
}

async function main() {
  let capture;
  if (process.argv.includes('--write')) {
    const { ISO3_TO_ISO2 } = await import('./cost-of-living.mjs');
    const to = new Date().getUTCFullYear();
    capture = await fetchCapture({
      from: to - 8, to, known: (iso3) => Boolean(ISO3_TO_ISO2[iso3]),
      fetchJson: async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); },
    });
    writeFileSync(new URL(CAPTURE, ROOT), JSON.stringify(capture).replace(/("[A-Z]{3}":\{"name")/g, '\n$1') + '\n');
  } else capture = JSON.parse(readFileSync(new URL(CAPTURE, ROOT), 'utf8'));
  const r = priceLevels(capture);
  const years = {};
  for (const v of Object.values(r.values)) years[v.year] = (years[v.year] || 0) + 1;
  console.log(JSON.stringify({ capturedOn: capture.capturedOn, checked: Object.keys(capture.countries).length, withFigure: Object.keys(r.values).length, years, excluded: r.excluded }, null, 1));
}

// Not awaited: cost-of-living.mjs imports this file, and it is needed here for its country codes.
if (import.meta.url === 'file://' + process.argv[1]) main();
