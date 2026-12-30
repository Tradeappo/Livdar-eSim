// The IANA time zone of an airport, where the build rule gets it wrong.
//
// The rule (lib/tools-engine/places-build.js): an airport takes the zone of the
// nearest GeoNames city in its own country, of any size. Keeping to the country
// stops the old error of the nearest large city across a border (Tromsø was
// given Europe/Moscow, Kiruna Europe/Helsinki, Keflavík Europe/London). Inside a
// country that has more than one zone, the nearest town can still sit on the
// other side of a zone line, or on another island: those airports are listed
// here, each checked by hand against the zone it keeps its clocks on. The list
// was found by comparing every airport with the zone polygons of the IANA
// boundary data; where the two disagree and the town is not listed, the rule's
// answer was kept on purpose (Gold Coast OOL keeps Queensland time, Qaanaaq keeps west Greenland
// time). Xinjiang airports all take Asia/Urumqi, the IANA zone for the
// region, so neighbouring airports agree.
export const AIRPORT_ZONES = {
  // United States
  ADK: 'America/Adak', // Adak, Aleutian Islands (Hawaii-Aleutian time)
  GDV: 'America/Denver', // Glendive, Montana
  GGW: 'America/Denver', // Glasgow, Montana
  OLF: 'America/Denver', // Wolf Point, Montana
  SDY: 'America/Denver', // Sidney, Montana
  IMT: 'America/Menominee', // Iron Mountain, Michigan (Central time)
  PGA: 'America/Phoenix', // Page, Arizona (no daylight saving)
  // Canada
  YBK: 'America/Rankin_Inlet', // Baker Lake, Nunavut (Central)
  YRT: 'America/Rankin_Inlet', // Rankin Inlet, Nunavut
  YCB: 'America/Cambridge_Bay', // Cambridge Bay, Nunavut (Mountain)
  YRB: 'America/Resolute', // Resolute, Nunavut
  YUX: 'America/Iqaluit', // Sanirajak (Hall Beach), Nunavut (Eastern)
  YZS: 'America/Atikokan', // Coral Harbour, Nunavut (Eastern standard all year)
  YEV: 'America/Inuvik', // Inuvik, Northwest Territories (Mountain)
  YVQ: 'America/Inuvik', // Norman Wells, Northwest Territories
  YCG: 'America/Vancouver', // Castlegar, British Columbia (Pacific)
  YOJ: 'America/Edmonton', // High Level, Alberta
  YQD: 'America/Winnipeg', // The Pas, Manitoba
  YTH: 'America/Winnipeg', // Thompson, Manitoba
  YYL: 'America/Winnipeg', // Lynn Lake, Manitoba
  YYQ: 'America/Winnipeg', // Churchill, Manitoba
  XKS: 'America/Winnipeg', // Kasabonika, north-western Ontario (Central)
  YPL: 'America/Atikokan', // Pickle Lake, Ontario
  YGP: 'America/Toronto', // Gaspé, Quebec (Eastern)
  YVB: 'America/Toronto', // Bonaventure, Quebec
  YBX: 'America/Blanc-Sablon', // Blanc-Sablon, Quebec Lower North Shore (Atlantic standard)
  YIF: 'America/Blanc-Sablon', // Saint-Augustin, Quebec
  YNA: 'America/Blanc-Sablon', // Natashquan, Quebec
  YWK: 'America/Goose_Bay', // Wabush, Labrador (Atlantic)
  YYR: 'America/Goose_Bay', // Happy Valley-Goose Bay, Labrador
  // Russia
  BVJ: 'Asia/Yekaterinburg', // Bovanenkovo, Yamalo-Nenets
  SBT: 'Asia/Yekaterinburg', // Sabetta, Yamalo-Nenets
  CYX: 'Asia/Srednekolymsk', // Chersky, Sakha (Magadan time)
  MQJ: 'Asia/Srednekolymsk', // Khonuu, Sakha
  USR: 'Asia/Ust-Nera', // Ust-Nera, Sakha
  OHO: 'Asia/Vladivostok', // Okhotsk, Khabarovsk Krai
  VAQ: 'Asia/Krasnoyarsk', // Krasnoyarsk Krai (Evenkia)
  // Australia
  BNK: 'Australia/Sydney', // Ballina, New South Wales (daylight saving)
  LSY: 'Australia/Sydney', // Lismore, New South Wales
  CMA: 'Australia/Brisbane', // Cunnamulla, Queensland
  ULP: 'Australia/Brisbane', // Quilpie, Queensland
  XTG: 'Australia/Brisbane', // Thargomindah, Queensland
  KNX: 'Australia/Perth', // Kununurra, Western Australia
  PTJ: 'Australia/Melbourne', // Portland, Victoria
  // China
  BPL: 'Asia/Urumqi', // Bole, Xinjiang (as the other Xinjiang airports)
  RQA: 'Asia/Urumqi', // Ruoqiang, Xinjiang (as Korla KRL and Qiemo IQM)
  // Mongolia
  LTI: 'Asia/Ulaanbaatar', // Altai, Govi-Altai: UTC+8. The town of Altai is given Asia/Hovd by GeoNames, but
  // tzdata 2024b (2024-09-04) took Govi-Altai and Zavkhan out of the Asia/Hovd row of zone1970.tab and
  // zone.tab, which now reads "Bayan-Ölgii, Hovd, Uvs" (Govi-Altai falls under "most of Mongolia"). The
  // reasoning is Heitor David Pinto's note of 2024-06-23 in the tzdb file "asia": Mongolian travel
  // agencies and the 2013 Hunnu Air timetable put the Altai and Uliastai airports on Ulaanbaatar time.
  // Sources still disagree: a 2014 interview with the Mongolian standards agency and the Mongolian AIP
  // supplement ZM-eSUP-23-04 list Govi-Altai and Zavkhan at UTC+7. We follow tzdb, as browsers do.
  // Chile
  BBA: 'America/Punta_Arenas', // Balmaceda, Aysén: UTC-3 all year, the rules of America/Coyhaique
  // (tzdata 2025b), under a name that browsers with older time zone data also know
  // Islands with a zone of their own
  CHT: 'Pacific/Chatham', // Chatham Islands, New Zealand
  CXI: 'Pacific/Kiritimati', // Kiritimati, Kiribati
  AUQ: 'Pacific/Marquesas', // Hiva Oa, Marquesas
  NHV: 'Pacific/Marquesas', // Nuku Hiva, Marquesas
  GMR: 'Pacific/Gambier', // Gambier Islands
  GPS: 'Pacific/Galapagos', // Galápagos, Ecuador
  IPC: 'Pacific/Easter', // Easter Island, Chile
  FEN: 'America/Noronha', // Fernando de Noronha, Brazil
  TKK: 'Pacific/Chuuk', // Chuuk, Micronesia
  YAP: 'Pacific/Chuuk', // Yap, Micronesia
};
