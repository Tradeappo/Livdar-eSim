// Money for LIVDAR Tools.
//
// The tools never convert between currencies: there is no exchange rate in
// them, live or otherwise, so nothing can be presented as a rate it is not.
// The reader picks the currency their own figures are in and every result is
// formatted in it. Sums are done in integer minor units so that a split of a
// bill always adds back up to the bill.

export const CURRENCIES = [
  ['EUR', 'Euro'],
  ['USD', 'US dollar'],
  ['GBP', 'Pound sterling'],
  ['CHF', 'Swiss franc'],
  ['CAD', 'Canadian dollar'],
  ['AUD', 'Australian dollar'],
  ['NZD', 'New Zealand dollar'],
  ['SEK', 'Swedish krona'],
  ['NOK', 'Norwegian krone'],
  ['DKK', 'Danish krone'],
  ['PLN', 'Polish zloty'],
  ['CZK', 'Czech koruna'],
  ['HUF', 'Hungarian forint'],
  ['RON', 'Romanian leu'],
  ['BGN', 'Bulgarian lev'],
  ['TRY', 'Turkish lira'],
  ['AED', 'UAE dirham'],
  ['INR', 'Indian rupee'],
  ['JPY', 'Japanese yen'],
  ['SGD', 'Singapore dollar'],
  ['THB', 'Thai baht'],
  ['MXN', 'Mexican peso'],
  ['BRL', 'Brazilian real'],
  ['ZAR', 'South African rand'],
];

const CODES = new Set(CURRENCIES.map(([c]) => c));

export function isCurrency(code) {
  return CODES.has(code);
}

// Minor units per major unit, from the currency's own convention (JPY has none).
export function minorUnits(code) {
  const digits = new Intl.NumberFormat('en', { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits;
  return 10 ** digits;
}

export function toMinor(amount, code) {
  return Math.round(Number(amount) * minorUnits(code));
}

export function fromMinor(minor, code) {
  return minor / minorUnits(code);
}

const cache = new Map();
export function formatMoney(amount, code, { decimals, locale = 'en-GB' } = {}) {
  if (!Number.isFinite(amount)) return '';
  const key = code + '|' + decimals + '|' + locale;
  if (!cache.has(key)) {
    const opts = { style: 'currency', currency: code };
    if (decimals !== undefined) {
      opts.minimumFractionDigits = decimals;
      opts.maximumFractionDigits = decimals;
    }
    cache.set(key, new Intl.NumberFormat(locale, opts));
  }
  // Normalise negative zero so a settled balance never reads "-EUR 0.00".
  return cache.get(key).format(Object.is(amount, -0) ? 0 : amount);
}

export function formatNumber(value, digits = 0, locale = 'en-GB') {
  if (!Number.isFinite(value)) return '';
  return new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(value);
}

// Split an integer amount into n integer parts that add up exactly, weighted.
// The remainder goes, one unit each, to the parts with the largest fractional
// remainders (largest remainder method), ties to the earlier part.
export function allocate(totalMinor, weights) {
  if (!Number.isInteger(totalMinor)) throw new TypeError('total must be integer minor units');
  const w = weights.map((x) => (Number.isFinite(x) && x > 0 ? x : 0));
  const sum = w.reduce((a, b) => a + b, 0);
  if (!w.length) return [];
  if (sum === 0) return allocate(totalMinor, w.map(() => 1));
  const exact = w.map((x) => (totalMinor * x) / sum);
  const base = exact.map((x) => Math.floor(x));
  let rest = totalMinor - base.reduce((a, b) => a + b, 0);
  const order = exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; rest > 0; k = (k + 1) % order.length, rest -= 1) base[order[k][1]] += 1;
  return base;
}
