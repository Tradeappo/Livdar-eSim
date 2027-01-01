// Imports tool illustrations by slug: a folder of masters named <slug>.png
// (1200 x 900, 4:3, transparent background, the contract in
// docs/seo-microtools/ILLUSTRATIONS.md) becomes public/toolkit/art/<slug>.webp
// (400 x 300 WebP with alpha, at most 20 KB), then the manifest is rewritten.
// Local conversion with sharp: no paid service, no network.
//
//   node scripts/tools-engine/import-art.mjs <folder> [--dry-run] [--replace-originals] [--missing <file>]
//
// The ten original tools keep their approved art unless --replace-originals is given.
// Nothing is written for a file that fails a check; the run lists every failure.
import { readdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { TOOL_SLUGS } from '../../lib/toolkit/registry.js';
import { ART_DIR, ART_MAX_BYTES, KNOWN_SLUGS, MANIFEST_FILE, manifestText, scanArt } from './build-art-manifest.mjs';

export const WEB_W = 400;
export const WEB_H = 300;
const ORIGINALS = new Set(TOOL_SLUGS);

// Checks one master and returns the WebP bytes, or throws with the reason.
export async function convertMaster(file) {
  const img = sharp(file, { failOn: 'error' });
  const meta = await img.metadata();
  if (!['png', 'webp'].includes(meta.format)) throw new Error(`format ${meta.format}, expected PNG`);
  if (!meta.hasAlpha) throw new Error('no alpha channel: the background must be transparent');
  const ratio = meta.width / meta.height;
  if (Math.abs(ratio - 4 / 3) > 0.02) throw new Error(`${meta.width} x ${meta.height} is not 4:3`);
  if (meta.width < 800) throw new Error(`${meta.width} px wide, under 800 (the master is 1200 x 900)`);
  // A transparent background: the four corners are fully transparent.
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const alphaAt = (x, y) => data[(y * info.width + x) * info.channels + 3];
  const corners = [alphaAt(0, 0), alphaAt(info.width - 1, 0), alphaAt(0, info.height - 1), alphaAt(info.width - 1, info.height - 1)];
  if (corners.some((a) => a > 8)) throw new Error('the corners are not transparent: remove the background');
  // Most bytes of a detailed image (spokes, railings) are its transparency, so that is reduced first;
  // then the softer kernel, rather than a very low quality.
  for (const [kernel, lowest, alphaQuality] of [['lanczos3', 68, 90], ['lanczos3', 68, 70], ['mitchell', 50, 50]]) {
    const resized = sharp(file).resize(WEB_W, WEB_H, { fit: 'contain', kernel, background: { r: 0, g: 0, b: 0, alpha: 0 } });
    for (let q = 86; q >= lowest; q -= 6) {
      const out = await resized.clone().webp({ quality: q, alphaQuality, effort: 6, smartSubsample: true }).toBuffer();
      if (out.length <= ART_MAX_BYTES) return { out, quality: q };
    }
  }
  throw new Error(`still over ${ART_MAX_BYTES} bytes at quality 50: simplify the image`);
}

async function main() {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--missing');
  if (!dir || !existsSync(dir)) { console.error('usage: import-art.mjs <folder of <slug>.png> [--dry-run] [--replace-originals] [--missing <file>]'); process.exit(2); }
  const dry = args.includes('--dry-run');
  const replaceOriginals = args.includes('--replace-originals');
  const missingOut = args.includes('--missing') ? args[args.indexOf('--missing') + 1] : null;
  const done = []; const skipped = []; const failed = [];
  for (const f of readdirSync(dir).sort()) {
    const ext = path.extname(f).toLowerCase();
    if (!['.png', '.webp'].includes(ext)) { if (!f.startsWith('.')) skipped.push(`${f}: not a PNG`); continue; }
    const slug = path.basename(f, ext);
    if (!KNOWN_SLUGS.has(slug)) { failed.push(`${f}: no tool has the slug ${slug}`); continue; }
    if (ORIGINALS.has(slug) && !replaceOriginals) { skipped.push(`${f}: original tool, approved art kept (use --replace-originals)`); continue; }
    try {
      const { out, quality } = await convertMaster(path.join(dir, f));
      if (!dry) writeFileSync(path.join(ART_DIR, `${slug}.webp`), out);
      done.push(`${slug} ${out.length} B q${quality}`);
    } catch (e) { failed.push(`${f}: ${e.message}`); }
  }
  let coverage = '';
  if (!dry) {
    const { manifest, problems } = scanArt();
    if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
    writeFileSync(MANIFEST_FILE, manifestText(manifest));
    const missing = [...KNOWN_SLUGS].filter((s) => !manifest[s]).sort();
    coverage = `; ${KNOWN_SLUGS.size - missing.length} of ${KNOWN_SLUGS.size} tools now have an illustration`;
    if (missingOut) writeFileSync(missingOut, missing.join('\n') + '\n');
  }
  for (const l of done) console.log('ok      ' + l);
  for (const l of skipped) console.log('skipped ' + l);
  for (const l of failed) console.log('FAILED  ' + l);
  console.log(`${dry ? 'dry run: ' : ''}${done.length} imported, ${skipped.length} skipped, ${failed.length} failed${coverage}`);
  if (failed.length) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
