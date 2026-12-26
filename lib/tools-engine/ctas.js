// The two LIVDAR sections each tool leads into. The primary one is the engine
// tool's own `cta`; the secondary one follows from its family (what a reader
// of that kind of tool does next), unless the tool sets `cta2`. The two are
// always different sections.
//
// CTA_BY_SLUG comes first. It holds the tools whose next step is a page
// outside the app's tabs: the trip planner (/plan, day by day, one to three
// days, the 25 LIVDAR cities) or the Atlas (cost of living, salaries, weather
// and holidays by country). It also holds the ten original tools, which have
// no `cta` of their own.

// Every section a tool can lead into. /plan was checked on livdar.com on
// 2026-12-26: it builds the plan without a model key ("no AI") and opens on
// the city passed as ?city=. The Atlas hub exists in the languages below; the
// other languages open the English one, as every app link does.
export const CTA_TARGETS = {
  pulse: { path: '/#pulse', label: 'Open Pulse', line: 'What is happening in your city now.' },
  areas: { path: '/#areas', label: 'Explore areas', line: 'Neighbourhoods and what they are like to live in.' },
  work: { path: '/#work', label: 'Find work', line: 'Live job listings by city.' },
  stay: { path: '/#stay', label: 'Find a stay', line: 'Places to stay, by neighbourhood.' },
  move: { path: '/#move', label: 'Plan getting around', line: 'Airports, rail and metro, with line status.' },
  walkingTour: { path: '/walking-tour', label: 'Watch walking tours', line: 'Street-level video of the cities in LIVDAR.' },
  plan: { path: '/plan', label: 'Plan your days', line: 'A day-by-day plan with places, events and weather.' },
  atlas: { path: '/en/atlas/', label: 'Open the Atlas', line: 'Cost of living, salaries, weather and holidays by country.' },
};
export const CTA_KEYS = Object.keys(CTA_TARGETS);
export const ATLAS_HUB_LANGS = ['en', 'de', 'es', 'fr', 'it', 'ja', 'pl', 'pt'];

export const CTA_BY_SLUG = {
  // The ten original tools.
  'schengen-calculator': ['plan', 'atlas'],
  'long-weekend-planner': ['plan', 'stay'],
  'time-zone-overlap-calculator': ['work', 'pulse'],
  'packing-list-generator': ['plan', 'stay'],
  'where-to-go-by-weather': ['atlas', 'plan'],
  'road-trip-fuel-cost-calculator': ['move', 'stay'],
  'trip-expense-splitter': ['plan', 'stay'],
  'rent-split-calculator': ['areas', 'stay'],
  'commute-cost-calculator': ['move', 'areas'],
  'moving-checklist-generator': ['areas', 'atlas'],
  // A trip with days to fill.
  'sightseeing-day-planner': ['plan', 'walkingTour'],
  'itinerary-overlap-checker': ['plan', 'stay'],
  'pass-break-even-calculator': ['plan', 'move'],
  'travel-budget-pace-calculator': ['plan', 'stay'],
  'layover-calculator': ['move', 'plan'],
  'accessible-travel-checklist': ['stay', 'plan'],
  'baby-travel-checklist': ['stay', 'plan'],
  'total-travel-time-calculator': ['move', 'plan'],
  'travel-mode-comparison': ['move', 'plan'],
  'road-trip-planner': ['move', 'plan'],
  'flight-arrival-time-calculator': ['move', 'plan'],
  'jet-lag-calculator': ['plan', 'stay'],
  'etias-eta-checker': ['plan', 'stay'],
  'passport-validity-checker': ['plan', 'stay'],
  'golden-hour-calculator': ['walkingTour', 'plan'],
  'sunrise-sunset-calculator': ['walkingTour', 'plan'],
  'school-holidays-by-country': ['plan', 'atlas'],
  'sea-temperature-by-month': ['atlas', 'plan'],
  'city-tourist-tax-calculator': ['stay', 'plan'],
  // A trip for work: a place to stay, not a job.
  'conference-trip-budget-calculator': ['stay', 'move'],
  'team-retreat-budget-calculator': ['stay', 'plan'],
  'travel-expense-report-calculator': ['stay', 'move'],
  // Choosing a country or a city to live in.
  'relocation-budget-calculator': ['atlas', 'areas'],
  'city-comparison-scorecard': ['atlas', 'areas'],
  'job-offer-comparison': ['work', 'atlas'],
  'salary-converter': ['work', 'atlas'],
  'minimum-wage-by-country': ['atlas', 'work'],
  'study-abroad-budget-calculator': ['atlas', 'areas'],
  'international-school-cost-calculator': ['areas', 'atlas'],
  'retirement-runway-calculator': ['atlas', 'areas'],
  'days-abroad-calculator': ['atlas', 'move'],
  'money-transfer-comparison': ['atlas', 'work'],
  'rent-affordability-calculator': ['areas', 'atlas'],
  'rent-to-income-ratio-calculator': ['areas', 'atlas'],
  'frost-date-calculator': ['atlas', 'areas'],
};

export const CTA_ORDER = ['pulse', 'stay', 'areas', 'walkingTour', 'work', 'move'];

const BY_FAMILY = {
  flights: 'stay', driving: 'stay', mobility: 'pulse', pets: 'stay',
  home: 'work', housing: 'areas', living: 'areas', education: 'stay', study: 'stay',
  pay: 'areas', time: 'pulse', 'trip-money': 'stay', budget: 'stay',
  cruise: 'walkingTour', events: 'pulse', medical: 'areas', outdoors: 'stay', units: 'pulse',
};

export function primaryCta(tool) {
  return CTA_BY_SLUG[tool.slug]?.[0] || tool.cta;
}

export function secondaryCta(tool) {
  if (CTA_BY_SLUG[tool.slug]) return CTA_BY_SLUG[tool.slug][1];
  const want = tool.cta2 || BY_FAMILY[tool.family];
  if (want && want !== tool.cta) return want;
  return CTA_ORDER.find((k) => k !== tool.cta);
}

// What a button shows and opens: the English target, with the page's own
// words ([label, line]) when the page is in another language.
export function ctaView(key, lang = 'en', words = null) {
  const base = CTA_TARGETS[key];
  if (!base) return null;
  const path = key === 'atlas' && ATLAS_HUB_LANGS.includes(lang) ? `/${lang}/atlas/` : base.path;
  const own = words?.[key];
  return own ? { path, label: own[0], line: own[1] } : { ...base, path };
}
