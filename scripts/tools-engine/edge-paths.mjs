// Rewrites LOCALIZED_TOOLKIT_SLUGS in lib/tools-engine/i18n/edge-paths.js
// from the locale packs, so adding a localized page never needs a hand edit
// of the edge list (tests/tools-engine-i18n.test.mjs checks they are equal).
// Also rewrites APPROVED_LOCALIZED_SLUGS ('lang:localized-slug') from
// APPROVED_LOCALIZATIONS ('lang:english-slug'), which approve.mjs writes: the
// edge cannot load the packs to translate one into the other.
//
// node scripts/tools-engine/edge-paths.mjs          rewrites the list
// node scripts/tools-engine/edge-paths.mjs --check  fails if it is stale

import { readFileSync, writeFileSync } from 'node:fs';
import { LOCALIZED_PAGES } from '../../lib/tools-engine/i18n/index.js';
import { APPROVED_LOCALIZATIONS } from '../../lib/tools-engine/i18n/edge-paths.js';

const file = new URL('../../lib/tools-engine/i18n/edge-paths.js', import.meta.url);
const src = readFileSync(file, 'utf8');
const by = {};
for (const p of LOCALIZED_PAGES.filter((x) => x.kind === 'engine')) (by[p.lang] ||= []).push(p.slug);
const body = 'export const LOCALIZED_TOOLKIT_SLUGS = {\n' + Object.entries(by).map(([l, s]) => `  ${l}: [${s.map((x) => `'${x}'`).join(', ')}],`).join('\n') + '\n};';
const approved = APPROVED_LOCALIZATIONS.map((k) => {
  const [lang, en] = k.split(':');
  const p = LOCALIZED_PAGES.find((x) => x.lang === lang && x.enSlug === en);
  if (!p) throw new Error(`approved localization without a page: ${k}`);
  return `${lang}:${p.slug}`;
}).sort();
const next = src.replace(/export const LOCALIZED_TOOLKIT_SLUGS = \{[\s\S]*?\n\};/, body)
  .replace(/export const APPROVED_LOCALIZED_SLUGS = \[[^\]]*\];/, `export const APPROVED_LOCALIZED_SLUGS = [${approved.map((x) => `'${x}'`).join(', ')}];`);
if (process.argv.includes('--check')) {
  if (next !== src) { console.error('edge-paths.js is stale: run node scripts/tools-engine/edge-paths.mjs'); process.exit(1); }
  console.log('Edge paths are up to date.');
} else {
  writeFileSync(file, next);
  console.log(Object.entries(by).map(([l, s]) => `${l} ${s.length}`).join(', '));
}
