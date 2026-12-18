// Derives data/tools-engine/runways-longest.json from OurAirports runways.csv
// and airports.csv (public domain): for each airport with an IATA code, the
// longest open runway in feet, the number of open runways and that runway's
// surface. Usage: node scripts/tools-engine/build-runways.mjs <runways.csv> <airports.csv>
import { readFileSync, writeFileSync } from 'node:fs';

function parseCsv(text) {
  const rows = [];
  let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

const [runwaysPath, airportsPath] = process.argv.slice(2);
const airports = parseCsv(readFileSync(airportsPath, 'utf8'));
const iataById = new Map(airports.filter((a) => a.iata_code).map((a) => [a.id, a.iata_code]));
const out = {};
for (const r of parseCsv(readFileSync(runwaysPath, 'utf8'))) {
  const iata = iataById.get(r.airport_ref);
  if (!iata || r.closed === '1') continue;
  const len = Number(r.length_ft);
  if (!Number.isFinite(len) || len <= 0) continue;
  const cur = out[iata] || [0, 0, ''];
  cur[1] += 1;
  if (len > cur[0]) { cur[0] = len; cur[2] = (r.surface || '').toUpperCase().slice(0, 12); }
  out[iata] = cur;
}
const sorted = Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
writeFileSync(new URL('../../data/tools-engine/runways-longest.json', import.meta.url), JSON.stringify({ source: 'OurAirports runways.csv (public domain)', fetched: '2026-12-16', fields: ['longestFt', 'openRunways', 'surface'], airports: sorted }));
console.log(Object.keys(sorted).length, 'airports');
