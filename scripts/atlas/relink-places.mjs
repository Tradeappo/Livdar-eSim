// Give the stored country and city pages the links the generator gives them now: first the
// other pages about the same place, and no call to action to the retired eSIM pages.
//
//   node scripts/atlas/relink-places.mjs [--write]
//
// Page models are stored, so a change to lib/atlas/atlas-links.js or atlas-cta.js reaches
// them only here. Writing the manifests is not a release (docs/atlas-r2-maintenance.md).
import { readFileSync, writeFileSync } from 'node:fs';
import { placeIndex, withPlaceLinks } from '../../lib/atlas/atlas-links.js';
import { ctaFor } from '../../lib/atlas/atlas-cta.js';
import { ctaCopy } from '../../lib/atlas/content/cta-copy.js';

const files = ['001', '002', '003', '004'].map((n) => new URL('../../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url));
const docs = files.map((f) => { const raw = readFileSync(f, 'utf8'); return { f, raw, doc: JSON.parse(raw) }; });
const all = docs.flatMap((d) => d.doc.pages);
const places = placeIndex(all);
const buckets = new Map();
for (const m of all) { if (!buckets.has(m.locale)) buckets.set(m.locale, { all: [] }); buckets.get(m.locale).all.push(m); }

const inbound = () => { const n = new Map(all.map((m) => [m.path, 0])); for (const m of all) for (const l of m.links) if (n.has(l.href)) n.set(l.href, n.get(l.href) + 1); return n; };
const before = inbound();
let links = 0; let ctas = 0; let notes = 0;
for (const m of all) {
  const next = withPlaceLinks(m, m.links, places);
  if (JSON.stringify(next) !== JSON.stringify(m.links)) { m.links = next; links++; }
  if (m.cta?.primary?.kind === 'esim' || m.cta?.secondary?.kind === 'esim') { m.cta = ctaFor(m, buckets.get(m.locale)); ctas++; }
  for (const c of [m.cta?.primary, m.cta?.secondary]) {
    if (c?.kind === 'season' && c.note !== ctaCopy('season', m.locale).note()) { c.note = ctaCopy('season', m.locale).note(); notes++; }
  }
}
const after = inbound();
const orphaned = [...after].filter(([p, n]) => n === 0 && before.get(p) > 0).map(([p]) => p);
if (process.argv.includes('--write')) for (const { f, raw, doc } of docs) writeFileSync(f, JSON.stringify(doc, null, raw.startsWith('{\n') ? 1 : 0) + (raw.endsWith('\n') ? '\n' : ''));
console.log(JSON.stringify({ links, ctas, notes, orphaned, written: process.argv.includes('--write') }));
