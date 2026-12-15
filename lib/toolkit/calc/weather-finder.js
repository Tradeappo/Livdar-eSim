// Destination finder by weather.
//
// Each city carries twelve monthly climate normals: mean temperature and
// precipitation. For the month the reader chooses, a city scores 100 when its
// mean temperature is inside the reader's range and its rainfall is at or under
// the reader's limit; it loses 6 points per degree outside the range and 1
// point per 5 mm above the rain limit. Cities are ranked by score, then by how
// close the mean is to the middle of the range.
//
// A monthly mean is not a daytime high: a 20 degree month can mean 26 at 3pm
// and 14 at dawn. The result says "mean" every time it prints a number.

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const CONTINENTS = { EU: 'Europe', AS: 'Asia', AF: 'Africa', NA: 'North America', SA: 'South America', OC: 'Oceania' };

export function scoreCity(city, { month, min, max, maxRain }) {
  const t = city.t[month];
  const p = city.p[month];
  let score = 100;
  if (t < min) score -= (min - t) * 6;
  if (t > max) score -= (t - max) * 6;
  if (Number.isFinite(maxRain) && p > maxRain) score -= (p - maxRain) / 5;
  return { score: Math.max(0, Math.round(score)), t, p, centre: Math.abs(t - (min + max) / 2) };
}

export function findDestinations(cities, { month, min, max, maxRain = Infinity, continent = 'all', limit = 20 }) {
  if (!(month >= 0 && month <= 11)) return { ok: false, error: 'Choose a month.' };
  if (!(Number.isFinite(min) && Number.isFinite(max)) || min > max) return { ok: false, error: 'The lowest temperature must not be above the highest.' };
  const pool = cities.filter((c) => continent === 'all' || c.continent === continent);
  const scored = pool.map((c) => ({ city: c, ...scoreCity(c, { month, min, max, maxRain }) }));
  scored.sort((a, b) => b.score - a.score || a.centre - b.centre || a.city.name.localeCompare(b.city.name));
  const results = scored.slice(0, Math.max(1, Math.min(50, limit)));
  return { ok: true, considered: pool.length, perfect: scored.filter((s) => s.score === 100).length, results };
}

export function toFahrenheit(c) {
  return c * 9 / 5 + 32;
}

// Official travel advice. Cities in a country marked 'exclude' are removed
// before ranking, so the finder never suggests them; 'partial' cities stay and
// carry the advice record so the page can name the warning and link it.
export function applyTravelAdvice(cities, advice) {
  const map = (advice && advice.countries) || {};
  const kept = [];
  const excludedCountries = new Set();
  for (const c of cities) {
    const a = map[c.country];
    if (a && a.action === 'exclude') { excludedCountries.add(c.country); continue; }
    kept.push(a && a.action === 'partial' ? { ...c, advice: a } : c);
  }
  return { cities: kept, excludedCities: cities.length - kept.length, excludedCountries: excludedCountries.size };
}
