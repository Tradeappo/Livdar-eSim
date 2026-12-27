// Family opendata: the dated snapshots (server side only: imported by the tool
// definitions and the tests, never by engines.js, so the shared engine chunk
// stays small). Captured on 19 December 2026 and stored in lib/toolkit/data;
// each file names its source, licence, capture date, meaning and caution, and
// the scripts in scripts/toolkit rebuild it from the raw capture in
// data/toolkit/captures:
//   selic-monthly.json     BCB SGS series 4390, Selic accumulated in the month (ODbL)
//   sea-temperature.json   NOAA OISST v2.1 monthly means 1991-2020 at the nearest ocean cell
//   freeze-dates-us.json   NOAA NCEI U.S. Climate Normals 1991-2020, freeze probabilities
//   school-holidays.json   OpenHolidays school holidays (ODbL)
//   uk-embassies.json      GOV.UK worldwide organisations (OGL v3.0)
//   aurora-links.json      official live aurora products (links only) and the IGRF-14 dipole
// and, built on 27 December 2026 by scripts/tools-engine/frost-normals.mjs:
//   frost-data.js          the other NOAA stations with complete freeze data and the
//                          Census ZIP code areas, packed for the ZIP code search

import SELIC from '../../../toolkit/data/selic-monthly.json' with { type: 'json' };
import SST from '../../../toolkit/data/sea-temperature.json' with { type: 'json' };
import FREEZE from '../../../toolkit/data/freeze-dates-us.json' with { type: 'json' };
import SCHOOL from '../../../toolkit/data/school-holidays.json' with { type: 'json' };
import EMBASSIES from '../../../toolkit/data/uk-embassies.json' with { type: 'json' };
import AURORA from '../../../toolkit/data/aurora-links.json' with { type: 'json' };
import { FROST_DATA } from './frost-data.js';

export { SELIC, SST, FREEZE, SCHOOL, EMBASSIES, AURORA, FROST_DATA };

export const OD_SCHOOL_COUNTRIES = Object.keys(SCHOOL.countries);
export const OD_EMBASSY_COUNTRIES = Object.keys(EMBASSIES.countries);

// The part of each snapshot the engine reads (tool.snapshot): the page of a
// tool carries only these fields.
export const SNAPSHOT = {
  selic: { asOf: SELIC.asOf, first: SELIC.first, last: SELIC.last, months: SELIC.months },
  sst: { asOf: SST.asOf, cities: SST.cities.map(({ id, cell, c }) => ({ id, cell, c })) },
  freeze: {
    asOf: FREEZE.asOf,
    stations: FREEZE.stations.map(({ id, station, lat, lon, elevationM, t32, t28 }) => ({ id, station, lat, lon, elevationM, t32, t28 })),
    packed: { asOf: FROST_DATA.asOf, stations: FROST_DATA.stations, zips: FROST_DATA.zips },
  },
  school: {
    asOf: SCHOOL.asOf, windows: SCHOOL.windows,
    countries: Object.fromEntries(Object.entries(SCHOOL.countries).map(([iso, { name, regions, periods }]) => [iso, { name, regions, periods }])),
  },
  embassies: { asOf: EMBASSIES.asOf, pageBase: EMBASSIES.pageBase, formBase: EMBASSIES.formBase, countries: EMBASSIES.countries, offices: EMBASSIES.offices },
  aurora: { referenceYear: AURORA.referenceYear, dipole: AURORA.dipole, cities: AURORA.cities.map(({ id, lat, lon }) => ({ id, lat, lon })) },
};
