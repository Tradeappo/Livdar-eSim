// Data sources the engine tools read, with licence and freshness.
//
// The Atlas registry (lib/atlas/sources/registry.js) stays the owner of the
// Atlas sources; this file only lists what the engine tools use, and points
// at the Atlas store a dataset is built from. A tool may cite only an id that
// is listed here, and only a source whose licence allows commercial reuse.

export const ENGINE_SOURCES = {
  ourairports: {
    id: 'ourairports', provider: 'OurAirports', dataset: 'airports.csv',
    url: 'https://ourairports.com/data/', licence: 'public-domain', commercialReuse: true, storageRights: true,
    attribution: 'Airport data: OurAirports (public domain).',
    store: 'data/atlas/entities/airports.json', derived: 'public/toolkit/data/places.json',
    refresh: 'weekly (Atlas source entry ourairports, maxAgeDays 60)', cost: 0, state: 'built',
  },
  geonames: {
    id: 'geonames', provider: 'GeoNames', dataset: 'cities with population and time zone',
    url: 'https://www.geonames.org/', licence: 'CC BY 4.0', commercialReuse: true, storageRights: true,
    attribution: 'City data: GeoNames, CC BY 4.0.',
    store: 'data/atlas/entities/cities/*.json', derived: 'public/toolkit/data/places.json (cities of 150,000 people or more)',
    refresh: 'with the Atlas city build', cost: 0, state: 'built',
  },
  'iana-tz': {
    id: 'iana-tz', provider: 'IANA', dataset: 'Time Zone Database, as shipped in the browser and in Node (Intl)',
    url: 'https://www.iana.org/time-zones', licence: 'public-domain', commercialReuse: true, storageRights: true,
    attribution: 'Time zone rules: IANA Time Zone Database.',
    store: 'runtime (Intl.DateTimeFormat); no copy in the repository', derived: null,
    refresh: 'follows the browser and Node release', cost: 0, state: 'built',
  },
  nistUnits: {
    id: 'nistUnits', provider: 'NIST', dataset: 'Special Publication 811, Appendix B conversion factors',
    url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors', licence: 'public-sector (US federal work)', commercialReuse: true, storageRights: true,
    attribution: 'Unit factors: NIST SP 811.',
    store: 'constants in lib/tools-engine/engines/money.js and geo.js', derived: null,
    refresh: 'fixed definitions; no refresh needed', cost: 0, state: 'built',
  },
  noaaSolar: {
    id: 'noaaSolar', provider: 'NOAA Global Monitoring Laboratory', dataset: 'Solar calculation details (the equations, not a dataset)',
    url: 'https://gml.noaa.gov/grad/solcalc/calcdetails.html', licence: 'public-sector (US federal work)', commercialReuse: true, storageRights: true,
    attribution: 'Sun position method: NOAA Global Monitoring Laboratory.',
    store: 'equations in lib/tools-engine/engines/sun.js; no data copied', derived: null,
    refresh: 'fixed astronomy; no refresh needed', cost: 0, state: 'built',
  },
  iataLithium: {
    id: 'iataLithium', provider: 'IATA', dataset: 'Lithium battery guidance for passengers (thresholds cited, nothing copied)',
    url: 'https://www.iata.org/en/programs/cargo/dgr/lithium-batteries/', licence: 'cited reference: two public thresholds (100 Wh and 160 Wh) are named, no content is reproduced', commercialReuse: true, storageRights: false,
    attribution: 'Thresholds as published in IATA lithium battery guidance; airlines may be stricter.',
    store: 'two constants in lib/tools-engine/engines/money2.js', derived: null,
    refresh: 'review yearly with the IATA Dangerous Goods Regulations edition', cost: 0, state: 'built',
  },
};

// Sources the research asked for that are not available to the engine, so
// the tools that need them are blocked rather than guessed.
export const MISSING_SOURCES = [
  { need: 'Verified visa, tax and work rules per country', atlas: ['visa-rules-verified', 'tax-rules-verified', 'work-rules-verified'], blocks: 'RULES engine', reason: 'Atlas lists these as not built; no licensed, maintained source exists in the repository.' },
  { need: 'Live prices, fares, exchange rates and availability', atlas: [], blocks: 'LIVE engine', reason: 'Needs a commercial provider or a paid API; activating one requires the owner’s approval and is out of scope.' },
  { need: 'Statutory mileage and per diem rates', atlas: [], blocks: 'presets for T0062 and T0182', reason: 'Rates differ per country and per year; the tools take the rate from the reader and say so.' },
];
