// Writes the compact place index for the geographic tools:
//   public/toolkit/data/places.json
// from the Atlas entity store. Deterministic: the same store gives the same
// file and the same version. `--check` fails when the committed file is stale.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { compactPlaces } from '../../lib/tools-engine/places-build.js';

const root = new URL('../../', import.meta.url);
const airports = JSON.parse(readFileSync(new URL('data/atlas/entities/airports.json', root), 'utf8'));
const dir = new URL('data/atlas/entities/cities/', root);
const cities = readdirSync(dir).sort().flatMap((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
const runways = JSON.parse(readFileSync(new URL('data/tools-engine/runways-longest.json', root), 'utf8')).airports;
const out = compactPlaces(airports, cities, runways);
const target = new URL('public/toolkit/data/places.json', root);
const text = JSON.stringify(out);
if (process.argv.includes('--check')) {
  const cur = existsSync(target) ? readFileSync(target, 'utf8') : '';
  if (cur !== text) { console.error('public/toolkit/data/places.json is stale: run node scripts/tools-engine/build-places.mjs'); process.exit(1); }
  console.log('places.json up to date', out.version);
} else {
  mkdirSync(new URL('public/toolkit/data/', root), { recursive: true });
  writeFileSync(target, text);
  console.log('wrote places.json', out.version, out.airports.length, 'airports', out.cities.length, 'cities', text.length, 'bytes');
}
