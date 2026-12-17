// The localized toolkit paths, as a flat literal the edge middleware can import
// without loading the translation packs. tests/tools-engine-i18n.test.mjs keeps
// it equal to LOCALIZED_PAGES. A path here passes the market redirect in
// lib/routing.js only where the page is routed: every one on previews, and on
// production only an approved localization (APPROVED_LOCALIZATIONS, empty
// until the owner approves; its English tool must also be APPROVED).

export const APPROVED_LOCALIZATIONS = [];

export const LOCALIZED_TOOLKIT_SLUGS = {
  de: ['baufinanzierung-rechner', 'datumsrechner', 'handgepaeck-groesse', 'inflationsrechner', 'stundenlohn-rechner', 'flughafen-in-der-naehe', 'arbeitstage-rechner', 'stromkosten-rechner', 'notendurchschnitt-rechner', 'mieterhoehung-rechner', 'flugentfernung-rechner', 'mietkaution-rechner', 'umzugsvolumen-rechner', 'reichweite-rechner', 'fahrgemeinschaft-kosten-rechner', 'tagerechner', 'sonnenaufgang-sonnenuntergang', 'taxikosten-rechner', 'kg-in-pfund', 'zentimeter-in-zoll', 'km-in-meilen', 'celsius-in-fahrenheit', 'psi-in-bar', 'liter-in-gallonen', 'arbeitszeitrechner'],
  es: ['calculadora-hipoteca', 'calculadora-de-fechas', 'medidas-equipaje-de-mano', 'calculadora-inflacion', 'calculadora-dias-entre-fechas', 'aeropuerto-mas-cercano', 'kg-a-libras', 'cm-a-pulgadas', 'km-a-millas', 'celsius-a-fahrenheit', 'calculadora-horas-trabajadas'],
  pl: ['kalkulator-urlopu', 'kalkulator-kredytu-hipotecznego', 'kalkulator-dat', 'wymiary-bagazu-podrecznego', 'kalkulator-inflacji', 'wschod-i-zachod-slonca', 'kalkulator-stawki-godzinowej', 'najblizsze-lotnisko', 'kalkulator-czasu-lotu', 'ile-dni-miedzy-datami', 'kg-na-funty', 'cm-na-cale', 'celsjusz-na-fahrenheit', 'psi-na-bar', 'kalkulator-godzin-pracy'],
  pt: ['calculadora-ferias-proporcionais', 'simulador-financiamento-imobiliario', 'calculadora-de-datas', 'tamanho-mala-de-mao', 'calculadora-inflacao', 'aeroporto-mais-proximo', 'calculadora-salario-por-hora', 'calculadora-distancia-entre-cidades', 'calculadora-caucao-aluguel', 'calculadora-autonomia-combustivel', 'calculadora-milhas-aereas', 'calcular-dias-entre-datas', 'kg-para-libras', 'km-para-milhas', 'celsius-para-fahrenheit', 'calculadora-de-horas-trabalhadas'],
  ja: ['jisa-keisan', 'saiyori-no-kuko', 'nissu-keisan', 'hizuke-keisan', 'hinode-hinoiri', 'jikyu-nenshu-keisan', 'kinmu-jikan-keisan'],
  id: ['bandara-terdekat'],
  ko: ['sicha-gyesan'],
  fr: ['convertir-kg-en-livres', 'convertir-cm-en-pouces', 'convertir-km-en-miles', 'convertir-celsius-en-fahrenheit', 'convertir-litres-en-gallons', 'convertir-km-h-en-mph', 'calcul-nombre-de-jours', 'calcul-heures-travaillees', 'calculateur-de-dates'],
  it: ['convertire-kg-in-libbre', 'convertire-cm-in-pollici', 'convertire-km-in-miglia', 'convertire-celsius-in-fahrenheit', 'calcolo-giorni-tra-date', 'calcolo-ore-lavorate', 'calcolatore-date'],
};

// Localized versions of published Toolkit tools (lib/tools-engine/i18n/toolkit-fuel.js).
export const LOCALIZED_TOOLKIT_TOOL_SLUGS = { de: ['spritkostenrechner'], pl: ['kalkulator-paliwa'], pt: ['calculadora-de-combustivel'], hu: ['uzemanyag-kalkulator'], ro: ['calculator-combustibil'] };

// Approved entries are 'lang:english-slug'; the edge only knows the localized
// slug, so approvals are also listed here by localized slug.
export const APPROVED_LOCALIZED_SLUGS = [];

const previewOn = (env) => env.VERCEL_ENV !== 'production' && env.LIVDAR_ENGINE_PREVIEW !== '0';

// Languages with localized Toolkit pages. The edge checks only the language on
// previews (the page itself answers 404 for an unknown slug), so the
// middleware bundle does not grow with the number of localized pages; the
// slug lists above stay for the sitemaps and the tests, and are tree-shaken
// out of the edge bundle. Production still needs an explicit approval.
export const TOOLKIT_LANGS = ['de', 'es', 'pl', 'pt', 'ja', 'id', 'ko', 'fr', 'it', 'hu', 'ro'];

export function isLocalizedToolkitPath(pathname, env = process.env) {
  const m = /^\/([a-z]{2})\/toolkit\/(?:([a-z0-9-]+)\/?)?$/.exec(pathname);
  if (!m) return false;
  const [, lang, slug] = m;
  if (!TOOLKIT_LANGS.includes(lang)) return false;
  if (previewOn(env)) return true;
  return slug ? APPROVED_LOCALIZED_SLUGS.includes(`${lang}:${slug}`) : APPROVED_LOCALIZED_SLUGS.some((k) => k.startsWith(lang + ':'));
}
