// Verticals, families, the axis each family varies on, and what each family
// is worth.
//
// A family is one question asked about one kind of entity. The candidate
// space is entities times useful variants times the markets where the answer
// actually differs, which is not the same as the number of languages: a page
// exists in a second market only when that market readers get a different
// answer or ask a different question.
//
// `axis` says what a second copy of a page would be.
//
//   'language'  the answer is the same fact everywhere and only the wording
//               changes, so there is one page per language. en-US and en-GB
//               share it unless measurement shows the intents diverge.
//   'audience'  the answer depends on who is asking: a visa rule, a tax
//               treaty, a bank account, a health cover, a move from one
//               country to another. One page per market, and the pages are
//               not translations of each other.
//   'origin'    the answer depends on where the reader travels from: routes,
//               flight time, connections. One page per market.
//   'persona'   the answer depends on what kind of person is asking, not on
//               their passport: a family, a student, a remote worker and a
//               retiree want different neighbourhoods in the same city, and
//               the ranking of those neighbourhoods is the page. Persona
//               multiplies within a market rather than across markets.
//   'time'      the answer depends on when it is asked. This is the Pulse
//               axis and it does not mean one page per date: it means one
//               page per window, rewritten, which is what the research on
//               2026-09-24 found earning.
//
// Three fields were added on 2026-09-24 so that a family says what it is for
// rather than only what it is.
//
//   `leadsTo`       which transactions in lib/atlas/monetisation.js this
//                   family leads to. A family that leads to none says so.
//                   It is not called monetisation because that name is
//                   already taken by the numeric prior below, and a key
//                   collision inside a family literal is silent.
//   `aeo`           which answer blocks from lib/atlas/aeo.js the page has to
//                   carry to be quotable by an answer engine.
//   `indexPolicy`   what actually gets indexed. Not every combination that is
//                   worth computing is worth putting in a sitemap, and the
//                   local business and community families exist precisely
//                   because the hub is indexable and the individual item
//                   usually is not.
//   `evidenceState` how much is really known. 'measured' means Livdar has
//                   volume for it, 'competitor-observed' means a competitor
//                   was seen earning on that shape, and
//                   'declared-pending-measurement' means it is in the
//                   taxonomy on product judgement alone and has not earned a
//                   market yet.
//
// What each family is worth to the programme (its priority, the priors that
// rank it and the research behind them) is commercial policy and lives in the
// private seo-data repository. lib/atlas/policy.js reads it when SEO_DATA_DIR
// is set; the application uses only the committed market gate flags.
//
// `scope` selects the entities. It is a rule over real data, never a hand
// picked list, so the inventory is reproducible from the ingested datasets.
//
// `requiredSources` are the source ids from data/atlas/sources.json that must
// be present, current and licensed before a candidate can reach data_ready.
// A family whose sources do not exist yet is enumerated as a candidate and
// blocked at the gate, which is the honest state: the combination is real,
// the page is not publishable.

import { POI_CATEGORIES } from './poi-gate.js';

export const VERTICALS = {
  destinations: 'Cities, countries and what they are like',
  weather: 'Weather and seasonality',
  neighbourhoods: 'Districts and where to stay or live',
  airports: 'Airports, terminals and transfers',
  'cost-of-living': 'What daily life costs',
  rents: 'Renting a home',
  property: 'Buying property',
  relocation: 'Moving to a place',
  visas: 'Visas and residency',
  work: 'Working, jobs and salaries',
  taxes: 'Tax and social contributions',
  transport: 'Getting around and getting there',
  safety: 'Safety and risk',
  health: 'Healthcare and insurance',
  education: 'Schools, universities and study',
  banking: 'Banking and money',
  connectivity: 'Internet, SIM and staying online',
  activities: 'Things to do and attractions',
  events: 'Events and seasons',
  comparisons: 'City and country comparisons',
  rankings: 'Ranked lists and indexes across places',
  tools: 'Calculators and comparison tools',
  // Added 2026-09-24 for the product surfaces that had no taxonomy at all.
  places: 'Cafes, restaurants, gyms, coworking and the rest of what is in a city',
  stay: 'Somewhere to sleep, from one night to one year',
  sport: 'Running, riding, paddling, climbing and the water',
  community: 'Meeting people who are also new here',
  services: 'The practical business of living somewhere: registration, utilities, admin',
};


// Entity scopes. Each returns ids from the ingested store. `tier` is the
// population tier from the GeoNames ingest; `hasAirport` means a scheduled
// IATA airport within the stated distance, which is the data backed way of
// saying a place people actually travel to.
export const SCOPES = {
  'city:t1': { entity: 'city', tierMax: 1 },
  'city:t2': { entity: 'city', tierMax: 2 },
  'city:t3': { entity: 'city', tierMax: 3 },
  'city:t2+air': { entity: 'city', tierMax: 2, airportWithinKm: 80 },
  'city:t3+air': { entity: 'city', tierMax: 3, airportWithinKm: 60 },
  'city:t1+air': { entity: 'city', tierMax: 1, airportWithinKm: 120 },
  neighbourhood: { entity: 'neighbourhood' },
  airport: { entity: 'airport' },
  'airport:linked': { entity: 'airport', linkedCity: true },
  country: { entity: 'country' },
  // One page per region that has public holidays of its own: sixteen German
  // states, nineteen Spanish communities, twenty six Swiss cantons and the
  // Italian and French regions that add days. Counted from the source rather
  // than projected, because the source is built.
  subdivision: { entity: 'subdivision' },
  'city:activity': { entity: 'city-activity', climateCities: true, tierMax: 2, activities: 4 },
  'tool:global': { entity: 'tool', count: 1 },
  'ranking:list': { entity: 'ranking', count: 8 },
  // Scopes whose entities do not exist yet. The count is zero rather than a
  // projection, so the inventory reports what is real and the gap report
  // reports the projection separately. A family on one of these is a real
  // combination with no data behind it, which is exactly the state the funnel
  // was built to show.
  'poi:gated': { entity: 'poi', count: 0, pendingSource: 'places-data-verified', projectedPerCity: 40, note: 'Individual places, after lib/atlas/poi-gate.js has refused most of them.' },
  'venue:major': { entity: 'venue', count: 0, pendingSource: 'venue-data-verified', projectedPerCity: 8 },
  'event-series': { entity: 'event-series', count: 0, pendingSource: 'events-verified', projectedGlobal: 400 },
  'route:named': { entity: 'route', count: 0, pendingSource: 'sport-routes-verified', projectedPerCity: 25 },
  // Country pairs, built by the same rule as city pairs: neighbours, and the
  // pairs a reader would really weigh against each other, never the full
  // cross product of 249 countries.
  'country:pair': { entity: 'country-pair' },
};

export const RANKING_MEASURES = [
  'cost-of-living-by-city', 'cost-of-living-by-country',
  'rent-by-city', 'salaries-by-city',
  'safety-by-city', 'safety-by-country',
  'quality-of-life-by-city', 'internet-speed-by-city',
];

const MONTH_VARIANTS = 12;

export const PRICE_ITEMS = [
  'petrol', 'diesel', 'electricity', 'groceries-basket',
  'restaurant-meal', 'coffee', 'public-transport-ticket', 'mobile-data',
];

// The lists below are the variant dimensions for the surfaces added on
// 2026-09-24. The evidence that put each entry there is research and lives in
// the private seo-data repository, next to the family policy.

// Places. Ten categories, defined in lib/atlas/poi-gate.js.
export { POI_CATEGORIES };

export const NEIGHBOURHOOD_CATEGORIES = ['restaurants', 'cafes', 'bars', 'nightlife'];

// Who is asking. This is the persona axis, and it is the one that turns a
// neighbourhood list into a decision. Each persona changes the ranking, not
// the wording.
export const PERSONAS = [
  { id: 'family' },
  { id: 'expat' },
  { id: 'remote-worker' },
  { id: 'student' },
  { id: 'short-stay' },
  { id: 'retiree' },
];

// Pulse windows. Four, and the two biggest Pulse pages found anywhere are in
// this list: this weekend and today.
export const TIME_WINDOWS = [
  { id: 'today' },
  { id: 'tonight' },
  { id: 'this-weekend' },
  { id: 'this-month' },
];

export const EVENT_TYPES = [
  { id: 'concerts' },
  { id: 'festivals' },
  { id: 'exhibitions' },
  { id: 'sports' },
  { id: 'markets' },
  { id: 'nightlife' },
  { id: 'food' },
  { id: 'free' },
];

export const STAY_TYPES = [
  { id: 'hotel' },
  { id: 'apartment' },
  { id: 'room' },
  { id: 'coliving' },
  { id: 'monthly' },
  { id: 'student' },
  { id: 'serviced' },
];

export const SPORT_ACTIVITIES = [
  { id: 'running' },
  { id: 'cycling' },
  { id: 'hiking' },
  { id: 'surf' },
  { id: 'paddleboarding' },
  { id: 'kayaking' },
  { id: 'sailing' },
  { id: 'diving' },
  { id: 'swimming' },
  { id: 'climbing' },
];

// Community topics, taken from the hubs that actually rank on Meetup rather
// than from a list of things people might want.
export const COMMUNITY_TOPICS = [
  { id: 'newcomers' },
  { id: 'networking' },
  { id: 'language-exchange' },
  { id: 'social' },
  { id: 'running-club' },
  { id: 'outdoor' },
];

export const JOB_CATEGORIES = [
  { id: 'tech' },
  { id: 'english-speaking' },
  { id: 'visa-sponsorship' },
  { id: 'remote' },
  { id: 'hospitality' },
  { id: 'for-expats' },
];

export const CALCULATORS = [
  { id: 'net-salary' },
  { id: 'rent-affordability' },
  { id: 'moving-cost' },
  { id: 'commute' },
  { id: 'relocation-budget' },
  { id: 'travel-budget' },
  { id: 'income-tax' },
  { id: 'visa-eligibility' },
];

export const MATCHERS = [
  { id: 'where-should-i-live' },
  { id: 'neighbourhood-matcher' },
  { id: 'destination-matcher' },
];

export const SERVICE_TYPES = ['pharmacies', 'hospitals-walk-in', 'immigration-office', 'supermarkets', 'emergency-numbers', 'post-and-parcels'];
export const ADMIN_TOPICS = ['address-registration', 'driving-licence', 'utilities', 'internet-setup', 'childcare', 'moving-services'];


export const FAMILIES = {
  // Relocation. The reader is moving their life, which is the most valuable
  // decision Livdar can be present for.
  'relocation.city': {
    vertical: 'relocation', axis: 'audience', scope: 'city:t3', variants: 1,
    intent: 'What moving to this city from the reader country involves',
    requiredSources: ['geonames-cities', 'cost-of-living-city-verified', 'visa-rules-verified'], minWords: 360,
    uniqueness: 'this city against the reader home costs and rules',
  },
  'relocation.country': {
    vertical: 'relocation', axis: 'audience', scope: 'country', variants: 1,
    intent: 'What moving to this country from the reader country involves',
    requiredSources: ['visa-rules-verified', 'cost-of-living-verified'], minWords: 360,
    uniqueness: 'the move between this pair of countries, not a generic move',
  },

  // Visas and residency. High intent, high stakes, and genuinely different
  // for every passport, which is what makes it an audience axis family.
  'visas.country-visit': {
    vertical: 'visas', axis: 'audience', scope: 'country', variants: 1,
    intent: 'Whether the reader needs a visa to visit this country and for how long',
    requiredSources: ['visa-rules-verified'], minWords: 300,
    uniqueness: 'the entry rule for this passport and this destination',
  },
  'visas.country-residency': {
    vertical: 'visas', axis: 'audience', scope: 'country', variants: 1,
    intent: 'How the reader can get residency in this country',
    requiredSources: ['visa-rules-verified'], minWords: 340,
    uniqueness: 'the residence routes open to this nationality',
  },
  'visas.country-digital-nomad': {
    vertical: 'visas', axis: 'audience', scope: 'country', variants: 1,
    intent: 'Whether this country has a remote work visa and whether the reader qualifies',
    requiredSources: ['visa-rules-verified'], minWords: 320,
    uniqueness: 'the scheme, the income threshold and how it applies to this market',
  },
  'visas.country-work-permit': {
    vertical: 'visas', axis: 'audience', scope: 'country', variants: 1,
    intent: 'How the reader gets the right to work in this country and who sponsors it',
    requiredSources: ['visa-rules-verified', 'work-rules-verified'], minWords: 340,
    uniqueness: 'the permit routes and the sponsorship rules for this nationality',
  },

  // Work, jobs and salaries.
  'work.city-salaries': {
    vertical: 'work', axis: 'language', scope: 'city:t3', variants: 1,
    intent: 'What people earn in this city and what that buys',
    requiredSources: ['geonames-cities', 'salary-city-verified'], minWords: 320,
    uniqueness: 'salary levels by role for this city against its country',
  },
  'work.city-jobs': {
    vertical: 'work', axis: 'language', scope: 'city:t2', variants: 1,
    intent: 'What the job market in this city looks like and who is hiring',
    // A city page cannot answer a city question from a national series.
    // The country salary source says what the country pays on average; what
    // this page claims is what one city's job market looks like, and those
    // are different facts. It waits for the city level source rather than
    // borrowing the national one, which is the same correction already made
    // for the city cost of living and city rent families.
    requiredSources: ['geonames-cities', 'salary-city-verified', 'work-rules-verified'], minWords: 340,
    uniqueness: 'the industries and employers that actually exist in this city',
  },
  'work.country-working': {
    vertical: 'work', axis: 'audience', scope: 'country', variants: 1,
    intent: 'Whether the reader can work in this country and what it takes',
    requiredSources: ['work-rules-verified'], minWords: 340,
    uniqueness: 'the rules that apply to this nationality in this country',
  },

  // Cost of living.
  'cost-of-living.city': {
    vertical: 'cost-of-living', axis: 'language', scope: 'city:t3', variants: 1,
    intent: 'What a month of daily life costs in this city',
    requiredSources: ['geonames-cities', 'cost-of-living-city-verified'], minWords: 320,
    uniqueness: 'the measured prices for this city and how they sit against its country',
  },
  'cost-of-living.city-vs-market': {
    vertical: 'cost-of-living', axis: 'audience', scope: 'city:t2', variants: 1,
    intent: 'How this city costs compare with what the reader pays at home',
    requiredSources: ['geonames-cities', 'cost-of-living-city-verified'], minWords: 340,
    uniqueness: 'the comparison against this market own price level, which changes the answer entirely',
  },

  'cost-of-living.country': {
    vertical: 'cost-of-living', axis: 'language', scope: 'country', variants: 1,
    intent: 'What daily life costs in this country, and how that compares with its neighbours',
    requiredSources: ['cost-of-living-verified'], minWords: 320,
    uniqueness: 'the measured national price level, its spread between cities, and the date it was measured',
  },
  // The reader own country as the fixed side of the comparison. Sixteen of
  // livingcost.org top twenty pages in en-GB are /cost/{other}/united-kingdom.
  // The same site in another market would rank a different set of URLs, so
  // this is the audience axis in its clearest form: not a translation, a
  // different page with a different answer.
  'cost-of-living.country-vs-market': {
    vertical: 'cost-of-living', axis: 'audience', scope: 'country', variants: 1,
    intent: 'What this country costs compared with the reader own country',
    requiredSources: ['cost-of-living-verified'], minWords: 340,
    uniqueness: 'one side of the comparison is the reader own country, so no two markets can share the page',
  },
  'cost-of-living.item-country': {
    vertical: 'cost-of-living', axis: 'language', scope: 'country', variants: PRICE_ITEMS.length,
    intent: 'What one everyday item costs in this country, with the date and the source of the price',
    requiredSources: ['item-price-verified'], minWords: 260,
    uniqueness: 'one measured price series for one item in one country, against the regional average',
  },

  // Housing.
  'rents.city': {
    vertical: 'rents', axis: 'language', scope: 'city:t3', variants: 1,
    intent: 'What renting costs in this city and what the market is like',
    requiredSources: ['geonames-cities', 'rent-city-verified'], minWords: 320,
    uniqueness: 'the rent levels by size and district for this city',
  },
  // Added 2026-09-25. The Stay surface needed a family whose source is built,
  // and this is the only question the rent series can answer honestly: not what
  // rent costs, which Eurostat does not publish, but how much rents have moved
  // and how that compares with the other thirty six countries. Two markets
  // regulate the annual increase and ask about it every year, which is why the
  // Dutch and French numbers are the largest in the surface.
  'rents.country-inflation': {
    vertical: 'rents', axis: 'audience', scope: 'country', variants: 1,
    intent: 'How much rents have risen in this country, and where that sits against the rest',
    requiredSources: ['rent-index-verified'], minWords: 300,
    uniqueness: 'this country index against 2015, its annual change and its rank among the thirty six',
    evidenceState: 'measured',
    leadsTo: ['rental-lead'],
    aeo: ['direct-answer', 'fact-table'],
    indexPolicy: 'always, for a country in the European series',
  },
  'rents.neighbourhood': {
    vertical: 'rents', axis: 'language', scope: 'neighbourhood', variants: 1,
    intent: 'What renting costs in this district',
    requiredSources: ['geonames-cities', 'rent-city-verified'], minWords: 280,
    uniqueness: 'district level rent against the city average',
  },
  'property.city-buy': {
    vertical: 'property', axis: 'language', scope: 'city:t2', variants: 1,
    intent: 'What buying property in this city involves and what it costs',
    leadsTo: ['property-lead', 'relocation-service'],
    requiredSources: ['geonames-cities', 'property-price-verified'], minWords: 340,
    uniqueness: 'the purchase costs, taxes and price levels for this city',
  },

  // Money and the state.
  'taxes.country': {
    vertical: 'taxes', axis: 'audience', scope: 'country', variants: 1,
    intent: 'What the reader would pay in tax in this country and how it interacts with home',
    requiredSources: ['tax-rules-verified'], minWords: 340,
    uniqueness: 'the treaty position between this market and this country',
  },
  'taxes.country-remote-work': {
    vertical: 'taxes', axis: 'audience', scope: 'country', variants: 1,
    intent: 'What the reader owes when working remotely from this country',
    requiredSources: ['tax-rules-verified', 'visa-rules-verified'], minWords: 340,
    uniqueness: 'the residence trigger and the social contribution rule for this pair of countries',
  },
  'banking.country': {
    vertical: 'banking', axis: 'audience', scope: 'country', variants: 1,
    intent: 'How the reader opens an account and moves money in this country',
    leadsTo: ['banking-referral'],
    requiredSources: ['banking-rules-verified'], minWords: 300,
    uniqueness: 'what a holder of this market documents can actually open',
  },

  // Health and education.
  'health.country': {
    vertical: 'health', axis: 'audience', scope: 'country', variants: 1,
    intent: 'What healthcare the reader can use in this country and what cover is needed',
    leadsTo: ['insurance'],
    requiredSources: ['health-rules-verified'], minWords: 320,
    uniqueness: 'the cover this market residents carry and where it stops',
  },
  'health.city': {
    vertical: 'health', axis: 'language', scope: 'city:t2', variants: 1,
    intent: 'What healthcare looks like on the ground in this city',
    requiredSources: ['geonames-cities', 'health-rules-verified'], minWords: 320,
    uniqueness: 'the hospitals, the waiting times and the private options in this city',
  },
  'education.city-schools': {
    vertical: 'education', axis: 'language', scope: 'city:t1', variants: 1,
    intent: 'What school options a family has in this city',
    requiredSources: ['geonames-cities', 'school-data-verified'], minWords: 320,
    uniqueness: 'the schools and curricula present in this city',
  },
  'education.city-universities': {
    vertical: 'education', axis: 'language', scope: 'city:t2', variants: 1,
    intent: 'What studying in this city involves, from admission to what it costs',
    requiredSources: ['geonames-cities', 'school-data-verified'], minWords: 340,
    uniqueness: 'the institutions, the fees and the student costs of this city',
  },

  'connectivity.country-sim-gap': {
    vertical: 'connectivity', axis: 'audience', scope: 'country', variants: 1,
    intent: 'How the reader gets online in this country, when no Livdar eSIM page covers it yet',
    leadsTo: ['esim-sale'],
    requiredSources: ['connectivity-data-verified'], minWords: 300,
    uniqueness: 'a country the eSIM catalogue does not cover, answered for this market',
    excludesEsimDestinations: true,
  },
  'connectivity.city-online': {
    vertical: 'connectivity', axis: 'language', scope: 'city:t2', variants: 1,
    intent: 'How to work online from this city: speeds, cafes and coworking',
    leadsTo: ['esim-sale'],
    requiredSources: ['geonames-cities', 'connectivity-data-verified'], minWords: 300,
    uniqueness: 'this city measured speeds and the places that exist in it',
    note: 'Links to the eSIM pages. It never restates what they already answer.',
  },

  // Comparisons. High intent by nature: a reader comparing is a reader
  // deciding.
  'comparisons.city-vs-city': {
    vertical: 'comparisons', axis: 'language', scope: 'city:pair', variants: 1,
    intent: 'How these two cities compare for living or visiting',
    requiredSources: ['geonames-cities', 'cost-of-living-city-verified'], minWords: 340,
    uniqueness: 'the measured differences between exactly this pair',
  },
  'comparisons.city-vs-home': {
    vertical: 'comparisons', axis: 'audience', scope: 'city:t2', variants: 1,
    intent: 'How this city compares with where the reader lives now',
    requiredSources: ['geonames-cities', 'cost-of-living-city-verified'], minWords: 340,
    uniqueness: 'the comparison is against this market own baseline, so no two markets share it',
  },

  'tools.cost-comparison': {
    vertical: 'tools', axis: 'language', scope: 'tool:global', variants: 1,
    intent: 'Compare what two places cost, side by side, with the reader own numbers',
    requiredSources: ['cost-of-living-verified'], minWords: 260,
    uniqueness: 'it computes an answer for the pair the reader chooses, so no two visits see the same page',
  },
  'tools.cost-calculator': {
    vertical: 'tools', axis: 'language', scope: 'tool:global', variants: 1,
    intent: 'What a given salary or budget is worth in another place',
    requiredSources: ['cost-of-living-verified'], minWords: 260,
    uniqueness: 'the answer is computed from the reader own figure',
  },
  'rankings.index': {
    vertical: 'rankings', axis: 'language', scope: 'ranking:list', variants: 1,
    intent: 'Which places rank highest or lowest on one measure, ordered and dated',
    requiredSources: ['cost-of-living-verified'], minWords: 260,
    uniqueness: 'one page per measure and scope, carrying the full ordered list and the date it was computed',
  },


  // Areas. What is in a city, and which part of it suits whom.
  'places.city-category': {
    vertical: 'places', axis: 'language', scope: 'city:t2', variants: POI_CATEGORIES.length,
    intent: 'The places of one kind that are worth knowing about in this city',
    requiredSources: ['geonames-cities', 'places-data-verified'], minWords: 300,
    uniqueness: 'the places that exist in this city, ranked, with what distinguishes each',
    evidenceState: 'competitor-observed',
    leadsTo: ['promoted-listing', 'experience-booking', 'coworking-booking'],
    aeo: ['definition', 'fact-table'],
    indexPolicy: 'always',
  },
  'places.neighbourhood-category': {
    vertical: 'places', axis: 'language', scope: 'neighbourhood', variants: NEIGHBOURHOOD_CATEGORIES.length,
    intent: 'The places of one kind inside one neighbourhood',
    requiredSources: ['neighbourhood-facts-verified', 'places-data-verified'], minWords: 280,
    uniqueness: 'this neighbourhood own places, which is a different set from the city list rather than a subset of it',
    evidenceState: 'competitor-observed',
    note: 'Four categories rather than ten. The neighbourhood level is proven for eating and drinking and for nothing else yet.',
    leadsTo: ['promoted-listing'],
    aeo: ['definition', 'fact-table'],
    indexPolicy: 'gated by neighbourhood demand',
  },
  'places.poi': {
    vertical: 'places', axis: 'language', scope: 'poi:gated', variants: 1,
    intent: 'One place, when that place is searched for by name',
    requiredSources: ['places-data-verified'], minWords: 260,
    uniqueness: 'the gate in lib/atlas/poi-gate.js refuses anything that would be a template with a name swapped in',
    evidenceState: 'competitor-observed',
    leadsTo: ['promoted-listing', 'experience-booking'],
    aeo: ['definition', 'direct-answer'],
    indexPolicy: 'gated by poi-gate, hub otherwise',
  },
  'neighbourhoods.city-best-for': {
    vertical: 'neighbourhoods', axis: 'persona', scope: 'city:t2', variants: PERSONAS.length,
    intent: 'Which areas of this city suit one kind of person, and why',
    requiredSources: ['geonames-cities', 'neighbourhood-facts-verified', 'rent-city-verified'], minWords: 340,
    uniqueness: 'the ranking changes completely with the persona, so six personas are six different answers rather than six wordings',
    evidenceState: 'measured',
    leadsTo: ['stay-booking', 'rental-lead'],
    aeo: ['direct-answer', 'comparison'],
    indexPolicy: 'always',
  },

  // Pulse. Four shapes, and only one of them expires.
  'events.city-window': {
    vertical: 'events', axis: 'time', scope: 'city:t2', variants: TIME_WINDOWS.length,
    intent: 'What is on in this city today, tonight, this weekend or this month',
    requiredSources: ['geonames-cities', 'events-verified'], minWords: 260,
    uniqueness: 'one URL per window, rewritten continuously, never one page per date',
    evidenceState: 'measured',
    lifecycleShape: 'temporal-hub',
    leadsTo: ['ticket', 'stay-booking', 'promoted-listing'],
    aeo: ['dated-list', 'direct-answer'],
    indexPolicy: 'always',
  },
  'events.city-type': {
    vertical: 'events', axis: 'language', scope: 'city:t2', variants: EVENT_TYPES.length,
    intent: 'Everything of one kind that is on in this city',
    requiredSources: ['geonames-cities', 'events-verified'], minWords: 260,
    uniqueness: 'this city own listings for this kind of event, dated and ordered',
    evidenceState: 'measured',
    lifecycleShape: 'temporal-hub',
    leadsTo: ['ticket', 'stay-booking'],
    aeo: ['dated-list'],
    indexPolicy: 'always',
  },
  'events.recurring': {
    vertical: 'events', axis: 'language', scope: 'event-series', variants: 1,
    intent: 'One named event that comes back every year, with this year dates and what to know',
    requiredSources: ['events-verified'], minWords: 340,
    uniqueness: 'the year lives in the content and not in the URL, so the page accumulates rather than restarting each January',
    evidenceState: 'competitor-observed',
    lifecycleShape: 'recurring-event',
    leadsTo: ['ticket', 'stay-booking'],
    aeo: ['direct-answer', 'dated-list', 'definition'],
    indexPolicy: 'always',
  },
  'events.country-holidays': {
    vertical: 'events', axis: 'language', scope: 'country', variants: 1,
    intent: 'Which days are public holidays in this country, which of them the whole country keeps, and which fall where they are worth a long weekend',
    requiredSources: ['events-verified'], minWords: 300,
    uniqueness: 'this country dated list for this year, split into the days kept everywhere and the days kept only in named regions',
    evidenceState: 'measured',
    lifecycleShape: 'recurring-event',
    leadsTo: ['stay-booking', 'ticket'],
    aeo: ['direct-answer', 'dated-list'],
    indexPolicy: 'always',
  },
  'events.subdivision-holidays': {
    vertical: 'events', axis: 'language', scope: 'subdivision', variants: 1,
    intent: 'Which days are public holidays in this region, and how many more than the rest of the country gets',
    requiredSources: ['events-verified'], minWords: 280,
    uniqueness: 'this region dated list against its own country, which is the comparison the national page cannot make',
    evidenceState: 'measured',
    lifecycleShape: 'recurring-event',
    leadsTo: ['stay-booking', 'ticket'],
    aeo: ['direct-answer', 'dated-list'],
    indexPolicy: 'always',
  },
  'events.series-city': {
    vertical: 'events', axis: 'language', scope: 'city:t1', variants: 3,
    intent: 'One recurring event series as it runs in this city',
    requiredSources: ['events-verified'], minWords: 280,
    uniqueness: 'the series in this city specifically: its venues here, its dates here, its prices here',
    evidenceState: 'competitor-observed',
    lifecycleShape: 'event-series',
    leadsTo: ['ticket'],
    aeo: ['dated-list', 'direct-answer'],
    indexPolicy: 'always',
  },

  // Stay. Every length from one night to one year.
  'stay.city-type': {
    vertical: 'stay', axis: 'language', scope: 'city:t2', variants: STAY_TYPES.length,
    intent: 'Where to stay in this city for one length of stay, and what it costs',
    requiredSources: ['geonames-cities', 'stay-inventory-verified'], minWords: 300,
    uniqueness: 'real availability and real prices for this city and this kind of stay',
    evidenceState: 'measured',
    leadsTo: ['stay-booking', 'rental-lead', 'coliving', 'student-housing'],
    aeo: ['fact-table', 'direct-answer'],
    indexPolicy: 'always',
  },
  'stay.near-venue': {
    vertical: 'stay', axis: 'language', scope: 'venue:major', variants: 1,
    intent: 'Where to stay near one venue, for people going to something there',
    requiredSources: ['venue-data-verified', 'stay-inventory-verified'], minWords: 280,
    uniqueness: 'distance and route from each option to this venue, which no general hotel list carries',
    evidenceState: 'measured',
    leadsTo: ['stay-booking'],
    aeo: ['fact-table', 'direct-answer'],
    indexPolicy: 'always',
  },

  // Sport. Activity hubs always; routes only when the route has a name.
  'sport.city-activity': {
    vertical: 'sport', axis: 'language', scope: 'city:t2', variants: SPORT_ACTIVITIES.length,
    intent: 'Doing one activity in or around this city: where, when and what conditions to expect',
    requiredSources: ['geonames-cities', 'sport-routes-verified'], minWords: 300,
    uniqueness: 'the spots and routes that exist here, with the conditions that decide whether today is any good',
    evidenceState: 'measured',
    measuredOutcome: { source: 'data/atlas/probes/work-sport-community-2026-09-24.json', finding: 'Confirmed in every market probed, consistently modest demand at low difficulty (figures in seo-data).', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    leadsTo: ['sport-rental', 'experience-booking'],
    aeo: ['definition', 'fact-table'],
    indexPolicy: 'always',
    note: 'Live conditions are a data feed on the page, not a second page. A wind reading does not deserve a URL.',
  },
  // Added 2026-09-25. The Sport surface had two families and both need the
  // route extract that this environment cannot reach, so the surface carried no
  // page at all. This one is the half of the question the built data answers:
  // the months an outdoor activity is comfortable in a city, from the same
  // normals the Climate surface already uses, with the routes named as the part
  // it does not hold.
  'sport.city-season': {
    vertical: 'sport', axis: 'language', scope: 'city:activity', variants: 4,
    intent: 'When this activity is comfortable in this city, month by month',
    requiredSources: ['geonames-cities', 'climate-normals-verified'], minWords: 300,
    uniqueness: 'the comfortable band for this activity against this city measured months',
    evidenceState: 'measured',
    leadsTo: ['sport-rental', 'stay-booking', 'esim-sale'],
    aeo: ['direct-answer', 'fact-table'],
    indexPolicy: 'always, for a city the climate source measured and an activity the bands cover',
  },
  'sport.route': {
    vertical: 'sport', axis: 'language', scope: 'route:named', variants: 1,
    intent: 'One named route or spot, for people who already know its name',
    requiredSources: ['sport-routes-verified'], minWords: 300,
    uniqueness: 'this route profile, access, difficulty and conditions',
    evidenceState: 'competitor-observed',
    leadsTo: ['sport-rental', 'experience-booking'],
    aeo: ['definition', 'fact-table', 'direct-answer'],
    indexPolicy: 'gated by named demand',
  },

  // Community. The hub is the page. The group is not.
  'community.city-topic': {
    vertical: 'community', axis: 'language', scope: 'city:t1', variants: COMMUNITY_TOPICS.length,
    intent: 'How to meet people in this city around one interest',
    requiredSources: ['geonames-cities', 'community-listings-verified'], minWords: 260,
    uniqueness: 'the groups and recurring events that really run here, with when they meet',
    evidenceState: 'competitor-observed',
    leadsTo: ['promoted-listing'],
    aeo: ['dated-list', 'definition'],
    indexPolicy: 'hub only, never the individual group or meetup',
    note: 'This is the strictest index policy in the taxonomy and it comes straight from the data: the platform that owns this space does not rank its own user generated pages.',
    measuredOutcome: { source: 'data/atlas/probes/work-sport-community-2026-09-24.json', finding: 'Almost no search demand in any language. Four phrasings returned zero and three returned no row at all across nine markets.', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },

  'work.country-salaries': {
    vertical: 'work', axis: 'language', scope: 'country', variants: 1,
    intent: 'What people earn in this country, gross and after tax, and what the minimum wage is',
    requiredSources: ['salary-data-verified'], minWords: 320,
    uniqueness: 'the official national figures, gross against net, with the household case they describe stated rather than hidden',
    evidenceState: 'measured',
    leadsTo: ['job-listing', 'relocation-service', 'premium-tool'],
    aeo: ['direct-answer', 'fact-table'],
    indexPolicy: 'always',
    note: 'Gross and net are separate rows on the page and are never averaged together. The Eurostat case is a single person with no children on the average wage, and the page says so.',
  },

  'work.city-jobs-category': {
    vertical: 'work', axis: 'language', scope: 'city:t2', variants: JOB_CATEGORIES.length,
    intent: 'Work of one kind in this city: who hires, what it pays, whether a foreigner can take it',
    requiredSources: ['geonames-cities', 'salary-city-verified', 'work-rules-verified'], minWords: 320,
    uniqueness: 'this city own employers and pay for this category, against the national figure',
    evidenceState: 'measured',
    measuredOutcome: { source: 'data/atlas/probes/work-sport-community-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    leadsTo: ['job-listing', 'relocation-service'],
    aeo: ['fact-table', 'eligibility'],
    indexPolicy: 'always',
  },

  'tools.calculator': {
    vertical: 'tools', axis: 'language', scope: 'tool:global', variants: CALCULATORS.length,
    intent: 'Answer one money question with the reader own numbers',
    requiredSources: ['cost-of-living-verified'], minWords: 260,
    uniqueness: 'the answer is computed from what the reader typed, so no two visits see the same page',
    evidenceState: 'measured',
    leadsTo: ['moving-service', 'premium-tool', 'rental-lead'],
    aeo: ['direct-answer', 'fact-table'],
    indexPolicy: 'always',
  },
  'tools.matcher': {
    vertical: 'tools', axis: 'language', scope: 'tool:global', variants: MATCHERS.length,
    intent: 'Turn what the reader wants into a shortlist of places',
    requiredSources: ['cost-of-living-verified'], minWords: 260,
    uniqueness: 'the shortlist is produced from the reader own constraints and is different every time',
    evidenceState: 'measured',
    leadsTo: ['premium-tool', 'stay-booking', 'relocation-service'],
    aeo: ['direct-answer'],
    indexPolicy: 'always',
    note: 'This is the planner in its page form. It walks the same graph paths in lib/atlas/graph.js.',
  },

  'services.city-practical': {
    vertical: 'services', axis: 'language', scope: 'city:t2', variants: SERVICE_TYPES.length,
    intent: 'Where the practical things are in this city and how they work',
    requiredSources: ['geonames-cities', 'places-data-verified'], minWords: 260,
    uniqueness: 'this city own offices, hours and procedures',
    evidenceState: 'declared-pending-measurement',
    leadsTo: ['none'],
    aeo: ['definition', 'steps'],
    indexPolicy: 'always',
  },
  'services.country-admin': {
    vertical: 'services', axis: 'audience', scope: 'country', variants: ADMIN_TOPICS.length,
    intent: 'One piece of the admin of moving here, for somebody arriving from the reader country',
    requiredSources: ['country-facts-verified'], minWords: 300,
    uniqueness: 'the procedure as it applies to somebody arriving from this particular country',
    evidenceState: 'declared-pending-measurement',
    leadsTo: ['relocation-service', 'moving-service'],
    aeo: ['steps', 'eligibility'],
    indexPolicy: 'always',
  },

  // The country pair that the city pair implied and nobody had written down.
  'comparisons.country-vs-country': {
    vertical: 'comparisons', axis: 'language', scope: 'country:pair', variants: 1,
    intent: 'How these two countries compare for living, working and paying tax',
    requiredSources: ['cost-of-living-verified', 'tax-rules-verified'], minWords: 360,
    uniqueness: 'the measured differences between exactly this pair',
    evidenceState: 'competitor-observed',
    leadsTo: ['relocation-service', 'stay-booking'],
    aeo: ['comparison', 'fact-table'],
    indexPolicy: 'always',
  },

  // Medium: useful, and supporting rather than leading.
  'transport.city-getting-around': {
    vertical: 'transport', axis: 'language', scope: 'city:t2', variants: 1,
    intent: 'How public transport works in this city and what it costs',
    requiredSources: ['geonames-cities', 'transit-fares-verified'], minWords: 300,
    uniqueness: 'the network, the fare system and the city specific passes',
  },
  'transport.airport-to-city': {
    vertical: 'transport', axis: 'language', scope: 'airport:linked', variants: 1,
    intent: 'How to get from this airport into the city it serves',
    requiredSources: ['ourairports', 'geonames-cities', 'ground-transport-verified'], minWords: 260,
    uniqueness: 'the real distance and the transport options that exist at this airport',
  },
  'transport.route-from-market': {
    vertical: 'transport', axis: 'origin', scope: 'city:t2+air', variants: 1,
    intent: 'How to reach this city from the reader home country, and how long it takes',
    requiredSources: ['ourairports', 'geonames-cities', 'computed-distance'], minWords: 260,
    uniqueness: 'the origin country airports, the real distance and the flight time band',
    evidenceState: 'measured',
    leadsTo: ['esim-sale', 'stay-booking'],
    aeo: ['direct-answer', 'fact-table'],
    indexPolicy: 'only where the route carries measured demand, which on this evidence is nowhere yet',
  },
  'safety.city': {
    vertical: 'safety', axis: 'language', scope: 'city:t2', variants: 1,
    intent: 'How safe this city is and what to watch for',
    requiredSources: ['geonames-cities', 'safety-data-verified'], minWords: 300,
    uniqueness: 'the measured risk profile of this city',
  },
  'safety.country-advice': {
    vertical: 'safety', axis: 'audience', scope: 'country', variants: 1,
    intent: 'What the reader own government advises about this country',
    requiredSources: ['travel-advice-verified'], minWords: 280,
    uniqueness: 'the advisory issued by this market government, which differs by market',
  },
  'neighbourhoods.city-where-to-stay': {
    vertical: 'neighbourhoods', axis: 'language', scope: 'city:t2', variants: 1,
    intent: 'Which district of this city to stay in, and what each one is like',
    requiredSources: ['geonames-cities', 'neighbourhood-facts-verified'], minWords: 320,
    uniqueness: 'the districts of this city and how they differ from each other',
  },
  'neighbourhoods.guide': {
    vertical: 'neighbourhoods', axis: 'language', scope: 'neighbourhood', variants: 1,
    intent: 'What is this district like and who is it right for',
    requiredSources: ['geonames-cities', 'neighbourhood-facts-verified'], minWords: 300,
    uniqueness: 'the district position, size and character against its own city',
  },
  'activities.city-things-to-do': {
    vertical: 'activities', axis: 'language', scope: 'city:t2', variants: 1,
    intent: 'What there is to do in this city',
    requiredSources: ['geonames-cities', 'attractions-verified'], minWords: 320,
    uniqueness: 'the attractions that exist in this city',
  },
  'events.city-calendar': {
    vertical: 'events', axis: 'language', scope: 'city:t1', variants: 1,
    intent: 'What happens in this city through the year',
    requiredSources: ['geonames-cities', 'events-verified'], minWords: 300,
    uniqueness: 'the dated events of this city',
    lifecycleShape: 'temporal-hub',
    leadsTo: ['ticket'],
    aeo: ['dated-list'],
    indexPolicy: 'always',
  },

  'weather.city-month': {
    vertical: 'weather', axis: 'language', scope: 'city:t2+air', variants: MONTH_VARIANTS,
    intent: 'What is the weather like in this city in this month, and what does that mean for a trip',
    requiredSources: ['geonames-cities', 'nasa-power-daily'], minWords: 250,
    uniqueness: 'month to month climate differences and the city specific figures',
  },
  'weather.city-best-time': {
    vertical: 'weather', axis: 'language', scope: 'city:t2+air', variants: 1,
    intent: 'Which months are the best time to visit this city and why',
    requiredSources: ['geonames-cities', 'nasa-power-daily'], minWords: 280,
    uniqueness: 'the ranking of months for this city and the reason each month ranks there',
  },
  'weather.country-best-time': {
    vertical: 'weather', axis: 'language', scope: 'country', variants: 1,
    intent: 'Which months are the best time to visit this country, and where inside it that answer changes',
    requiredSources: ['geonames-cities', 'climate-normals-verified'], minWords: 340,
    uniqueness: 'the month ranking for this country and the cities whose climates disagree with it',
    evidenceState: 'measured',
    leadsTo: ['stay-booking', 'experience-booking'],
    aeo: ['direct-answer', 'fact-table', 'comparison'],
    indexPolicy: 'always',
  },
  'airports.guide': {
    vertical: 'airports', axis: 'language', scope: 'airport', variants: 1,
    intent: 'What is this airport, where is it and what does a traveller need to know',
    requiredSources: ['ourairports', 'geonames-cities'], minWords: 250,
    uniqueness: 'the airport identifiers, position, elevation and the city it serves',
    evidenceState: 'measured',
    leadsTo: ['esim-sale', 'stay-booking'],
    aeo: ['direct-answer', 'fact-table'],
    indexPolicy: 'only the airports where the query is not already held by the operator, which the measurement says is a small minority',
  },
  'destinations.city-hub': {
    vertical: 'destinations', axis: 'language', scope: 'city:t3', variants: 1,
    intent: 'What is this city, where is it, and what else is worth knowing before going',
    requiredSources: ['geonames-cities'], minWords: 280,
    uniqueness: 'the city facts and the set of Livdar pages that exist for it',
    structural: true,
  },
  'destinations.country-hub': {
    vertical: 'destinations', axis: 'language', scope: 'country', variants: 1,
    intent: 'What is this country and which of its cities and airports matter',
    requiredSources: ['geonames-cities', 'ourairports'], minWords: 280,
    uniqueness: 'the country level figures and the list of covered cities',
    structural: true,
  },
};

export const familyIds = () => Object.keys(FAMILIES);
export const familiesOfVertical = (vertical) => familyIds().filter((f) => FAMILIES[f].vertical === vertical);
export const axisOf = (family) => FAMILIES[family].axis;
