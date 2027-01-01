// Rebuild published city weather pages from station figures, in the cohort manifests.
//
//   node scripts/atlas/apply-station-weather.mjs [--write]
//
// Page models are stored, not built on request, so new station data changes nothing until
// this runs. It touches only pages whose city has a station and whose published figures are
// far from it (see difference() in ingest/station-normals.mjs), and only the fields the
// weather model owns: URL, links, language versions and calls to action stay as published.
// Without --write it reports. Writing the manifests is not a release: publishing to R2 is a
// separate, approved step (docs/atlas-r2-maintenance.md).
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from '../../lib/atlas/atlas-model.js';
import { stationFor } from '../../lib/atlas/climate-stations.js';
import { loadNormals } from '../../lib/atlas/climate-store.js';
import { difference } from './ingest/station-normals.mjs';

export const FIELDS = ['title', 'description', 'facts', 'paragraphs', 'table', 'faq', 'sources', 'sections'];
const plain = (v) => JSON.parse(JSON.stringify(v));

/** The page with its weather fields rebuilt, or null when its city has no station. */
export function rebuilt(row) {
  if (row.family !== 'weather.city-month' || !stationFor(row.entity)) return null;
  const m = build({ ...row, language: row.locale });
  if (m.refused) throw new Error(row.path + ': ' + m.refused);
  if (m.path !== row.path || m.h1 !== row.h1) throw new Error(row.path + ': the address or heading would change');
  return { ...row, ...plain(Object.fromEntries(FIELDS.map((f) => [f, m[f]]))) };
}

export function isFarOff(row) {
  const st = stationFor(row.entity);
  const months = loadNormals().cities[String(row.entity)].months;
  return difference({ t: months.map((x) => x.tmean), p: months.map((x) => x.precipMm) }, st).material;
}

if (import.meta.url === 'file://' + process.argv[1]) {
  let changed = 0; const cities = new Set();
  for (const n of ['001', '002', '003', '004']) {
    const f = new URL('../../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url);
    const raw = readFileSync(f, 'utf8'); const doc = JSON.parse(raw);
    doc.pages = doc.pages.map((row) => {
      const next = row.family === 'weather.city-month' && stationFor(row.entity) && isFarOff(row) ? rebuilt(row) : null;
      if (!next) return row;
      changed++; cities.add(row.entity);
      return next;
    });
    if (process.argv.includes('--write')) writeFileSync(f, JSON.stringify(doc, null, raw.startsWith('{\n') ? 1 : 0) + (raw.endsWith('\n') ? '\n' : ''));
  }
  console.log(JSON.stringify({ pages: changed, cities: cities.size, written: process.argv.includes('--write') }));
}
