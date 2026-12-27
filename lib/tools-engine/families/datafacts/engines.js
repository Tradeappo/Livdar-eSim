// Family datafacts: engine functions (owned by its builder).
// Tools that embed a small, dated snapshot of free, authoritative public data.
// Every figure below was read by the builder on the official page named here,
// on 2026-12-19. Only figures, which are facts, are reproduced: no page text.
// A row that could not be confirmed on an official source is left out.
//
// DF001 gold-value-calculator: no data table. Unit definitions from NIST
//   Special Publication 811, Appendix B (troy ounce 31.1034768 g, pennyweight
//   1.55517384 g, grain 64.79891 mg), US federal work, public domain.
//   https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors
//   The tola is the traditional 180 grain unit (11.6638038 g); prices are the
//   reader's own figures.
//
// DF002 passport-photo-size-by-country: each row from that government's photo
//   page, read 2026-12-19 (figures only, facts):
//   us   US Department of State, travel.state.gov passport photos and the visa
//        photo composition template (public domain, US federal work).
//        https://travel.state.gov/en/passports/apply/help/photos.html
//        https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/photo-composition-template.html
//   uk   HM Passport Office, https://www.gov.uk/photos-for-passports/photo-requirements (OGL v3).
//   ca   IRCC, https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html
//   au   Australian Passport Office, https://www.passports.gov.au/help/passport-photos
//   nz   Te Tari Taiwhenua, https://www.passports.govt.nz/passport-photos
//   fr   Service-Public.fr (DILA), https://www.service-public.gouv.fr/particuliers/vosdroits/F10619 (Licence Ouverte 2.0)
//   de   Bundesministerium des Innern, Passbild-Schablone and photo sample board,
//        https://www.bmi.bund.de/SharedDocs/downloads/DE/veroeffentlichungen/themen/moderne-verwaltung/ausweise/passbild-schablone-erwachsene.pdf
//   nl   Rijksoverheid / RvIG Fotomatrix 2020, https://www.rijksoverheid.nl/themas/migratie-en-reizen/paspoort-en-identiteitskaart/eisen-pasfoto-paspoort-id-kaart
//   es   Ministerio del Interior, https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/pasaporte/procedimiento-de-expedicion/
//   jp   Ministry of Foreign Affairs of Japan, https://www.mofa.go.jp/mofaj/files/100171389.pdf
//   kr   Ministry of Foreign Affairs of Korea, passport photo standard (mofa.go.kr notices)
//   cn   Ministry of Foreign Affairs of China, visa photo requirements, https://www.mfa.gov.cn/ce/ceau//eng/lsfw_12/vc/t1417900.htm
//   in   Ministry of External Affairs, Passport Seva FAQ, https://www.passportindia.gov.in/psp/FaqApplicationForm
//   sg   Immigration & Checkpoints Authority, passport application form, https://www.ica.gov.sg/
//   sv   Schengen visa: Regulation (EC) 810/2009 (head 70% to 80% of the height)
//        and the EEAS Schengen visa guide 2026 (35 x 45 mm); EU reuse decision 2011/833/EU.
//   Dropped: Ireland (background and head size not confirmed on the official
//   page), Italy (official pages disagree on the head size), Philippines and
//   Brazil (the photo is taken at the appointment), Mexico (not confirmed).
//
// DF003 motorway-vignette-checker: official operator price lists, read 2026-12-19:
//   AT ASFINAG, https://help.asfinag.at/vignette-und-streckenmaut/vignette/ (tariffs to 31.12.2026)
//   CH Federal Office for Customs and Border Security (BAZG/FOCBS),
//      https://www.bazg.admin.ch/en/faq-vignette-and-e-vignette-purchase (CHF 40, all motor vehicles up to 3.5 t)
//   CZ SFDI, https://edalnice.gov.cz/en/price-list/index.html (price list valid from 01/01/2026; motorcycles exempt)
//   SI DARS, https://evinjeta.dars.si/en (class 2A and single-track prices; validity rules)
//   HU Nemzeti Útdíjfizetési Szolgáltató, https://nemzetiutdij.hu/en/e-vignette/tolls/e-vignette-rates (table valid from 1 January 2027)
//   SK NDS, https://eznamka.sk/en/evignettes/types-and-prices (charge for two-track vehicles only)
//   Dropped: Bulgaria and Romania (the official price pages could not be read
//   directly; the 2026 change of the Bulgarian prices could not be confirmed).
//   Prices are facts; Swiss federal data are free to reuse (opendata.swiss terms).
//   When the annual vignettes are valid, read 2026-12-27 on the same pages (the prices
//   there were still those of the tool):
//   AT: "Jahres-Vignette: Gilt 14 Monate vom 1. Dezember des Vorjahres bis einschließlich
//      31. Jänner des Folgejahres. Beispiel: Die Jahres-Vignette 2026 gilt von 01.12.2025
//      bis 31.01.2027."
//   CH: "From 1 December of the year prior to that shown on the vignette through to
//      31 January of the year following that on the vignette (14 months)."; "Unlike other
//      European countries, Switzerland does not have a short-stay vignette."
//   HU: "annual : valid from the time of purchase (from the first day of the current year
//      in case of pre-purchase) until midnight on 31 January of the year following the
//      reference year;" (the county vignettes run the same way; the tool does not sell them)
//   CZ, https://edalnice.gov.cz/en/faq: "if you buy an annual vignette on 2 June 2026 with
//      immediate effect, it will be valid until 1 June 2027, 11:59:59 p.m."
//   SK: "a 365-day electronic vignette is valid for 365 days including the day specified
//      by the user of the specified road sections"
//   SI: the DARS shop did not load from here on 2026-12-27 (connection reset, then
//      HTTP 503), so its rules were not read again.
//
// DF004 minimum-wage-by-country:
//   Eurostat, Monthly minimum wages, bi-annual data (earn_mw_cur), period 2026-S2,
//   updated 2026-07-31, EUR and national currency (NAC).
//   https://ec.europa.eu/eurostat/databrowser/view/earn_mw_cur/default/table
//   Reuse: Commission Decision 2011/833/EU, free reuse with acknowledgement.
//   US: US Department of Labor, https://www.dol.gov/agencies/whd/minimum-wage ($7.25, public domain).
//   UK: GOV.UK, https://www.gov.uk/national-minimum-wage-rates (£12.71 from 1 April 2026, OGL v3).
//   Canada: ESDC news release 2026-03, https://www.canada.ca/en/employment-social-development/news/2026/03/government-of-canada-raises-the-federal-minimum-wage.html ($18.15 from 1 April 2026).
//   Australia: Fair Work Commission, Annual Wage Review 2026, National Minimum Wage
//   Order 2026: $1,004.90 a week or $26.44 an hour for 38 hours, from 1 July 2026,
//   https://www.fwc.gov.au/hearings-decisions/major-cases/annual-wage-reviews/annual-wage-review-2026/national-minimum-wage
//   Japan: MHLW, FY2026 national weighted average 1,177 yen an hour,
//   https://www.mhlw.go.jp/stf/newpage_75950.html (Government of Japan standard terms of use 2.0).
//   Not included: countries without a statutory national minimum wage in
//   Eurostat (Austria, Denmark, Finland, Italy, Sweden, Iceland, Norway,
//   Switzerland) and the UK row of Eurostat (no value).
//
// DF005 eu-import-vat-calculator:
//   Standard VAT rates: Your Europe, European Commission, "VAT rates applied in
//   EU member countries", last checked 13/07/2026,
//   https://europa.eu/youreurope/business/taxation/vat/vat-rules-rates/index_en.htm
//   Temporary EUR 3 customs duty per item on consignments up to EUR 150 sold by
//   distance (Council Regulation (EU) 2026/382), 1 July 2026 to 1 July 2028:
//   https://taxation-customs.ec.europa.eu/news/guidance-and-legal-text-temporary-flat-fee-low-value-imports-which-will-apply-until-1-july-2028-2026-06-08_en
//   https://trade.ec.europa.eu/access-to-markets/en/news/eu-applies-eu3-customs-duty-item-low-value-e-commerce-consignments
//   VAT on every import since 1 July 2021 and IOSS up to EUR 150:
//   https://vat-one-stop-shop.ec.europa.eu/one-stop-shop_en
//   Reuse: Commission Decision 2011/833/EU.
//
// DF006 city-tourist-tax-calculator: the city's or region's own page, read 2026-12-19:
//   Paris   Ville de Paris, tariffs from 1 January 2026, https://taxedesejour.paris.fr/
//   Amsterdam Gemeente Amsterdam, Belastingtarieven 2026 (12.5% excl. VAT), https://www.amsterdam.nl/belastingen/belastingtarieven-2026/
//   Berlin  Senatsverwaltung für Finanzen (7.5% of the net price), https://service.berlin.de/dienstleistung/326105/
//   Barcelona Agència Tributària de Catalunya, rates from 1 April 2026, https://atc.gencat.cat/web/.content/atc_tributs/ieet/documents/IEET-info-rates-en.pdf
//   Rome    Roma Capitale, tariffs from 1 October 2023 (still the current table), https://www.comune.roma.it/web-resources/cms/documents/Nuove_tariffe_contributo_di_soggiorno_dal_01.10.2023_logo.pdf
//           and Regolamento (Del. A.C. 34/2024): under 10 exempt.
//   Vienna  Stadt Wien, Ortstaxe 5% from 1 July 2026 to 30 June 2027, https://www.wien.gv.at/amtswege/ortstaxe
//   Prague  Hlavní město Praha, local tourist fee CZK 50 per person per day except the first day, https://sdileneubytovani.praha.eu/jnp/en/for_accommodation_providers/local_tourist_fee.html
//   Lisbon  Câmara Municipal de Lisboa, Aviso 18684/2024/2 (EUR 4, 7 nights, under 13 exempt), https://www.lisboa.pt/
//   Porto   Câmara Municipal do Porto (EUR 3, 7 nights, 12 and under exempt), https://taxaturistica.cm-porto.pt/
//   Edinburgh City of Edinburgh Council (5% net of VAT, first 5 nights, stays from 24 July 2026), https://www.edinburgh.gov.uk/business/visitor-levy-edinburgh
//   Brussels Brussels Fiscality (EUR 5 per unit, EUR 4 chez l'habitant, EUR 3 campsites, from 1 January 2026), https://be.brussels/en/taxes-finances/tax-tourist-accommodation-establishments-higher-rates-1-january-2026
//   Cologne Stadt Köln, Kulturförderabgabe 5% of the price including VAT, https://www.stadt-koeln.de/artikel/73632/index.html
//   Hamburg Freie und Hansestadt Hamburg, Kultur- und Tourismustaxe bands for bookings from 1 January 2025, https://www.hamburg.de/resource/blob/207440/6fd57cb518d0083a3c6a86815fcc1140/anmeldung-der-ktt-data.pdf
//   Dropped: Venice (a day-tripper fee on a calendar of days, not a nightly
//   tax), Florence (new regulation from 1 November 2026 not confirmed),
//   Budapest (set by each district), Athens (official rate tables disagree),
//   Zurich (no current official rate found).

import { EngineInputError, isIsoDate, round } from '../../core.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false, integer = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (integer && !Number.isInteger(v)) throw new EngineInputError('not_an_integer', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};

// ---- DF001 Gold, silver and platinum value -----------------------------------------

export const DF_GRAMS = { g: 1, kg: 1000, ozt: 31.1034768, tola: 11.6638038, dwt: 1.55517384 };
export const DF_PRICE_GRAMS = { g: 1, ozt: 31.1034768, kg: 1000 };
export const DF_PURITY_MAX = { karat: 24, fineness: 1000, pct: 100 };
export const DF_PURITIES = {
  gold: [['k24', 1000], ['k22', 916.7], ['k21', 875], ['k18', 750], ['k14', 583.3], ['k10', 416.7], ['k9', 375]],
  silver: [['f999', 999], ['f958', 958], ['f925', 925], ['f900', 900], ['f800', 800]],
  platinum: [['f999', 999], ['f950', 950], ['f900', 900], ['f850', 850]],
};
const KARAT_FRACTION = { k24: 24, k22: 22, k21: 21, k18: 18, k14: 14, k10: 10, k9: 9 };
export const DF_WEIGHT_MAX_G = 1e9;

export function dfGoldValue({ metal = 'gold', weight, weightUnit = 'g', purity, purityUnit = 'karat', price, priceUnit = 'g', payoutPct = 100 }) {
  oneOf(metal, Object.keys(DF_PURITIES), 'metal');
  oneOf(weightUnit, Object.keys(DF_GRAMS), 'weightUnit');
  oneOf(purityUnit, Object.keys(DF_PURITY_MAX), 'purityUnit');
  oneOf(priceUnit, Object.keys(DF_PRICE_GRAMS), 'priceUnit');
  need(weight, 'weight', { exclusiveMin: true });
  const grams = weight * DF_GRAMS[weightUnit];
  if (grams > DF_WEIGHT_MAX_G) throw new EngineInputError('above_max', 'weight');
  need(purity, 'purity', { exclusiveMin: true, max: DF_PURITY_MAX[purityUnit] });
  need(price, 'price', { max: 1e9 });
  need(payoutPct, 'payoutPct', { max: 100 });
  const fraction = purity / DF_PURITY_MAX[purityUnit];
  const perGram = price / DF_PRICE_GRAMS[priceUnit];
  const pure = grams * fraction;
  const value = pure * perGram;
  const at = (f) => grams * f * perGram;
  return {
    values: {
      value: round(value),
      pureGrams: round(pure, 3),
      pureOzt: round(pure / DF_GRAMS.ozt, 4),
      grams: round(grams, 3),
      purityPct: round(fraction * 100, 2),
      karat: metal === 'gold' ? round(fraction * 24, 1) : null,
      fineness: round(fraction * 1000, 1),
      perGramItem: round(value / grams, 4),
      pricePerGram: round(perGram, 4),
      offer: payoutPct < 100 ? round((value * payoutPct) / 100) : null,
      offerGap: payoutPct < 100 ? round(value - (value * payoutPct) / 100) : null,
      purities: DF_PURITIES[metal].map(([key, fine]) => {
        const f = KARAT_FRACTION[key] ? KARAT_FRACTION[key] / 24 : fine / 1000;
        return { purity: key, fineness: round(f * 1000, 1), pure: round(grams * f, 3), value: round(at(f)) };
      }),
    },
    assumptions: [
      'The value is the pure metal content times the price you entered, often called the melt value.',
      'Dealers buy below the melt value and sell above it; craft, stones and design are not counted.',
    ],
  };
}

// ---- DF002 Passport and visa photo sizes -------------------------------------------

// w, h in mm (wMax, hMax when the page allows a range); head = chin to crown in mm.
// headPct: head height as a share of the photo height, when the rule is a share.
export const DF_PHOTO = {
  us: { w: 50.8, h: 50.8, head: [25, 35], bg: 'whiteOff', digital: null },
  usvisa: { w: 50.8, h: 50.8, head: [25, 35], bg: 'whiteOff', digital: 'us600' },
  uk: { w: 35, h: 45, head: [29, 34], bg: 'creamGrey', digital: 'uk600' },
  ca: { w: 50, h: 70, head: [31, 36], bg: 'whiteLight', digital: null },
  au: { w: 35, h: 45, wMax: 40, hMax: 50, head: [32, 36], bg: 'whiteGrey', digital: null },
  nz: { w: 35, h: 45, head: null, note: 'nz80', bg: 'lightNotWhite', digital: null },
  fr: { w: 35, h: 45, head: [32, 36], bg: 'lightNotWhite', digital: null },
  de: { w: 35, h: 45, head: [32, 36], bg: 'plainGrey', digital: null },
  nl: { w: 35, h: 45, head: [26, 30], note: 'nl11', bg: 'greyBlueWhite', digital: null },
  es: { w: 26, h: 32, head: null, bg: 'white', digital: null },
  jp: { w: 35, h: 45, head: [32, 36], bg: 'plainWhite', digital: null },
  kr: { w: 35, h: 45, head: [32, 36], bg: 'white', digital: 'kr413' },
  cn: { w: 33, h: 48, head: [28, 33], bg: 'white', digital: null },
  in: { w: 35, h: 45, head: null, bg: 'white', digital: null },
  sg: { w: 35, h: 45, head: [25, 35], bg: 'white', digital: null },
  schengen: { w: 35, h: 45, headPct: [70, 80], bg: 'plainLight', digital: null },
};
export const DF_PHOTO_DPI = [300, 600];
const px = (mm, dpi) => Math.round((mm / 25.4) * dpi);
const mmText = (a, b) => (b === undefined || b === a ? `${a}` : `${a} to ${b}`);
const fmt1 = (x) => String(round(x, 1));

function photoRow(key, dpi) {
  const r = DF_PHOTO[key];
  const head = r.head || (r.headPct ? [round((r.h * r.headPct[0]) / 100, 1), round((r.h * r.headPct[1]) / 100, 1)] : null);
  const size = r.wMax ? `${mmText(r.w, r.wMax)} x ${mmText(r.h, r.hMax)} mm` : `${fmt1(r.w)} x ${fmt1(r.h)} mm`;
  return {
    size,
    sizeIn: `${round(r.w / 25.4, 2)} x ${round(r.h / 25.4, 2)} in`,
    pixels: `${px(r.w, dpi)} x ${px(r.h, dpi)} px`,
    head: head ? `${head[0]} to ${head[1]} mm` : null,
    headPx: head ? `${px(head[0], dpi)} to ${px(head[1], dpi)} px` : null,
    r,
  };
}

export function dfPassportPhoto({ country = 'us', dpi = '300' }) {
  oneOf(country, Object.keys(DF_PHOTO), 'country');
  const d = Number(dpi);
  oneOf(d, DF_PHOTO_DPI, 'dpi');
  const p = photoRow(country, d);
  const { r } = p;
  return {
    values: {
      size: p.size,
      sizeIn: p.sizeIn,
      px300: `${px(r.w, 300)} x ${px(r.h, 300)} px`,
      px600: `${px(r.w, 600)} x ${px(r.h, 600)} px`,
      head: p.head,
      headPx: p.headPx,
      headPct: r.headPct ? `${r.headPct[0]}% to ${r.headPct[1]}% of the photo height` : null,
      note: r.note || null,
      bg: r.bg,
      digital: r.digital,
      rangeNote: r.wMax ? 'range' : null,
      all: Object.keys(DF_PHOTO).map((k) => {
        const q = photoRow(k, d);
        return { country: k, size: q.size, pixels: q.pixels, head: q.head || '', bg: q.r.bg };
      }),
    },
    assumptions: [
      'Pixels are the printed size times the resolution: millimetres divided by 25.4, times the dots per inch.',
      'Rules are those of the government page for an adult applicant; rules for babies and children can differ.',
    ],
  };
}

// ---- DF003 Motorway vignettes ------------------------------------------------------

// days: the shortest time the pass is valid; price in the local currency. A pass
// with `months` runs from the day it starts to the same day number that many
// months later, both days included, or to the last day of that month when it has
// no such day: ASFINAG, two-month vignette, "Gilt zwei Monate ab dem gewählten
// Gültigkeitsbeginn. Beispiel: Gültigkeitsbeginn 10.11.2026 -> letzter
// Gültigkeitstag 10.01.2027"; nemzetiutdij.hu, monthly e-vignette, "valid from
// the starting day until the 24th hour of the same day (by number) in the
// following month/until midnight on the last day of the month" (both read on
// 27 December 2026). So at least 60 and 29 days. Slovenia's month (28 days) and
// six months (181) keep the shortest count until its rules can be read again;
// a year is 365 days.
const pass = (id, days, price, months) => ({ id, days, price, ...(months ? { months } : {}) });
export const DF_VIGNETTES = {
  at: {
    cur: 'EUR', shop: 'shop.asfinag.at',
    // ASFINAG tariffs from 1 January 2027 (help.asfinag.at, read 21 December 2026; until
    // 31 December 2026: car 9.60, 12.80, 32.00, 106.80; motorcycle 3.80, 5.10, 12.80, 42.70).
    car: [pass('d1', 1, 9.8), pass('d10', 10, 13), pass('m2', 60, 32.6, 2), pass('y', 365, 108.9)],
    moto: [pass('d1', 1, 3.9), pass('d10', 10, 5.2), pass('m2', 60, 13, 2), pass('y', 365, 43.5)],
  },
  ch: { cur: 'CHF', shop: 'via.admin.ch', car: [pass('yCh', 365, 40)], moto: [pass('yCh', 365, 40)] },
  cz: { cur: 'CZK', shop: 'edalnice.gov.cz', car: [pass('d1', 1, 230), pass('d10', 10, 300), pass('d30', 30, 480), pass('y', 365, 2570)], moto: null },
  si: {
    cur: 'EUR', shop: 'evinjeta.dars.si',
    car: [pass('w7', 7, 16), pass('m1', 28, 32), pass('y', 365, 117.5)],
    moto: [pass('w7', 7, 8), pass('m6', 181, 32), pass('y', 365, 58.7)],
  },
  hu: {
    cur: 'HUF', shop: 'ematrica.nemzetiutdij.hu',
    // Rates valid from 1 January 2027 (nemzetiutdij.hu, read 21 December 2026; 2026: car 5,550, 6,900,
    // 11,170, 61,760; motorcycle D1M 2,770, 3,450, 5,590, annual as D1).
    car: [pass('d1', 1, 5630), pass('d10', 10, 6990), pass('m1', 29, 11320, 1), pass('y', 365, 62560)],
    moto: [pass('d1', 1, 2810), pass('d10', 10, 3490), pass('m1', 29, 5660, 1), pass('y', 365, 62560)],
  },
  sk: { cur: 'EUR', shop: 'eznamka.sk', car: [pass('d1', 1, 8.1), pass('d10', 10, 10.8), pass('d30', 30, 17.1), pass('y', 365, 90)], moto: null },
};

// Annual vignettes valid for fixed dates, not 365 days from purchase (sources and
// quotes at the top of this file). The vignette of year Y is valid from `from` to
// `to`, both days included, each written as [years after Y, month, day]: from
// 1 December of Y minus 1 in Austria and Switzerland, from 1 January of Y in
// Hungary (or from the day it is bought, within that year), to 31 January of Y + 1.
// Czechia and Slovakia count their yearly vignette from a day the buyer picks, as
// the 365 days above do; Slovenia keeps the 365 days too (its rules could not be
// read again on 2026-12-27).
export const DF_VIGNETTE_PERIODS = {
  at: { pass: 'y', from: [-1, 12, 1], to: [1, 1, 31] },
  ch: { pass: 'yCh', from: [-1, 12, 1], to: [1, 1, 31] },
  hu: { pass: 'y', from: [0, 1, 1], to: [1, 1, 31] },
};
// The first day the checker counts by dates: the prices above apply from then on,
// and from that day the 2027 vignette covers every day the 2026 one still would.
export const DF_VIGNETTE_FIRST_DAY = '2027-01-01';
const FIRST_YEAR = Number(DF_VIGNETTE_FIRST_DAY.slice(0, 4));

const DAY_MS = 86400000;
const dayOfIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY_MS; };
const isoOfDay = (n) => new Date(n * DAY_MS).toISOString().slice(0, 10);
const yearOfDay = (n) => new Date(n * DAY_MS).getUTCFullYear();
// The last day (counted from 1 January 1970) of a pass of `months` months that
// starts on day n: the same day number `months` months later, or the last day of
// that month when it has no such day.
export function dfVignetteMonthsEnd(n, months) {
  const t = new Date(n * DAY_MS);
  const y = t.getUTCFullYear(), m = t.getUTCMonth() + months;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Date.UTC(y, m, Math.min(t.getUTCDate(), last)) / DAY_MS;
}

// The days (counted from 1 January 1970) on which the annual vignette of `year` is valid.
export function dfVignettePeriod(country, year) {
  const p = DF_VIGNETTE_PERIODS[country];
  const at = ([dy, m, d]) => Date.UTC(year + dy, m - 1, d) / DAY_MS;
  return { year, from: at(p.from), to: at(p.to) };
}

// The fewest days one annual vignette is sure to cover, whatever the first day.
// The worst first day is the one just before the next vignette starts (30 November
// in Austria and Switzerland, 31 December in Hungary): one vignette then lasts only
// to 31 January. Worked out from the periods over four years, a leap year among them.
const sureDays = {};
export function dfVignetteSureDays(country) {
  if (sureDays[country]) return sureDays[country];
  let fewest = Infinity;
  for (let d = dayOfIso('2027-01-01'); d <= dayOfIso('2030-12-31'); d += 1) {
    const y = yearOfDay(d);
    let most = 0;
    for (let yr = y - 1; yr <= y + 2; yr += 1) {
      const p = dfVignettePeriod(country, yr);
      if (p.from <= d && d <= p.to) most = Math.max(most, p.to - d + 1);
    }
    fewest = Math.min(fewest, most);
  }
  sureDays[country] = fewest;
  return fewest;
}

export function dfVignette({ country = 'at', vehicle = 'car', days, firstDay }) {
  oneOf(country, Object.keys(DF_VIGNETTES), 'country');
  oneOf(vehicle, ['car', 'moto'], 'vehicle');
  need(days, 'days', { min: 1, max: 365, integer: true });
  const c = DF_VIGNETTES[country];
  const list = c[vehicle];
  const base = { cur: c.cur, shop: c.shop };
  if (!list) {
    return {
      values: { ...base, total: 0, needed: 'no', passes: 0, single: null, singlePass: null, annual: null, saving: null, plan: [], wait: null },
      assumptions: ['Motorcycles do not need a vignette in this country; the vignette covers two-track vehicles.'],
    };
  }
  // The first day matters only where the annual vignette runs for fixed dates; an
  // empty first day, or one in another country, changes nothing.
  const fixed = DF_VIGNETTE_PERIODS[country];
  const dated = Boolean(fixed) && firstDay !== undefined && firstDay !== null && firstDay !== '';
  const annual = list.find((p) => p.days === 365);
  const yearly = dated ? list.find((p) => p.id === fixed.pass) : null;
  let start = 0, end = 0, periods = [], passes = list;
  if (dated) {
    if (!isIsoDate(firstDay)) throw new EngineInputError('invalid_date', 'firstDay');
    if (firstDay < DF_VIGNETTE_FIRST_DAY) throw new EngineInputError('vignette_first_day_too_early', 'firstDay');
    start = dayOfIso(firstDay); end = start + days - 1;
    // Each annual vignette whose period meets the trip, as days of the trip
    // (0 is the first day); it replaces the 365 day count.
    for (let y = Math.max(FIRST_YEAR, yearOfDay(start) - 1); y <= yearOfDay(end) + 1; y += 1) {
      const p = dfVignettePeriod(country, y);
      if (p.to >= start && p.from <= end) periods.push({ ...p, a: p.from - start, b: p.to - start });
    }
    passes = list.filter((p) => p !== yearly);
  }
  // Cheapest set of consecutive passes covering the trip: dynamic programming
  // on whole days, in cents; on a tie the plan with fewer passes wins.
  const cost = [0], count = [0], pick = [null];
  for (let n = 1; n <= days; n += 1) {
    let best = null;
    const tryPass = (p, prev, period) => {
      const cand = cost[prev] + Math.round(p.price * 100);
      const cnt = count[prev] + 1;
      if (best === null || cand < best.cost || (cand === best.cost && cnt < best.count)) best = { cost: cand, count: cnt, p, prev, period };
    };
    for (const p of passes) {
      if (dated && p.months) {
        // A pass of calendar months reaches day n from the earliest start whose
        // last day is on or after it (the last day never moves back as the start
        // moves on), and the earliest start costs least.
        for (let prev = Math.max(0, n - (31 * p.months + 1)); prev < n; prev += 1) {
          if (dfVignetteMonthsEnd(start + prev, p.months) >= start + n - 1) { tryPass(p, prev); break; }
        }
      } else tryPass(p, Math.max(0, n - p.days));
    }
    // A dated annual vignette covers day n only inside its period, so the days
    // before the period need passes of their own. On a tie the earlier year wins.
    for (const period of periods) if (period.a <= n - 1 && n - 1 <= period.b) tryPass(yearly, Math.max(0, period.a), period);
    cost[n] = best.cost; count[n] = best.count; pick[n] = best;
  }
  const used = {}, years = [];
  let later = false;
  for (let n = days; n > 0; n = pick[n].prev) {
    const { p, prev, period } = pick[n];
    if (period) years.push(period);
    else used[p.id] = (used[p.id] || 0) + 1;
    // A vignette for a year after 2027, or a pass that starts after 2027, has no
    // published price yet.
    if (dated && (period ? period.year : yearOfDay(start + prev)) > FIRST_YEAR) later = true;
  }
  const plan = [
    ...years.sort((x, y) => x.year - y.year)
      .map((p) => ({ pass: yearly.id, count: 1, price: yearly.price, subtotal: yearly.price, from: isoOfDay(p.from), to: isoOfDay(p.to) })),
    ...list.filter((p) => used[p.id]).sort((a, b) => b.days - a.days)
      .map((p) => ({ pass: p.id, count: used[p.id], price: p.price, subtotal: round(p.price * used[p.id]) })),
  ];
  const total = round(cost[days] / 100);
  // With a first day, the annual vignette is a single pass for the trip only when
  // one period holds every day of it.
  const whole = periods.some((p) => p.a <= 0 && days - 1 <= p.b);
  const lasts = (p) => (dated && p.months ? dfVignetteMonthsEnd(start, p.months) - start + 1 : p.days);
  const singles = [...passes, ...(whole ? [yearly] : [])].filter((p) => lasts(p) >= days).sort((a, b) => a.price - b.price);
  const single = singles[0] || null;
  const waitIds = country === 'at' ? new Set(['m2', 'y']) : new Set();
  // Without a first day the 365 day count stays, with a warning once the trip is
  // longer than one annual vignette is sure to cover.
  const long = Boolean(fixed) && !dated && days > dfVignetteSureDays(country) && (single?.id === fixed.pass || used[fixed.pass] > 0);
  return {
    values: {
      ...base, total, needed: 'yes', passes: count[days],
      single: single ? single.price : null,
      singlePass: single ? single.id : null,
      annual: annual ? annual.price : null,
      saving: single && single.price > total ? round(single.price - total) : null,
      plan,
      wait: plan.some((r) => waitIds.has(r.pass)) ? 'atWait' : null,
    },
    warnings: [
      ...(long && country !== 'hu' ? ['vignette_period_dec_jan'] : []),
      ...(long && country === 'hu' ? ['vignette_period_jan_jan'] : []),
    ],
    assumptions: [
      'Passes are counted by the shortest time they can last; a yearly pass is valid for the calendar period the operator sets.',
      ...(dated && list.some((p) => p.months) ? ['From the first day, a pass of one or two months runs to the same date one or two months later, both days included, or to the last day of that month.'] : []),
      'Prices are those of the official operator; resellers may add fees.',
      ...(dated && country !== 'hu' ? ['Each annual vignette counts only from 1 December of the year before its year to 31 January of the year after, both days included.'] : []),
      ...(dated && country === 'hu' ? ['Each annual vignette counts only from 1 January of its year, or the day you buy it, to 31 January of the next year, both days included.'] : []),
      ...(later ? ['Passes for 2028 or later are priced at the 2027 rates; check the official shop for later prices.'] : []),
    ],
  };
}

// ---- DF004 Minimum wage by country -------------------------------------------------

// basis 'month': Eurostat monthly figure (2026-S2), national currency, with the
// EUR figure; basis 'hour': national hourly rate. weekHours only where the
// source gives them.
const mw = (cur, monthly, eur) => ({ basis: 'month', cur, amount: monthly, eur, src: 'eurostat' });
export const DF_MIN_WAGE = {
  be: mw('EUR', 2234, 2234), bg: mw('EUR', 620, 620), cz: mw('CZK', 22400, 923), de: mw('EUR', 2343, 2343),
  ee: mw('EUR', 946, 946), ie: mw('EUR', 2391, 2391), gr: mw('EUR', 1073, 1073), es: mw('EUR', 1425, 1425),
  fr: mw('EUR', 1867, 1867), hr: mw('EUR', 1050, 1050), cy: mw('EUR', 1088, 1088), lv: mw('EUR', 780, 780),
  lt: mw('EUR', 1153, 1153), lu: mw('EUR', 2771, 2771), hu: mw('HUF', 322800, 906), mt: mw('EUR', 994, 994),
  nl: mw('EUR', 2338, 2338), pl: mw('PLN', 4806, 1119), pt: mw('EUR', 1073, 1073), ro: mw('RON', 4325, 825),
  si: mw('EUR', 1482, 1482), sk: mw('EUR', 915, 915),
  al: mw('ALL', 50000, 531), me: mw('EUR', 670, 670), mk: mw('MKD', 38507, 624), rs: mw('RSD', 87207, 743),
  tr: mw('TRY', 33030, 621), md: mw('MDL', 6300, 313), ua: mw('UAH', 8647, 169),
  us: { basis: 'hour', cur: 'USD', amount: 7.25, eur: null, src: 'dol' },
  uk: { basis: 'hour', cur: 'GBP', amount: 12.71, eur: null, src: 'govuk' },
  ca: { basis: 'hour', cur: 'CAD', amount: 18.15, eur: null, src: 'canada' },
  au: { basis: 'hour', cur: 'AUD', amount: 26.44, eur: null, src: 'fwc', weekHours: 38, weekly: 1004.9 },
  jp: { basis: 'hour', cur: 'JPY', amount: 1177, eur: null, src: 'mhlw' },
};

// The newest rate each government has published, read on 27 December 2026 in the
// official text or on the responsible ministry's page, with the date it applies
// from. Hourly: Germany 14.60 (§ 1 MiLoV5), the Netherlands 15.29 (21 and over,
// Rijksoverheid), Ireland 14.94 (S.I. No. 533/2026), all from 1 January 2027, and
// France 12.51 from 1 December 2026 (Décret 2026-1082, Service-Public). Monthly,
// from 1 January 2027: Poland 4,950 PLN (Dz.U. 2026 poz. 1213), Czechia 24,900 CZK
// (sdělení MPSV 171/2026 Sb.), Slovakia 972 (Oznámenie 233/2026 Z. z.), Bulgaria
// 660 (ПМС № 235/2026), Croatia 1,130 (NN 124/2026), Latvia 820 (MK noteikumi
// Nr. 705), Estonia 997 (Government decision of 17 December 2026), Turkey 42,966.00
// TRY gross (Ministry of Labour table) and Spain 18,004 a year (Real Decreto
// 1013/2026) spread over 12 months as Eurostat does: 18,004 / 12. Every other
// country keeps its current figure.
const next = (basis, cur, amount, src, from = '2027-01-01') => ({ basis, cur, amount, from, src });
export const DF_MIN_WAGE_NEXT = {
  de: next('hour', 'EUR', 14.60, 'milov5'),
  fr: next('hour', 'EUR', 12.51, 'smicDec2026', '2026-12-01'),
  nl: next('hour', 'EUR', 15.29, 'rijksoverheid'),
  ie: next('hour', 'EUR', 14.94, 'si533'),
  pl: next('month', 'PLN', 4950, 'duPl2027'),
  cz: next('month', 'CZK', 24900, 'mpsvCz2027'),
  sk: next('month', 'EUR', 972, 'skOzn2027'),
  bg: next('month', 'EUR', 660, 'bgPms2027'),
  hr: next('month', 'EUR', 1130, 'hrNn2027'),
  lv: next('month', 'EUR', 820, 'lvMk2027'),
  ee: next('month', 'EUR', 997, 'eeGov2027'),
  tr: next('month', 'TRY', 42966, 'trCsgb2027'),
  es: next('month', 'EUR', 18004 / 12, 'rd1013'),
};

export function dfMinimumWage({ country = 'de', hours = 40, rates = 'current' }) {
  oneOf(country, Object.keys(DF_MIN_WAGE), 'country');
  oneOf(rates, ['current', 'next'], 'rates');
  need(hours, 'hours', { exclusiveMin: true, max: 80 });
  const next = rates === 'next';
  // A newer published rate is in the national currency only: the euro figures are Eurostat's.
  const rateOf = (k) => (next && DF_MIN_WAGE_NEXT[k] ? { ...DF_MIN_WAGE_NEXT[k], eur: null } : DF_MIN_WAGE[k]);
  const r = rateOf(country);
  const monthly = r.basis === 'month' ? r.amount : (r.amount * hours * 52) / 12;
  const hourly = r.basis === 'hour' ? r.amount : (r.amount * 12) / 52 / hours;
  const eurMonth = r.eur;
  return {
    values: {
      cur: r.cur, basis: r.basis, src: r.src,
      official: round(r.amount),
      monthly: round(monthly), hourly: round(hourly), weekly: round((monthly * 12) / 52), yearly: round(monthly * 12),
      eur: eurMonth == null ? null : round(eurMonth),
      eurHourly: eurMonth == null ? null : round((eurMonth * 12) / 52 / hours),
      officialHours: r.weekHours || null,
      officialWeekly: r.weekly || null,
      from: next ? (DF_MIN_WAGE_NEXT[country]?.from ?? null) : null,
      nextStatus: next ? (DF_MIN_WAGE_NEXT[country] ? 'nextRead' : 'nextNone') : null,
      all: Object.keys(DF_MIN_WAGE).map((k) => {
        const x = rateOf(k);
        return {
          country: k, cur: x.cur,
          perMonth: x.basis === 'month' ? round(x.amount) : null,
          perHour: x.basis === 'hour' ? x.amount : null,
          eur: x.eur == null ? null : round(x.eur),
          from: x.from || null,
        };
      }),
    },
    assumptions: [
      'Monthly and hourly figures are converted with 52 weeks a year and 12 months a year at the weekly hours you entered.',
      'Figures are gross statutory minimums before tax and social contributions.',
      ...(next ? ['Newest published rates where read on 27 December 2026; other countries keep their current figure.'] : []),
    ],
  };
}

// ---- DF005 EU import VAT and customs on an online order ----------------------------

export const DF_EU_VAT = {
  at: 20, be: 21, bg: 20, cy: 19, cz: 21, de: 19, dk: 25, ee: 24, gr: 24, es: 21, fi: 25.5, fr: 20, hr: 25, hu: 27,
  ie: 23, it: 22, lt: 21, lu: 17, lv: 21, mt: 18, nl: 21, pl: 23, pt: 23, ro: 21, se: 25, si: 22, sk: 23,
};
export const DF_LOW_VALUE = 150;
export const DF_FLAT_DUTY = 3;

export function dfEuImport({ country = 'de', goods, shipping = 0, lines = 1, vatMode = 'import', dutyPct = 0, handling = 0 }) {
  oneOf(country, Object.keys(DF_EU_VAT), 'country');
  oneOf(vatMode, ['import', 'ioss'], 'vatMode');
  need(goods, 'goods', { exclusiveMin: true, max: 1e7 });
  need(shipping, 'shipping', { max: 1e6 });
  need(lines, 'lines', { min: 1, max: 100, integer: true });
  need(dutyPct, 'dutyPct', { max: 100 });
  need(handling, 'handling', { max: 1e5 });
  const rate = DF_EU_VAT[country];
  const low = goods <= DF_LOW_VALUE;
  const ioss = vatMode === 'ioss' && low;
  const duty = low ? DF_FLAT_DUTY * lines : round(((goods + shipping) * dutyPct) / 100);
  // VAT base: the price and transport, plus the customs duty on an import
  // declaration (VAT Directive, Article 86). Under IOSS the seller charges VAT
  // on the sale price at checkout.
  const vatBase = round(ioss ? goods + shipping : goods + shipping + duty);
  const vat = round((vatBase * rate) / 100);
  const extra = round(vat + duty + handling);
  const total = round(goods + shipping + extra);
  return {
    values: {
      total, vat, duty, handling: round(handling), extra, vatRatePct: rate, vatBase,
      extraPct: round((extra / (goods + shipping)) * 100, 1),
      dutyRule: low ? 'flat' : 'rate',
      when: ioss ? 'checkout' : 'delivery',
      iossNote: vatMode === 'ioss' && !low ? 'iossOver' : null,
      rows: [
        { item: 'goods', amount: round(goods) }, { item: 'shipping', amount: round(shipping) },
        { item: 'duty', amount: duty }, { item: 'vat', amount: vat }, { item: 'handling', amount: round(handling) },
        { item: 'total', amount: total },
      ],
    },
    assumptions: [
      'Goods of an intrinsic value up to EUR 150 pay the temporary flat EUR 3 customs duty per kind of goods instead of a duty rate.',
      'Above EUR 150 the duty is the rate you entered on the goods and the shipping; excise goods are not covered.',
    ],
  };
}

// ---- DF006 City tourist tax --------------------------------------------------------

export const DF_CLASSES = ['luxury', 'star4', 'star3', 'star2', 'star1', 'bnb', 'rental', 'hostel', 'camping'];
const all = (x) => Object.fromEntries(DF_CLASSES.map((k) => [k, x]));
// kind person: per paying person per night; pct: percent of the net price per
// night; unit: per room per night; band: Hamburg bands; parisPct: Paris rule for
// unclassified rentals. cap: most nights charged. exempt: the age rule.
export const DF_CITY_TAX = {
  paris: {
    cur: 'EUR', kind: 'person', exempt: 'u18', cap: null,
    rates: { luxury: 11.7, star4: 8.45, star3: 5.53, star2: 3.25, star1: 2.6, bnb: 2.6, rental: 'parisPct', hostel: 2.6, camping: 1.95 },
  },
  amsterdam: { cur: 'EUR', kind: 'pct', base: 'exVat', exempt: 'none', cap: null, rates: all(12.5) },
  berlin: { cur: 'EUR', kind: 'pct', base: 'exVatBreakfast', exempt: 'none', cap: null, rates: all(7.5) },
  barcelona: {
    cur: 'EUR', kind: 'person', exempt: 'u17', cap: 7,
    rates: { luxury: 12, star4: 8.4, star3: 7, star2: 7, star1: 7, bnb: 7, rental: 9.5, hostel: 6, camping: 7 },
  },
  rome: {
    cur: 'EUR', kind: 'person', exempt: 'u10', cap: 10, campCap: 5,
    rates: { luxury: 10, star4: 7.5, star3: 6, star2: 5, star1: 4, bnb: 6, rental: 6, hostel: 3.5, camping: 3 },
  },
  vienna: { cur: 'EUR', kind: 'pct', base: 'exVatBreakfast', exempt: 'none', cap: null, rates: all(5) },
  prague: { cur: 'CZK', kind: 'person', exempt: 'u18', cap: null, rates: all(50) },
  lisbon: { cur: 'EUR', kind: 'person', exempt: 'u13', cap: 7, rates: all(4) },
  porto: { cur: 'EUR', kind: 'person', exempt: 'u13', cap: 7, rates: all(3) },
  edinburgh: { cur: 'GBP', kind: 'pct', base: 'exVat', exempt: 'none', cap: 5, rates: all(5) },
  brussels: { cur: 'EUR', kind: 'unit', exempt: 'none', cap: null, rates: { ...all(5), bnb: 4, camping: 3 } },
  cologne: { cur: 'EUR', kind: 'pct', base: 'inclVat', exempt: 'none', cap: null, rates: all(5), vatUp: 7 },
  hamburg: { cur: 'EUR', kind: 'band', base: 'exVatBreakfast', exempt: 'none', cap: null, rates: all('band') },
};
export const DF_HAMBURG_BANDS = [[10, 0], [25, 0.6], [50, 1.2], [100, 2.4], [150, 3.6], [200, 4.8], [250, 6], [300, 7.2], [350, 8.4], [400, 9.6]];
// From 1 January 2027 (HmbGVBl. 2026 p. 97, Art. 1 No. 2 and Art. 5): up to 15 euros 0,
// 35 euros 0.80, 50 euros 1.50, 100 euros 3, 150 euros 4.50, 200 euros 6, then 1.50 more
// for each further started 50 euros of the net price per guest.
export const DF_HAMBURG_2027 = { bands: [[15, 0], [35, 0.8], [50, 1.5], [100, 3], [150, 4.5], [200, 6]], step: 1.5 };
export function dfHamburgBand(netPerPerson, table = { bands: DF_HAMBURG_BANDS, step: 1.2 }) {
  for (const [upTo, tax] of table.bands) if (netPerPerson <= upTo) return tax;
  const [lastUpTo, lastTax] = table.bands[table.bands.length - 1];
  return round(lastTax + table.step * Math.ceil((netPerPerson - lastUpTo) / 50));
}

// The newest rates the cities (or the region) have published, read on 27 December 2026,
// with the date they apply from. Amsterdam 16% (Verordening Toeristenbelasting 2024 as
// in force from 1 January 2027, CVDR703815/2); Vienna 8% from 1 July 2027 (Stadt Wien);
// Paris the same grid from 1 January 2027 (Ville de Paris); Barcelona the municipal
// surcharge of 6 euros instead of 5 from 1 April 2027 (Ordenança fiscal 2.2, transitional
// provision), on the unchanged general rate of Llei 2/2026; Hamburg the new bands from
// 1 January 2027. Every other city keeps its current rate.
export const DF_CITY_TAX_NEXT = {
  amsterdam: { from: '2027-01-01', rates: all(16) },
  vienna: { from: '2027-07-01', rates: all(8) },
  paris: { from: '2027-01-01' },
  barcelona: { from: '2027-04-01', rates: { luxury: 13, star4: 9.4, star3: 8, star2: 8, star1: 8, bnb: 8, rental: 10.5, hostel: 7, camping: 8 } },
  hamburg: { from: '2027-01-01', bands: DF_HAMBURG_2027 },
};
const PARIS_CAP = 15.93;
const PARIS_FACTOR = 0.05 * 3.25; // 5% municipal plus 10%, 15% and 200% additional parts

function cityTax(cityKey, cls, nights, guests, payers, price, next = false) {
  const n = next ? DF_CITY_TAX_NEXT[cityKey] : null;
  const c = n?.rates ? { ...DF_CITY_TAX[cityKey], rates: n.rates } : DF_CITY_TAX[cityKey];
  const rate = c.rates[cls];
  const cap = cls === 'camping' && c.campCap ? c.campCap : c.cap;
  const taxed = cap ? Math.min(nights, cap) : nights;
  let perNight;
  let perPerson = null;
  let rule;
  if (rate === 'parisPct') {
    perPerson = round(Math.min((price / guests) * PARIS_FACTOR, PARIS_CAP));
    perNight = perPerson * payers;
    rule = 'parisPct';
  } else if (rate === 'band') {
    perPerson = n?.bands ? dfHamburgBand(price / guests, n.bands) : dfHamburgBand(price / guests);
    perNight = perPerson * payers;
    rule = 'band';
  } else if (c.kind === 'person') {
    perPerson = rate;
    perNight = rate * payers;
    rule = 'person';
  } else if (c.kind === 'unit') {
    perNight = rate;
    rule = 'unit';
  } else {
    const base = c.vatUp ? price * (1 + c.vatUp / 100) : price;
    perNight = round((base * rate) / 100);
    rule = 'pct';
  }
  return { c, rate, taxed, perNight: round(perNight), perPerson, rule, total: round(perNight * taxed) };
}

export function dfCityTax({ city = 'paris', stay = 'star4', nights, guests, exemptGuests = 0, price = 0, rates = 'current' }) {
  oneOf(city, Object.keys(DF_CITY_TAX), 'city');
  oneOf(rates, ['current', 'next'], 'rates');
  const next = rates === 'next';
  oneOf(stay, DF_CLASSES, 'stay');
  need(nights, 'nights', { min: 1, max: 60, integer: true });
  need(guests, 'guests', { min: 1, max: 20, integer: true });
  need(exemptGuests, 'exemptGuests', { min: 0, max: 19, integer: true });
  if (exemptGuests >= guests) throw new EngineInputError('above_max', 'exemptGuests');
  need(price, 'price', { max: 1e5 });
  const payers = guests - exemptGuests;
  const t = cityTax(city, stay, nights, guests, payers, price, next);
  const usesPrice = ['pct', 'parisPct', 'band'].includes(t.rule);
  return {
    values: {
      total: t.total, cur: t.c.cur, perNight: t.perNight, perPerson: t.perPerson,
      ratePct: t.rule === 'pct' ? t.rate : null,
      taxedNights: t.taxed, payers: ['person', 'parisPct', 'band'].includes(t.rule) ? payers : null,
      rule: t.rule, exempt: t.c.exempt, base: usesPrice ? (t.c.base || 'exVat') : null,
      capNote: t.taxed < nights ? 'capped' : null,
      from: next ? (DF_CITY_TAX_NEXT[city]?.from ?? null) : null,
      nextStatus: next ? (DF_CITY_TAX_NEXT[city] ? 'nextRead' : 'nextNone') : null,
      compare: Object.keys(DF_CITY_TAX).map((k) => {
        const x = cityTax(k, stay, nights, guests, payers, price, next);
        return { city: k, total: x.total, cur: x.c.cur, rule: x.rule, from: next ? (DF_CITY_TAX_NEXT[k]?.from ?? null) : null };
      }),
    },
    assumptions: [
      'Rates are the official rates read on 19 December 2026; cities change them, often on 1 January.',
      'A percentage tax is worked out on the price per night you entered, before VAT and without breakfast.',
      ...(next ? ['Newest rates read on 27 December 2026 where a city has published them; other cities keep their current rate.'] : []),
    ],
  };
}

export const ENGINES = {
  EVERYDAY: { dfGoldValue, dfPassportPhoto, dfVignette, dfMinimumWage, dfEuImport, dfCityTax },
};
