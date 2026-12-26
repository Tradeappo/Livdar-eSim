// Central localization: generated entries for every family that has a
// generator, merged under the hand-written packs. One call per language
// builds them; nothing is stored per page.
//
// Rules, enforced here for every generator:
// - a hand-written entry for the same tool and language wins;
// - a generated slug already used in the language (by any tool) is skipped,
//   so no two localized pages share an address;
// - the translation memory builds a page only for a pair listed in
//   eligible.js (live or Wave 3a to 5 tool, measured native demand, fits the
//   market); its strings stay in the memory for any other tool;
// - generated pages are HOLD like any localized page (see ../index.js).

import { CONVERT_SPECS } from '../../families/convert-specs/index.js';
import { autoConvertEntry, AUTO_LANGS } from './convert.js';
import { tmEntry } from './tm.js';
import { isEligible } from './eligible.js';
import { TM } from '../tm/index.js';
import { TM_RUNTIME } from '../tm/runtime.js';

const GENERATORS = [
  { family: 'convert', specs: CONVERT_SPECS, entry: autoConvertEntry },
];

// handWritten: { lang: { enSlug: entry } }; reserved: { lang: Set(slug) } of
// slugs used outside the packs (Toolkit tools); tools: the engine tools the
// translation memory may localize (not BLOCKED). Returns { packs, skipped,
// pending }: pending lists, per language, the tools the memory cannot localize
// yet and why (see tm.js).
export function autoPacks(handWritten, reserved = {}, tools = [], known = {}) {
  const packs = {}; const skipped = []; const pending = [];
  for (const lang of AUTO_LANGS) {
    const own = handWritten[lang] || {};
    const used = new Set([...(reserved[lang] || []), ...Object.values(own).map((t) => t.slug)]);
    const out = {};
    for (const g of GENERATORS) {
      for (const spec of g.specs) {
        if (own[spec.slug]) continue;
        const e = g.entry(spec, lang);
        if (!e) { skipped.push({ lang, enSlug: spec.slug, family: g.family, reason: 'no_generator_input' }); continue; }
        if (used.has(e.slug)) { skipped.push({ lang, enSlug: spec.slug, family: g.family, reason: 'slug_taken', slug: e.slug }); continue; }
        used.add(e.slug); out[spec.slug] = e;
      }
    }
    // Translation memory: the eligible tools (eligible.js), after the family
    // generators. Every other tool gets no memory page, whatever the memory holds.
    for (const tool of tools) {
      if (own[tool.slug] || out[tool.slug] || tool.status === 'BLOCKED' || !isEligible(lang, tool.slug)) continue;
      const r = tmEntry(tool, TM[lang], TM_RUNTIME[tool.slug] || [], known[lang] || (() => false), lang);
      if (!r.entry) { pending.push({ lang, enSlug: tool.slug, reason: r.reason, missing: r.missing ? r.missing.length : 0 }); continue; }
      if (used.has(r.entry.slug)) { skipped.push({ lang, enSlug: tool.slug, family: 'tm', reason: 'slug_taken', slug: r.entry.slug }); continue; }
      used.add(r.entry.slug); out[tool.slug] = r.entry;
    }
    packs[lang] = out;
  }
  return { packs, skipped, pending };
}

// The memory answers the assumption texts of the tools it localizes (the
// default run, ../tm/runtime.js), under the pack's own translations.
// enSlug: only the texts of that tool.
export function tmAssumptions(lang, enSlug) {
  const tm = TM[lang]; const out = {};
  if (!tm) return out;
  for (const list of enSlug ? [TM_RUNTIME[enSlug] || []] : Object.values(TM_RUNTIME)) for (const a of list) if (tm.strings[a]) out[a] = tm.strings[a];
  return out;
}
