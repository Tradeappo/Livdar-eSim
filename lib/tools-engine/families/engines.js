// Tool families: engine functions by engine group. Only the integrator edits
// this list; each family owns its folder (see README.md).
const FAMILIES = [];

export const FAMILY_ENGINES = {};
for (const m of FAMILIES) {
  for (const [group, fns] of Object.entries(m.ENGINES || {})) {
    FAMILY_ENGINES[group] = FAMILY_ENGINES[group] || {};
    for (const [name, fn] of Object.entries(fns)) {
      if (FAMILY_ENGINES[group][name]) throw new Error(`duplicate family engine function ${group}.${name}`);
      FAMILY_ENGINES[group][name] = fn;
    }
  }
}
