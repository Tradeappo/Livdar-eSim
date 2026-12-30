#!/usr/bin/env node
// Writes public/toolkit/data/airport-names-es.json: the Spanish name of the
// airports of the place index (data/atlas/entities/airports.json, OurAirports)
// where Wikidata has one, for the Spanish page of the nearest airport finder.
// The page fetches it next to the place index (public/toolkit/data/places.json)
// only where the tool lists the language in `placeNames`, so no script chunk
// carries it; the server reads it for the worked examples.
// Wikidata is CC0 (public domain dedication): no key, account or payment.
//
// Usage: node scripts/tools-engine/airport-names.mjs [--check]
//   --check  downloads the names and lists what would change, writes nothing.
// Behind an HTTPS proxy, Node needs NODE_USE_ENV_PROXY=1 (Node 22.21 or later).
//
// Each airport is matched by its IATA code (P238); where several items carry
// the code, only the one with the airport's ICAO code (P239) is taken, and an
// item whose ICAO code is another airport's is never taken. An airport with
// no item by IATA code is matched by ICAO code alone. Its Spanish label
// (rdfs:label, language es) is used only when it is a Spanish airport name
// (it opens with Aeropuerto, Aeródromo, Aeroparque or Base Aérea) that differs
// from the source name in more than case, accents, punctuation and spacing
// and shares a word with the source name or the town; a label that is a bare
// town, an untranslated copy, an older name or carries the code is left out.
// Dashes are written as hyphens (house style), as the OurAirports names are,
// and the first letter is a capital. The User-Agent names no person or site.
// About 17 requests of 200 codes, one second apart, as the Wikidata Query
// Service asks of scripts. lib/tools-engine/airport-names.js applies the file.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { normalizeDashes } from '../../lib/atlas/text.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'public/toolkit/data/airport-names-es.json');
const ENDPOINT = 'https://query.wikidata.org/sparql';
const UA = 'airport-names-build-script/1.0 (open-source static site build; one run a year; Node fetch)';
const BATCH = 200;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function sparql(query, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ query }),
      });
      // 429: the service asks to wait (Retry-After, seconds).
      if (res.status === 429 && i < tries) { await sleep(1000 * Number(res.headers.get('retry-after') || 30)); continue; }
      if (!res.ok) throw new Error(`Wikidata Query Service answered ${res.status}`);
      return (await res.json()).results.bindings;
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(5000 * i);
    }
  }
}

// Items by code: { code: [{ item, icao: Set, es }] }.
async function itemsBy(prop, codes) {
  const out = {};
  for (let i = 0; i < codes.length; i += BATCH) {
    const values = codes.slice(i, i + BATCH).map((c) => JSON.stringify(c)).join(' ');
    const rows = await sparql(`SELECT ?code ?item ?icao ?es WHERE {
  VALUES ?code { ${values} }
  ?item wdt:${prop} ?code .
  OPTIONAL { ?item wdt:P239 ?icao }
  OPTIONAL { ?item rdfs:label ?es FILTER(LANG(?es) = "es") }
}`);
    for (const r of rows) {
      const list = (out[r.code.value] ||= []);
      const id = r.item.value.replace('http://www.wikidata.org/entity/', '');
      let x = list.find((y) => y.item === id);
      if (!x) list.push((x = { item: id, icao: new Set(), es: null }));
      if (r.icao) x.icao.add(r.icao.value);
      if (r.es) x.es = r.es.value;
    }
    await sleep(1000);
  }
  return out;
}

// The item of one airport, or null when the match is not certain.
export function pickItem(airport, byIata, byIcao) {
  const c = byIata[airport.iata] || [];
  const same = c.filter((x) => airport.icao && x.icao.has(airport.icao));
  if (same.length === 1) return same[0];
  if (same.length > 1) return null;
  if (c.length === 1 && (c[0].icao.size === 0 || !airport.icao)) return c[0];
  if (c.length) return null;
  const d = (airport.icao && byIcao[airport.icao]) || [];
  return d.length === 1 ? d[0] : null;
}

const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// A Spanish airport name opens with one of these words; a label without one
// (a bare town, an English or Catalan copy, a misspelling, an item of another
// kind) keeps the source name.
const SPANISH = /^(aeropuerto|aer[oó]dromo|aeroparque|base a[eé]rea|base de la fuerza a[eé]rea)\b/i;

// The words that name the place, not the kind of airfield.
const GENERIC = new Set(['aeropuerto', 'aerodromo', 'aeroparque', 'base', 'aerea', 'fuerza', 'internacional', 'nacional', 'regional', 'municipal', 'airport', 'international', 'national', 'domestic', 'field', 'county', 'island', 'isla', 'city', 'ciudad']);
const words = (s) => fold(s).split(' ').filter((w) => w.length >= 4 && !GENERIC.has(w));
// Two words name the same thing when one starts with the first four letters of
// the other: Sevilla and Seville, Londres and London, Praga and Prague.
const near = (a, b) => a.slice(0, 4) === b.slice(0, 4);

// The Spanish name to show, or null to keep the source name. The label must
// share a word with the source name or the airport's town, so that a label
// left over from an older name of the airport (Aeropuerto Internacional
// McCarran for Harry Reid International Airport) or put on the wrong item is
// not shown; an exonym too far from the English (Ginebra for Geneva) is also
// left out, and the page then keeps the source name. The first letter is a
// capital, as in the table (Wikidata writes some labels in lower case).
export function spanishName(sourceName, label, codes = [], town = '') {
  if (!label) return null;
  let es = normalizeDashes(label).replace(/\s+/g, ' ').trim();
  if (!SPANISH.test(es)) return null;
  // A label that carries the airport's code, as Aeropuerto Internacional de Sarajevo (SJJ).
  if (codes.some((c) => c && new RegExp(`\\b${c}\\b`).test(es))) return null;
  const known = [...words(sourceName), ...words(town || '')];
  if (!words(es).some((w) => known.some((k) => near(w, k)))) return null;
  es = es[0].toUpperCase() + es.slice(1);
  return fold(es) === fold(sourceName) ? null : es;
}

// The file: what it is, where it comes from, then one airport a line:
// IATA code: [the OurAirports name the page would show, the Spanish name shown
// in its place]. The page uses a Spanish name only while the source name is
// still the one written here.
export function render(names, date, counts) {
  const head = {
    about: 'Spanish names of airports for the Spanish page of the nearest airport finder. Do not edit by hand: run node scripts/tools-engine/airport-names.mjs.',
    source: 'Wikidata, rdfs:label in Spanish (es) of the item with the IATA code (P238) and the ICAO code (P239) of each airport, from the Wikidata Query Service',
    licence: 'CC0 1.0 Universal (Wikidata structured data)',
    retrieved: date,
    counts,
  };
  const rows = Object.entries(names).sort(([a], [b]) => a.localeCompare(b)).map(([iata, v]) => `    ${JSON.stringify(iata)}: ${JSON.stringify(v)}`);
  return JSON.stringify(head, null, 2).replace(/\n}$/, `,\n  "names": {\n${rows.join(',\n')}\n  }\n}\n`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const airports = JSON.parse(readFileSync(join(ROOT, 'data/atlas/entities/airports.json'), 'utf8'));
  const byIata = await itemsBy('P238', airports.map((a) => a.iata));
  const missing = airports.filter((a) => !byIata[a.iata] && a.icao).map((a) => a.icao);
  const byIcao = await itemsBy('P239', missing);
  const names = {};
  const counts = { airports: airports.length, matched: 0, withEs: 0, kept: 0 };
  for (const a of airports) {
    const item = pickItem(a, byIata, byIcao);
    if (!item) continue;
    counts.matched++;
    if (item.es) counts.withEs++;
    const es = spanishName(a.name, item.es, [a.iata, a.icao], a.municipality);
    if (es) { names[a.iata] = [a.name, es]; counts.kept++; }
  }
  const date = new Date().toISOString().slice(0, 10);
  console.log(`${counts.airports} airports, ${counts.matched} matched, ${counts.withEs} with a Spanish label, ${counts.kept} kept`);
  if (process.argv.includes('--check')) {
    const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')).names : {};
    let n = 0;
    for (const k of new Set([...Object.keys(old), ...Object.keys(names)])) {
      if (JSON.stringify(old[k]) !== JSON.stringify(names[k])) { n++; console.log(`  ${k}: ${old[k]?.[1] ?? 'none'} -> ${names[k]?.[1] ?? 'none'}`); }
    }
    console.log(n ? `${n} names would change` : 'airport-names-es.json is current');
    process.exit(0);
  }
  writeFileSync(OUT, render(names, date, counts));
  console.log(`written ${OUT}`);
}
