// The tools, specified.
//
// A calculator needs to know what the reader types in, what data it computes
// against and how hard it is to make. That specification is here, together
// with the operational state: which tools could be built from the sources
// that exist, and which were.
//
// What each tool is worth, who it competes with, and the order the programme
// builds them in are commercial research and policy. They live in the private
// seo-data repository (data-research/atlas-raw/data/atlas/
// tools-queue-metrics.json and data-research/atlas-raw/lib/atlas/
// tools-queue-order.js) and are merged in only when SEO_DATA_DIR points at a
// checkout of it.

import { readFileSync } from 'node:fs';
import { researchUrl } from './research-store.js';

// `complexity` is one of trivial, small, medium, large or research.
export const COMPLEXITY_LEVELS = ['trivial', 'small', 'medium', 'large', 'research'];

const RAW_TOOLS = [
  {
    id: 'moving-cost', implementation: 'lib/atlas/tools/moving-cost.js', name: 'Moving cost calculator', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    inputs: ['origin city', 'destination city', 'home size', 'date'],
    sources: ['none, the estimate is a model over distance, volume and route'],
    leadsTo: ['moving-service'],
    complexity: 'small',
  },
  {
    id: 'where-should-i-live', implementation: 'lib/atlas/tools/matcher.js', name: 'Where should I live', family: 'tools.matcher',
    markets: ['all eleven, unmeasured outside en-US'],
    inputs: ['budget', 'climate', 'language', 'work situation', 'priorities'],
    sources: ['cost-of-living-verified', 'rent-index-verified'],
    leadsTo: ['premium-tool', 'stay-booking', 'relocation-service'],
    complexity: 'medium',
  },
  {
    id: 'commute', name: 'Commute calculator', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    inputs: ['home area', 'work area', 'mode'],
    sources: ['transit-fares-verified'],
    leadsTo: ['rental-lead', 'stay-booking'],
    complexity: 'medium',
  },
  {
    id: 'rent-affordability', implementation: 'lib/atlas/tools/rent-affordability.js', name: 'Rent affordability', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    inputs: ['income', 'household size'],
    sources: ['rent-index-verified'],
    leadsTo: ['rental-lead'],
    complexity: 'small',
  },
  {
    id: 'cost-of-living-comparison', implementation: 'lib/atlas/tools/cost-of-living.js', name: 'Cost of living comparison', family: 'tools.cost-comparison',
    markets: ['all eleven'],
    inputs: ['city a', 'city b', 'income'],
    sources: ['cost-of-living-verified'],
    leadsTo: ['relocation-service', 'stay-booking'],
    complexity: 'medium',
  },
  {
    id: 'relocation-budget', implementation: 'lib/atlas/tools/relocation-budget.js', name: 'Relocation budget', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    inputs: ['origin', 'destination', 'household', 'timeline'],
    sources: ['cost-of-living-verified', 'rent-index-verified'],
    leadsTo: ['relocation-service', 'moving-service'],
    complexity: 'medium',
  },
  {
    id: 'net-salary', name: 'Net salary calculator', family: 'tools.calculator',
    markets: ['all eleven, and the answer differs by market, so this is an audience axis tool'],
    inputs: ['gross salary', 'country', 'status'],
    sources: ['tax-rules-verified'],
    leadsTo: ['relocation-service', 'premium-tool'],
    complexity: 'large',
  },
  {
    id: 'travel-budget', implementation: 'lib/atlas/tools/cost-of-living.js', name: 'Travel budget', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    inputs: ['destination', 'nights', 'style'],
    sources: ['cost-of-living-verified'],
    leadsTo: ['stay-booking'],
    complexity: 'small',
  },
  {
    id: 'neighbourhood-matcher', name: 'Neighbourhood matcher', family: 'tools.matcher',
    markets: ['all eleven'],
    inputs: ['city', 'budget', 'persona', 'commute anchor'],
    // `rent-index-verified` was listed here and it is the wrong source. It is
    // a country level index of how rents have moved, and this tool has to
    // filter the districts of one city by what they cost. A country number
    // cannot do that for any of them. When the neighbourhood source was built
    // the queue therefore declared this tool ready while two of its four
    // inputs had nothing behind them, which is the failure the readiness test
    // exists to catch and it caught it.
    sources: ['neighbourhood-facts-verified', 'rent-city-verified'],
    leadsTo: ['rental-lead', 'stay-booking'],
    complexity: 'medium',
  },
  {
    id: 'city-comparison', implementation: 'lib/atlas/tools/cost-of-living.js', name: 'City comparison', family: 'tools.cost-comparison',
    markets: ['all eleven'],
    inputs: ['city a', 'city b'],
    sources: ['cost-of-living-verified', 'rent-index-verified'],
    leadsTo: ['relocation-service'],
    complexity: 'small',
  },
  {
    id: 'country-comparison', implementation: 'lib/atlas/tools/country-comparison.js', name: 'Country comparison', family: 'tools.cost-comparison',
    markets: ['all eleven'],
    inputs: ['country a', 'country b'],
    sources: ['cost-of-living-verified', 'rent-index-verified', 'salary-data-verified'],
    leadsTo: ['relocation-service'],
    complexity: 'small',
  },
  {
    id: 'event-trip-planner', name: 'Event trip planner', family: 'tools.matcher',
    markets: ['all eleven'],
    inputs: ['event', 'budget', 'nights'],
    sources: ['events-verified', 'venue-data-verified', 'stay-inventory-verified'],
    leadsTo: ['stay-booking', 'ticket'],
    complexity: 'large',
  },
  {
    id: 'visa-eligibility', name: 'Visa eligibility', family: 'tools.calculator',
    markets: ['all eleven, and the answer differs by nationality, so this is an audience axis tool'],
    inputs: ['nationality', 'destination', 'purpose', 'income'],
    sources: ['visa-rules-verified'],
    leadsTo: ['relocation-service'],
    complexity: 'large',
  },
  {
    id: 'property-affordability', name: 'Property affordability', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    inputs: ['income', 'deposit', 'country'],
    sources: ['property-price-verified'],
    leadsTo: ['property-lead'],
    complexity: 'medium',
  },
  {
    id: 'destination-matcher', implementation: 'lib/atlas/tools/matcher.js', name: 'Remote work destination matcher', family: 'tools.matcher',
    markets: ['all eleven'],
    inputs: ['budget', 'climate'],
    sources: ['cost-of-living-verified', 'climate-normals-verified'],
    leadsTo: ['premium-tool', 'relocation-service'],
    complexity: 'medium',
  },
  {
    id: 'where-should-i-stay', implementation: 'lib/atlas/tools/stay-matcher.js', name: 'Where should I stay', family: 'tools.matcher',
    markets: ['all eleven'],
    inputs: ['city', 'anchor'],
    sources: ['neighbourhood-facts-verified'],
    leadsTo: ['stay-booking'],
    complexity: 'medium',
  },
  {
    id: 'relocation-checklist', name: 'Relocation checklist', family: 'tools.calculator',
    markets: ['all eleven, and the steps differ by nationality and destination'],
    inputs: ['origin', 'destination', 'date', 'household'],
    sources: ['visa-rules-verified', 'country-facts-verified'],
    leadsTo: ['relocation-service', 'moving-service'],
    complexity: 'small',
  },
  {
    id: 'salary-calculator', implementation: 'lib/atlas/tools/salary.js', name: 'Salary calculator', family: 'tools.calculator',
    markets: ['all eleven'],
    inputs: ['role', 'city', 'experience'],
    sources: ['salary-data-verified'],
    leadsTo: ['job-listing', 'premium-tool'],
    complexity: 'large',
  },
  {
    id: 'cost-of-living-calculator', implementation: 'lib/atlas/tools/cost-of-living.js', name: 'Cost of living calculator', family: 'tools.cost-calculator',
    markets: ['measured in all ten cohort markets on 2026-09-24'],
    inputs: ['city', 'household size', 'income'],
    sources: ['cost-of-living-verified'],
    leadsTo: ['relocation-service', 'premium-tool'],
    complexity: 'medium',
  },
  {
    id: 'income-tax', name: 'Tax calculator', family: 'tools.calculator',
    markets: ['all eleven'],
    inputs: ['income', 'country', 'status'],
    sources: ['tax-rules-verified'],
    leadsTo: ['premium-tool'],
    complexity: 'research',
  },
];

function withMetrics(list) {
  const u = researchUrl('data/atlas/tools-queue-metrics.json');
  const doc = u ? JSON.parse(readFileSync(u, 'utf8')) : { metrics: {}, spec: {} };
  return list.map((t) => ({ ...t, volume: null, difficulty: null, cpcUsd: null, ...(doc.metrics[t.id] || {}), ...((doc.spec || {})[t.id] || {}) }));
}

export const TOOLS = withMetrics(RAW_TOOLS);

const sourcesReady = (t, blocked) => t.sources.every((s) => s.startsWith('none') || !blocked.has(s));

// The ordering of the queue (how demand, winnability, value and build cost
// are weighed against each other) is commercial policy and lives in the
// private seo-data repository, data-research/atlas-raw/lib/atlas/
// tools-queue-order.js. What stays here is operational: which tools could be
// built from the sources that exist, and which were.
export function buildable(blockedSources = new Set()) {
  return TOOLS.filter((t) => sourcesReady(t, blockedSources));
}

// Tools that exist as code rather than as a specification. The brief was
// explicit that a buildable tool left unbuilt is not progress, so the two
// states are separate: `sourcesReady` says it could be built, `built` says
// somebody did.
export const built = () => TOOLS.filter((t) => t.implementation).map((t) => t.id);
export const unbuiltButBuildable = (blockedSources = new Set()) =>
  buildable(blockedSources).filter((t) => !t.implementation).map((t) => t.id);
