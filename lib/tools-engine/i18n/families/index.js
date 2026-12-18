// Translations of family tools, one file per family, merged into the language
// packs by client.js. Keyed by language, then by English slug, in the same
// shape as the tools of de.js, fr.js and the other packs.
import { CONVERT_L10N } from './convert.js';

const FAMILIES = [CONVERT_L10N];
export const FAMILY_PACKS = {};
for (const fam of FAMILIES) for (const [lang, tools] of Object.entries(fam)) FAMILY_PACKS[lang] = { ...(FAMILY_PACKS[lang] || {}), ...tools };
