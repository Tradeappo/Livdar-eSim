// Rewrites LOCALIZED_TOOLKIT_SLUGS in lib/tools-engine/i18n/edge-paths.js
// from the locale packs, so adding a localized page never needs a hand edit
// of the edge list (tests/tools-engine-i18n.test.mjs checks they are equal).
//
// node scripts/tools-engine/edge-paths.mjs          rewrites the list
// node scripts/tools-engine/edge-paths.mjs --check  fails if it is stale

import { readFileSync, writeFileSync } from 'node:fs';
import { LOCALIZED_PAGES } from '../../lib/tools-engine/i18n/index.js';

const file = new URL('../../lib/tools-engine/i18n/edge-paths.js', import.meta.url);
const src = readFileSync(file, 'utf8');
const by = {};
for (const p of LOCALIZED_PAGES.filter((x) => x.kind === 'engine')) (by[p.lang] ||= []).push(p.slug);
const body = 'export const LOCALIZED_TOOLKIT_SLUGS = {\n' + Object.entries(by).map(([l, s]) => `  ${l}: [${s.map((x) => `'${x}'`).join(', ')}],`).join('\n') + '\n};';
const next = src.replace(/export const LOCALIZED_TOOLKIT_SLUGS = \{[\s\S]*?\n\};/, body);
if (process.argv.includes('--check')) {
  if (next !== src) { console.error('edge-paths.js is stale: run node scripts/tools-engine/edge-paths.mjs'); process.exit(1); }
  console.log('Edge paths are up to date.');
} else {
  writeFileSync(file, next);
  console.log(Object.entries(by).map(([l, s]) => `${l} ${s.length}`).join(', '));
}
