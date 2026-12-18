// Tool families: definitions and illustration briefs. Only the integrator
// edits this list; each family owns its folder (see README.md).
const FAMILIES = [];

export const familyTools = (currency) => FAMILIES.flatMap((m) => m.TOOLS(currency));
export const FAMILY_ART = Object.assign({}, ...FAMILIES.map((m) => m.ART || {}));
