// Home places of each tool language: the city and the main airport a reader of
// that language most likely starts from. Packs use them as market defaults
// (`defaults` in a pack), so a German page opens on Berlin and Frankfurt, not
// on the London or Barcelona of the English page. Coordinates, ids and time
// zones are the entries of the place index (public/toolkit/data/places.json),
// so a default is always a place the search can also return.

const city = (id, name, country, lat, lon, tz) => ({ kind: 'city', id, name, country, lat, lon, tz });
const airport = (iata, name, country, lat, lon) => ({ kind: 'airport', iata, name, country, lat, lon });

export const HOME_PLACES = {
  de: { city: city(2950159, 'Berlin', 'DE', 52.524, 13.411, 'Europe/Berlin'), airport: airport('FRA', 'Frankfurt Main Airport', 'DE', 50.02671, 8.55835) },
  es: { city: city(3117735, 'Madrid', 'ES', 40.417, -3.703, 'Europe/Madrid'), airport: airport('MAD', 'Adolfo Suárez Madrid-Barajas Airport', 'ES', 40.49341, -3.57225) },
  pl: { city: city(756135, 'Warsaw', 'PL', 52.23, 21.012, 'Europe/Warsaw'), airport: airport('WAW', 'Warsaw Chopin Airport', 'PL', 52.1657, 20.9671) },
  pt: { city: city(3448439, 'São Paulo', 'BR', -23.547, -46.636, 'America/Sao_Paulo'), airport: airport('GRU', 'São Paulo/Guarulhos-Governor André Franco Montoro International Airport', 'BR', -23.43127, -46.46995) },
  ja: { city: city(1850147, 'Tokyo', 'JP', 35.69, 139.692, 'Asia/Tokyo'), airport: airport('HND', 'Tokyo Haneda International Airport', 'JP', 35.54968, 139.78696) },
  id: { city: city(1642911, 'Jakarta', 'ID', -6.215, 106.845, 'Asia/Jakarta'), airport: airport('CGK', 'Soekarno-Hatta International Airport', 'ID', -6.12557, 106.656) },
  ko: { city: city(1835848, 'Seoul', 'KR', 37.566, 126.978, 'Asia/Seoul'), airport: airport('ICN', 'Incheon International Airport', 'KR', 37.4691, 126.451) },
  fr: { city: city(2988507, 'Paris', 'FR', 48.853, 2.349, 'Europe/Paris'), airport: airport('CDG', 'Charles de Gaulle International Airport', 'FR', 49.00896, 2.55412) },
  it: { city: city(3169070, 'Rome', 'IT', 41.892, 12.511, 'Europe/Rome'), airport: airport('FCO', 'Rome-Fiumicino Leonardo da Vinci International Airport', 'IT', 41.80453, 12.252) },
};

// Typical long-haul destination from each home airport, for distance tools.
export const AWAY_AIRPORT = {
  de: airport('JFK', 'John F. Kennedy International Airport', 'US', 40.63945, -73.77932),
  pl: airport('LHR', 'London Heathrow Airport', 'GB', 51.47075, -0.45991),
  pt: airport('LIS', 'Lisbon Humberto Delgado Airport', 'PT', 38.7813, -9.13592),
};
