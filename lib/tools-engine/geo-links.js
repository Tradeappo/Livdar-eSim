// Which tools a city or country page of LIVDAR can link to, and the link.
// Every LIVDAR city or country gets the same tool pages with its own value in
// the address (see prefill.js), never a page of its own.

import { ENGINE_TOOLS } from './tools.js';
import { toolLinkWith } from './prefill.js';
import { APP_DESTINATIONS } from './destinations.js';
import { COUNTRIES } from './data/countries.js';

export const geoInputs = (tool) => ({
  place: tool.inputs.some((f) => f.type === 'place'),
  country: tool.inputs.some((f) => f.geo === 'country'),
});

const pageTools = (statuses) => ENGINE_TOOLS.filter((t) => t.status !== 'MODE' && statuses.includes(t.status));

// city: a LIVDAR app destination id (lisbon) or a GeoNames city id.
export function toolLinksForCity(city, { statuses = ['APPROVED'] } = {}) {
  const ok = APP_DESTINATIONS.some((d) => d.id === String(city)) || /^\d{1,9}$/.test(String(city));
  if (!ok) return [];
  return pageTools(statuses).filter((t) => geoInputs(t).place).map((t) => ({ slug: t.slug, name: t.name, href: toolLinkWith(`/en/toolkit/${t.slug}/`, { city }) }));
}

export function toolLinksForCountry(iso, { statuses = ['APPROVED'] } = {}) {
  const code = String(iso || '').toUpperCase();
  if (!COUNTRIES[code]) return [];
  return pageTools(statuses).filter((t) => geoInputs(t).country).map((t) => ({ slug: t.slug, name: t.name, href: toolLinkWith(`/en/toolkit/${t.slug}/`, { country: code }) }));
}

// Coverage: every LIVDAR app destination and every country, and how many tools
// can open on it. Used by the docs and the tests, not by a page.
export function geoCoverage(statuses = ['APPROVED', 'HOLD']) {
  const tools = pageTools(statuses);
  return {
    destinations: APP_DESTINATIONS.length,
    countries: Object.keys(COUNTRIES).length,
    placeTools: tools.filter((t) => geoInputs(t).place).length,
    countryTools: tools.filter((t) => geoInputs(t).country).length,
  };
}
