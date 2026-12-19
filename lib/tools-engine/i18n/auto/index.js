// Central localization: generated entries for every family that has a
// generator, merged under the hand-written packs. One call per language
// builds them; nothing is stored per page.
//
// Rules, enforced here for every generator:
// - a hand-written entry for the same tool and language wins;
// - a generated slug already used in the language (by any tool) is skipped,
//   so no two localized pages share an address;
// - generated pages are HOLD like any localized page (see ../index.js).

import { CONVERT_SPECS } from '../../families/convert-specs/index.js';
import { autoConvertEntry, AUTO_LANGS } from './convert.js';

const GENERATORS = [
  { family: 'convert', specs: CONVERT_SPECS, entry: autoConvertEntry },
];

// handWritten: { lang: { enSlug: entry } }; reserved: { lang: Set(slug) } of
// slugs used outside the packs (Toolkit tools). Returns { packs, skipped }.
export function autoPacks(handWritten, reserved = {}) {
  const packs = {}; const skipped = [];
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
    packs[lang] = out;
  }
  return { packs, skipped };
}
