// Tool illustrations by slug: manifest in sync, importer contract, no generic icon set.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { scanArt, KNOWN_SLUGS, ART_MAX_BYTES } from '../scripts/tools-engine/build-art-manifest.mjs';
import { convertMaster, WEB_W, WEB_H } from '../scripts/tools-engine/import-art.mjs';
import { toolArt, ART_SLUGS } from '../lib/toolkit/art.js';
import { webpInfo } from '../lib/toolkit/webp-info.js';
import { TOOL_SLUGS } from '../lib/toolkit/registry.js';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { TOPICS, toolTopic } from '../lib/toolkit/topics.js';

// The approved art of the ten original tools, as supplied with the design.
const APPROVED = {
  'schengen-calculator': [199, 146], 'long-weekend-planner': [193, 141], 'packing-list-generator': [152, 140],
  'where-to-go-by-weather': [157, 136], 'rent-split-calculator': [134, 94], 'moving-checklist-generator': [117, 106],
  'trip-expense-splitter': [104, 106], 'road-trip-fuel-cost-calculator': [196, 93], 'commute-cost-calculator': [167, 81],
  'time-zone-overlap-calculator': [161, 106],
};

test('art manifest is in sync with public/toolkit/art and every image passes the rules', () => {
  execFileSync(process.execPath, ['scripts/tools-engine/build-art-manifest.mjs', '--check'], { stdio: 'pipe' });
  const { problems } = scanArt();
  assert.deepEqual(problems, []);
});

test('the inventory is the 1,000 tools and the ones added since, with no slug used twice', () => {
  assert.ok(KNOWN_SLUGS.size >= 1000);
  assert.equal(TOOL_SLUGS.length + PAGE_TOOLS.length, KNOWN_SLUGS.size);
});

test('the ten original tools keep their approved illustration until it is replaced', () => {
  for (const [slug, [w, h]] of Object.entries(APPROVED)) {
    const a = toolArt(slug);
    if (a.w === 400) continue; // replaced through import-art.mjs --replace-originals
    assert.equal(a.w, w, slug); assert.equal(a.h, h, slug);
  }
});

test('toolArt: slug lookup, content-hash query, nothing for a tool without art', () => {
  for (const slug of ART_SLUGS) assert.ok(KNOWN_SLUGS.has(slug), slug);
  assert.match(toolArt('schengen-calculator').src, /\/toolkit\/art\/schengen-calculator\.webp\?v=[0-9a-f]{10}$/);
  assert.equal(toolArt('no-such-tool'), null);
  assert.equal(toolArt(undefined), null);
  const without = PAGE_TOOLS.find((t) => !ART_SLUGS.includes(t.slug));
  if (without) assert.equal(toolArt(without.slug), null);
});

test('webpInfo reads the approved files', () => {
  const info = webpInfo(readFileSync('public/toolkit/art/hero.webp'));
  assert.deepEqual([info.width, info.height, info.alpha], [281, 220, true]);
  assert.equal(webpInfo(Buffer.from('not an image at all, just bytes')), null);
});

async function master(file, { w = 1200, h = 900, background = { r: 0, g: 0, b: 0, alpha: 0 } } = {}) {
  const shape = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><circle cx="${w / 2}" cy="${h / 2}" r="${h / 3}" fill="#22C55E"/><rect x="${w / 2 - 80}" y="${h / 2 - 200}" width="160" height="400" rx="40" fill="#0E7A4F"/></svg>`);
  await sharp({ create: { width: w, height: h, channels: 4, background } }).composite([{ input: shape }]).png().toFile(file);
}

test('import: a transparent 4:3 master becomes a 400 x 300 WebP with alpha under the byte budget', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'tk-art-'));
  try {
    await master(path.join(dir, 'ok.png'));
    const { out } = await convertMaster(path.join(dir, 'ok.png'));
    const info = webpInfo(out);
    assert.deepEqual([info.width, info.height, info.alpha], [WEB_W, WEB_H, true]);
    assert.ok(out.length <= ART_MAX_BYTES);
    await master(path.join(dir, 'opaque.png'), { background: { r: 255, g: 255, b: 255, alpha: 1 } });
    await assert.rejects(convertMaster(path.join(dir, 'opaque.png')), /corners are not transparent/);
    await master(path.join(dir, 'square.png'), { w: 900, h: 900 });
    await assert.rejects(convertMaster(path.join(dir, 'square.png')), /not 4:3/);
    await master(path.join(dir, 'small.png'), { w: 400, h: 300 });
    await assert.rejects(convertMaster(path.join(dir, 'small.png')), /under 800/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('import: a dry run checks slugs and protects the original art', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'tk-art-'));
  try {
    const run = () => { try { return execFileSync(process.execPath, ['scripts/tools-engine/import-art.mjs', dir, '--dry-run'], { encoding: 'utf8' }); } catch (e) { return e.stdout; } };
    execFileSync(process.execPath, ['-e', `require('sharp')({create:{width:1200,height:900,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).png().toFile(${JSON.stringify(path.join(dir, 'unknown-slug-x.png'))})`]);
    execFileSync(process.execPath, ['-e', `require('sharp')({create:{width:1200,height:900,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).png().toFile(${JSON.stringify(path.join(dir, 'schengen-calculator.png'))})`]);
    const out = run();
    assert.match(out, /FAILED {2}unknown-slug-x\.png: no tool has the slug/);
    assert.match(out, /skipped schengen-calculator\.png: original tool/);
    assert.match(out, /dry run: 0 imported/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('no generic icon set: no icon files, no icon module, no icon tiles in components', () => {
  assert.equal(existsSync('public/toolkit/icons'), false);
  assert.equal(existsSync('lib/toolkit/icons'), false);
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk('components').filter((x) => x.endsWith('.jsx') || x.endsWith('.js'))) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /toolkit\/icons|ToolIcon|tk-icon"/, f);
    // The manifest stays out of browser bundles: client components never import it.
    if (/^['"]use client['"]/.test(s)) assert.doesNotMatch(s, /toolkit\/art\.js|art-manifest/, f);
  }
});

test('every engine tool has a hub topic', () => {
  for (const t of PAGE_TOOLS) assert.ok(TOPICS.includes(toolTopic(t)), t.slug);
});
