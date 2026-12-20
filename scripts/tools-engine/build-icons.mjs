// Builds the Toolkit's tool icons: one SVG tile per engine tool page, written to
// public/toolkit/icons/<slug>.svg. A tile is a rounded square in the colour of the tool's
// topic, a white main glyph and a white badge with a second glyph; a unit converter shows
// its two units instead of a badge. The choice per tool is in lib/toolkit/icons/maps/*.txt.
//
// Glyphs are Phosphor Icons (MIT, lib/toolkit/icons/LICENSE-phosphor.txt), duotone weight,
// vendored in lib/toolkit/icons/glyphs.json (only the glyphs the maps use), plus the few
// drawn for the Toolkit in lib/toolkit/icons/custom-glyphs.js.
//
// node scripts/tools-engine/build-icons.mjs                       rewrites the icons
// node scripts/tools-engine/build-icons.mjs --check               fails if any is stale
// node scripts/tools-engine/build-icons.mjs --vendor <assets/duotone dir>
//                                     also refreshes glyphs.json from a Phosphor checkout
//
// Every tool page must have exactly one icon and no two tools may share an identity
// (the same main glyph and badge, or the same pair of units).

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const iconDir = path.join(root, 'lib/toolkit/icons');
const outDir = path.join(root, 'public/toolkit/icons');
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const vendorDir = args.includes('--vendor') ? args[args.indexOf('--vendor') + 1] : null;

const { PAGE_TOOLS } = await import(pathToFileURL(path.join(root, 'lib/tools-engine/tools.js')).href);
const { CUSTOM_GLYPHS } = await import(pathToFileURL(path.join(iconDir, 'custom-glyphs.js')).href);
const { iconHue, HUES } = await import(pathToFileURL(path.join(iconDir, 'hues.js')).href);

const bySlug = new Map(PAGE_TOOLS.map((t) => [t.slug, t]));
const strip = (s) => s.replace(/-calculator$/, '').replace(/-calculator-/, '-');
const byStripped = new Map(PAGE_TOOLS.map((t) => [strip(t.slug), t.slug]));
const resolve = (key) => (bySlug.has(key) ? key : byStripped.get(strip(key)) || null);

// Read the maps.
const problems = [];
const spec = new Map();
for (const file of readdirSync(path.join(iconDir, 'maps')).filter((f) => f.endsWith('.txt')).sort()) {
  const units = file === 'units.txt';
  readFileSync(path.join(iconDir, 'maps', file), 'utf8').split('\n').forEach((line, i) => {
    line = line.trim();
    if (!line || line.startsWith('#')) return;
    const f = line.split(/\s+/);
    if (f.length !== (units ? 4 : 3)) return problems.push(`${file}:${i + 1}: expected ${units ? 4 : 3} fields`);
    const slug = resolve(f[0]);
    if (!slug) return problems.push(`${file}:${i + 1}: ${f[0]} is not a tool page`);
    if (spec.has(slug)) return problems.push(`${file}:${i + 1}: ${slug} is mapped twice`);
    spec.set(slug, units
      ? { kind: 'units', main: f[1], from: f[2].replace(/_/g, ' '), to: f[3].replace(/_/g, ' ') }
      : { kind: 'pair', main: f[1], badge: f[2] });
  });
}
for (const t of PAGE_TOOLS) if (!spec.has(t.slug)) problems.push(`${t.slug} has no icon in lib/toolkit/icons/maps`);

// Identities must be distinct.
const seen = new Map();
for (const [slug, s] of spec) {
  const id = s.kind === 'units' ? `units:${s.from}>${s.to}` : `pair:${s.main}+${s.badge}`;
  if (s.kind === 'pair' && s.main === s.badge) problems.push(`${slug}: main glyph and badge are the same`);
  if (seen.has(id)) problems.push(`${slug} shares its icon (${id}) with ${seen.get(id)}`);
  else seen.set(id, slug);
}

// Glyphs.
const used = new Set([...spec.values()].flatMap((s) => (s.kind === 'units' ? [s.main] : [s.main, s.badge])));
const glyphFile = path.join(iconDir, 'glyphs.json');
let glyphs = existsSync(glyphFile) ? JSON.parse(readFileSync(glyphFile, 'utf8')) : {};
if (vendorDir) {
  glyphs = {};
  for (const name of [...used].sort()) {
    if (CUSTOM_GLYPHS[name]) continue;
    const f = path.join(vendorDir, `${name}-duotone.svg`);
    if (!existsSync(f)) { problems.push(`glyph ${name} is not in ${vendorDir}`); continue; }
    const svg = readFileSync(f, 'utf8');
    glyphs[name] = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/ fill="currentColor"/g, '');
  }
  writeFileSync(glyphFile, JSON.stringify(glyphs, Object.keys(glyphs).sort(), 0).replace(/","/g, '",\n"') + '\n');
}
const glyph = (name) => CUSTOM_GLYPHS[name] || glyphs[name];
for (const name of used) if (!glyph(name)) problems.push(`glyph ${name} is neither vendored nor custom`);

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in the icon maps`);
  process.exit(1);
}

// Drawing. The tile is 96 units square.
const n = (v) => Number(v.toFixed(3)).toString();
const place = (name, x, y, size, color) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size / 256)})" fill="${color}" color="${color}">${glyph(name)}</g>`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Approximate advance widths (em) of a bold sans serif, to fit the unit labels.
const widthEm = (s) => [...s].reduce((w, c) => w + (/[il.·'|]/.test(c) ? 0.3 : /[mwMW]/.test(c) ? 0.9 : /[A-Z°²³]/.test(c) ? 0.68 : c === ' ' ? 0.28 : c === '→' ? 0.9 : 0.6), 0);
const FONT = `font-family="system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif" font-weight="700"`;
const fit = (s, max, width) => Math.min(max, width / widthEm(s));

function tile(slug, s) {
  const hue = HUES[iconHue(bySlug.get(slug))];
  const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" role="img" aria-hidden="true">`
    + `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hue.from}"/><stop offset="1" stop-color="${hue.to}"/></linearGradient>`
    + `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`
    + `<rect width="96" height="96" rx="24" fill="url(#g)"/><rect width="96" height="96" rx="24" fill="url(#s)"/>`;
  let body;
  if (s.kind === 'pair') {
    body = place(s.main, 11, 10, 54, '#fff')
      + `<circle cx="73" cy="73" r="19.5" fill="${hue.to}" opacity=".35"/><circle cx="73" cy="73" r="17" fill="#fff"/>`
      + place(s.badge, 73 - 11.5, 73 - 11.5, 23, hue.to);
  } else {
    const one = `${s.from} → ${s.to}`;
    if (widthEm(one) * 17 <= 82) {
      const size = fit(one, 20, 82);
      body = place(s.main, 29, 10, 38, '#fff')
        + `<text x="48" y="${n(72 + size * 0.36)}" text-anchor="middle" fill="#fff" font-size="${n(size)}" ${FONT}>${esc(one)}</text>`;
    } else {
      const a = fit(s.from, 19, 78), b = fit(`→ ${s.to}`, 19, 78), size = Math.min(a, b);
      body = place(s.main, 34, 8, 28, '#fff')
        + `<text x="48" y="${n(56 + size * 0.36)}" text-anchor="middle" fill="#fff" font-size="${n(size)}" ${FONT}>${esc(s.from)}</text>`
        + `<text x="48" y="${n(78 + size * 0.36)}" text-anchor="middle" fill="#fff" font-size="${n(size)}" ${FONT}>${esc(`→ ${s.to}`)}</text>`;
    }
  }
  return `${head}${body}</svg>\n`;
}

const want = new Map([...spec].sort(([a], [b]) => (a < b ? -1 : 1)).map(([slug, s]) => [`${slug}.svg`, tile(slug, s)]));
const have = existsSync(outDir) ? readdirSync(outDir).filter((f) => f.endsWith('.svg')) : [];
const stale = [...want].filter(([f, svg]) => !existsSync(path.join(outDir, f)) || readFileSync(path.join(outDir, f), 'utf8') !== svg).map(([f]) => f);
const extra = have.filter((f) => !want.has(f));
if (CHECK) {
  if (stale.length || extra.length) {
    console.error(`tool icons are stale: ${stale.length} to write, ${extra.length} to remove (${[...stale, ...extra].slice(0, 5).join(', ')})`);
    console.error('run: node scripts/tools-engine/build-icons.mjs');
    process.exit(1);
  }
  console.log(`tool icons up to date: ${want.size}`);
} else {
  mkdirSync(outDir, { recursive: true });
  for (const f of stale) writeFileSync(path.join(outDir, f), want.get(f));
  for (const f of extra) unlinkSync(path.join(outDir, f));
  console.log(`tool icons: ${want.size} (${stale.length} written, ${extra.length} removed)`);
}
