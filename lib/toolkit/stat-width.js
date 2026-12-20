// A result tile whose value has a long run without a space (a 13 digit number
// with separators, an IP address in binary, a URL) takes the whole row of the
// result grid, so the value stays whole on a phone instead of running past
// the tile. Shorter values keep the usual tiles.
export const WIDE_TOKEN = 12;
export function wideValue(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return false;
  return String(value).split(/\s+/).some((w) => w.length > WIDE_TOKEN);
}
