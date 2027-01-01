// Dark theme for the V41 pages (the locale home pages and the eSIM hubs).
//
// The V41 artifact is a light-only design: about 240 KB of layered rules whose colours are
// literals, not tokens. Hand-written overrides would miss rules and drift from it, so the dark
// sheet is derived: every rule that paints something is repeated with the same selector, in the
// same order, with its colours moved to the site's dark palette (app/globals.css). Repeating ALL
// painting declarations, changed or not, keeps the artifact's own cascade: a later light rule
// that wins today still wins among the dark copies. Layout is never touched.
//
// Every selector is scoped with :root. More than half of the artifact's rules sit in <style>
// blocks inside its body, after any stylesheet the page can link before the content, so order
// alone cannot decide. The scope adds the same specificity to every copy: each one beats the
// light rule it came from, and the copies keep their order among themselves.
//
// It is served as its own file, /v41-dark.css, linked with media="(prefers-color-scheme: dark)".
// The light stylesheet does not change by a byte, and a visitor with a light system is never
// held up by the dark one.

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const lerp = (a, b, t) => a + (b - a) * t;

function parseColor(token) {
  const s = token.toLowerCase();
  if (s === 'white') return [255, 255, 255, 1];
  if (s === 'black') return [0, 0, 0, 1];
  if (s[0] === '#') {
    let h = s.slice(1);
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const at = (i) => parseInt(h.slice(i, i + 2), 16);
    return [at(0), at(2), at(4), h.length === 8 ? at(6) / 255 : 1];
  }
  const n = s.slice(s.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean).map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : Number(v)));
  return [n[0], n[1], n[2], n[3] ?? 1];
}

const hex = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
function print([r, g, b, a]) {
  if (a >= 1) return '#' + hex(r) + hex(g) + hex(b);
  return 'rgba(' + [r, g, b].map((n) => Math.round(clamp(n, 0, 255))).join(',') + ',' + Number(a.toFixed(3)) + ')';
}

export function luminance([r, g, b]) {
  const [x, y, z] = [r, g, b].map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
}
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Lightness and chroma as in HSL, without dividing chroma by lightness: a near-white pastel
// has a full HSL saturation but almost no colour.
const lightness = ([r, g, b]) => (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
const chroma = ([r, g, b]) => (Math.max(r, g, b) - Math.min(r, g, b)) / 255;

// The same hue at another lightness, with its colour scaled to `c`.
function shade(rgba, l, c) {
  const mid = (Math.max(rgba[0], rgba[1], rgba[2]) + Math.min(rgba[0], rgba[1], rgba[2])) / 2;
  const k = chroma(rgba) ? c / chroma(rgba) : 0;
  return [...rgba.slice(0, 3).map((v) => clamp(l * 255 + (v - mid) * k, 0, 255)), rgba[3]];
}

const piecewise = (stops, x) => {
  for (let i = 1; i < stops.length; i += 1) {
    const [[x0, y0], [x1, y1]] = [stops[i - 1], stops[i]];
    if (x <= x1) return lerp(y0, y1, clamp((x - x0) / (x1 - x0), 0, 1));
  }
  return stops.at(-1)[1];
};

// The lightest dark surface text sits on. Text is lightened until it clears 4.5:1 there, with
// room for the tinted badges, which are a little lighter.
export const DARK_RAISED = [35, 39, 44, 1];
// White on the darkest surfaces of the design becomes this instead of disappearing into the page.
const SURFACE_STOPS = [[0.7, 0.24], [0.85, 0.185], [0.93, 0.145], [0.97, 0.118], [1, 0.1]];
const LINE_STOPS = [[0, 0.62], [0.45, 0.4], [0.7, 0.29], [0.86, 0.21], [1, 0.17]];

// A pure grey takes the cool cast of the site's dark surfaces (#17191c), so a white card and an
// off-white one do not end up in two different blacks.
const cool = (c) => (chroma(c) < 0.004 ? [c[0] - 2, c[1], c[2] + 3, c[3]] : c);

function surface(input) {
  const c = cool(input);
  const l = lightness(c);
  const k = chroma(c);
  // Glass and gloss: a faint white film is already right over a dark or coloured ground. A see-through
  // dark layer is the shade under the text of a photograph.
  if (c[3] < 0.5 || (l < 0.5 && c[3] < 1)) return c;
  if (l >= 0.7 && k < 0.3) return shade(c, piecewise(SURFACE_STOPS, l), Math.min(0.1, 0.018 + k * 0.9));
  // A near-black control (white text on #111) is raised above the dark page.
  if (l <= 0.16 && k < 0.12) return shade(c, 0.225, 0.03);
  return c;
}

function text(c) {
  const l = lightness(c);
  if (l >= 0.93) return c;
  let out = c;
  if (chroma(c) < 0.2) out = shade(c, clamp(lerp(0.93, 0.66, l / 0.5), 0.66, 0.93), Math.min(chroma(c), 0.03));
  for (let i = 0; i < 40 && contrast(out, DARK_RAISED) < 5.2; i += 1) out = [...out.slice(0, 3).map((v) => lerp(v, 255, 0.06)), out[3]];
  return out;
}

function line(c) {
  if (chroma(c) >= 0.3) return c;
  if (c[3] < 0.5) return lightness(c) < 0.5 ? [255, 255, 255, c[3]] : c;
  return shade(c, piecewise(LINE_STOPS, lightness(c)), Math.min(chroma(c), 0.04));
}

// A white inner edge is a highlight on a light card and a glaring outline on a dark one.
const shadow = (c) => (lightness(c) > 0.7 && chroma(c) < 0.3 ? [255, 255, 255, c[3] * 0.07] : c);

// A white veil that fades out over a photograph or a light card: every stop turns dark, also the
// faint ones, or the middle of the gradient would stay a white haze.
const veil = (c) => (c[3] < 0.5 && lightness(c) >= 0.9 ? [...surface([c[0], c[1], c[2], 1]).slice(0, 3), c[3]] : surface(c));

function roleOf(property) {
  if (property === 'color' || property === '-webkit-text-fill-color' || property === 'caret-color' || property === 'fill' || property === 'stroke') return text;
  if (/^background(-|$)/.test(property)) return surface;
  if (property === 'box-shadow') return shadow;
  if (/^(border|outline)(-|$)/.test(property) && !/radius|collapse|spacing/.test(property)) return line;
  // The artifact's own tokens. --orb, --halo and --bubble colour the provider discs and stay.
  if (/^--(bg|soft|m[123]|livdar-soft|v5-(bg|card|dark))$/.test(property)) return surface;
  if (/^--(text|muted|ink|livdar-ink|livdar-muted|v5-text|v5-muted)$/.test(property)) return text;
  if (/^--(line|livdar-line|v5-line)$/.test(property)) return line;
  return null;
}

// url(...) first, so a "#id" or a file name inside it is never read as a colour.
const TOKEN = /url\((?:"[^"]*"|'[^']*'|[^)]*)\)|#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|(?<![\w-])(?:white|black)(?![\w-])/gi;
function recolor(value, role) {
  let use = role;
  if (role === surface && value.includes('gradient(')) {
    const colors = (value.match(TOKEN) || []).filter((t) => !/^url/i.test(t)).map(parseColor);
    if (colors.some((c) => lightness(c) >= 0.9 && c[3] >= 0.7)) use = veil;
  }
  return value.replace(TOKEN, (t) => (/^url/i.test(t) ? t : print(use(parseColor(t)))));
}

// Dark or coloured in the light design already, with white drawn on top: the camera view and the
// stickers of the shareable trip card. They look the same in both themes.
const UNCHANGED = /\.(scanner-(stage|frame)|share-sticker)\b/;

function splitDeclarations(block) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i <= block.length; i += 1) {
    const ch = block[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') depth -= 1;
    else if ((ch === ';' && depth === 0) || i === block.length) {
      const part = block.slice(from, i).trim();
      from = i + 1;
      const colon = part.indexOf(':');
      if (colon > 0) out.push([part.slice(0, colon).trim(), part.slice(colon + 1).trim()]);
    }
  }
  return out;
}

// Splits on commas outside parentheses, so :not(a, b) stays whole.
export function scoped(selectors) {
  return selectors
    .split(/,(?![^()]*\))/)
    .map((s) => s.trim())
    .map((s) => (/^(:root|html)\b/.test(s) ? s.replace(/^(:root|html)/, '$1:root') : ':root ' + s))
    .join(',');
}

export function darkRules(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '';
  let at = 0;
  while (at < src.length) {
    const open = src.indexOf('{', at);
    if (open < 0) break;
    const prelude = src.slice(at, open).trim().replace(/\s+/g, ' ');
    let depth = 1;
    let end = open + 1;
    for (; end < src.length && depth; end += 1) depth += src[end] === '{' ? 1 : src[end] === '}' ? -1 : 0;
    if (depth) throw new Error('V41 dark theme: unbalanced rule ' + JSON.stringify(prelude.slice(0, 72)));
    const block = src.slice(open + 1, end - 1);
    at = end;
    if (/^@(media|supports)/.test(prelude)) {
      const inner = darkRules(block);
      if (inner) out += prelude + '{' + inner + '}\n';
    } else if (prelude[0] !== '@' && !UNCHANGED.test(prelude)) {
      const body = splitDeclarations(block)
        .map(([p, v]) => [p, v, roleOf(p.toLowerCase())])
        .filter(([, , role]) => role)
        .map(([p, v, role]) => p + ':' + recolor(v.replace(/\s+/g, ' '), role));
      if (body.length) out += scoped(prelude) + '{' + body.join(';') + '}\n';
    }
  }
  return out;
}
