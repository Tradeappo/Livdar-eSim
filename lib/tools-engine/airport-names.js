// Airport names in the language of a page, for a tool that lists the
// language in `placeNames` (the Spanish page of the nearest airport finder):
// public/toolkit/data/airport-names-<lang>.json, written by
// scripts/tools-engine/airport-names.mjs from Wikidata, maps an IATA code to
// [the source name it was made from, the name in that language]. An airport
// takes the name only while its source name is still that one; everything
// else in the place index (cities, search, zones) is left as it is.
export function withAirportNames(index, names) {
  if (!names) return index;
  const airports = index.airports.map((a) => (names[a.iata]?.[0] === a.name ? { ...a, name: names[a.iata][1] } : a));
  const byIata = new Map(airports.map((x) => [x.iata, x]));
  return { ...index, airports, byIata, list: airports, get: (code) => byIata.get(code) };
}
