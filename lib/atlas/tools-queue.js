// The tools, specified and put in an order.
//
// Tools carry the best opportunity score in the programme and until now they
// existed only as a family with a list of ids. That is not enough to build
// from: a calculator needs to know what the reader types in, what data it
// computes against, what it is worth, and how hard it is to make. Without
// those four things a build queue is a wish list.
//
// The ordering rule is explicit and it is not volume. A tool earns its place
// by being reachable, worth something, and cheap enough to ship. The head
// terms are in the list at full size and near the bottom of the queue, which
// is the honest position: the largest head term is also the hardest, and it
// is not a launch target for a site with no authority, and pretending
// otherwise would put the largest number first and the shippable work last.

import { readFileSync } from 'node:fs';
import { researchUrl } from './research-store.js';

export const COMPLEXITY = { trivial: 1, small: 2, medium: 3, large: 4, research: 5 };

// Every demand figure was measured, in en-US on 2026-09-24. The figures
// (volume, difficulty, cpcUsd) are commercial research: they live in the
// private seo-data repository (data-research/atlas-raw/data/atlas/
// tools-queue-metrics.json) and are merged in below only when SEO_DATA_DIR
// points at a checkout of it. Without it they are null, and the queue still
// orders tools by buildability, sources and complexity.
const RAW_TOOLS = [
  {
    id: 'moving-cost', implementation: 'lib/atlas/tools/moving-cost.js', name: 'Moving cost calculator', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    competitor: 'removals companies and comparison sites, none of them a relocation product',
    inputs: ['origin city', 'destination city', 'home size', 'date'],
    sources: ['none, the estimate is a model over distance, volume and route'],
    leadsTo: ['moving-service'],
    complexity: 'small',
    note: 'The highest cost per click measured anywhere in this research, and the only top tool that needs no licensed dataset. That combination is why it is first.',
  },
  {
    id: 'where-should-i-live', implementation: 'lib/atlas/tools/matcher.js', name: 'Where should I live', family: 'tools.matcher',
    markets: ['all eleven, unmeasured outside en-US'],
    competitor: 'quiz sites with no data behind the answer',
    inputs: ['budget', 'climate', 'language', 'work situation', 'priorities'],
    sources: ['cost-of-living-verified', 'rent-index-verified'],
    leadsTo: ['premium-tool', 'stay-booking', 'relocation-service'],
    complexity: 'medium',
    note: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17',
  },
  {
    id: 'commute', name: 'Commute calculator', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    competitor: 'mapping products, which answer the route and not the cost or the choice',
    inputs: ['home area', 'work area', 'mode'],
    sources: ['transit-fares-verified'],
    leadsTo: ['rental-lead', 'stay-booking'],
    complexity: 'medium',
    note: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17',
  },
  {
    id: 'rent-affordability', implementation: 'lib/atlas/tools/rent-affordability.js', name: 'Rent affordability', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    competitor: 'US rental portals, almost entirely domestic',
    inputs: ['income', 'household size'],
    sources: ['rent-index-verified'],
    leadsTo: ['rental-lead'],
    complexity: 'small',
    note: 'Reclassified on 2026-09-25. It was waiting for rent-level-verified on the grounds that a rent index cannot price a city, which is true and was the wrong reason to hold the tool: the question is what share of an income should go on rent, and that is answered from the income and the rule, not from the rent. So the tool computes the budget, names the rule it used, and says out loud that it cannot tell you whether that budget is enough in a particular city. The city input was removed for the same reason, because an input the tool cannot honour is a promise it breaks.',
  },
  {
    id: 'cost-of-living-comparison', implementation: 'lib/atlas/tools/cost-of-living.js', name: 'Cost of living comparison', family: 'tools.cost-comparison',
    markets: ['all eleven'],
    competitor: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17',
    inputs: ['city a', 'city b', 'income'],
    sources: ['cost-of-living-verified'],
    leadsTo: ['relocation-service', 'stay-booking'],
    complexity: 'medium',
    note: 'Measured on 23 September as the single biggest page in the competitive set. Difficulty is not recorded for the head term; the pair pages underneath it are where a new site enters.',
  },
  {
    id: 'relocation-budget', implementation: 'lib/atlas/tools/relocation-budget.js', name: 'Relocation budget', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    competitor: 'relocation agencies, gated behind a contact form',
    inputs: ['origin', 'destination', 'household', 'timeline'],
    sources: ['cost-of-living-verified', 'rent-index-verified'],
    leadsTo: ['relocation-service', 'moving-service'],
    complexity: 'medium',
    note: 'Small volume, high intent, and the natural end of the Move funnel.',
  },
  {
    id: 'net-salary', name: 'Net salary calculator', family: 'tools.calculator',
    markets: ['all eleven, and the answer differs by market, so this is an audience axis tool'],
    competitor: 'national payroll sites, one country each',
    inputs: ['gross salary', 'country', 'status'],
    sources: ['tax-rules-verified'],
    leadsTo: ['relocation-service', 'premium-tool'],
    complexity: 'large',
    note: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17',
  },
  {
    id: 'travel-budget', implementation: 'lib/atlas/tools/cost-of-living.js', name: 'Travel budget', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    competitor: 'travel blogs with static tables',
    inputs: ['destination', 'nights', 'style'],
    sources: ['cost-of-living-verified'],
    leadsTo: ['stay-booking'],
    complexity: 'small',
  },
  {
    id: 'neighbourhood-matcher', name: 'Neighbourhood matcher', family: 'tools.matcher',
    markets: ['all eleven'],
    competitor: 'none found that uses data rather than editorial',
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
    note: 'No measured demand for the tool itself. It is here because it is the persona axis made interactive, and because the neighbourhood pages it sits on do have measured demand in every market. The district positions exist now; the budget and persona inputs wait on city level rent.',
  },
  {
    id: 'city-comparison', implementation: 'lib/atlas/tools/cost-of-living.js', name: 'City comparison', family: 'tools.cost-comparison',
    markets: ['all eleven'],
    competitor: 'expatistan and livingcost, both of which rank on exactly this shape',
    inputs: ['city a', 'city b'],
    sources: ['cost-of-living-verified', 'rent-index-verified'],
    leadsTo: ['relocation-service'],
    complexity: 'small',
  },
  {
    id: 'country-comparison', implementation: 'lib/atlas/tools/country-comparison.js', name: 'Country comparison', family: 'tools.cost-comparison',
    markets: ['all eleven'],
    competitor: 'livingcost, whose British pages are sixteen of its top twenty',
    inputs: ['country a', 'country b'],
    sources: ['cost-of-living-verified', 'rent-index-verified', 'salary-data-verified'],
    leadsTo: ['relocation-service'],
    complexity: 'small',
    note: 'Respecified on 2026-09-25. Tax rules are not built and the comparison does not need them to be useful: price level, rent movement and average earnings are three measures that exist for both sides on one definition each. The tool compares those three and leaves the tax row visibly absent rather than estimating it, which is the same rule the city comparison already follows for a measure one side is missing.',
  },
  {
    id: 'event-trip-planner', name: 'Event trip planner', family: 'tools.matcher',
    markets: ['all eleven'],
    competitor: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17',
    inputs: ['event', 'budget', 'nights'],
    sources: ['events-verified', 'venue-data-verified', 'stay-inventory-verified'],
    leadsTo: ['stay-booking', 'ticket'],
    complexity: 'large',
    note: 'The tool form of stay.near-venue, which carries the best combination of volume, difficulty and value measured anywhere. Three missing sources is what keeps it out of the top of the queue.',
  },
  {
    id: 'visa-eligibility', name: 'Visa eligibility', family: 'tools.calculator',
    markets: ['all eleven, and the answer differs by nationality, so this is an audience axis tool'],
    competitor: 'immigration firms, gated',
    inputs: ['nationality', 'destination', 'purpose', 'income'],
    sources: ['visa-rules-verified'],
    leadsTo: ['relocation-service'],
    complexity: 'large',
    note: 'Almost no searches for the tool itself, against real demand for the visas it answers (figures in seo-data). Nobody searches for the tool; they search for the answer it gives. It is kept for product role and it should be built into the visa pages rather than as a destination of its own.',
  },
  {
    id: 'property-affordability', name: 'Property affordability', family: 'tools.calculator',
    markets: ['all eleven, unmeasured outside en-US'],
    competitor: 'mortgage lenders, domestic',
    inputs: ['income', 'deposit', 'country'],
    sources: ['property-price-verified'],
    leadsTo: ['property-lead'],
    complexity: 'medium',
  },
  {
    id: 'destination-matcher', implementation: 'lib/atlas/tools/matcher.js', name: 'Remote work destination matcher', family: 'tools.matcher',
    markets: ['all eleven'],
    competitor: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17',
    inputs: ['budget', 'climate'],
    sources: ['cost-of-living-verified', 'climate-normals-verified'],
    leadsTo: ['premium-tool', 'relocation-service'],
    complexity: 'medium',
    note: 'The competitor is explicit negative evidence, which is a reason to build the tool and not the thousand city pages behind it. Narrowed on 2026-09-25 to the two filters there is data for. It was specified with a timezone and a visa filter and neither dataset exists, so a reader who picked a visa status would have been answered out of nothing. Budget comes from the price level and climate from the monthly normals, and the tool says which two questions it is not answering.',
  },
  {
    id: 'where-should-i-stay', implementation: 'lib/atlas/tools/stay-matcher.js', name: 'Where should I stay', family: 'tools.matcher',
    markets: ['all eleven'],
    competitor: 'booking sites answer availability, not which area',
    inputs: ['city', 'anchor'],
    sources: ['neighbourhood-facts-verified'],
    leadsTo: ['stay-booking'],
    complexity: 'medium',
    note: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17',
  },
  {
    id: 'relocation-checklist', name: 'Relocation checklist', family: 'tools.calculator',
    markets: ['all eleven, and the steps differ by nationality and destination'],
    competitor: 'blog posts with static lists',
    inputs: ['origin', 'destination', 'date', 'household'],
    sources: ['visa-rules-verified', 'country-facts-verified'],
    leadsTo: ['relocation-service', 'moving-service'],
    complexity: 'small',
  },
  {
    id: 'salary-calculator', implementation: 'lib/atlas/tools/salary.js', name: 'Salary calculator', family: 'tools.calculator',
    markets: ['all eleven'],
    competitor: 'payscale, glassdoor, national payroll sites',
    inputs: ['role', 'city', 'experience'],
    sources: ['salary-data-verified'],
    leadsTo: ['job-listing', 'premium-tool'],
    complexity: 'large',
    note: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17',
  },
  {
    id: 'cost-of-living-calculator', implementation: 'lib/atlas/tools/cost-of-living.js', name: 'Cost of living calculator', family: 'tools.cost-calculator',
    markets: ['measured in all ten cohort markets on 2026-09-24'],
    competitor: 'numbeo and the US salary comparison calculators',
    inputs: ['city', 'household size', 'income'],
    sources: ['cost-of-living-verified'],
    leadsTo: ['relocation-service', 'premium-tool'],
    complexity: 'medium',
    note: 'A different page from the comparison, and the distinction is the whole reason it has its own family. The comparison answers city A against city B. The calculator answers what one place costs for one household, which is the question somebody asks once they have already chosen.',
  },
  {
    id: 'income-tax', name: 'Tax calculator', family: 'tools.calculator',
    markets: ['all eleven'],
    competitor: 'national tax authorities and accounting software',
    inputs: ['income', 'country', 'status'],
    sources: ['tax-rules-verified'],
    leadsTo: ['premium-tool'],
    complexity: 'research',
    note: 'The largest number in the research and the least winnable. It is in the list so that nobody proposes it later as if it were new.',
  },
];

function withMetrics(list) {
  const u = researchUrl('data/atlas/tools-queue-metrics.json');
  const m = u ? JSON.parse(readFileSync(u, 'utf8')).metrics : {};
  return list.map((t) => ({ ...t, volume: null, difficulty: null, cpcUsd: null, ...(m[t.id] || {}) }));
}

export const TOOLS = withMetrics(RAW_TOOLS);

const demandScore = (v) => (v == null ? 0.25 : Math.min(1, Math.log10(v + 1) / 5));
const winnability = (d) => (d == null ? 0.6 : Math.max(0, 1 - d / 100));
const valueScore = (c) => (c == null ? 0.2 : Math.min(1, c / 5));
const buildScore = (c) => 1 - (COMPLEXITY[c] - 1) / 5;
const sourcesReady = (t, blocked) => t.sources.every((s) => s.startsWith('none') || !blocked.has(s));

// The queue. Shippability is a real term rather than a footnote: a tool that
// needs three sources nobody has is not a first build however good it is.
export function queue(blockedSources = new Set()) {
  return TOOLS.map((t) => {
    const ready = sourcesReady(t, blockedSources);
    const score = demandScore(t.volume) * 0.3 + winnability(t.difficulty) * 0.2 + valueScore(t.cpcUsd) * 0.25 + buildScore(t.complexity) * 0.25;
    return {
      ...t,
      sourcesReady: ready,
      missingSources: t.sources.filter((s) => !s.startsWith('none') && blockedSources.has(s)),
      score: Math.round(score * 1000) / 1000,
      // Ready to build now beats a better tool that cannot be built yet, and
      // the penalty is stated rather than hidden inside the score.
      queueScore: Math.round(score * (ready ? 1 : 0.45) * 1000) / 1000,
    };
  }).sort((a, b) => b.queueScore - a.queueScore);
}

export function buildable(blockedSources = new Set()) {
  return queue(blockedSources).filter((t) => t.sourcesReady);
}

// Tools that exist as code rather than as a specification. The brief was
// explicit that a buildable tool left unbuilt is not progress, so the two
// states are separate: `sourcesReady` says it could be built, `built` says
// somebody did.
export const built = () => TOOLS.filter((t) => t.implementation).map((t) => t.id);
export const unbuiltButBuildable = (blockedSources = new Set()) =>
  buildable(blockedSources).filter((t) => !t.implementation).map((t) => t.id);
