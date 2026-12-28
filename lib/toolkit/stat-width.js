// A result tile whose value has a long run without a space (a 13 digit number
// with separators, an IP address in binary, a URL) takes the whole row of the
// result grid, so the value stays whole on a phone instead of running past
// the tile. Shorter values keep the usual tiles.
export const WIDE_TOKEN = 12;
// Whitespace a browser may break at: every \s except the no-break spaces
// (U+00A0, U+2007, U+202F) that fr, de, pl and other locales put inside amounts.
const BREAKABLE = /[^\S\u00a0\u2007\u202f]+/;
export function wideValue(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return false;
  return String(value).split(BREAKABLE).some((w) => w.length > WIDE_TOKEN);
}

// The longest run without a space in a value, in characters: the tile sizes
// its value so that run fits on one line (app/toolkit.css, --tk-run). An
// amount such as "US$90,000.00" never breaks inside the number.
export function longestRun(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return 0;
  return Math.max(0, ...String(value).split(BREAKABLE).map((w) => [...w].length));
}
