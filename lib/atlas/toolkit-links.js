// One contextual link from an Atlas page to the published Toolkit tool that
// answers the next question a reader of that page has: a weather page reader
// converting a temperature, a holiday page reader counting working days, a
// cost of living reader changing money, a rent page reader working out the
// new rent.
//
// The rules are the Atlas linking rules (lib/atlas/atlas-links.js):
// * only a page that is published: every target below answered 200 with
//   "index, follow" on livdar.com when it was added (2026-12-26), and a test
//   checks the paths against the Toolkit's own path shape;
// * the anchor is the target page's own H1, in the page's language;
// * links stay inside one language: a language without a localized tool gets
//   no link rather than an English one.
// The link is appended to the page's existing "related pages" list, so the
// design does not change, and a page carries at most one of them.

export const TOOLKIT_LINKS = {
  temperature: {
    en: ['/en/toolkit/celsius-to-fahrenheit/', 'Celsius to Fahrenheit converter'],
    de: ['/de/toolkit/celsius-in-fahrenheit/', 'Celsius in Fahrenheit umrechnen'],
    es: ['/es/toolkit/celsius-a-fahrenheit/', 'Convertir Celsius a Fahrenheit'],
    fr: ['/fr/toolkit/convertir-celsius-en-fahrenheit/', 'Convertir Celsius en Fahrenheit'],
    it: ['/it/toolkit/convertire-celsius-in-fahrenheit/', 'Convertire Celsius in Fahrenheit'],
    pl: ['/pl/toolkit/celsjusz-na-fahrenheit/', 'Przelicz Celsjusza na Fahrenheita'],
    pt: ['/pt/toolkit/celsius-para-fahrenheit/', 'Converter Celsius para Fahrenheit'],
    // No Japanese temperature converter is published; the time difference
    // tool is the travel question a reader of a city weather page abroad has.
    ja: ['/ja/toolkit/jisa-keisan/', '時差計算ツール'],
  },
  currency: {
    en: ['/en/toolkit/currency-exchange-cost-calculator/', 'Currency exchange cost calculator'],
    pl: ['/pl/toolkit/kalkulator-kosztow-wymiany-walut/', 'Kalkulator kosztów wymiany walut'],
  },
  workingDays: {
    en: ['/en/toolkit/business-days-calculator/', 'Business days calculator'],
    de: ['/de/toolkit/arbeitstage-rechner/', 'Arbeitstage-Rechner'],
    es: ['/es/toolkit/calculadora-dias-habiles/', 'Calculadora de días hábiles'],
    pt: ['/pt/toolkit/calculadora-dias-uteis/', 'Calculadora de dias úteis'],
    ja: ['/ja/toolkit/eigyoubi-keisan/', '営業日計算ツール'],
  },
  rentIncrease: {
    en: ['/en/toolkit/rent-increase-calculator/', 'Rent increase calculator'],
    de: ['/de/toolkit/mieterhoehung-rechner/', 'Mieterhöhung-Rechner'],
    es: ['/es/toolkit/calculadora-subida-alquiler/', 'Calculadora de subida del alquiler'],
  },
};

// Which tool each Atlas family links to. A family that is not listed gets none.
export const FAMILY_TOOL = {
  'weather.city-month': 'temperature',
  'weather.country-best-time': 'temperature',
  'cost-of-living.country': 'currency',
  'work.country-salaries': 'currency',
  'events.country-holidays': 'workingDays',
  'events.subdivision-holidays': 'workingDays',
  'rents.country-inflation': 'rentIncrease',
};

export function toolkitLinkFor(model) {
  const entry = model && TOOLKIT_LINKS[FAMILY_TOOL[model.family]];
  const hit = entry && entry[model.locale];
  return hit ? { href: hit[0], text: hit[1], family: 'toolkit', reason: 'toolkit' } : null;
}

// The page's related links with the Toolkit link added at the end, once.
export function withToolkitLink(model) {
  const links = (model && model.links) || [];
  const t = toolkitLinkFor(model);
  if (!t || links.some((l) => l.href === t.href)) return links;
  return [...links, t];
}
