import test from 'node:test';
import assert from 'node:assert/strict';
import { ISO_4217, isCurrencyCode, REGION_CURRENCY, detectCurrency, currencyOptions, searchCurrencies, currencyDecimals, convert, compareIn, hasRate, FX, storedCurrency, storeCurrency, PREFERENCE_KEY } from '../lib/tools-engine/currencies.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { CURRENCIES as TOOLKIT_CURRENCIES } from '../lib/toolkit/money.js';

test('every active ISO 4217 fiat code, no funds, metals or withdrawn codes', () => {
  assert.equal(new Set(ISO_4217).size, ISO_4217.length);
  for (const c of ['AED', 'CHF', 'JPY', 'CNY', 'INR', 'SGD', 'HKD', 'AUD', 'CAD', 'THB', 'IDR', 'VND', 'SAR', 'QAR', 'TRY', 'BRL', 'MXN', 'ZAR', 'SEK', 'NOK', 'DKK', 'PLN', 'EUR', 'USD', 'GBP', 'KRW', 'XOF', 'XCG']) assert.ok(isCurrencyCode(c), c);
  for (const c of ['XAU', 'XDR', 'BOV', 'HRK', 'ANG', 'SLL', 'CUC', 'BGN', 'XTS']) assert.ok(!isCurrencyCode(c), c);
  for (const c of ISO_4217) assert.doesNotThrow(() => new Intl.NumberFormat('en', { style: 'currency', currency: c }).format(1), c);
  for (const cur of Object.values(REGION_CURRENCY)) assert.ok(isCurrencyCode(cur), cur);
});

test('decimals follow the currency', () => {
  assert.equal(currencyDecimals('JPY'), 0);
  assert.equal(currencyDecimals('EUR'), 2);
  assert.equal(currencyDecimals('KWD'), 3);
});

test('detection reads only an explicit region', () => {
  assert.equal(detectCurrency(['en-AU']), 'AUD');
  assert.equal(detectCurrency(['de-CH', 'de']), 'CHF');
  assert.equal(detectCurrency(['ja-JP']), 'JPY');
  assert.equal(detectCurrency(['de']), null);
  assert.equal(detectCurrency(['en-US']), 'USD');
});

test('search by code, name in the page language and symbol', () => {
  const de = currencyOptions('de');
  assert.equal(de.length, ISO_4217.length);
  assert.equal(searchCurrencies(de, 'chf')[0].value, 'CHF');
  assert.ok(searchCurrencies(de, 'franken').some((o) => o.value === 'CHF'));
  assert.ok(searchCurrencies(currencyOptions('en'), 'dirham').some((o) => o.value === 'AED'));
  assert.deepEqual(currencyOptions('en').slice(0, 3).map((o) => o.value), ['EUR', 'USD', 'GBP']);
});

test('conversion only through dated reference rates, never a guess', () => {
  assert.match(FX.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(FX.source && FX.url.startsWith('https://www.ecb.europa.eu/'));
  assert.equal(convert(100, 'EUR', 'EUR'), 100);
  assert.ok(Math.abs(convert(convert(100, 'USD', 'JPY'), 'JPY', 'USD') - 100) < 1e-9);
  assert.equal(convert(100, 'USD', 'AED'), null, 'AED has no ECB reference rate');
  assert.equal(hasRate('VND'), false);
  const rows = compareIn(10, 'EUR', ['EUR', 'USD', 'AED']);
  assert.deepEqual(rows.map((r) => r.currency), ['USD', 'AED']);
  assert.equal(rows[1].value, null);
});

test('the choice is remembered and validated', () => {
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  storeCurrency(storage, 'THB');
  assert.equal(storedCurrency(storage), 'THB');
  storeCurrency(storage, 'XXX');
  assert.equal(mem.get(PREFERENCE_KEY), 'THB');
  mem.set(PREFERENCE_KEY, '<script>');
  assert.equal(storedCurrency(storage), null);
});

test('every money field of the engine and the Toolkit offers every currency', () => {
  const fields = ENGINE_TOOLS.flatMap((t) => (t.inputs || []).filter((f) => f.name === 'currency'));
  assert.ok(fields.length > 20);
  for (const f of fields) {
    assert.equal(f.picker, 'currency');
    if (f.fixed) assert.equal(f.options.length, 1, 'a national financial product keeps its one currency');
    else assert.equal(f.options.length, ISO_4217.length);
  }
  assert.equal(TOOLKIT_CURRENCIES.length, ISO_4217.length);
});

test('a national financial product always uses its own currency; generic calculators keep every currency', async () => {
  const { initialCurrency } = await import('../lib/tools-engine/currencies.js');
  // Owner decision 2026-12-18: whatever the page language, stored choice or link.
  assert.equal(initialCurrency({ product: 'MXN', marketCurrency: 'EUR', detected: 'USD', fallback: 'MXN' }), 'MXN');
  assert.equal(initialCurrency({ stored: 'USD', product: 'MXN', marketCurrency: 'EUR', fallback: 'MXN' }), 'MXN');
  assert.equal(initialCurrency({ fromLink: 'GBP', stored: 'USD', product: 'MXN', fallback: 'MXN' }), 'MXN');
  assert.equal(initialCurrency({ stored: 'USD', marketCurrency: 'EUR', fallback: 'EUR' }), 'USD', 'a generic tool keeps the reader choice');
  const bound = { 'livret-a-calculator': 'EUR', 'cetes-calculator': 'MXN', 'cdb-cdi-calculator': 'BRL', 'rmd-calculator': 'USD', 'ppf-calculator': 'INR', 'emi-calculator': 'INR', 'fd-calculator': 'INR', 'savings-bond-calculator': 'USD', 'tesouro-direto-calculator': 'BRL', 'poupanca-calculator': 'BRL', 'stamp-duty-calculator': 'GBP', 'take-home-pay-calculator': 'GBP', '401k-calculator': 'USD', 'ira-calculator': 'USD', 'fgts-calculator': 'BRL', 'ptu-calculator': 'MXN', 'ike-ikze-calculator': 'PLN', 'commuter-allowance-calculator': 'EUR', 'company-car-tax-calculator': 'EUR', 'parental-benefit-calculator': 'EUR', 'statutory-pension-calculator': 'EUR', 'survivor-pension-calculator': 'EUR', 'trade-tax-calculator': 'EUR', 'social-security-contributions-calculator': 'BRL', 'unemployment-benefit-calculator': 'BRL', 'severance-pay-calculator': 'EUR', 'dsr-calculator': 'BRL', 'poland-pension-calculator': 'PLN', 'ppk-calculator': 'PLN', 'capital-gains-tax-calculator': 'GBP', 'car-tax-calculator': 'GBP', 'maternity-leave-calculator': 'GBP', 'sick-pay-calculator': 'GBP', 'etias-eta-checker': 'GBP', 'bike-leasing-calculator': 'EUR', 'plusvalia-municipal-calculator': 'EUR', 'pmi-calculator': 'USD', '529-calculator': 'USD', 'selic-monetary-correction-calculator': 'BRL' };
  for (const [slug, code] of Object.entries(bound)) {
    const t = ENGINE_TOOLS.find((x) => x.slug === slug);
    const f = t.inputs.find((x) => x.name === 'currency');
    assert.equal(t.productCurrency, code, slug);
    assert.equal(f.default, code, slug);
    assert.equal(f.fixed, true, slug);
    assert.deepEqual(f.options.map((o) => o.value), [code], slug);
  }
  assert.deepEqual(ENGINE_TOOLS.filter((t) => t.productCurrency).map((t) => t.slug).sort(), Object.keys(bound).sort(), 'the list of national products is reviewed, not implicit');
  const { localizeTool } = await import('../lib/tools-engine/i18n/index.js');
  const es = localizeTool(ENGINE_TOOLS.find((x) => x.slug === 'cetes-calculator'), 'es');
  assert.equal(es.inputs.find((f) => f.name === 'currency').default, 'MXN', 'the Spain market does not turn CETES into euros');
  const { validate } = await import('../lib/tools-engine/core.js');
  assert.throws(() => validate(es.inputs, { ...Object.fromEntries(es.inputs.map((f) => [f.name, f.default])), currency: 'EUR' }));
  const loan = ENGINE_TOOLS.find((x) => x.slug === 'loan-calculator').inputs.find((f) => f.name === 'currency');
  assert.equal(loan.options.length, ISO_4217.length, 'generic calculators keep every currency');
});

test('money uses the currency\'s own minor units, in English and in every language', async () => {
  const { formatValue } = await import('../lib/tools-engine/format.js');
  assert.equal(formatValue('money', 2496000, { currency: 'JPY' }), 'JP¥2,496,000');
  assert.equal(formatValue('money', 1200, { currency: 'KRW', locale: 'ko' }), '₩1,200');
  assert.equal(formatValue('money', 2496000, { currency: 'JPY', locale: 'ja' }), '￥2,496,000');
  assert.equal(formatValue('money', 1.5, { currency: 'KWD' }), 'KWD\u00a01.500');
  assert.equal(formatValue('money', 52000, { currency: 'EUR' }), '€52,000.00');
  assert.equal(formatValue('money', 4068209.22, { currency: 'INR' }), '\u20b940,68,209.22', 'rupees in lakh and crore');
  assert.equal(formatValue('money4', 175.5, { currency: 'JPY' }), 'JP¥175.50');
});

test('global currency rule: link, explicit choice, page market, browser region, default', async () => {
  const { initialCurrency, storeCurrency, storedCurrency } = await import('../lib/tools-engine/currencies.js');
  const { languageOf } = await import('../lib/tools-engine/i18n/locales.js');
  const market = (lang) => { const L = lang !== 'en' ? languageOf(lang) : null; return L && L.market ? L.currency : null; };
  // A German page opens in EUR even for a reader whose browser says en-US.
  assert.equal(initialCurrency({ marketCurrency: market('de'), detected: 'USD', fallback: 'EUR' }), 'EUR');
  assert.equal(initialCurrency({ marketCurrency: market('pl'), detected: 'USD', fallback: 'PLN' }), 'PLN');
  assert.equal(initialCurrency({ marketCurrency: market('pt'), detected: 'EUR', fallback: 'BRL' }), 'BRL');
  // An English page has no market: the browser region, then the default.
  assert.equal(market('en'), null);
  assert.equal(initialCurrency({ marketCurrency: market('en'), detected: 'AUD', fallback: 'EUR' }), 'AUD');
  assert.equal(initialCurrency({ marketCurrency: market('en'), detected: null, fallback: 'EUR' }), 'EUR');
  // The reader's explicit choice wins over the page market, in every language.
  for (const lang of ['de', 'fr', 'es', 'it', 'pl', 'pt', 'ja', 'id', 'ko', 'en']) {
    assert.equal(initialCurrency({ stored: 'CHF', marketCurrency: market(lang), detected: 'USD', fallback: 'EUR' }), 'CHF', lang);
  }
  // A currency in the link wins over everything.
  assert.equal(initialCurrency({ fromLink: 'GBP', stored: 'CHF', marketCurrency: 'EUR', fallback: 'EUR' }), 'GBP');
  // A candidate the tool does not offer is skipped; garbage is ignored.
  assert.equal(initialCurrency({ stored: 'CHF', marketCurrency: 'EUR', fallback: 'USD', allowed: ['EUR', 'USD'] }), 'EUR');
  assert.equal(initialCurrency({ stored: 'XYZ1', marketCurrency: 'PLN', fallback: 'EUR' }), 'PLN');
  // Only the picker writes the stored choice; reading never writes it.
  const mem = new Map(); const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  assert.equal(storedCurrency(storage), null);
  initialCurrency({ stored: storedCurrency(storage), marketCurrency: 'EUR', fallback: 'EUR' });
  assert.equal(mem.size, 0);
  storeCurrency(storage, 'SEK');
  assert.equal(initialCurrency({ stored: storedCurrency(storage), marketCurrency: market('ja'), fallback: 'JPY' }), 'SEK');
});

test('language and country are set independently of the currency', async () => {
  const { localizeTool } = await import('../lib/tools-engine/i18n/client.js');
  const { engineToolBySlug } = await import('../lib/tools-engine/tools.js');
  // A page language sets the page default of the currency field (its market),
  // never a country field; a country field keeps its own market default, and
  // a tool with a country field does not tie a currency to it.
  const salary = engineToolBySlug('part-time-salary-calculator');
  const holiday = engineToolBySlug('holiday-entitlement-calculator');
  const pick = (t, name) => t.inputs.find((f) => f.name === name)?.default;
  assert.equal(pick(localizeTool(salary, 'de'), 'currency'), 'EUR');
  assert.equal(pick(localizeTool(holiday, 'fr'), 'country'), 'fr');
  assert.equal(pick(localizeTool(holiday, 'pl'), 'country'), 'pl');
  assert.equal(pick(holiday, 'country'), 'uk');
  assert.equal(holiday.inputs.some((f) => f.name === 'currency'), false, 'a country choice does not carry a currency');
});

test('units: the week symbol is localized, SI symbols and the English page are unchanged', async () => {
  const { formatValue } = await import('../lib/tools-engine/format.js');
  assert.equal(formatValue('qty', { n: 2, u: 'wk' }, { locale: 'pt' }), '2 sem.');
  assert.equal(formatValue('qty', { n: 2, u: 'wk' }, { locale: 'de' }), '2 Wo.');
  assert.equal(formatValue('qty', { n: 2, u: 'wk' }, { locale: 'en' }), '2 wk');
  assert.equal(formatValue('qty', { n: 1.5, u: 'h' }, { locale: 'pt' }), '1,5 h');
  assert.equal(formatValue('unitPair', '1 wk 2 d', { locale: 'pl' }), '1 tyg. 2 d');
});

test('money caps: shared money tools accept high denomination amounts (IDR, VND, KRW)', async () => {
  const { MONEY_MAX } = await import('../lib/tools-engine/families/money-max.js');
  const slugs = ['loan-calculator', 'debt-payoff-calculator', 'home-affordability-calculator', 'credit-card-interest-calculator', 'emergency-fund-calculator', 'part-time-salary-calculator', 'square-footage-calculator'];
  for (const slug of slugs) {
    const t = ENGINE_TOOLS.find((x) => x.slug === slug);
    const capped = t.inputs.filter((f) => f.max === MONEY_MAX);
    assert.ok(capped.length > 0, slug);
  }
  const cc = ENGINE_TOOLS.find((x) => x.slug === 'credit-card-interest-calculator');
  assert.ok(cc.inputs.find((f) => f.name === 'balance').max >= 1e11, 'a VND card balance fits');
});
