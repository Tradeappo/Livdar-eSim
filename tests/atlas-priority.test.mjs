// Tests for the prioritisation change that can run in public: nothing was
// deleted, and every published page keeps its internal links.

import test from 'node:test';
import assert from 'node:assert/strict';

import { FAMILIES, familyIds } from '../lib/atlas/verticals.js';

// The tests of the priorities, priors, scoring and selection themselves moved
// with that policy to the private seo-data repository (tests/atlas-policy).

// The families that existed before the prioritisation change. None of them
// may disappear: the instruction was to change the distribution, not to
// delete what is already implemented.
const FAMILIES_BEFORE = [
  'weather.city-month', 'weather.city-best-time', 'destinations.city-hub', 'destinations.country-hub',
  'neighbourhoods.city-where-to-stay', 'neighbourhoods.guide', 'airports.guide',
  'transport.airport-to-city', 'transport.city-getting-around', 'transport.route-from-market',
  'cost-of-living.city', 'rents.city', 'rents.neighbourhood', 'property.city-buy',
  'work.city-salaries', 'work.country-working', 'visas.country-visit', 'visas.country-residency',
  'visas.country-digital-nomad', 'taxes.country', 'banking.country', 'health.country',
  'relocation.country', 'relocation.city', 'safety.city', 'safety.country-advice',
  'education.city-schools', 'connectivity.city-online', 'activities.city-things-to-do',
  'events.city-calendar', 'comparisons.city-vs-city',
];

test('nothing was deleted: every family that existed before is still here', () => {
  for (const f of FAMILIES_BEFORE) assert.ok(FAMILIES[f], f + ' was removed');
  assert.ok(familyIds().length > FAMILIES_BEFORE.length, 'no family was added');
});

test('every published page clears the internal link floor and no hub is an orphan', async () => {
  const { auditLinks } = await import('../scripts/atlas/links.mjs');
  const a = auditLinks();
  assert.equal(a.belowFloor, 0, JSON.stringify(a.belowFloorPaths));
  assert.ok(a.minInbound >= a.floor, 'the weakest page has ' + a.minInbound + ' inbound links');
  assert.deepEqual(a.hubsWithNoInboundLink, [], 'a section hub is reachable only through the sitemap');
  assert.equal(a.pass, true);
});
