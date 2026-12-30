// One currency layer for every LIVDAR Toolkit tool that handles money.
//
// - Every active ISO 4217 fiat currency (funds, precious metals, test codes
//   and withdrawn currencies are left out). Names, symbols and decimals come
//   from Intl in the reader's language, so no translation table is needed.
// - The reader's currency: a remembered choice first, then the currency of
//   the region in the browser's language settings, then the page language's
//   default. Nothing is sent anywhere; the choice is kept in this browser.
// - Conversion only where a tool needs it, and only from the dated reference
//   rates in data/fx-rates.js (source and date shown with every converted
//   figure). A currency without a published rate is never converted.
//
// Client safe: no Node APIs, no fetch.

import { FX_RATES } from './data/fx-rates.js';

// Active ISO 4217 fiat codes (list of the ISO 4217 maintenance agency, as in
// force on 2026-12-17: BGN withdrawn after the euro changeover of 2026-01-01,
// ANG replaced by XCG, SLL by SLE, ZWL by ZWG, CUC withdrawn).
export const ISO_4217 = (
  'AED AFN ALL AMD AOA ARS AUD AWG AZN BAM BBD BDT BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC ' +
  'CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ' +
  'ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK ' +
  'MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE ' +
  'SOS SRD SSP STN SVC SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XCG XOF XPF ' +
  'YER ZAR ZMW ZWG'
).split(' ');

const SET = new Set(ISO_4217);
export const isCurrencyCode = (c) => typeof c === 'string' && SET.has(c);

// Currencies most readers look for first, shown at the top of the picker.
export const POPULAR = ['EUR', 'USD', 'GBP', 'CHF', 'JPY', 'CNY', 'INR', 'AED', 'SGD', 'HKD', 'AUD', 'CAD', 'THB', 'IDR', 'VND', 'SAR', 'QAR', 'TRY', 'BRL', 'MXN', 'ZAR', 'SEK', 'NOK', 'DKK', 'PLN', 'RON', 'CZK', 'HUF', 'KRW', 'NZD'];

// Currency of each region (ISO 3166-1 alpha-2), for the default only. Regions
// that use the euro, the US dollar or a shared currency are grouped.
const GROUPS = {
  EUR: 'AD AT BE BG CY DE EE ES FI FR GF GP GR HR IE IT LT LU LV MC ME MF MQ MT NL PM PT RE SI SK SM VA XK YT BL AX',
  USD: 'US AS BQ EC FM GU IO MH MP PR PW SV TC TL UM VG VI',
  XOF: 'BJ BF CI GW ML NE SN TG',
  XAF: 'CM CF TD CG GQ GA',
  XCD: 'AG DM GD KN LC VC AI MS',
  XPF: 'NC PF WF',
  AUD: 'AU CX CC HM KI NR NF TV',
  NZD: 'NZ CK NU PN TK',
  DKK: 'DK FO GL',
  NOK: 'NO SJ BV',
  CHF: 'CH LI',
  GBP: 'GB GG IM JE GS',
  XCG: 'CW SX',
  MAD: 'MA EH',
  ILS: 'IL PS',
  INR: 'IN',
};
const SINGLE = (
  'AE:AED AF:AFN AL:ALL AM:AMD AO:AOA AR:ARS AW:AWG AZ:AZN BA:BAM BB:BBD BD:BDT BH:BHD BI:BIF BM:BMD BN:BND BO:BOB BR:BRL ' +
  'BS:BSD BT:BTN BW:BWP BY:BYN BZ:BZD CA:CAD CD:CDF CL:CLP CN:CNY CO:COP CR:CRC CU:CUP CV:CVE CZ:CZK DJ:DJF DO:DOP DZ:DZD ' +
  'EG:EGP ER:ERN ET:ETB FJ:FJD FK:FKP GE:GEL GH:GHS GI:GIP GM:GMD GN:GNF GT:GTQ GY:GYD HK:HKD HN:HNL HT:HTG HU:HUF ID:IDR ' +
  'IQ:IQD IR:IRR IS:ISK JM:JMD JO:JOD JP:JPY KE:KES KG:KGS KH:KHR KM:KMF KP:KPW KR:KRW KW:KWD KY:KYD KZ:KZT LA:LAK LB:LBP ' +
  'LK:LKR LR:LRD LS:LSL LY:LYD MD:MDL MG:MGA MK:MKD MM:MMK MN:MNT MO:MOP MR:MRU MU:MUR MV:MVR MW:MWK MX:MXN MY:MYR MZ:MZN ' +
  'NA:NAD NG:NGN NI:NIO NP:NPR OM:OMR PA:PAB PE:PEN PG:PGK PH:PHP PK:PKR PL:PLN PY:PYG QA:QAR RO:RON RS:RSD RU:RUB RW:RWF ' +
  'SA:SAR SB:SBD SC:SCR SD:SDG SE:SEK SG:SGD SH:SHP SL:SLE SO:SOS SR:SRD SS:SSP ST:STN SY:SYP SZ:SZL TH:THB TJ:TJS TM:TMT ' +
  'TN:TND TO:TOP TR:TRY TT:TTD TW:TWD TZ:TZS UA:UAH UG:UGX UY:UYU UZ:UZS VE:VES VN:VND VU:VUV WS:WST YE:YER ZA:ZAR ZM:ZMW ' +
  'ZW:ZWG'
);
export const REGION_CURRENCY = Object.freeze({
  ...Object.fromEntries(Object.entries(GROUPS).flatMap(([cur, regions]) => regions.split(' ').map((r) => [r, cur]))),
  ...Object.fromEntries(SINGLE.split(' ').map((p) => p.split(':'))),
});

const INTL = { en: 'en-GB', de: 'de-DE', es: 'es-ES', pl: 'pl-PL', pt: 'pt-BR', ja: 'ja-JP', id: 'id-ID', ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT', ro: 'ro-RO' };
const intlOf = (lang) => INTL[lang] || lang || 'en-GB';

const nameCache = new Map();
// The currency's name in the reader's language ("Swiss franc", "Schweizer Franken").
export function currencyLabel(code, lang = 'en') {
  const key = lang + '|' + code;
  if (!nameCache.has(key)) {
    let name = code;
    try { name = new Intl.DisplayNames([intlOf(lang)], { type: 'currency' }).of(code) || code; } catch { /* code */ }
    // Brazil says dólar de Singapura (CLDR: dólar singapuriano).
    if (lang === 'pt' && code === 'SGD') name = 'Dólar de Singapura';
    // Japanese writes a currency name in katakana without spaces (スイスフラン, not スイス フラン).
    if (lang === 'ja') name = name.replace(/([\u30a0-\u30ff])\s+(?=[\u30a0-\u30ff])/g, '$1');
    nameCache.set(key, name);
  }
  return nameCache.get(key);
}

// The symbol the reader's locale uses (€, $, ¥, CHF).
export function currencySymbol(code, lang = 'en') {
  try {
    const part = new Intl.NumberFormat(intlOf(lang), { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find((p) => p.type === 'currency');
    return part ? part.value : code;
  } catch { return code; }
}

// Decimals of the currency (JPY 0, EUR 2, KWD 3), from Intl's ISO data.
export function currencyDecimals(code) {
  try { return new Intl.NumberFormat('en', { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits; } catch { return 2; }
}

// Options for a picker, popular currencies first, then the rest by name in
// the reader's language. `search` matches the code, the name or the symbol.
export function currencyOptions(lang = 'en') {
  const all = ISO_4217.map((code) => ({ value: code, label: `${currencyLabel(code, lang)} (${code})`, name: currencyLabel(code, lang), symbol: currencySymbol(code, lang) }));
  const popular = POPULAR.map((c) => all.find((o) => o.value === c)).filter(Boolean);
  const collator = new Intl.Collator(intlOf(lang));
  const rest = all.filter((o) => !POPULAR.includes(o.value)).sort((a, b) => collator.compare(a.name, b.name));
  return [...popular, ...rest];
}

const fold = (s) => String(s).toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function searchCurrencies(options, query, limit = 12) {
  const q = fold(query.trim());
  if (!q) return options.slice(0, limit);
  const scored = [];
  for (const o of options) {
    const code = o.value.toLowerCase();
    const name = fold(o.name);
    let s = -1;
    if (code === q) s = 0;
    else if (code.startsWith(q)) s = 1;
    else if (name.startsWith(q)) s = 2;
    else if (name.split(/\s+/).some((w) => w.startsWith(q))) s = 3;
    else if (name.includes(q)) s = 4;
    else if (o.symbol && fold(o.symbol) === q) s = 5;
    if (s >= 0) scored.push([s, o]);
  }
  return scored.sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, o]) => o);
}

// The reader's currency from the browser's language settings
// (navigator.languages), e.g. "en-AU" gives AUD and "pt-BR" gives BRL. A
// language without a region gives nothing, and the page default stands.
export function detectCurrency(languages = []) {
  for (const tag of languages) {
    let region = null;
    try { region = new Intl.Locale(tag).maximize().region; } catch { /* skip */ }
    if (!/-[A-Za-z]{2}\b/.test(tag)) continue; // only an explicit region counts
    const cur = region && REGION_CURRENCY[region];
    if (cur && isCurrencyCode(cur)) return cur;
  }
  return null;
}

export const PREFERENCE_KEY = 'livdar.toolkit.currency';

export function storedCurrency(storage) {
  try {
    const v = storage?.getItem(PREFERENCE_KEY);
    return isCurrencyCode(v) ? v : null;
  } catch { return null; }
}

export function storeCurrency(storage, code) {
  if (!isCurrencyCode(code)) return;
  try { storage?.setItem(PREFERENCE_KEY, code); } catch { /* private mode */ }
}

// The global currency rule, applied in one place for every tool (the engine
// tools through EngineTool, the hand-built Toolkit tools through
// useInitialCurrency). When the URL does not set the currency:
//   1. otherwise the reader's explicit choice wins. It is stored only when the reader
//      picks a currency in the picker; changing the page language, visiting
//      another page or browser detection never writes it;
//   0. a tool for a national financial product (tool.productCurrency: CETES
//      are issued in MXN, a Livret A and its ceiling are in EUR, a CDB in BRL,
//      an IRS required minimum distribution in USD) always uses that currency,
//      whatever the page language, the reader's stored choice or a link says
//      (owner decision of 2026-12-18); its currency field is fixed;
//   3. on a localized page, the currency of that page's market (de-DE: EUR,
//      pl-PL: PLN, pt-BR: BRL; lib/tools-engine/i18n/locales.js);
//   4. on a page with no market (English, global), the region of the browser
//      language;
//   5. the tool's own default.
// A candidate the tool does not offer is skipped. Every currency stays
// selectable in the picker; the rule only chooses where it opens.
export function initialCurrency({ fromLink = null, stored = null, product = null, marketCurrency = null, detected = null, fallback = null, allowed = null } = {}) {
  const ok = (c) => isCurrencyCode(c) && (!allowed || allowed.includes(c));
  if (isCurrencyCode(product)) return product;
  const order = [fromLink, stored, marketCurrency, marketCurrency ? null : detected, fallback];
  return order.find(ok) || fallback;
}

// A national financial product has one currency: its currency field keeps
// that currency only and is shown fixed (no picker, nothing stored). Generic
// calculators keep every currency. Applied once to every engine tool.
export function bindProductCurrency(tool) {
  const code = tool && tool.productCurrency;
  if (!isCurrencyCode(code)) return tool;
  tool.inputs = tool.inputs.map((f) => (f.name === 'currency'
    ? { ...f, default: code, options: [{ value: code, label: code }], fixed: true }
    : f));
  return tool;
}

// Kept for callers of the earlier helper: same rule, no market.
export function preferredCurrency({ stored, detected, fallback }) {
  return initialCurrency({ stored, detected, fallback });
}

// ---- Conversion ------------------------------------------------------------
// Only through the dated reference rates. Returns null when either currency
// has no published rate, so a caller shows "no reference rate" instead of a
// guess.
export const FX = FX_RATES;
export const hasRate = (code, fx = FX_RATES) => code === fx.base || Number.isFinite(fx.rates[code]);

export function convert(amount, from, to, fx = FX_RATES) {
  if (!Number.isFinite(amount) || !hasRate(from, fx) || !hasRate(to, fx)) return null;
  if (from === to) return amount;
  const inBase = amount / fx.rates[from];
  return inBase * fx.rates[to];
}

// A comparison of one amount in several currencies, each with the rate used.
export function compareIn(amount, from, targets, fx = FX_RATES) {
  return targets.filter((t) => t !== from).map((to) => {
    const value = convert(amount, from, to, fx);
    return { currency: to, value, rate: value === null ? null : convert(1, from, to, fx) };
  });
}
