// Filling a tool from its address, so one page serves every city and country.
//
//   /en/toolkit/driving-side-by-country/?destination=JP
//   /en/toolkit/nearest-airport-finder/?city=lisbon
//
// A parameter named like an input sets that input; `country` sets the first
// country field that is not set by name, and `city` or `place` the first place
// field. Values are checked against the field (an option of the list, a number
// inside its bounds, a real date, a known place): anything else is ignored, so
// a link can never put the tool in a state its form could not reach. The page
// itself does not change: same HTML, same canonical (without the query), so a
// link per city or country never becomes a separate page for search engines.
// Nothing read here is sent to analytics.

import { toNumber, isIsoDate } from './core.js';
import { APP_DESTINATIONS } from './destinations.js';

export const PREFILL_ALIASES = { country: 'country', city: 'place', place: 'place' };
const MAX_LEN = 80;

// A place from a code: IATA airport (3 letters), LIVDAR app destination id
// (lisbon, new-york) or GeoNames city id (digits, cities in the place index).
export function resolvePlace(raw, places) {
  const s = String(raw || '').trim();
  if (!s || s.length > MAX_LEN) return null;
  if (/^[A-Za-z]{3}$/.test(s) && places?.get) {
    const a = places.get(s.toUpperCase());
    if (a) return a;
  }
  const d = APP_DESTINATIONS.find((x) => x.id === s.toLowerCase());
  if (d) return { kind: 'city', name: d.name, country: d.country, lat: d.lat, lon: d.lon };
  if (/^\d{1,9}$/.test(s) && places?.cities) {
    const c = places.cities.find((x) => String(x.id) === s);
    if (c) return c;
  }
  return null;
}

function parse(field, raw, places) {
  const s = String(raw).slice(0, MAX_LEN);
  switch (field.type) {
    case 'select': {
      const v = field.geo === 'country' ? s.toUpperCase() : s;
      return field.options.some((o) => String(o.value) === v) ? v : undefined;
    }
    case 'number':
    case 'integer': {
      const n = toNumber(s);
      if (!Number.isFinite(n) || (field.type === 'integer' && !Number.isInteger(n))) return undefined;
      if ((field.min !== undefined && n < field.min) || (field.max !== undefined && n > field.max)) return undefined;
      return n;
    }
    case 'date': return isIsoDate(s) ? s : undefined;
    case 'boolean': return s === '1' || s === 'true' ? true : s === '0' || s === 'false' ? false : undefined;
    case 'place': {
      const p = resolvePlace(s, places);
      return p && (!field.kinds || field.kinds.includes(p.kind)) ? p : undefined;
    }
    default: return undefined; // free text, lists, zones and times are not filled from a link
  }
}

// Values to apply over the defaults, and the parameter names that were used.
export function prefillFromQuery(tool, params, { places } = {}) {
  const values = {};
  const used = [];
  const get = (k) => (params && typeof params.get === 'function' ? params.get(k) : params ? params[k] : null);
  for (const f of tool.inputs) {
    const raw = get(f.name);
    if (raw === null || raw === undefined || raw === '') continue;
    const v = parse(f, raw, places);
    if (v !== undefined) { values[f.name] = v; used.push(f.name); }
  }
  for (const [param, kind] of Object.entries(PREFILL_ALIASES)) {
    const raw = get(param);
    if (raw === null || raw === undefined || raw === '') continue;
    // The field marked geoPrimary (the place the tool is about, e.g. the
    // country visited) comes first; then the first field of the kind.
    const fits = (x) => !(x.name in values) && (kind === 'country' ? x.geo === 'country' : x.type === 'place');
    const f = tool.inputs.find((x) => fits(x) && x.geoPrimary) || tool.inputs.find(fits);
    if (!f) continue;
    const v = parse(f, raw, places);
    if (v !== undefined) { values[f.name] = v; used.push(param); }
  }
  return { values, used };
}

// The link that opens a tool on a city or country. The canonical of the page
// stays the tool's own URL.
export function toolLinkWith(path, query) {
  const q = Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  return q ? `${path}?${q}` : path;
}
