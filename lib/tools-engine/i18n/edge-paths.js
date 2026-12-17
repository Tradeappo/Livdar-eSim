// The localized toolkit paths, as a flat literal the edge middleware can import
// without loading the translation packs. tests/tools-engine-i18n.test.mjs keeps
// it equal to LOCALIZED_PAGES. A path here passes the market redirect in
// lib/routing.js only where the page is routed: every one on previews, and on
// production only an approved localization (APPROVED_LOCALIZATIONS, empty
// until the owner approves; its English tool must also be APPROVED).

export const APPROVED_LOCALIZATIONS = [];

export const LOCALIZED_TOOLKIT_SLUGS = {
  de: ['stundenlohn-rechner', 'flughafen-in-der-naehe', 'arbeitstage-rechner', 'stromkosten-rechner', 'notendurchschnitt-rechner', 'mieterhoehung-rechner', 'flugentfernung-rechner', 'mietkaution-rechner', 'umzugsvolumen-rechner', 'reichweite-rechner', 'fahrgemeinschaft-kosten-rechner'],
  es: ['calculadora-dias-entre-fechas', 'aeropuerto-mas-cercano'],
  pl: ['kalkulator-stawki-godzinowej', 'najblizsze-lotnisko', 'kalkulator-czasu-lotu'],
  pt: ['aeroporto-mais-proximo', 'calculadora-salario-por-hora', 'calculadora-distancia-entre-cidades', 'calculadora-caucao-aluguel', 'calculadora-autonomia-combustivel', 'calculadora-milhas-aereas'],
  ja: ['jisa-keisan', 'saiyori-no-kuko'],
  id: ['bandara-terdekat'],
  ko: ['sicha-gyesan'],
};

// Localized versions of published Toolkit tools (lib/tools-engine/i18n/toolkit-fuel.js).
export const LOCALIZED_TOOLKIT_TOOL_SLUGS = { de: ['spritkostenrechner'], pl: ['kalkulator-paliwa'], pt: ['calculadora-de-combustivel'], hu: ['uzemanyag-kalkulator'], ro: ['calculator-combustibil'] };

// Approved entries are 'lang:english-slug'; the edge only knows the localized
// slug, so approvals are also listed here by localized slug.
export const APPROVED_LOCALIZED_SLUGS = [];

const previewOn = (env) => env.VERCEL_ENV !== 'production' && env.LIVDAR_ENGINE_PREVIEW !== '0';

export function isLocalizedToolkitPath(pathname, env = process.env) {
  const m = /^\/([a-z]{2})\/toolkit\/(?:([a-z0-9-]+)\/?)?$/.exec(pathname);
  if (!m) return false;
  const [, lang, slug] = m;
  const slugs = [...(LOCALIZED_TOOLKIT_SLUGS[lang] || []), ...(LOCALIZED_TOOLKIT_TOOL_SLUGS[lang] || [])];
  if (!slugs.length) return false;
  if (slug && !slugs.includes(slug)) return false;
  if (previewOn(env)) return true;
  return slug ? APPROVED_LOCALIZED_SLUGS.includes(`${lang}:${slug}`) : APPROVED_LOCALIZED_SLUGS.some((k) => k.startsWith(lang + ':'));
}
