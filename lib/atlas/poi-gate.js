// Whether one place gets a page of its own.
//
// A city has thousands of cafes and almost none of them are searched by name.
// So the rule is one rule with two levels. The hub always exists. The
// individual page exists when the thing itself is searched, is described well
// enough to say something true, and would not be a near copy of its
// neighbours.
//
// The demand part of that rule (how many searches a name needs, and how much a
// searched neighbourhood lends it) is commercial policy and lives in the
// private seo-data repository (policy/atlas-policy.json, floors.poiGate). A
// caller either passes `meetsDemandFloor` on the place, computed privately, or
// passes a gate that carries the private floor.

export const LEVELS = ['category-hub', 'neighbourhood-hub', 'individual'];

export const GATE = {
  // Enough structured fields to write a page that is not a stub.
  minFieldCompleteness: 0.7,
  // Enough independent description to avoid the template reading through.
  minDistinctFacts: 6,
  source: 'declared, pending Livdar own POI measurement',
};

export const CATEGORY_HUB_RULE = {
  rule: 'A category hub exists for every category in every city above the family tier, whether or not any individual place in it qualifies.',
  why: 'The hub is the page that answers the question people ask; a single place rarely is.',
};

export function gateIndividual(poi, gate = GATE) {
  const reasons = [];
  if (poi.meetsDemandFloor != null) {
    if (poi.meetsDemandFloor !== true) reasons.push('not searched by name often enough for a page of its own');
  } else if (gate.minNamedVolume != null) {
    const volume = Number(poi.namedVolume) || 0;
    const credited = volume + (poi.neighbourhoodVolume ? poi.neighbourhoodVolume * (gate.neighbourhoodVolumeCredit || 0) : 0);
    if (credited < gate.minNamedVolume) reasons.push('not searched by name often enough for a page of its own');
  } else {
    reasons.push('no demand decision: the floor is private, so pass meetsDemandFloor');
  }
  const completeness = Number(poi.fieldCompleteness);
  if (!(completeness >= gate.minFieldCompleteness)) reasons.push('only ' + Math.round((completeness || 0) * 100) + ' percent of fields are present');
  const facts = Number(poi.distinctFacts) || 0;
  if (facts < gate.minDistinctFacts) reasons.push('only ' + facts + ' distinct facts, so the page would be a template');
  if (poi.licence === 'unclear' || !poi.licence) reasons.push('no licence recorded for the source data');
  return { pass: reasons.length === 0, level: reasons.length === 0 ? 'individual' : 'category-hub', reasons };
}

// What a city actually produces once the gate is applied. The two numbers
// that matter are how many hubs exist, which is deterministic, and how many
// individual pages survive, which is not.
export function cityYield({ categories, neighbourhoods, poisPerCategory, passRate }) {
  const categoryHubs = categories;
  const neighbourhoodHubs = categories * neighbourhoods;
  const individuals = Math.round(categories * poisPerCategory * passRate);
  return {
    categoryHubs,
    neighbourhoodHubs,
    individuals,
    total: categoryHubs + neighbourhoodHubs + individuals,
    note: 'Hubs are deterministic and individuals are earned. If the pass rate is unknown the individual figure is a projection and must be reported as one.',
  };
}

export const POI_CATEGORIES = [
  { id: 'restaurants' },
  { id: 'cafes' },
  { id: 'bars' },
  { id: 'coworking' },
  { id: 'gyms' },
  { id: 'spas-wellness' },
  { id: 'museums-galleries' },
  { id: 'malls-shopping' },
  { id: 'parks-beaches' },
  { id: 'nightlife' },
];
