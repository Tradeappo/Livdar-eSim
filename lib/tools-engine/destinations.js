// The 25 LIVDAR app destinations (same ids, names and centres as the app's
// frontend/src/data/destinations.json, checked 2026-12-16), and the link from a
// tool's place to one of them.
//
// The app keeps the chosen destination in localStorage under
// 'livdar:pulse-destination' on livdar.com, and every section opens on it
// (frontend/src/lib/destinationSync.js). The Toolkit is served on the same
// origin, so a tool can hand its city to the app by writing that key before
// the link opens; nothing in the app changes. On any other origin (a preview)
// the key would not reach the app, so it is not written.

export const APP_DESTINATION_KEY = 'livdar:pulse-destination';
export const APP_ORIGIN_HOST = 'livdar.com';
export const MATCH_RADIUS_KM = 40;

export const APP_DESTINATIONS = [
  { id: 'miami', name: 'Miami', country: 'US', lat: 25.7743, lon: -80.1937 },
  { id: 'barcelona', name: 'Barcelona', country: 'ES', lat: 41.3874, lon: 2.1686 },
  { id: 'dubai', name: 'Dubai', country: 'AE', lat: 25.2048, lon: 55.2708 },
  { id: 'lisbon', name: 'Lisbon', country: 'PT', lat: 38.7223, lon: -9.1393 },
  { id: 'singapore', name: 'Singapore', country: 'SG', lat: 1.2903, lon: 103.8519 },
  { id: 'new-york', name: 'New York', country: 'US', lat: 40.7128, lon: -74.006 },
  { id: 'london', name: 'London', country: 'GB', lat: 51.5072, lon: -0.1276 },
  { id: 'paris', name: 'Paris', country: 'FR', lat: 48.8566, lon: 2.3522 },
  { id: 'berlin', name: 'Berlin', country: 'DE', lat: 52.52, lon: 13.405 },
  { id: 'tokyo', name: 'Tokyo', country: 'JP', lat: 35.6762, lon: 139.6503 },
  { id: 'amsterdam', name: 'Amsterdam', country: 'NL', lat: 52.3676, lon: 4.9041 },
  { id: 'buenos-aires', name: 'Buenos Aires', country: 'AR', lat: -34.6037, lon: -58.3816 },
  { id: 'rio-de-janeiro', name: 'Rio de Janeiro', country: 'BR', lat: -22.9068, lon: -43.1729 },
  { id: 'hamburg', name: 'Hamburg', country: 'DE', lat: 53.5511, lon: 9.9937 },
  { id: 'madrid', name: 'Madrid', country: 'ES', lat: 40.4168, lon: -3.7038 },
  { id: 'zurich', name: 'Zurich', country: 'CH', lat: 47.3769, lon: 8.5417 },
  { id: 'munich', name: 'Munich', country: 'DE', lat: 48.1351, lon: 11.582 },
  { id: 'vienna', name: 'Vienna', country: 'AT', lat: 48.2082, lon: 16.3738 },
  { id: 'monaco', name: 'Monaco', country: 'MC', lat: 43.7384, lon: 7.4246 },
  { id: 'french-riviera', name: 'French Riviera', country: 'FR', lat: 43.7102, lon: 7.262 },
  { id: 'amalfi-coast', name: 'Amalfi Coast', country: 'IT', lat: 40.634, lon: 14.6027 },
  { id: 'lake-como', name: 'Lake Como', country: 'IT', lat: 45.9855, lon: 9.2612 },
  { id: 'swiss-alps', name: 'Swiss Alps', country: 'CH', lat: 46.6863, lon: 7.8632 },
  { id: 'abu-dhabi', name: 'Abu Dhabi', country: 'AE', lat: 24.4539, lon: 54.3773 },
  { id: 'bali', name: 'Bali', country: 'ID', lat: -8.65, lon: 115.2167 },
];

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const byName = new Map(APP_DESTINATIONS.map((d) => [norm(d.name), d]));

function km(a, b) {
  const r = Math.PI / 180, R = 6371.0088;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

// A place (city, airport or point) to a LIVDAR destination: by name first
// (the city, or the airport's town), then the nearest destination centre
// within MATCH_RADIUS_KM. Null when the place is not one of the 25.
export function appDestinationFor(place) {
  if (!place) return null;
  const named = byName.get(norm(place.kind === 'airport' ? place.municipality : place.name));
  if (named) return named;
  if (!Number.isFinite(place.lat) || !Number.isFinite(place.lon)) return null;
  let best = null, bestKm = Infinity;
  for (const d of APP_DESTINATIONS) {
    const k = km(place, d);
    if (k < bestKm) { best = d; bestKm = k; }
  }
  return bestKm <= MATCH_RADIUS_KM ? best : null;
}

// The same for a tool that offers its cities as a list ("Barcelona (ES)"):
// the chosen option's name, without the country in brackets.
export function appDestinationForOption(field, value) {
  const option = (field?.options || []).find((o) => String(o.value) === String(value));
  return option ? appDestinationFor({ name: String(option.label).replace(/\s*\(.*$/, '') }) : null;
}

// The planner reads its city from the address. Only a name of the fixed list
// above is passed, never what the reader typed.
export const ctaHref = (path, destination) => (path === '/plan' && destination ? `${path}?city=${encodeURIComponent(destination)}` : path);
