// Build the climate pilot: the same published URLs, rewritten on station normals.
//
// Usage: node scripts/atlas/climate-pilot/build.mjs --out <dir>
// Writes <dir>/after/pages/<path>/model.json and the current page in <dir>/before.
// It publishes nothing: no R2 write, no manifest change.
//
// WHY STATIONS. A grid cell of about fifty kilometres is an area mean. A station in or
// near the city describes the city itself, and the page can name it.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pages as cohortPages, hreflangMapFor, alternatePathsFor } from '../../../lib/atlas/serve-pages.js';
import { atlasSchema } from '../../../lib/atlas/schema.js';
import { loadNormals } from '../../../lib/atlas/climate-store.js';
import { COPY } from './copy.mjs';

const data = JSON.parse(readFileSync(new URL('./stations.json', import.meta.url), 'utf8'));
const TAG = { en: 'en-GB', es: 'es-ES', pt: 'pt-BR' };
const rad = (d) => (d * Math.PI) / 180;

export const num = (v, l, dec) => new Intl.NumberFormat(TAG[l], { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v);

/** Hours between sunrise and sunset on the 15th of a month, refraction included. */
export function daylight(lat, month) {
  const day = Math.round((month - 1) * 30.4375 + 15);
  const decl = rad(23.44) * Math.sin((2 * Math.PI * (day - 80.5)) / 365.25);
  const c = (Math.sin(rad(-0.833)) - Math.sin(rad(lat)) * Math.sin(decl)) / (Math.cos(rad(lat)) * Math.cos(decl));
  return (2 * Math.acos(Math.max(-1, Math.min(1, c))) * 12) / Math.PI;
}

export function km(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const UI = {
  en: {
    facts: ['Warmest month', 'Coolest month', 'Wettest month', 'Rain in a year'],
    head: ['Month', 'Average °C', 'Rain', 'Daylight'], temp: 'Average temperature (°C)', rain: 'Rainfall (mm)',
    caption: (c) => `${c} in numbers`, note: 'Measured at a weather station, 1991 to 2020.',
    method: (s, d, h) => `Temperature and rain are 1991 to 2020 averages from ${s} weather station (${h} m above sea level, ${d} km from the city centre). Daylight is calculated from latitude.`,
    credit: 'Based on station normals from the Japan Meteorological Agency (Tokyo Climate Center), compiled from NOAA GHCN-Monthly and national weather services.',
    methodH: 'Where the figures come from', alt: (c, x) => `${x}, ${c}, by month. Values are in the table below.`,
  },
  es: {
    facts: ['Mes más cálido', 'Mes más fresco', 'Mes más lluvioso', 'Lluvia al año'],
    head: ['Mes', 'Media °C', 'Lluvia', 'Horas de luz'], temp: 'Temperatura media (°C)', rain: 'Lluvia (mm)',
    caption: (c) => `${c} en cifras`, note: 'Medido en una estación meteorológica, 1991-2020.',
    method: (s, d, h) => `Temperatura y lluvia son medias de 1991-2020 de la estación ${s} (${h} m de altitud, a ${d} km del centro). Las horas de luz se calculan a partir de la latitud.`,
    credit: 'Elaborado con las normales por estación de la Agencia Meteorológica de Japón (Tokyo Climate Center), reunidas de NOAA GHCN-Monthly y los servicios meteorológicos nacionales.',
    methodH: 'De dónde salen los datos', alt: (c, x) => `${x} en ${c}, por mes. Los valores están en la tabla de abajo.`,
  },
  pt: {
    facts: ['Mês mais quente', 'Mês mais fresco', 'Mês mais chuvoso', 'Chuva no ano'],
    head: ['Mês', 'Média °C', 'Chuva', 'Horas de luz'], temp: 'Temperatura média (°C)', rain: 'Chuva (mm)',
    caption: (c) => `${c} em números`, note: 'Medido em estação meteorológica, 1991-2020.',
    method: (s, d, h) => `Temperatura e chuva são médias de 1991-2020 da estação ${s} (${h} m de altitude, a ${d} km do centro). As horas de luz são calculadas pela latitude.`,
    credit: 'Elaborado com as normais por estação da Agência Meteorológica do Japão (Tokyo Climate Center), reunidas do NOAA GHCN-Monthly e dos serviços meteorológicos nacionais.',
    methodH: 'De onde vêm os dados', alt: (c, x) => `${x} em ${c}, por mês. Os valores estão na tabela abaixo.`,
  },
};

const monthNames = (l, style) => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(TAG[l], { month: style, timeZone: 'UTC' }).format(new Date(Date.UTC(2001, i, 15))).replace('.', ''));

/** The copy helpers for one station. Months are 1-12. */
export function helpers(st) {
  const l = st.locale;
  const total = st.precipMm.reduce((a, b) => a + b, 0);
  const sum = (ms) => ms.reduce((a, m) => a + st.precipMm[m - 1], 0);
  return {
    T: (m) => num(st.tmean[m - 1], l, 1),
    R: (m) => num(st.precipMm[m - 1], l, 0),
    SUM: (ms) => num(sum(ms), l, 0),
    SHARE: (ms) => num((100 * sum(ms)) / total, l, 0),
    YEAR: num(total, l, 0),
    D: (m) => num(daylight(st.lat, m), l, 0),
  };
}

export function pilotModel(model, slug, { pages, cities }) {
  const st = data.stations[slug];
  const l = st.locale;
  const ui = UI[l];
  const c = COPY[slug](helpers(st));
  const months = monthNames(l, 'long');
  const Month = (i) => (l === 'en' ? months[i] : months[i][0].toUpperCase() + months[i].slice(1));
  const at = (arr, f) => arr.indexOf(f(...arr));
  const hot = at(st.tmean, Math.max); const cold = at(st.tmean, Math.min); const wet = at(st.precipMm, Math.max);
  const t = (v) => num(v, l, 1) + ' °C'; const mm = (v) => num(v, l, 0) + ' mm';
  const here = cities[st.entity].cell;
  const city = model.entityName;

  // Nearby cities that already have a page in this language, nearest first.
  const near = pages
    .filter((p) => p.locale === l && p.family === model.family && p.entity !== model.entity && cities[p.entity])
    .map((p) => ({ p, d: km(here, cities[p.entity].cell) }))
    .sort((a, b) => a.d - b.d).slice(0, 6)
    .map(({ p }) => ({ href: p.path, text: p.h1, family: p.family, reason: 'nearest' }));

  const { chart: _c, paragraphs: _p, ...rest } = model;
  return {
    ...rest,
    h1: c.h1 || model.h1, title: c.title, description: c.description,
    facts: [
      { label: ui.facts[0], value: Month(hot) + ', ' + t(st.tmean[hot]) },
      { label: ui.facts[1], value: Month(cold) + ', ' + t(st.tmean[cold]) },
      // In a desert the wettest month is a rounding matter, so it is not a headline.
      ...(st.precipMm.reduce((x, y) => x + y, 0) >= 30 ? [{ label: ui.facts[2], value: Month(wet) + ', ' + mm(st.precipMm[wet]) }] : []),
      { label: ui.facts[3], value: mm(st.precipMm.reduce((a, b) => a + b, 0)) },
    ],
    paragraphs: [c.lead],
    chart: {
      temp: st.tmean, rain: st.precipMm,
      tempText: st.tmean.map(t), rainText: st.precipMm.map(mm),
      months: months.map((_, i) => Month(i)), monthsShort: monthNames(l, 'short').map((m) => m.slice(0, 3)),
      labels: { temp: ui.temp, rain: ui.rain, tempAlt: ui.alt(city, ui.temp), rainAlt: ui.alt(city, ui.rain) },
    },
    sections: [{ heading: null, paragraphs: [c.lead] }, ...c.sections,
      { heading: ui.methodH, paragraphs: [ui.method(st.name, num(Math.max(1, km(here, st)), l, 0), num(st.elevation, l, 0))] }],
    table: {
      caption: ui.caption(city), head: ui.head,
      rows: st.tmean.map((v, i) => ({ cells: [Month(i), num(v, l, 1), mm(st.precipMm[i]), num(daylight(st.lat, i + 1), l, 1) + ' h'] })),
    },
    faq: c.faq,
    links: near,
    // The sibling button describes the grid data set, so only the calculator button stays.
    cta: { primary: model.cta.secondary, secondary: null },
    sources: [{ source: 'JMA Tokyo Climate Center', dataset: data.url + st.wmo, observedAt: '2020', confidence: 'official', attribution: ui.credit + ' jma.go.jp' }],
  };
}

const record = (model, before) => {
  const h = { title: model.title, description: model.description };
  const hreflang = Object.fromEntries(Object.entries(hreflangMapFor(before)).map(([k, v]) => [k, v.startsWith('http') ? v : 'https://livdar.com' + v]));
  return {
    kind: 'data', path: model.path, locale: model.locale, family: model.family, surface: model.surface, cohort: String(model.cohort),
    head: { ...h, canonical: model.canonical, locale: model.locale, hreflang, og: { ...h, url: model.url, siteName: 'Livdar', locale: model.locale, type: 'article' }, twitter: { card: 'summary_large_image', ...h } },
    alternatePaths: alternatePathsFor(before), jsonld: atlasSchema(model), model,
  };
};

/** When the rewritten pages replaced the grid-cell ones: their real lastmod. */
export const REWRITTEN_AT = '2026-12-29T10:30:00.000Z';

/** Published path -> rewritten model. The export uses it instead of the cohort model. */
export function rewrittenModels() {
  const pages = cohortPages();
  const { cities } = loadNormals();
  return new Map(Object.entries(data.stations).map(([slug, st]) => {
    const before = pages.find((p) => p.family === 'weather.city-month' && String(p.entity) === st.entity && p.locale === st.locale);
    if (!before) throw new Error('no published page for ' + slug + ' in ' + st.locale);
    return [before.path, pilotModel(before, slug, { pages, cities })];
  }));
}

export function buildPilot() {
  const pages = cohortPages();
  const { cities } = loadNormals();
  return Object.entries(data.stations).map(([slug, st]) => {
    const before = pages.find((p) => p.family === 'weather.city-month' && String(p.entity) === st.entity && p.locale === st.locale);
    if (!before) throw new Error('no published page for ' + slug + ' in ' + st.locale);
    return { slug, st, before: record(before, before), after: record(pilotModel(before, slug, { pages, cities }), before) };
  });
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const out = process.argv[process.argv.indexOf('--out') + 1];
  const rows = buildPilot();
  for (const r of rows) for (const side of ['before', 'after']) {
    const dir = out + '/' + side + '/pages' + r[side].path;
    mkdirSync(dir, { recursive: true });
    writeFileSync(dir + 'model.json', JSON.stringify(r[side]));
  }
  writeFileSync(out + '/index.json', JSON.stringify(rows.map((r) => r.after.path)));
  console.log(rows.length + ' pages written to ' + out);
}
