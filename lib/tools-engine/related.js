// Related tools of an engine page, for internal linking that scales with the
// registry: the tools the definition lists, then the tools that list this one
// (links are made symmetric, so every tool that names a related tool also
// receives a link back), then tools of the same family. The page keeps only
// the ones that are routed in the build and shows the first few.
//
// Built once per registry: linear in the number of tools and their links.

import { PAGE_TOOLS } from './tools.js';

let cache = null;
function index(tools = PAGE_TOOLS) {
  const back = new Map();
  const family = new Map();
  for (const t of tools) {
    for (const s of t.related || []) {
      if (!back.has(s)) back.set(s, []);
      back.get(s).push(t.slug);
    }
    if (t.family) {
      if (!family.has(t.family)) family.set(t.family, []);
      family.get(t.family).push(t.slug);
    }
  }
  return { back, family };
}

export function relatedSlugs(tool, tools) {
  const { back, family } = tools ? index(tools) : (cache ||= index());
  const out = [];
  const add = (s) => { if (s && s !== tool.slug && !out.includes(s)) out.push(s); };
  (tool.related || []).forEach(add);
  (back.get(tool.slug) || []).forEach(add);
  (family.get(tool.family) || []).forEach(add);
  return out;
}

export const RELATED_SHOWN = 8;
