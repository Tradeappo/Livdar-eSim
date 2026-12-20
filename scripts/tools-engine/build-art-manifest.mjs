// Writes lib/toolkit/art-manifest.json: the tool illustrations present under
// public/toolkit/art/<slug>.webp, with their size and a content hash.
// Run after adding or replacing images (scripts/tools-engine/import-art.mjs runs it).
// `--check` fails when the manifest is stale or an image breaks the rules below.
//
// Rules: the file name is the English slug of one of the 1,000 tools (or one of the
// three page images hero, walking-tour, explore, which are not tools and are not
// listed); WebP with alpha; at most ART_MAX_BYTES; at least 100 px wide.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE_TOOLS } from '../../lib/tools-engine/tools.js';
import { TOOL_SLUGS } from '../../lib/toolkit/registry.js';
import { webpInfo } from '../../lib/toolkit/webp-info.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ART_DIR = path.join(root, 'public/toolkit/art');
export const MANIFEST_FILE = path.join(root, 'lib/toolkit/art-manifest.json');
export const ART_MAX_BYTES = 20 * 1024;
const PAGE_IMAGES = new Set(['hero', 'walking-tour', 'explore']);
export const KNOWN_SLUGS = new Set([...TOOL_SLUGS, ...PAGE_TOOLS.map((t) => t.slug)]);

export function scanArt() {
  const problems = [];
  const manifest = {};
  const files = existsSync(ART_DIR) ? readdirSync(ART_DIR).sort() : [];
  for (const f of files) {
    const slug = f.replace(/\.webp$/, '');
    if (!f.endsWith('.webp')) { problems.push(`${f}: not a .webp file`); continue; }
    if (PAGE_IMAGES.has(slug)) continue;
    if (!KNOWN_SLUGS.has(slug)) { problems.push(`${f}: no tool has the slug ${slug}`); continue; }
    const buf = readFileSync(path.join(ART_DIR, f));
    const info = webpInfo(buf);
    if (!info) { problems.push(`${f}: not a readable WebP`); continue; }
    if (!info.alpha) problems.push(`${f}: no alpha channel (the art sits on tinted cards and needs a transparent background)`);
    if (buf.length > ART_MAX_BYTES) problems.push(`${f}: ${buf.length} bytes, over ${ART_MAX_BYTES}`);
    if (info.width < 100) problems.push(`${f}: ${info.width} px wide, under 100`);
    manifest[slug] = { w: info.width, h: info.height, v: createHash('sha256').update(buf).digest('hex').slice(0, 10) };
  }
  return { manifest, problems };
}

// One tool per line, so a change to one image is a one-line diff.
export const manifestText = (manifest) => '{\n' + Object.entries(manifest).map(([k, m]) => ` ${JSON.stringify(k)}: ${JSON.stringify(m)}`).join(',\n') + '\n}\n';

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { manifest, problems } = scanArt();
  const text = manifestText(manifest);
  const n = Object.keys(manifest).length;
  if (problems.length) { console.error(problems.join('\n')); console.error(`${problems.length} problem(s) in public/toolkit/art`); process.exit(1); }
  if (process.argv.includes('--check')) {
    const current = existsSync(MANIFEST_FILE) ? readFileSync(MANIFEST_FILE, 'utf8') : '';
    if (current !== text) { console.error('lib/toolkit/art-manifest.json is stale: run node scripts/tools-engine/build-art-manifest.mjs'); process.exit(1); }
    console.log(`art manifest up to date: ${n} of ${KNOWN_SLUGS.size} tools have an illustration`);
  } else {
    writeFileSync(MANIFEST_FILE, text);
    console.log(`art manifest written: ${n} of ${KNOWN_SLUGS.size} tools have an illustration`);
  }
}
