// What IndexNow is allowed to submit.
//
// The script guarded itself with `published.length !== 91`, a count that was
// true on the day it was written. The eSIM site grew to 115 pages and the
// guard started firing on the site's own growth, so every submission was
// refused, including the ones it existed to allow. The Atlas was not in the
// list at all, so no cohort URL could be submitted under any circumstances.
//
// The rule worth keeping is the one about provenance: a submission may only
// name a canonical URL this site publishes. These tests hold that rule and
// refuse to encode a page count, so growing either surface cannot break
// IndexNow again.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { pages as atlasPages } from '../lib/atlas/serve-pages.js';
import { toolkitSitemapUrls } from '../lib/toolkit/sitemap.js';
import { INDEX_HOLD } from '../lib/tools-engine/routing.js';
import { TOOLS, toolPath } from '../lib/toolkit/registry.js';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { LOCALIZED_PAGES, isLocalizationApproved, localizedPath, localizedHubPath, publishedLocalizedLangs } from '../lib/tools-engine/i18n/index.js';
import { EMBED_SLUGS, embedPath } from '../lib/toolkit/embeds.js';

const SCRIPT = new URL('../scripts/indexnow-submit.mjs', import.meta.url).pathname;
const KEY = 'testkeytestkeytestkey';

function run(args = [], env = {}) {
  try {
    return { ok: true, out: execFileSync(process.execPath, [SCRIPT, ...args], {
      // INDEXNOW_CONFIRM_LIVE is cleared so that no test can ever submit, whatever the shell has.
      encoding: 'utf8', env: { ...process.env, INDEXNOW_KEY: KEY, INDEXNOW_CONFIRM_LIVE: '', ...env },
    }) };
  } catch (error) {
    return { ok: false, out: String(error.stdout || ''), err: String(error.stderr || '') };
  }
}

test('a dry run names both surfaces and never posts', () => {
  const { ok, out } = run();
  assert.equal(ok, true, 'the dry run succeeds');
  const body = JSON.parse(out);
  assert.equal(body.mode, 'dry-run');
  assert.equal(body.endpoint, 'https://api.indexnow.org/indexnow');
  assert.equal(body.host, 'livdar.com');
  assert.equal(body.keyLocation, 'https://livdar.com/indexnow-key.txt');

  // Every Atlas page the cohorts publish is submittable. This is the part
  // that was missing: the list held the eSIM pages only.
  const urls = new Set(body.urlList);
  const atlas = atlasPages().map((p) => 'https://livdar.com' + p.path);
  const absent = atlas.filter((u) => !urls.has(u));
  assert.deepEqual(absent.slice(0, 3), [], atlas.length - absent.length + ' of ' + atlas.length + ' Atlas URLs submittable');

  // And the eSIM era pages are still there.
  assert.ok(urls.has('https://livdar.com/en/esim/'), 'the eSIM hub is submittable');
  assert.ok(body.urlList.length > atlas.length, 'the list is more than the Atlas alone');
});

test('the list carries no duplicates', () => {
  const body = JSON.parse(run().out);
  assert.equal(new Set(body.urlList).size, body.urlList.length);
});

test('no page count is hard coded', () => {
  const src = execFileSync('cat', [SCRIPT], { encoding: 'utf8' });
  const code = src.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  assert.doesNotMatch(code, /length\s*!==\s*\d+/, 'no exact page count is asserted');
});

test('a key that is not a key is refused', () => {
  const { ok, err } = run([], { INDEXNOW_KEY: 'short' });
  assert.equal(ok, false);
  assert.match(err, /INDEXNOW_KEY must contain/);
});

test('a path the site does not publish is refused', () => {
  const { ok, err } = run(['--paths', '/en/not-a-real-page/']);
  assert.equal(ok, false);
  assert.match(err, /only accepts canonical URLs/);
});

test('a published Atlas path is accepted through --paths', () => {
  const path = atlasPages()[0].path;
  const { ok, out } = run(['--paths', path]);
  assert.equal(ok, true, 'a real Atlas path passes the provenance check');
  assert.deepEqual(JSON.parse(out).urlList, ['https://livdar.com' + path]);
});

test('live submission still needs an explicit confirmation', () => {
  const { ok, err } = run(['--submit', '--paths', atlasPages()[0].path]);
  assert.equal(ok, false);
  assert.match(err, /INDEXNOW_CONFIRM_LIVE/);
});

// The Toolkit: what IndexNow may name is what the Toolkit sitemaps list on
// production, taken from the same functions, so a tool that is approved, or a
// localization that is, becomes submittable with its sitemap entry, and
// nothing the sitemaps leave out (a held tool, an embed page, a localization
// not approved) ever is.
const PRODUCTION = { VERCEL_ENV: 'production' };
const TOOLKIT_URL = /^https:\/\/livdar\.com\/[a-z]{2}\/toolkit\//;

test('the Toolkit URLs submittable are exactly the ones its production sitemaps list', () => {
  const body = JSON.parse(run().out);
  const listed = body.urlList.filter((u) => TOOLKIT_URL.test(u));
  const sitemaps = toolkitSitemapUrls(PRODUCTION);
  assert.ok(sitemaps.length > TOOLS.length + 900, sitemaps.length + ' Toolkit sitemap URLs');
  assert.deepEqual([...listed].sort(), [...new Set(sitemaps)].sort());
  const urls = new Set(body.urlList);
  const at = (path) => 'https://livdar.com' + path;
  assert.ok(urls.has(at('/en/toolkit/')), 'the English hub');
  assert.ok(urls.has(at('/en/toolkit/embed/')), 'the embed gallery');
  for (const t of TOOLS) assert.ok(urls.has(at(toolPath(t.slug))), t.slug);
  for (const t of PAGE_TOOLS) assert.equal(urls.has(at(toolPath(t.slug))), t.status === 'APPROVED' && !INDEX_HOLD.has(t.slug), t.slug);
  const langs = publishedLocalizedLangs(PRODUCTION);
  assert.ok(langs.length > 0);
  for (const lang of langs) assert.ok(urls.has(at(localizedHubPath(lang))), lang + ' hub');
  for (const p of LOCALIZED_PAGES) assert.equal(urls.has(at(localizedPath(p.lang, p.slug))), isLocalizationApproved(p), `${p.lang}/${p.slug}`);
  for (const slug of EMBED_SLUGS) assert.equal(urls.has(at(embedPath(slug))), false, 'embed page ' + slug);
});

test('published Toolkit paths are accepted through --paths', () => {
  const approved = PAGE_TOOLS.find((t) => t.status === 'APPROVED');
  const localized = LOCALIZED_PAGES.find(isLocalizationApproved);
  const paths = ['/en/toolkit/', toolPath(TOOLS[0].slug), toolPath(approved.slug), localizedHubPath(localized.lang), localizedPath(localized.lang, localized.slug)];
  const { ok, out } = run(['--paths', paths.join(',')]);
  assert.equal(ok, true, 'Toolkit paths pass the provenance check');
  assert.deepEqual(JSON.parse(out).urlList, paths.map((p) => 'https://livdar.com' + p));
});

test('a Toolkit page the sitemaps leave out is refused', () => {
  const held = PAGE_TOOLS.find((t) => t.status !== 'APPROVED');
  assert.ok(held, 'a held engine tool to try');
  for (const path of [toolPath(held.slug), embedPath(EMBED_SLUGS[0])]) {
    const { ok, err } = run(['--paths', path]);
    assert.equal(ok, false, path);
    assert.match(err, /only accepts canonical URLs/, path);
  }
});
