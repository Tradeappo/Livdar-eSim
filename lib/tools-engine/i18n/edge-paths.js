// The localized toolkit paths, as a flat literal the edge middleware can import
// without loading the translation packs. tests/tools-engine-i18n.test.mjs keeps
// it equal to LOCALIZED_PAGES. A path here passes the market redirect in
// lib/routing.js only where the page is routed: every one on previews, and on
// production only an approved localization (APPROVED_LOCALIZATIONS, empty
// until the owner approves; its English tool must also be APPROVED).

export const APPROVED_LOCALIZATIONS = [];

export const LOCALIZED_TOOLKIT_SLUGS = {
  de: ['baufinanzierung-rechner', 'datumsrechner', 'handgepaeck-groesse', 'inflationsrechner', 'stundenlohn-rechner', 'flughafen-in-der-naehe', 'arbeitstage-rechner', 'stromkosten-rechner', 'notendurchschnitt-rechner', 'mieterhoehung-rechner', 'flugentfernung-rechner', 'mietkaution-rechner', 'umzugsvolumen-rechner', 'reichweite-rechner', 'fahrgemeinschaft-kosten-rechner', 'prozentrechner', 'kalenderwoche', 'japanische-aera-umrechner', 'altersrechner', 'kreditrechner', 'zinseszinsrechner', 'mondphasen', 'mehrwertsteuer-rechner'],
  es: ['calculadora-hipoteca', 'calculadora-de-fechas', 'medidas-equipaje-de-mano', 'calculadora-inflacion', 'calculadora-dias-entre-fechas', 'aeropuerto-mas-cercano', 'calculadora-porcentajes', 'numero-de-semana', 'conversor-eras-japonesas', 'calculadora-de-edad', 'calculadora-prestamos', 'calculadora-interes-compuesto', 'fases-de-la-luna', 'calculadora-iva'],
  pl: ['kalkulator-urlopu', 'kalkulator-kredytu-hipotecznego', 'kalkulator-dat', 'wymiary-bagazu-podrecznego', 'kalkulator-inflacji', 'wschod-i-zachod-slonca', 'kalkulator-stawki-godzinowej', 'najblizsze-lotnisko', 'kalkulator-czasu-lotu', 'kalkulator-procentowy', 'ktory-tydzien-roku', 'przelicznik-er-japonskich', 'kalkulator-wieku', 'kalkulator-kredytu', 'kalkulator-procentu-skladanego', 'fazy-ksiezyca', 'kalkulator-vat'],
  pt: ['calculadora-ferias-proporcionais', 'simulador-financiamento-imobiliario', 'calculadora-de-datas', 'tamanho-mala-de-mao', 'calculadora-inflacao', 'aeroporto-mais-proximo', 'calculadora-salario-por-hora', 'calculadora-distancia-entre-cidades', 'calculadora-caucao-aluguel', 'calculadora-autonomia-combustivel', 'calculadora-milhas-aereas', 'calculadora-de-porcentagem', 'numero-da-semana', 'conversor-era-japonesa', 'calculadora-de-idade', 'simulador-de-emprestimo', 'calculadora-juros-compostos', 'fase-da-lua', 'calculadora-imposto-sobre-vendas'],
  ja: ['jisa-keisan', 'saiyori-no-kuko', 'wareki-seireki-henkan', 'nenrei-keisan', 'paasento-keisan', 'shuu-bangou', 'loan-hensai-keisan', 'fukuri-keisan', 'tsuki-no-michikake', 'shohizei-keisan'],
  id: ['bandara-terdekat', 'kalkulator-persen', 'minggu-ke-berapa', 'konversi-tahun-jepang', 'kalkulator-umur', 'kalkulator-pinjaman', 'kalkulator-bunga-majemuk', 'fase-bulan', 'kalkulator-ppn'],
  ko: ['sicha-gyesan', 'man-nai-gyesangi', 'peosenteu-gyesangi', 'myeot-jucha', 'ilbon-yeonho-byeonhwan', 'daechul-ija-gyesangi', 'bokri-gyesangi', 'dal-moyang', 'bugase-gyesangi'],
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
export const TOOLKIT_LANGS = ['de', 'es', 'pl', 'pt', 'ja', 'id', 'ko', 'hu', 'ro'];

export function isLocalizedToolkitPath(pathname, env = process.env) {
  const m = /^\/([a-z]{2})\/toolkit\/(?:([a-z0-9-]+)\/?)?$/.exec(pathname);
  if (!m) return false;
  const [, lang, slug] = m;
  if (!TOOLKIT_LANGS.includes(lang)) return false;
  if (previewOn(env)) return true;
  return slug ? APPROVED_LOCALIZED_SLUGS.includes(`${lang}:${slug}`) : APPROVED_LOCALIZED_SLUGS.some((k) => k.startsWith(lang + ':'));
}
