// Translations of family tools, one file per family, merged into the language
// packs by client.js. Keyed by language, then by English slug, in the same
// shape as the tools of de.js, fr.js and the other packs.
import { CONVERT_L10N } from './convert.js';
import { CONVERT_LOCAL_L10N } from './convert-local.js';
import { HOME_L10N, HOME_ASSUMPTIONS } from './home.js';
import { EVERYDAY_L10N, EVERYDAY_ASSUMPTIONS } from './everyday.js';
import { MEASURE_L10N, MEASURE_ASSUMPTIONS } from './measure.js';
import { LIFE_L10N, LIFE_ASSUMPTIONS } from './life.js';
import { SAVINGS_L10N, SAVINGS_ASSUMPTIONS } from './savings.js';
import { WORK_AUTO_L10N, WORK_AUTO_ASSUMPTIONS } from './work-auto.js';

const FAMILIES = [CONVERT_L10N, CONVERT_LOCAL_L10N, HOME_L10N, MEASURE_L10N, EVERYDAY_L10N, LIFE_L10N, SAVINGS_L10N, WORK_AUTO_L10N];
export const FAMILY_PACKS = {};
for (const fam of FAMILIES) for (const [lang, tools] of Object.entries(fam)) FAMILY_PACKS[lang] = { ...(FAMILY_PACKS[lang] || {}), ...tools };

// Assumption lines of family tools, keyed by language, then by English text.
// The packs' own translations win when both have the same line.
const ASSUMPTIONS = [HOME_ASSUMPTIONS, EVERYDAY_ASSUMPTIONS, MEASURE_ASSUMPTIONS, LIFE_ASSUMPTIONS, SAVINGS_ASSUMPTIONS, WORK_AUTO_ASSUMPTIONS];
export const FAMILY_ASSUMPTIONS = {};
for (const fam of ASSUMPTIONS) for (const [lang, lines] of Object.entries(fam)) FAMILY_ASSUMPTIONS[lang] = { ...(FAMILY_ASSUMPTIONS[lang] || {}), ...lines };
