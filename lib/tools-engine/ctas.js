// The two LIVDAR sections each engine tool leads into. The primary one is the
// tool's own `cta`; the secondary one follows from its family (what a reader
// of that kind of tool does next), unless the tool sets `cta2`. The two are
// always different sections.

export const CTA_ORDER = ['pulse', 'stay', 'areas', 'walkingTour', 'work', 'move'];

const BY_FAMILY = {
  flights: 'stay', driving: 'stay', mobility: 'pulse', pets: 'stay',
  home: 'work', housing: 'areas', living: 'areas', education: 'stay', study: 'stay',
  pay: 'areas', time: 'pulse', 'trip-money': 'stay', budget: 'stay',
  cruise: 'walkingTour', events: 'pulse', medical: 'areas', outdoors: 'stay', units: 'pulse',
};

export function secondaryCta(tool) {
  const want = tool.cta2 || BY_FAMILY[tool.family];
  if (want && want !== tool.cta) return want;
  return CTA_ORDER.find((k) => k !== tool.cta);
}
