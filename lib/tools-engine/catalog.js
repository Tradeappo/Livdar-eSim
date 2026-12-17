// One catalog over every interactive tool LIVDAR holds: the engine registry
// (lib/tools-engine/tools.js) and the hand-built Toolkit tools
// (lib/toolkit/registry.js), with their localized versions.
//
// Server side only: it imports the registries. Pages, the sitemap, the hub
// and scripts read tools through here, so they keep working unchanged when the
// registry grows from hundreds to thousands of entries. Client islands get a
// tool's definition as a prop and never import this module.

import { ENGINE_TOOLS, PAGE_TOOLS } from './tools.js';
import { TOOLS as TOOLKIT_TOOLS } from '../toolkit/registry.js';
import { LOCALIZED_PAGES } from './i18n/index.js';

const fold = (s) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const langsBySlug = new Map();
for (const p of LOCALIZED_PAGES) {
  if (!langsBySlug.has(p.enSlug)) langsBySlug.set(p.enSlug, []);
  langsBySlug.get(p.enSlug).push(p.lang);
}

export const entry = (t, source) => ({
  id: t.id || null,
  slug: t.slug,
  source,
  status: t.status || 'APPROVED',
  category: t.category || null,
  family: t.family || (source === 'toolkit' ? `toolkit-${t.category}` : null),
  engineId: t.engineId || null,
  fn: t.fn || null,
  name: t.name,
  line: t.line || t.lead || '',
  langs: ['en', ...(langsBySlug.get(t.slug) || [])],
});

// A catalog over any list of entries (the real one below; the scale benchmark
// builds synthetic ones). Search text is folded once, not per query.
export function createCatalog(list) {
  const bySlug = new Map(list.map((t) => [t.slug, t]));
  const hay = new Map(list.map((t) => [t, fold(`${t.name} ${t.line} ${t.slug}`)]));
  const entryOf = (slug) => bySlug.get(slug) || null;
  function find({ status, source, category, family, engineId, lang, q } = {}) {
    const statuses = status == null ? null : new Set([].concat(status));
    const needle = q ? fold(q) : null;
    return list.filter((t) =>
      (!statuses || statuses.has(t.status))
      && (!source || t.source === source)
      && (!category || t.category === category)
      && (!family || t.family === family)
      && (!engineId || t.engineId === engineId)
      && (!lang || t.langs.includes(lang))
      && (!needle || hay.get(t).includes(needle)));
  }
  return { list, entryOf, find };
}

// Every tool with a URL of its own. Modes (results shown inside another tool)
// have no slug and stay out of the catalog.
export const CATALOG = [
  ...PAGE_TOOLS.map((t) => entry(t, 'engine')),
  ...TOOLKIT_TOOLS.map((t) => entry(t, 'toolkit')),
];
const MAIN = createCatalog(CATALOG);
export const catalogEntry = MAIN.entryOf;
export const catalogEntryOf = (t, source) => entry(t, source);

// Filters: status (string or array), source, category, family, engineId, lang
// (only tools with a version in that language) and q (accent and case blind
// match on name, line and slug).
export const findTools = MAIN.find;

export function groupBy(list, key) {
  const out = {};
  for (const t of list) {
    const k = t[key] || 'none';
    (out[k] ||= []).push(t);
  }
  return out;
}

// Stable pagination for hubs and listings with many tools.
export function paginate(list, page = 1, size = 24) {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const p = Math.min(Math.max(1, Math.trunc(page) || 1), pages);
  return { page: p, pages, total: list.length, items: list.slice((p - 1) * size, p * size) };
}

// Which engines and functions serve which tools: the base of the reuse map.
export function reuseMap() {
  const engines = {};
  for (const t of ENGINE_TOOLS) {
    if (!t.engineId) continue;
    const e = (engines[t.engineId] ||= { tools: 0, modes: 0, fns: new Set() });
    if (t.status === 'MODE') e.modes += 1; else e.tools += 1;
    if (t.fn) e.fns.add(t.fn);
  }
  return Object.fromEntries(Object.entries(engines).map(([k, v]) => [k, { ...v, fns: [...v.fns].sort() }]));
}
