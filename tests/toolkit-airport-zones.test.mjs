// Every airport carries its own IANA time zone. Before, an airport took the
// zone of the nearest city of 150,000 people or more, which crossed borders:
// Tromsø and Svalbard got Europe/Moscow, Kiruna Europe/Helsinki, Keflavík
// Europe/London and the Grand Canyon America/Los_Angeles. The expected zones
// below were written by hand from the zone each airport keeps its clocks on;
// they are compared by their UTC offsets through the year, so an equivalent
// IANA name (Arctic/Longyearbyen for Europe/Oslo) also passes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { placeIndex } from '../lib/tools-engine/places.js';
import { airportZones, compactPlaces } from '../lib/tools-engine/places-build.js';
import { zoneFor } from '../lib/tools-engine/engines/sun.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool } from '../lib/tools-engine/run.js';

const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));

const EXPECTED = {
  // High latitudes
  TOS: 'Europe/Oslo', LYR: 'Arctic/Longyearbyen', KKN: 'Europe/Oslo', KRN: 'Europe/Stockholm', KEF: 'Atlantic/Reykjavik', RKV: 'Atlantic/Reykjavik',
  RVN: 'Europe/Helsinki', IVL: 'Europe/Helsinki', MMK: 'Europe/Moscow', FAI: 'America/Anchorage', BRW: 'America/Anchorage', GOH: 'America/Nuuk', SFJ: 'America/Nuuk',
  YFB: 'America/Iqaluit',
  // Islands
  HNL: 'Pacific/Honolulu', PPT: 'Pacific/Tahiti', NHV: 'Pacific/Marquesas', TFS: 'Atlantic/Canary', LPA: 'Atlantic/Canary', FNC: 'Atlantic/Madeira', PDL: 'Atlantic/Azores',
  IPC: 'Pacific/Easter', GPS: 'Pacific/Galapagos', CHT: 'Pacific/Chatham', JTR: 'Europe/Athens', NAN: 'Pacific/Fiji', CXI: 'Pacific/Kiritimati', FEN: 'America/Noronha',
  MRU: 'Indian/Mauritius',
  // United States
  GCN: 'America/Phoenix', PHX: 'America/Phoenix', PGA: 'America/Phoenix', ELP: 'America/Denver', IND: 'America/New_York', EVV: 'America/Chicago', SDF: 'America/New_York',
  BNA: 'America/Chicago', BOI: 'America/Denver', ADK: 'America/Adak', PNS: 'America/Chicago', TLH: 'America/New_York', GDV: 'America/Denver', IMT: 'America/Chicago',
  DTW: 'America/New_York',
  // Canada
  YQR: 'America/Regina', YXE: 'America/Regina', YYC: 'America/Edmonton', YVR: 'America/Vancouver', YWG: 'America/Winnipeg', YYT: 'America/St_Johns', YQX: 'America/St_Johns',
  YHZ: 'America/Halifax', YYR: 'America/Goose_Bay', YXY: 'America/Whitehorse', YZF: 'America/Edmonton', YCG: 'America/Vancouver', YXC: 'America/Edmonton', YGP: 'America/Toronto',
  // Russia
  SVO: 'Europe/Moscow', KGD: 'Europe/Kaliningrad', KUF: 'Europe/Samara', SVX: 'Asia/Yekaterinburg', OVB: 'Asia/Novosibirsk', KJA: 'Asia/Krasnoyarsk', IKT: 'Asia/Irkutsk',
  YKS: 'Asia/Yakutsk', VVO: 'Asia/Vladivostok', GDX: 'Asia/Magadan', PKC: 'Asia/Kamchatka', DYR: 'Asia/Anadyr', OHO: 'Asia/Vladivostok',
  // Brazil
  GRU: 'America/Sao_Paulo', MAO: 'America/Manaus', RBR: 'America/Rio_Branco', CGB: 'America/Cuiaba', BEL: 'America/Belem',
  // Australia
  SYD: 'Australia/Sydney', BNE: 'Australia/Brisbane', OOL: 'Australia/Brisbane', BNK: 'Australia/Sydney', ADL: 'Australia/Adelaide', BHQ: 'Australia/Adelaide',
  DRW: 'Australia/Darwin', PER: 'Australia/Perth', KNX: 'Australia/Perth', HBA: 'Australia/Hobart',
  // Indonesia
  CGK: 'Asia/Jakarta', KNO: 'Asia/Jakarta', PNK: 'Asia/Pontianak', DPS: 'Asia/Makassar', UPG: 'Asia/Makassar', BPN: 'Asia/Makassar', DJJ: 'Asia/Jayapura',
  // Mexico
  MEX: 'America/Mexico_City', CUN: 'America/Cancun', HMO: 'America/Hermosillo', TIJ: 'America/Tijuana', SJD: 'America/Mazatlan', CJS: 'America/Denver', CUU: 'America/Mexico_City',
  // China: every Xinjiang airport on the region's IANA zone, so neighbours agree
  URC: 'Asia/Urumqi', KRL: 'Asia/Urumqi', IQM: 'Asia/Urumqi', BPL: 'Asia/Urumqi', RQA: 'Asia/Urumqi', PEK: 'Asia/Shanghai',
  // Mongolia: tzdata 2024b puts Govi-Altai (Altai LTI) on Ulaanbaatar time; Hovd and Bayan-Ölgii keep UTC+7
  LTI: 'Asia/Ulaanbaatar', UBN: 'Asia/Ulaanbaatar', HVD: 'Asia/Hovd', ULG: 'Asia/Hovd', ULO: 'Asia/Hovd',
  // Chile: Aysén keeps UTC-3 all year
  BBA: 'America/Punta_Arenas', SCL: 'America/Santiago',
};

// The UTC offset of a zone at noon UTC on the 15th of every month of 2027.
function offsets(zone) {
  const out = [];
  for (let m = 0; m < 12; m++) {
    const t = new Date(Date.UTC(2027, m, 15, 12));
    const name = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' }).formatToParts(t).find((p) => p.type === 'timeZoneName').value;
    out.push(name);
  }
  return out.join(' ');
}

test('airport zones: a hand-checked sample of high latitudes, islands and split-zone countries', () => {
  assert.ok(Object.keys(EXPECTED).length >= 30);
  for (const [iata, zone] of Object.entries(EXPECTED)) {
    const a = places.byIata.get(iata);
    assert.ok(a, `${iata} is in the place file`);
    assert.ok(a.tz, `${iata} carries a zone`);
    assert.equal(offsets(a.tz), offsets(zone), `${iata} ${a.name}: ${a.tz}, expected ${zone}`);
  }
});

test('airport zones: every airport has a zone the browser knows', () => {
  for (const a of places.airports) {
    assert.ok(a.tz, `${a.iata} has no zone`);
    assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone: a.tz }), a.iata + ' ' + a.tz);
  }
});

test('airport zones: the build keeps to the country and applies the hand-checked list', () => {
  // A town across the border is nearer, but the airport keeps its own country's clock.
  const cities = [
    { id: 1, name: 'Over the border', country: 'RU', lat: 69.4, lon: 30.8, tz: 'Europe/Moscow', population: 20000 },
    { id: 2, name: 'Far in the country', country: 'NO', lat: 69.97, lon: 23.27, tz: 'Europe/Oslo', population: 15000 },
  ];
  const z = airportZones([{ iata: 'KKN', country: 'NO', lat: 69.72, lon: 29.89 }, { iata: 'XXX', country: 'ZZ', lat: 69.5, lon: 30.5 }, { iata: 'OVR', country: 'NO', lat: 70, lon: 23 }], cities, { OVR: 'Arctic/Longyearbyen' });
  assert.equal(z.get('KKN'), 'Europe/Oslo');
  assert.equal(z.get('XXX'), 'Europe/Moscow', 'a country with no city falls back to the nearest city anywhere');
  assert.equal(z.get('OVR'), 'Arctic/Longyearbyen');
  const file = compactPlaces([{ iata: 'KKN', name: 'K', country: 'NO', lat: 69.72, lon: 29.89 }], cities);
  assert.equal(placeIndex(file).byIata.get('KKN').tz, 'Europe/Oslo');
});

test('airport zones: a saved airport without its zone is looked up by its code; a point takes the nearest place', () => {
  assert.equal(zoneFor({ kind: 'airport', iata: 'TOS', lat: 69.68, lon: 18.92 }, { places }), 'Europe/Oslo');
  // The reader's location in Tromsø: the nearest place is the airport, not Murmansk.
  assert.equal(zoneFor({ kind: 'point', lat: 69.65, lon: 18.96 }, { places }), 'Europe/Oslo');
});

test('airport zones: the tools that show local time use the airport zone', () => {
  const sun = engineToolBySlug('sunrise-sunset-calculator');
  for (const [iata, zone] of [['TOS', 'Europe/Oslo'], ['LYR', 'Europe/Oslo'], ['KRN', 'Europe/Stockholm'], ['KEF', 'Atlantic/Reykjavik'], ['GCN', 'America/Phoenix']]) {
    const r = runTool(sun, { place: places.byIata.get(iata), date: '2027-06-21' }, { places });
    assert.equal(r.ok, true, iata);
    assert.equal(offsets(r.values.zone), offsets(zone), iata + ' ' + r.values.zone);
  }
  // Tromsø on 21 June: solar noon is about 12:45 local summer time, not 13:45.
  const tos = runTool(sun, { place: places.byIata.get('TOS'), date: '2027-06-21' }, { places });
  assert.match(tos.values.noon.time, /^12:4\d$/, JSON.stringify(tos.values.noon));
  // Grand Canyon on 15 January: sunrise about 07:38 (Arizona time), not 06:38.
  const gcn = runTool(sun, { place: places.byIata.get('GCN'), date: '2027-01-15' }, { places });
  assert.match(gcn.values.sunrise.time, /^07:3\d$/, JSON.stringify(gcn.values.sunrise));
  const facts = runTool(engineToolBySlug('airport-information-lookup'), { airport: places.byIata.get('KEF'), date: '2027-06-21' }, { places });
  assert.equal(facts.ok, true);
  assert.equal(facts.values.zone, 'Atlantic/Reykjavik');
  for (const slug of ['golden-hour-calculator']) {
    const r = runTool(engineToolBySlug(slug), { place: places.byIata.get('TOS'), date: '2027-06-21' }, { places });
    assert.equal(r.ok, true, slug + ' ' + r.errorCode);
  }
});
