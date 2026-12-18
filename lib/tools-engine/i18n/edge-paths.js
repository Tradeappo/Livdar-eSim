// The localized toolkit paths, as a flat literal the edge middleware can import
// without loading the translation packs. tests/tools-engine-i18n.test.mjs keeps
// it equal to LOCALIZED_PAGES. A path here passes the market redirect in
// lib/routing.js only where the page is routed: every one on previews, and on
// production only an approved localization (APPROVED_LOCALIZATIONS, empty
// until the owner approves; its English tool must also be APPROVED).

export const APPROVED_LOCALIZATIONS = [];

export const LOCALIZED_TOOLKIT_SLUGS = {
  de: ['quadratmeter-rechner', 'kindergroessen-tabelle', 'baufinanzierung-rechner', 'datumsrechner', 'handgepaeck-groesse', 'inflationsrechner', 'stundenlohn-rechner', 'flughafen-in-der-naehe', 'arbeitstage-rechner', 'stromkosten-rechner', 'notendurchschnitt-rechner', 'mieterhoehung-rechner', 'flugentfernung-rechner', 'mietkaution-rechner', 'umzugsvolumen-rechner', 'reichweite-rechner', 'fahrgemeinschaft-kosten-rechner', 'tagerechner', 'sonnenaufgang-sonnenuntergang', 'taxikosten-rechner', 'kg-in-pfund', 'zentimeter-in-zoll', 'km-in-meilen', 'celsius-in-fahrenheit', 'psi-in-bar', 'liter-in-gallonen', 'arbeitszeitrechner', 'prozentrechner', 'kalenderwoche', 'japanische-aera-umrechner', 'altersrechner', 'kreditrechner', 'zinseszinsrechner', 'mondphasen', 'mehrwertsteuer-rechner', 'zeitzonenrechner', 'ueberstundenrechner', 'rabattrechner', 'schuhgroessen-umrechner', 'zeitrechner', 'pace-rechner', 'grundpreis-rechner', 'punkte-in-noten', 'fuss-in-meter', 'gramm-in-unzen', 'cm-in-fuss', 'bh-groesse-berechnen', 'schlafrechner', 'roi-berechnen', 'ringgroesse-umrechnen', 'rentenbeginn-rechner', 'cups-in-gramm', 'meter-in-yard', 'kmh-in-knoten', 'urlaubsanspruch-berechnen', 'industrieminuten-umrechnen', 'teilzeit-gehalt-rechner', 'goldene-stunde', 'hektar-in-quadratmeter', 'cup-in-ml', 'liter-in-kubikmeter', 'kelvin-in-celsius', 'ps-in-kw', 'mph-in-kmh', 'seemeilen-in-km', 'hektoliter-in-liter', 'kubikmeter-rechner'],
  es: ['calculadora-hipoteca', 'calculadora-de-fechas', 'medidas-equipaje-de-mano', 'calculadora-inflacion', 'calculadora-dias-entre-fechas', 'aeropuerto-mas-cercano', 'kg-a-libras', 'cm-a-pulgadas', 'km-a-millas', 'celsius-a-fahrenheit', 'calculadora-horas-trabajadas', 'calculadora-porcentajes', 'numero-de-semana', 'conversor-eras-japonesas', 'calculadora-de-edad', 'calculadora-prestamos', 'calculadora-interes-compuesto', 'fases-de-la-luna', 'calculadora-iva', 'calculadora-de-propinas', 'calculadora-descuentos', 'calculadora-de-sueno', 'calculadora-de-horas', 'calculadora-ritmo-carrera', 'calcular-talla-sujetador', 'medida-anillo', 'convertir-kg-a-stone', 'calcular-vacaciones', 'hora-dorada', 'convertir-kg-a-newtons', 'convertir-cl-a-litros', 'convertir-onzas-a-ml', 'convertir-metros-a-pies', 'convertir-onzas-a-gramos', 'calculadora-metro-cubico'],
  pl: ['kalkulator-urlopu', 'kalkulator-kredytu-hipotecznego', 'kalkulator-dat', 'wymiary-bagazu-podrecznego', 'kalkulator-inflacji', 'wschod-i-zachod-slonca', 'kalkulator-stawki-godzinowej', 'najblizsze-lotnisko', 'kalkulator-czasu-lotu', 'ile-dni-miedzy-datami', 'kg-na-funty', 'cm-na-cale', 'celsjusz-na-fahrenheit', 'psi-na-bar', 'kalkulator-godzin-pracy', 'kalkulator-procentowy', 'ktory-tydzien-roku', 'przelicznik-er-japonskich', 'kalkulator-wieku', 'kalkulator-kredytu', 'kalkulator-procentu-skladanego', 'fazy-ksiezyca', 'kalkulator-vat', 'kalkulator-napiwku', 'kalkulator-kosztow-wymiany-walut', 'kalkulator-rabatu', 'kalkulator-czasu', 'kalkulator-tempa-biegu', 'kalkulator-rozmiaru-biustonosza', 'kalkulator-snu', 'rozmiar-pierscionka', 'wiek-emerytalny', 'wymiar-urlopu', 'm-s-na-km-h', 'dag-na-g', 'oz-na-ml', 'uncje-na-gramy', 'galon-amerykanski-na-brytyjski', 'kalkulator-metrow-szesciennych'],
  pt: ['calculadora-metro-quadrado', 'calculadora-ferias-proporcionais', 'simulador-financiamento-imobiliario', 'calculadora-de-datas', 'tamanho-mala-de-mao', 'calculadora-inflacao', 'aeroporto-mais-proximo', 'calculadora-salario-por-hora', 'calculadora-distancia-entre-cidades', 'calculadora-caucao-aluguel', 'calculadora-autonomia-combustivel', 'calculadora-milhas-aereas', 'calcular-dias-entre-datas', 'kg-para-libras', 'km-para-milhas', 'celsius-para-fahrenheit', 'calculadora-de-horas-trabalhadas', 'calculadora-de-porcentagem', 'numero-da-semana', 'conversor-era-japonesa', 'calculadora-de-idade', 'simulador-de-emprestimo', 'calculadora-juros-compostos', 'fase-da-lua', 'calculadora-imposto-sobre-vendas', 'calculadora-do-sono', 'quantas-semanas-tem-um-ano', 'calculadora-de-horas', 'calculadora-de-pace', 'calcular-roi', 'tamanho-de-anel', 'converter-oz-para-ml', 'calculadora-metro-cubico'],
  ja: ['jisa-keisan', 'saiyori-no-kuko', 'nissu-keisan', 'hizuke-keisan', 'hinode-hinoiri', 'jikyu-nenshu-keisan', 'kinmu-jikan-keisan', 'wareki-seireki-henkan', 'nenrei-keisan', 'paasento-keisan', 'shuu-bangou', 'loan-hensai-keisan', 'fukuri-keisan', 'tsuki-no-michikake', 'shohizei-keisan', 'eigyoubi-keisan', 'gpa-keisan', 'chokin-mokuhyo-keisan', 'yubiwa-saizu', 'pace-keisan', 'bura-saizu-keisan', 'kw-bariki-kansan'],
  id: ['bandara-terdekat', 'kalkulator-persen', 'minggu-ke-berapa', 'konversi-tahun-jepang', 'kalkulator-umur', 'kalkulator-pinjaman', 'kalkulator-bunga-majemuk', 'fase-bulan', 'kalkulator-ppn', 'kalender-hijriyah', 'jadwal-sholat'],
  ko: ['sicha-gyesan', 'man-nai-gyesangi', 'peosenteu-gyesangi', 'myeot-jucha', 'ilbon-yeonho-byeonhwan', 'daechul-ija-gyesangi', 'bokri-gyesangi', 'dal-moyang', 'bugase-gyesangi', 'banji-saijeu', 'sumyeon-gyesangi', 'eumnyeok-yangnyeok-byeonhwan'],
  fr: ['convertir-kg-en-livres', 'convertir-cm-en-pouces', 'convertir-km-en-miles', 'convertir-celsius-en-fahrenheit', 'convertir-litres-en-gallons', 'convertir-km-h-en-mph', 'calcul-nombre-de-jours', 'calcul-heures-travaillees', 'calculateur-de-dates', 'calcul-pourboire', 'convertisseur-de-salaire', 'calcul-pourcentage', 'calcul-age', 'calcul-remise-soldes', 'numero-de-semaine', 'calcul-allure-course', 'convertir-pieds-en-metres', 'convertir-grammes-en-onces', 'convertir-cm-en-pieds', 'calcul-heures-minutes', 'calcul-taille-soutien-gorge', 'calcul-cycle-sommeil', 'calcul-roi', 'taille-bague', 'capacite-emprunt', 'age-chien-humain', 'convertir-kg-en-stone', 'calcul-conges-payes', 'heure-doree', 'convertir-hectare-en-m2', 'convertir-m-s-en-km-h', 'convertir-cuillere-a-soupe-en-ml', 'convertir-oz-en-ml', 'convertir-noeuds-en-km-h', 'convertir-cl-en-litres', 'convertir-cm3-en-litres'],
  it: ['calcolo-metri-quadri', 'convertire-kg-in-libbre', 'convertire-cm-in-pollici', 'convertire-km-in-miglia', 'convertire-celsius-in-fahrenheit', 'calcolo-giorni-tra-date', 'calcolo-ore-lavorate', 'calcolatore-date', 'calcolo-percentuale', 'numero-settimana', 'calcolo-eta', 'calcolo-interesse-composto', 'calcolo-sconto', 'calcolo-ore-minuti', 'calcolo-passo-corsa', 'calcolo-roi', 'misura-anello', 'conversione-taglie-scarpe', 'da-kelvin-a-celsius', 'da-m-s-a-km-h', 'da-kg-a-newton', 'da-cl-a-litri', 'convertire-once-in-ml', 'convertire-metri-in-piedi', 'calcolo-metri-cubi'],
};

// Localized versions of published Toolkit tools (lib/tools-engine/i18n/toolkit-fuel.js).
export const LOCALIZED_TOOLKIT_TOOL_SLUGS = { de: ['spritkostenrechner'], pl: ['kalkulator-paliwa'], pt: ['calculadora-de-combustivel'], hu: ['uzemanyag-kalkulator'], ro: ['calculator-combustibil'], fr: ['calcul-essence-trajet'] };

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
