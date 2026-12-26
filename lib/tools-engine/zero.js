// Intl writes -0, and a negative value that rounds to zero, as "-0" or "-€0.00".
// A result shows that zero without a sign. Infinite values are left as they are.
// Shared by format.js (English) and i18n/format.js (other languages).
export function unsignedZero(f, x) {
  const s = f.format(x);
  return typeof x === 'number' && Number.isFinite(x) && /[-\u2212]/.test(s) && !/[1-9]/.test(s) ? f.format(0) : s;
}

// The sign written before a value already formatted without one: none when
// every digit shown is zero.
export const signOf = (v, shown) => (/[1-9]/.test(shown) ? (v > 0 ? '+' : v < 0 ? '-' : '') : '');
