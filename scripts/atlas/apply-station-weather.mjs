// Rebuild published city weather pages from station figures, when the page shards are made.
//
// The cohort manifests stay as they were published. scripts/atlas/shard-manifests.mjs passes
// their rows through corrected(), so the export, the country hubs and the sitemaps all read
// the same corrected page. Only pages whose city has a station and whose published figures are
// far from it change (see difference() in ingest/station-normals.mjs), and only the fields the
// weather model owns: URL, links, language versions and calls to action stay as published.
//
//   node scripts/atlas/apply-station-weather.mjs      reports how many pages that is
//
// This publishes nothing: the R2 write is a separate, approved step.
import { readFileSync } from 'node:fs';
import { build } from '../../lib/atlas/atlas-model.js';
import { stationFor } from '../../lib/atlas/climate-stations.js';
import { loadNormals } from '../../lib/atlas/climate-store.js';
import { difference } from './ingest/station-normals.mjs';

// The day the corrected pages are released, written into their <lastmod>. Set it in the
// release commit: a date that is not the day of the R2 write would be a false lastmod.
export const REVISED_AT = '2027-01-01T11:00:00.000Z';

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

/** The row as it should be served: rebuilt and dated when its figures were far off, else untouched. */
export function corrected(row) {
  if (row.family !== 'weather.city-month' || !stationFor(row.entity) || !isFarOff(row)) return row;
  return { ...rebuilt(row), revisedAt: REVISED_AT };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const rows = ['001', '002', '003', '004'].flatMap((n) => JSON.parse(readFileSync(new URL('../../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url), 'utf8')).pages);
  const changed = rows.filter((row) => corrected(row) !== row);
  console.log(JSON.stringify({ pages: changed.length, cities: new Set(changed.map((r) => r.entity)).size }));
}
