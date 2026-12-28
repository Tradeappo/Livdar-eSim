#!/usr/bin/env node
// Refreshes lib/tools-engine/data/cpi-annual.js: the official yearly consumer
// price indexes behind the Past prices mode of the inflation calculator
// (lib/tools-engine/engines/plan.js, inflation). Every value is downloaded
// from the office that publishes it, with no key, account or payment, and is
// written exactly as published: one value per year, from the first year the
// office publishes to the last full year it has published.
//
// Usage: node scripts/tools-engine/cpi-annual.mjs [--check] [--only id,id]
//   --check  downloads everything and lists what would change, writes nothing.
//   --only   downloads only the series named (ids of SERIES below) and keeps
//            every other series as stored, for a source that is down or over
//            its daily limit (the BLS API without a key has one).
// Behind an HTTPS proxy, Node needs NODE_USE_ENV_PROXY=1 (Node 22.21 or later).
//
// Yearly update: from March, when every office has published the yearly
// average of the year that ended (for 2025, Eurostat's annual HICP data were
// updated on 6 February 2026 and INSEE's series on 27 February 2026), run it
// with --check, read the differences, run it again without --check, then run
// tests/tools-engine-features-l-2026-12.test.mjs.
// The default "To year" of the calculator follows the module (the last year
// every index has). An office that moves its index to a new base year changes
// every value of that series: the script stops and says so; the base is then
// updated in SERIES below and in the index names of the page (`terms`) by hand.
// About 24 requests a run (BLS answers 10 years per request).

import { writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { inflateRawSync } from 'node:zlib';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'lib/tools-engine/data/cpi-annual.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LAST_FULL_YEAR = new Date().getUTCFullYear() - 1;

async function get(url, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${url} answered ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(2000 * i);
    }
  }
}
const text = async (url, enc = 'utf-8') => new TextDecoder(enc).decode(await get(url));
const num = (s) => Number(String(s).trim().replace(',', '.'));

// U.S. Bureau of Labor Statistics, public API v2 without a key: 10 years per
// request; period M13 is the annual average. The API sometimes answers
// REQUEST_NOT_PROCESSED under load: it is asked again after a pause.
async function bls() {
  const out = {};
  for (let start = 1913; start <= LAST_FULL_YEAR; start += 10) {
    const end = Math.min(start + 9, LAST_FULL_YEAR);
    const url = `https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0?startyear=${start}&endyear=${end}&annualaverage=true`;
    for (let i = 1; ; i++) {
      const j = JSON.parse(await text(url));
      if (j.status === 'REQUEST_SUCCEEDED') {
        for (const d of j.Results.series[0].data) if (d.period === 'M13') out[Number(d.year)] = num(d.value);
        break;
      }
      if (i >= 6) throw new Error(`BLS: ${j.status} ${(j.message || []).join(' ')}`);
      await sleep(4000 * i);
    }
  }
  return out;
}

// Eurostat dissemination API, JSON-stat 2.0: prc_hicp_aind, all-items HICP,
// annual average index, one request for every geo.
async function eurostat() {
  const geos = ['EA', 'DE', 'FR', 'ES', 'IT', 'PT'];
  const url = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_aind?format=JSON&lang=EN&coicop=CP00&unit=INX_A_AVG&' + geos.map((g) => `geo=${g}`).join('&');
  const j = JSON.parse(await text(url));
  const at = (dim) => Object.fromEntries(Object.entries(j.dimension[dim].category.index).map(([code, i]) => [i, code]));
  const codes = Object.fromEntries(j.id.map((d) => [d, at(d)]));
  const out = Object.fromEntries(geos.map((g) => [g, {}]));
  for (const [flat, v] of Object.entries(j.value)) {
    let rest = Number(flat); const pos = {};
    for (let k = j.id.length - 1; k >= 0; k--) { pos[j.id[k]] = rest % j.size[k]; rest = Math.floor(rest / j.size[k]); }
    if (codes.unit[pos.unit] !== 'INX_A_AVG' || codes.coicop[pos.coicop] !== 'CP00') continue;
    out[codes.geo[pos.geo]][Number(codes.time[pos.time])] = v;
  }
  return out;
}

// A minimal reader for one member of a ZIP file (an XLSX workbook).
function unzip(buf, name) {
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error('not a ZIP file');
  let p = buf.readUInt32LE(eocd + 16);
  const count = buf.readUInt16LE(eocd + 10);
  for (let n = 0; n < count; n++) {
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const skip = nameLen + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    if (buf.toString('utf8', p + 46, p + 46 + nameLen) === name) {
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const data = buf.subarray(start, start + size);
      return (method === 8 ? inflateRawSync(data) : data).toString('utf8');
    }
    p += 46 + skip;
  }
  throw new Error(`${name} not in the workbook`);
}
const xmlText = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

// The rows of one sheet of an XLSX workbook, as { column letter: text }.
function sheetRows(buf, sheetName) {
  const strings = [...unzip(buf, 'xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => xmlText(m[1]));
  const wb = unzip(buf, 'xl/workbook.xml');
  const rid = (wb.match(new RegExp(`<sheet [^>]*name="${sheetName}"[^>]*r:id="([^"]+)"`)) || [])[1];
  const rels = unzip(buf, 'xl/_rels/workbook.xml.rels');
  const target = (rels.match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`)) || [])[1];
  if (!target) throw new Error(`sheet ${sheetName} not found`);
  const xml = unzip(buf, 'xl/' + target.replace(/^\/?xl\//, ''));
  return [...xml.matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)].map((r) => {
    const row = {};
    for (const c of r[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const v = ((c[3] || '').match(/<v>([\s\S]*?)<\/v>/) || [])[1];
      row[c[1]] = v === undefined ? '' : /t="s"/.test(c[2]) ? strings[Number(v)] : xmlText(v);
    }
    return row;
  });
}

// Statistisches Bundesamt: the long series (Statistischer Bericht, sheet
// csv-611xx-01, one decimal), then the latest years from the table on its
// page. Where both have a year they must agree.
const DESTATIS_XLSX = 'https://www.destatis.de/DE/Themen/Wirtschaft/Preise/Verbraucherpreisindex/Publikationen/Downloads-Verbraucherpreise/statistischer-bericht-verbraucherpreisindex-lange-reihen-5611103.xlsx?__blob=publicationFile&v=29';
const DESTATIS_TABLE = 'https://www.destatis.de/DE/Themen/Wirtschaft/Preise/Verbraucherpreisindex/Tabellen/Verbraucherpreise-12Kategorien.html';
async function destatis(stored) {
  const out = {};
  try {
    for (const r of sheetRows(await get(DESTATIS_XLSX), 'csv-611xx-01')) {
      if (r.B !== 'Deutschland' || r.C !== 'Verbraucherpreisindex' || r.D !== 'Verbraucherpreisindex' || !/^\d{4}$/.test(r.F || '') || r.G === '-') continue;
      if (r.E !== '2020=100') throw new Error(`Destatis long series now has base ${r.E}`);
      out[Number(r.F)] = Math.round(num(r.G) * 10) / 10;
    }
  } catch (e) {
    if (/base/.test(e.message) || !stored) throw e;
    console.warn(`Destatis long series not read (${e.message}); earlier years kept as stored`);
    Object.assign(out, stored);
  }
  const html = await text(DESTATIS_TABLE);
  const cells = (row) => [...row.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((m) => xmlText(m[1]).replace(/\s+/g, ' ').trim());
  const table = [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map((m) => m[0])
    .find((t) => /Verbraucherpreisindex f(ü|&uuml;)r Deutschland\s*2020=100/.test(xmlText((t.match(/<caption[\s\S]*?<\/caption>/) || [''])[0])) && cells((t.match(/<tr[\s\S]*?<\/tr>/) || [''])[0])[0] === 'Jahr');
  if (!table) throw new Error('Destatis yearly table (2020=100) not found: base changed or page moved');
  for (const row of table.match(/<tr[\s\S]*?<\/tr>/g)) {
    const [y, v] = cells(row);
    if (!/^\d{4}$/.test(y || '')) continue;
    if (out[y] !== undefined && out[y] !== num(v)) throw new Error(`Destatis ${y}: ${out[y]} in the long series, ${v} in the table`);
    out[Number(y)] = num(v);
  }
  return out;
}

// INSEE, BDM SDMX service: annual index, base 2025, all households, France.
async function insee() {
  const xml = await text('https://bdm.insee.fr/series/sdmx/data/SERIES_BDM/011814639');
  const base = (xml.match(/TITLE_EN="[^"]*Base (\d{4})/) || [])[1];
  if (base !== '2025') throw new Error(`INSEE series now has base ${base}`);
  const out = {};
  for (const m of xml.matchAll(/<Obs TIME_PERIOD="(\d{4})" OBS_VALUE="([\d.]+)"/g)) out[Number(m[1])] = num(m[2]);
  return out;
}

// INE, Tempus3 web service: general index, annual average, base 2025.
async function ine() {
  const j = JSON.parse(await text('https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/IPC318623?nult=100'));
  if (!/Media anual/i.test(j.Nombre || '')) throw new Error('INE series IPC318623 is no longer the annual average');
  return Object.fromEntries(j.Data.filter((d) => !d.Secreto && d.Valor !== null).map((d) => [Number(d.Anyo), d.Valor]));
}

// Office for National Statistics, time series CSV (the year rows only).
async function ons(cdid) {
  const csv = await text(`https://www.ons.gov.uk/generator?format=csv&uri=/economy/inflationandpriceindices/timeseries/${cdid}/mm23`);
  if (!/2015=100/.test(csv.split('\n')[0])) throw new Error(`ONS ${cdid} no longer 2015=100`);
  const out = {};
  for (const m of csv.matchAll(/^"(\d{4})","([\d.]+)"/gm)) out[Number(m[1])] = num(m[2]);
  return out;
}

// Statistics Poland: yearly indices since 1950, previous year = 100 (CSV in
// windows-1250, decimal comma); the chain of the calculator starts in 1949,
// the base of the 1950 index.
async function gus() {
  const csv = await text('https://stat.gov.pl/download/gfx/portalinformacyjny/pl/defaultstronaopisowa/5239/1/1/rocznewskaznikicentowarowiuslugkonsumpcyjnychod1950roku_2.csv', 'windows-1250');
  const out = {};
  for (const line of csv.split(/\r?\n/)) {
    const c = line.split(';');
    if (c[0] !== 'Wskaźnik cen towarów i usług konsumpcyjnych' || c[1] !== 'Polska' || !/^\d{4}$/.test(c[3] || '')) continue;
    out[Number(c[3])] = num(c[4]);
  }
  return out;
}

// Statistics Bureau of Japan, on e-Stat: 2025-base long-term series, annual
// averages, middle classes 1970 to the latest year (CSV in Shift_JIS); the
// column of item code 0001 is All items.
const ESTAT_LIST = 'https://www.e-stat.go.jp/stat-search/files?tstat=000001243876&toukei=00200573&cycle=0&tclass1=000001243880&tclass2=000001243881&tclass3=000001243883&tclass4=000001243890&layout=datalist&page=1&tclass5val=0';
async function estat() {
  const list = await text(ESTAT_LIST);
  const at = list.indexOf('中分類指数（1970年～最新年）');
  const id = (at < 0 ? null : list.slice(at).match(/file-download\?statInfId=(\d+)&(?:amp;)?fileKind=1/)?.[1]) || '000040482829';
  const csv = await text(`https://www.e-stat.go.jp/stat-search/file-download?statInfId=${id}&fileKind=1`, 'shift_jis');
  const rows = csv.split(/\r?\n/).map((l) => l.split(','));
  const codes = rows.find((r) => /Group\/Item code/.test(r[0] || ''));
  if (!codes || codes[1] !== '0001' || !/^All items$/.test((rows.find((r) => r[0] === 'Group/Item') || [])[1] || '')) throw new Error('e-Stat: All items is not the first column');
  const out = {};
  for (const r of rows) if (/^\d{4}\s*$/.test(r[0] || '') && r[1]) out[Number(r[0])] = num(r[1]);
  return out;
}

// World Bank API v2 (no key), World Development Indicators, indicator
// FP.CPI.TOTL: the national consumer price index of each country as the
// International Monetary Fund collects it (International Financial
// Statistics), yearly, rebased by the World Bank to 2010 = 100; one request
// for the four countries. Used where the national office cannot be read
// without a key or a bot check (December 2026: IBGE and BPS behind bot
// checks, KOSIS and the Bank of Korea with a key, MOSPI with derived values
// only), and where the OECD prices API answers but its terms page refused
// reading and the IMF asks for permission for commercial reuse. The script
// stops when the indicator's own metadata no longer labels it CC BY 4.0 or
// its base changes.
const WB_SERIES = 'https://api.worldbank.org/v2/sources/2/series/FP.CPI.TOTL/metadata?format=json';
const WB_DATA = 'https://api.worldbank.org/v2/country/BRA;IND;IDN;KOR/indicator/FP.CPI.TOTL?format=json&per_page=1000&source=2';
async function worldBank(cache) {
  const meta = JSON.parse(await text(WB_SERIES));
  const field = (id) => (meta.source?.[0]?.concept?.[0]?.variable?.[0]?.metatype || []).find((m) => m.id === id)?.value;
  if (field('License_Type') !== 'CC BY-4.0') throw new Error(`World Bank FP.CPI.TOTL licence is now ${field('License_Type')}`);
  if (!/\(2010 = 100\)/.test(field('IndicatorName') || '')) throw new Error(`World Bank FP.CPI.TOTL is now ${field('IndicatorName')}`);
  const [page, rows] = JSON.parse(await text(WB_DATA));
  if (page.pages !== 1) throw new Error('World Bank FP.CPI.TOTL answered more than one page');
  cache.wbUpdated = page.lastupdated;
  const out = {};
  for (const r of rows) if (r.value !== null) (out[r.countryiso3code] ||= {})[Number(r.date)] = r.value;
  return out;
}
const WB = {
  office: 'World Bank, from the International Monetary Fund (IMF)',
  base: '2010=100', kind: 'level', digits: 6,
  url: 'https://data.worldbank.org/indicator/FP.CPI.TOTL',
  licence: 'World Bank Terms of Use for Datasets: Creative Commons Attribution 4.0 (CC BY 4.0); the indicator metadata labels FP.CPI.TOTL License_Type CC BY-4.0',
  updated: (c) => c.wbUpdated,
};
const wbSeries = (id, iso3, country, currency, from) => ({
  id, ...WB, from, currency, code: `FP.CPI.TOTL ${iso3}`,
  dataset: `World Development Indicators, Consumer price index (2010 = 100), FP.CPI.TOTL, annual: the national consumer price index from the IMF International Financial Statistics, ${country}`,
  read: async (c) => (c.wb ||= await worldBank(c))[iso3],
});

// The series of the calculator, in the order of its index list. `base` of a
// series with a base year: the script checks that year is 100.
export const SERIES = [
  { id: 'usCpiU', office: 'U.S. Bureau of Labor Statistics (BLS)', dataset: 'CPI for All Urban Consumers (CPI-U), U.S. city average, all items, not seasonally adjusted, annual average', code: 'CUUR0000SA0', base: '1982-84=100', currency: 'USD', kind: 'level', url: 'https://www.bls.gov/cpi/', licence: 'work of the US Government, not protected by copyright (17 U.S.C. 105)', read: async () => bls() },
  // Brazil from 1995, the first full year of the real (Lei 9.069/1995, art. 1: the unit since 1 July 1994).
  wbSeries('brCpi', 'BRA', 'Brazil', 'BRL', 1995),
  { id: 'eaHicp', office: 'Eurostat', dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, euro area (changing composition)', code: 'prc_hicp_aind CP00 EA', base: '2015=100', currency: 'EUR', kind: 'level', url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en', licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged', read: async (c) => (c.eurostat ||= await eurostat()).EA },
  { id: 'frIpc', office: 'INSEE', dataset: 'Indice annuel des prix à la consommation, base 2025, ensemble des ménages, France, ensemble', code: 'IDBANK 011814639', base: '2025=100', currency: 'EUR', kind: 'level', url: 'https://www.insee.fr/fr/statistiques/serie/011814639', licence: 'Licence Ouverte / Open Licence 2.0 (Etalab): free reuse, commercial included, with the source "Insee" and the update date', read: async () => insee() },
  { id: 'frHicp', office: 'Eurostat', dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, France', code: 'prc_hicp_aind CP00 FR', base: '2015=100', currency: 'EUR', kind: 'level', url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en', licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged', read: async (c) => (c.eurostat ||= await eurostat()).FR },
  { id: 'deVpi', office: 'Statistisches Bundesamt (Destatis)', dataset: 'Verbraucherpreisindex für Deutschland, Jahresdurchschnitt (Statistischer Bericht Verbraucherpreisindex, Lange Reihen ab 1948; latest years from the table Verbraucherpreisindex und Inflationsrate)', code: 'Statistischer Bericht 5611103, sheet csv-611xx-01', base: '2020=100', currency: 'EUR', kind: 'level', url: 'https://www.destatis.de/DE/Themen/Wirtschaft/Preise/Verbraucherpreisindex/_inhalt.html', licence: 'Destatis copyright notice: reproduction and distribution, also in part, permitted with the source named', read: async (c, stored) => destatis(stored) },
  { id: 'deHicp', office: 'Eurostat', dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, Germany', code: 'prc_hicp_aind CP00 DE', base: '2015=100', currency: 'EUR', kind: 'level', url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en', licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged', read: async (c) => (c.eurostat ||= await eurostat()).DE },
  wbSeries('inCpi', 'IND', 'India', 'INR'),
  // Indonesia from 1966, the first full year of the present rupiah (Penetapan Presiden 27/1965 of 13 December 1965: 1 new rupiah = 1,000 old).
  wbSeries('idCpi', 'IDN', 'Indonesia', 'IDR', 1966),
  { id: 'itHicp', office: 'Eurostat', dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, Italy', code: 'prc_hicp_aind CP00 IT', base: '2015=100', currency: 'EUR', kind: 'level', url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en', licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged', read: async (c) => (c.eurostat ||= await eurostat()).IT },
  { id: 'jpCpi', office: 'Statistics Bureau of Japan (e-Stat)', dataset: '2025-base Consumer Price Index, long-term series, annual average, Japan, All items', code: 'item code 0001', base: '2025=100', currency: 'JPY', kind: 'level', url: 'https://www.stat.go.jp/data/cpi/1.html', licence: 'e-Stat terms of use (Government of Japan Standard Terms of Use 2.0, compatible with CC BY 4.0): commercial use permitted; numerical data not subject to copyright', read: async () => estat() },
  { id: 'plCpi', office: 'Statistics Poland (GUS)', dataset: 'Annual price indices of consumer goods and services since 1950, previous year = 100', code: 'Wskaźnik cen towarów i usług konsumpcyjnych, Polska', base: 'previous year=100', currency: 'PLN', kind: 'yoy', url: 'https://stat.gov.pl/obszary-tematyczne/ceny-handel/wskazniki-cen/wskazniki-cen-towarow-i-uslug-konsumpcyjnych-pot-inflacja-/roczne-wskazniki-cen-towarow-i-uslug-konsumpcyjnych/', licence: 'stat.gov.pl content under Creative Commons Attribution 4.0 International (CC BY 4.0)', read: async () => gus() },
  { id: 'ptHicp', office: 'Eurostat', dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, Portugal', code: 'prc_hicp_aind CP00 PT', base: '2015=100', currency: 'EUR', kind: 'level', url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en', licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged', read: async (c) => (c.eurostat ||= await eurostat()).PT },
  // South Korea from 1963, the first full year of the won (currency reform of 10 June 1962: 1 won = 10 hwan).
  wbSeries('krCpi', 'KOR', 'South Korea', 'KRW', 1963),
  { id: 'esIpc', office: 'Instituto Nacional de Estadística (INE)', dataset: 'Índice de Precios de Consumo, base 2025, índice general nacional, media anual', code: 'IPC318623 (table 76144)', base: '2025=100', currency: 'EUR', kind: 'level', url: 'https://www.ine.es/jaxiT3/Tabla.htm?t=76144', licence: 'INE legal notice: reuse of INE information, commercial or not, authorised with the source cited', read: async () => ine() },
  { id: 'esHicp', office: 'Eurostat', dataset: 'HICP annual data (prc_hicp_aind), all-items HICP, annual average index, Spain', code: 'prc_hicp_aind CP00 ES', base: '2015=100', currency: 'EUR', kind: 'level', url: 'https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_aind/default/table?lang=en', licence: 'Eurostat copyright notice: reuse for commercial or non-commercial purposes authorised, source acknowledged', read: async (c) => (c.eurostat ||= await eurostat()).ES },
  { id: 'ukCpi', office: 'Office for National Statistics (ONS)', dataset: 'CPI index 00: all items, annual average (MM23)', code: 'D7BT', base: '2015=100', currency: 'GBP', kind: 'level', url: 'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7bt/mm23', licence: 'Open Government Licence v3.0', read: async () => ons('d7bt') },
  { id: 'ukCpih', office: 'Office for National Statistics (ONS)', dataset: 'CPIH index 00: all items, annual average (MM23)', code: 'L522', base: '2015=100', currency: 'GBP', kind: 'level', url: 'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/l522/mm23', licence: 'Open Government Licence v3.0', read: async () => ons('l522') },
];

// One series as stored: the years it covers and one value per year. A 'yoy'
// series covers the year before its first value (the start of the chain).
export function toSeries(meta, byYear, lastFull = LAST_FULL_YEAR) {
  const years = Object.keys(byYear).map(Number).filter((y) => y <= lastFull && !(y < meta.from)).sort((a, b) => a - b);
  if (!years.length) throw new Error(`${meta.id}: no values`);
  for (let i = 1; i < years.length; i++) if (years[i] !== years[i - 1] + 1) throw new Error(`${meta.id}: ${years[i - 1] + 1} missing`);
  const values = years.map((y) => byYear[y]);
  if (values.some((v) => !Number.isFinite(v) || v <= 0)) throw new Error(`${meta.id}: a value is not a positive number`);
  const baseYear = (meta.base.match(/^(\d{4})=100$/) || [])[1];
  // A series the World Bank rebased can read 99.9999999999999 in its base year.
  if (baseYear && !(Math.abs(byYear[baseYear] - 100) < 1e-9)) throw new Error(`${meta.id}: ${baseYear} is ${byYear[baseYear]}, not 100: the office changed the base`);
  const { read, from, updated, ...rest } = meta;
  return { ...rest, first: meta.kind === 'yoy' ? years[0] - 1 : years[0], last: years[years.length - 1], values };
}

const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
export function render(series, date) {
  const body = series.map((s) => [
    `    ${s.id}: {`,
    `      office: ${q(s.office)},`,
    `      dataset: ${q(s.dataset)},`,
    `      code: ${q(s.code)}, base: ${q(s.base)}, currency: ${q(s.currency)}, kind: ${q(s.kind)},`,
    `      url: ${q(s.url)},`,
    `      licence: ${q(s.licence)},`,
    ...(s.retrieved ? [`      retrieved: ${q(s.retrieved)},`] : []),
    ...(s.updated ? [`      updated: ${q(s.updated)},`] : []),
    ...(s.digits ? [`      digits: ${s.digits},`] : []),
    `      first: ${s.first}, last: ${s.last},`,
    `      values: [${s.values.join(', ')}],`,
    '    },',
  ].join('\n')).join('\n');
  return `// Official yearly consumer price indexes for the Past prices mode of the
// inflation calculator (lib/tools-engine/engines/plan.js, inflation). The
// tool definition carries this module as its snapshot, so it loads only on
// that tool's pages. Downloaded on ${date} by scripts/tools-engine/cpi-annual.mjs
// (no key, account or payment); do not edit by hand, run the script.
//
// Each series names its office, dataset, series code, base, currency, page
// and licence, the years it covers (first, last) and one value per year,
// exactly as published:
// - kind 'level': the yearly average index, values[0] for the year first;
// - kind 'yoy': the yearly average against the year before (previous year =
//   100), as Statistics Poland publishes it; values[0] is for the year after
//   first, and the engine chains the values from first.
// A series downloaded on its own (--only) names its date (retrieved). A
// series from the World Bank also gives the date the World Bank last updated
// the indicator (updated) and the significant digits the page shows of its
// index (digits); the ratio uses the values as published.
// Yearly update: see the header of the script.
export const CPI_ANNUAL = {
  downloaded: '${date}',
  series: {
${body}
  },
};
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const stored = existsSync(OUT) ? (await import(pathToFileURL(OUT).href)).CPI_ANNUAL : null;
  const storedByYear = (id) => {
    const s = stored?.series?.[id];
    if (!s) return null;
    const start = s.kind === 'yoy' ? s.first + 1 : s.first;
    return Object.fromEntries(s.values.map((v, i) => [start + i, v]));
  };
  const date = new Date().toISOString().slice(0, 10);
  // --only id,id: download those series and keep every other one as stored;
  // a series downloaded this way names its own date (retrieved), and the
  // module keeps the date of the last full run (downloaded).
  const onlyAt = process.argv.indexOf('--only');
  const only = onlyAt > 0 ? process.argv[onlyAt + 1].split(',') : null;
  if (only) for (const id of only) if (!SERIES.some((m) => m.id === id)) throw new Error(`--only: no series ${id}`);
  const cache = {};
  const series = [];
  for (const meta of SERIES) {
    const keep = only && !only.includes(meta.id);
    if (keep && !stored?.series?.[meta.id]) throw new Error(`${meta.id} is not stored yet: include it in --only`);
    const s = keep
      ? { ...toSeries(meta, storedByYear(meta.id)), ...Object.fromEntries(['updated', 'retrieved'].filter((k) => stored.series[meta.id][k]).map((k) => [k, stored.series[meta.id][k]])) }
      : { ...toSeries(meta, await meta.read(cache, storedByYear(meta.id))), ...(meta.updated ? { updated: meta.updated(cache) } : {}), ...(only ? { retrieved: date } : {}) };
    series.push(s);
    console.log(`${meta.id}: ${s.first} to ${s.last}${keep ? ' (kept as stored)' : ''}`);
  }
  if (process.argv.includes('--check')) {
    let changes = 0;
    for (const s of series) {
      const old = storedByYear(s.id) || {};
      const now = Object.fromEntries(s.values.map((v, i) => [(s.kind === 'yoy' ? s.first + 1 : s.first) + i, v]));
      for (const y of new Set([...Object.keys(old), ...Object.keys(now)])) {
        if (old[y] !== now[y]) { changes++; console.log(`  ${s.id} ${y}: ${old[y] ?? 'none'} -> ${now[y] ?? 'none'}`); }
      }
    }
    console.log(changes ? `${changes} values would change` : 'cpi-annual.js is current');
    process.exit(0);
  }
  writeFileSync(OUT, render(series, only ? stored.downloaded : date));
  console.log(`written ${OUT}`);
}
