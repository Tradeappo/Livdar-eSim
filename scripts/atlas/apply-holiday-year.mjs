// Turn the published public holiday pages to the current year, in the cohort manifests.
//
//   node scripts/atlas/ingest/public-holidays.mjs --write    first, for the dates
//   node scripts/atlas/apply-holiday-year.mjs [--write]
//
// Page models are stored, not built on request, so a new year changes nothing until this
// runs. It rebuilds the holiday pages for pageYear() (lib/atlas/holidays.js: next year from
// December on), and it rewrites the text of the links and calls to action that other pages
// carry to them, because that text is their heading and names the year. Addresses, language
// versions and the choice of links stay as published. Without --write it reports. Writing
// the manifests is not a release: the regular R2 export and sitemap release is a separate,
// approved step (docs/atlas-r2-maintenance.md).
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from '../../lib/atlas/atlas-model.js';

export const FAMILIES = ['events.country-holidays', 'events.subdivision-holidays'];
export const FIELDS = ['h1', 'title', 'description', 'facts', 'paragraphs', 'table', 'faq', 'sources', 'breadcrumbs', 'sections'];
const plain = (v) => JSON.parse(JSON.stringify(v));

/** A holiday page rebuilt for the page year of `now`. */
export function rebuilt(row, { now = new Date() } = {}) {
  const m = build({ ...row, language: row.locale }, { now });
  if (m.refused) throw new Error(row.path + ': ' + m.refused);
  if (m.path !== row.path) throw new Error(row.path + ': the address would change to ' + m.path);
  return { ...row, ...plain(Object.fromEntries(FIELDS.map((f) => [f, m[f]]))) };
}

/** Every page, with the holiday pages rebuilt and the text that names them brought in line. */
export function applyYear(pages, { now = new Date() } = {}) {
  const before = new Map(pages.filter((p) => FAMILIES.includes(p.family)).map((p) => [p.path, p]));
  const after = new Map([...before].map(([path, p]) => [path, rebuilt(p, { now })]));
  const retext = (text, href) => (before.has(href) && text === before.get(href).h1 ? after.get(href).h1 : text);
  return pages.map((p) => {
    const row = after.get(p.path) || p;
    const links = (row.links || []).map((l) => ({ ...l, text: retext(l.text, l.href) }));
    const cta = row.cta && Object.fromEntries(Object.entries(row.cta).map(([k, c]) => [k, c && c.href ? { ...c, label: retext(c.label, c.href) } : c]));
    const next = { ...row, ...(row.links ? { links } : {}), ...(row.cta ? { cta } : {}) };
    return JSON.stringify(next) === JSON.stringify(p) ? p : next;
  });
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const files = ['001', '002', '003', '004'].map((n) => {
    const url = new URL('../../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url);
    const raw = readFileSync(url, 'utf8');
    return { url, raw, doc: JSON.parse(raw) };
  });
  const all = files.flatMap((f) => f.doc.pages);
  const next = applyYear(all);
  const changed = next.filter((p, i) => p !== all[i]);
  let at = 0;
  for (const f of files) {
    const n = f.doc.pages.length;
    const slice = next.slice(at, at + n);
    const touched = slice.some((p, i) => p !== f.doc.pages[i]);
    f.doc.pages = slice;
    at += n;
    if (touched && process.argv.includes('--write')) writeFileSync(f.url, JSON.stringify(f.doc, null, f.raw.startsWith('{\n') ? 1 : 0) + (f.raw.endsWith('\n') ? '\n' : ''));
  }
  console.log(JSON.stringify({ holidayPages: changed.filter((p) => FAMILIES.includes(p.family)).length, pagesWithNewLinkText: changed.filter((p) => !FAMILIES.includes(p.family)).length, written: process.argv.includes('--write') }));
}
