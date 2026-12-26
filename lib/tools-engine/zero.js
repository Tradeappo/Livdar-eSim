// Intl writes -0, and a negative value that rounds to zero, as "-0" or "-€0.00".
// A result shows that zero without a sign. Infinite values are left as they are.
// Shared by format.js (English) and i18n/format.js (other languages).
// Intl rounds the binary double: 4,990 lb is 2.4949999999999997 short tons
// and would show 2.49. The decimal the engine meant (15 significant digits,
// what a double holds) is rounded instead, half away from zero: 2.50.
// Integers and very large values are passed as they are.
const decimal = (x) => (typeof x === 'number' && Number.isFinite(x) && !Number.isInteger(x) && Math.abs(x) < 1e15 ? x.toPrecision(15) : x);
export function unsignedZero(f, x) {
  const s = f.format(decimal(x));
  return typeof x === 'number' && Number.isFinite(x) && /[-\u2212]/.test(s) && !/[1-9]/.test(s) ? f.format(0) : s;
}

// The sign written before a value already formatted without one: none when
// every digit shown is zero.
export const signOf = (v, shown) => (/[1-9]/.test(shown) ? (v > 0 ? '+' : v < 0 ? '-' : '') : '');

// A chart's axis tick written short (€250k, 1,25 Mio. €, ￥25万), exact to six
// significant digits: the fewest digits that still show the value as it is.
// A negative value takes a plain hyphen, as signOf writes it, in every language.
export function compactText(intl, x, extra = {}) {
  const a = Math.abs(x);
  let s = 1;
  while (s < 6 && Number(a.toPrecision(s)) !== a) s += 1;
  const body = unsignedZero(new Intl.NumberFormat(intl, { notation: 'compact', maximumSignificantDigits: s, ...extra }), a);
  return x < 0 && /[1-9]/.test(body) ? `-${body}` : body;
}
