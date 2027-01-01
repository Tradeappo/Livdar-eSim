#!/usr/bin/env node
// LIVDAR Toolkit (/en/toolkit/ and the approved /{lang}/toolkit/ pages) as a static,
// self-contained artifact for Cloudflare.
//
//   node scripts/finops/export-toolkit.mjs --env staging      (default; noindex everywhere)
//   node scripts/finops/export-toolkit.mjs --env production   (indexable, same URLs as livdar.com)
//
// Output: artifacts/toolkit-static/<env>/  (gitignored), plus manifest.json describing it.
//
// WHY AN ISOLATED BUILD. The main Next.js app reads Atlas data from disk at request time,
// has middleware and API routes, and cannot be exported as a whole. The Toolkit pages are
// fully static (generateStaticParams + dynamicParams=false), so they are built on their
// own: a temporary app directory that contains ONLY the root layout, the Toolkit routes
// and the CSS they import, compiled against the repository's own lib/ and components/
// (the same files, not copies that can drift). Nothing is rewritten in the components.
//
// WHAT THE ARTIFACT CONTAINS
//   en/toolkit/**                    the hub and every registry tool, HTML (+ RSC .txt payloads)
//   {lang}/toolkit/**                production: the approved localized pages and their hubs
//                                    (APPROVED_LOCALIZATIONS); staging: every routed one
//   toolkit-assets/_next/**          JS/CSS chunks. assetPrefix keeps them away from the main
//                                    site's /_next/, so both builds can share livdar.com.
//   toolkit-assets/toolkit/**        the Toolkit's public namespace (art, data fetched at run time),
//                                    under the prefix the front Worker routes to the Toolkit
//   img/og-default.png, ...          other public files only when the pages reference them
//   sitemap/{id}.xml                 en-toolkit and {lang}-toolkit: the same entries app/sitemap.js
//                                    serves, rendered by Next's own sitemap serializer (production)
//   404.html                         Toolkit-styled not-found page (served with status 404)
//   _headers                         security headers; staging adds X-Robots-Tag noindex
//
// FINOPS. This is a local / standard-runner build. It provisions nothing and deploys
// nothing. It refuses to run inside a hosted billable build (Vercel, Cloudflare Pages /
// Workers Builds), where a second Next.js build would be paid build time.

import { cp, mkdir, rm, writeFile, readFile, readdir, symlink, stat } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve, dirname, relative, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

function htmlFilesForHeaders(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'toolkit-assets') out.push(...htmlFilesForHeaders(p)); } else if (e.name === 'index.html') out.push(p);
  }
  return out;
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const envArg = (args[args.indexOf('--env') + 1] && args.includes('--env')) ? args[args.indexOf('--env') + 1] : 'staging';
if (!['staging', 'production'].includes(envArg)) throw new Error(`--env must be staging or production, got ${envArg}`);
const TARGET = envArg;

if (process.env.VERCEL || process.env.CF_PAGES || process.env.WORKERS_CI) {
  throw new Error('Refusing to run inside a hosted (billable) build. Run locally or on a standard GitHub-hosted runner.');
}

const ASSET_PREFIX = '/toolkit-assets';
const SITE = 'https://livdar.com';
// Production analytics ids are public (they are printed in every page). The values are
// what livdar.com serves today (GTM and Clarity, both in its live HTML); they can be
// overridden by the environment. Clarity loads only after statistics consent.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? 'GTM-WKGXHXWC';
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? 'ynyhu4a8l1';

const work = join(root, '.toolkit-export');
const outRoot = join(root, 'artifacts', 'toolkit-static');
const out = join(outRoot, TARGET);

const buildEnv = {
  ...process.env,
  LIVDAR_DEPLOY_ENV: TARGET,
  // The Tools Engine decides what is published from VERCEL_ENV === 'production' (APPROVED
  // tools, approved localizations, indexable robots, hreflang). A production artifact sets it
  // so its pages are exactly what production publishes; staging never inherits one.
  VERCEL_ENV: TARGET === 'production' ? 'production' : '',
  NEXT_PUBLIC_SITE_URL: SITE,
  NEXT_PUBLIC_ALLOW_INDEXING: TARGET === 'production' ? 'true' : 'false',
  // Staging must not report into production analytics.
  NEXT_PUBLIC_GTM_ID: TARGET === 'production' ? GTM_ID : '',
  NEXT_PUBLIC_CLARITY_ID: TARGET === 'production' ? CLARITY_ID : '',
  // Defence in depth for the Tools Engine (feature branch): its routing still reads VERCEL_ENV,
  // which is empty here, so without this a production export would route HOLD/BLOCKED tools.
  ...(TARGET === 'production' ? { LIVDAR_ENGINE_PREVIEW: '0' } : {}),
  NEXT_TELEMETRY_DISABLED: '1',
  NODE_ENV: 'production',
  // Illustrations and the place index load from /toolkit-assets/toolkit, the asset path the
  // front Worker routes to the Toolkit, never from /toolkit/, which only Vercel answers.
  NEXT_PUBLIC_TOOLKIT_PUBLIC_BASE: '/toolkit-assets/toolkit',
};

// Languages in the artifact: English plus every language with a routed localized page in this
// build (production: approved localizations only). Computed with the build's own environment.
const i18n = await import(pathToFileURL(join(root, 'lib/tools-engine/i18n/index.js')).href);
const LANGS = ['en', ...i18n.routedLocalizedLangs(buildEnv).filter((l) => l !== 'en')];

async function copyIn(rel) {
  const dest = join(work, rel);
  await mkdir(dirname(dest), { recursive: true });
  await cp(join(root, rel), dest, { recursive: true });
}

async function walk(dir) {
  const outFiles = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) outFiles.push(...(await walk(p)));
    else outFiles.push(p);
  }
  return outFiles;
}

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

async function main() {
  await rm(work, { recursive: true, force: true });
  await mkdir(work, { recursive: true });

  // The isolated app: root layout + Toolkit routes + their CSS. lib/ and components/ are
  // symlinked, not copied, so the export compiles the repository's exact source.
  // app/fonts: the self-hosted web fonts that app/globals.css references with relative urls.
  for (const f of ['app/globals.css', 'app/fonts', 'app/shop.css', 'app/toolkit.css', 'app/toolkit-embed.css', 'app/[lang]/layout.jsx', 'app/[lang]/toolkit']) await copyIn(f);
  for (const d of ['lib', 'components', 'public', 'node_modules', 'package.json']) await symlink(join(root, d), join(work, d));
  // The root layout declares dynamicParams = true for the Atlas (on-demand pages on Vercel),
  // which `output: 'export'` rejects. In the isolated copy only, that route-config export is
  // closed and the layout's params are narrowed to the Toolkit locale. The rendering code is
  // untouched. Fail closed if the layout no longer has the exact lines this relies on.
  const layoutPath = join(work, 'app', '[lang]', 'layout.jsx');
  let layout = await readFile(layoutPath, 'utf8');
  const DYN = 'export const dynamicParams = true;';
  const GSP = 'export function generateStaticParams() {\n  return contentLocales().map((lang) => ({ lang }));\n}';
  if (!layout.includes(DYN) || !layout.includes(GSP)) throw new Error('app/[lang]/layout.jsx changed: update the export patch in scripts/finops/export-toolkit.mjs');
  layout = layout.replace(DYN, 'export const dynamicParams = false;')
    .replace(GSP, `export function generateStaticParams() {\n  return ${JSON.stringify(LANGS.map((lang) => ({ lang })))};\n}`);
  await writeFile(layoutPath, layout);
  // A Toolkit-styled 404 for the exported tree (Next's default not-found otherwise).
  // 404.html comes from a global not-found page (experimental.globalNotFound), which renders its
  // own <html lang> and <title>: a root not-found.jsx alone is nested inside Next's default root
  // layout, which has neither. The root not-found.jsx stays for the not-found state that every
  // page's payload carries, so the pages themselves do not change.
  const NOT_FOUND_BODY = `<main id="main" style={{maxWidth:640,margin:'15vh auto',padding:'0 20px',fontFamily:'system-ui,sans-serif'}}>
    <h1>Page not found</h1><p>This tool does not exist. <a href="/en/toolkit/">Browse all LIVDAR tools</a>.</p>
  </main>`;
  await writeFile(join(work, 'app', 'not-found.jsx'), `export default function NotFound() {
  return (<html lang="en"><body>${NOT_FOUND_BODY}</body></html>);
}
`);
  await writeFile(join(work, 'app', 'global-not-found.jsx'), `export const metadata = { title: 'Page not found | LIVDAR' };

export default function GlobalNotFound() {
  return (<html lang="en"><body>${NOT_FOUND_BODY}</body></html>);
}
`);
  await writeFile(join(work, 'next.config.mjs'), `/** Toolkit static export (generated by scripts/finops/export-toolkit.mjs). */
export default {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  assetPrefix: '${ASSET_PREFIX}',
  // The build compiles files that live outside this directory (symlinked lib/ and components/).
  experimental: { externalDir: true, globalNotFound: true },
  eslint: { ignoreDuringBuilds: true },
};
`);
  await writeFile(join(work, 'jsconfig.json'), '{"compilerOptions":{"baseUrl":"."}}\n');

  const t0 = Date.now();
  const r = spawnSync(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'build'], { cwd: work, env: buildEnv, stdio: 'inherit' });
  if (r.status !== 0) throw new Error('Toolkit export build failed (exit ' + (r.error ?? r.status) + ')');
  const buildSeconds = Math.round((Date.now() - t0) / 1000);
  const built = join(work, 'out');

  // Assemble only what the Toolkit serves.
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  // Every /{lang}/toolkit/ tree the build produced (English today; the Tools Engine adds
  // localized trees, which only a staging build routes until a localization is approved).
  const langs = [];
  for (const e of await readdir(built, { withFileTypes: true })) {
    if (e.isDirectory() && /^[a-z]{2}(?:-[A-Za-z]{2,4})?$/.test(e.name) && existsSync(join(built, e.name, 'toolkit'))) {
      langs.push(e.name);
      await cp(join(built, e.name, 'toolkit'), join(out, e.name, 'toolkit'), { recursive: true });
    }
  }
  if ([...langs].sort().join() !== [...LANGS].sort().join()) throw new Error(`built languages ${langs} differ from the expected ${LANGS}`);
  await mkdir(join(out, 'toolkit-assets'), { recursive: true });
  await cp(join(built, '_next'), join(out, 'toolkit-assets', '_next'), { recursive: true });
  if (existsSync(join(built, '404.html'))) await cp(join(built, '404.html'), join(out, '404.html'));

  // A page that rendered notFound() is written as an ordinary HTML file, which a static host
  // would serve with status 200 (a soft 404). Vercel answers 404 for it. Drop such pages so
  // the Worker's not_found_handling answers 404 as well.
  const droppedNotFound = [];
  for (const f of (await walk(out)).filter((x) => x.endsWith('/index.html') && !x.startsWith(join(out, 'toolkit-assets')))) {
    if ((await readFile(f, 'utf8')).includes('NEXT_HTTP_ERROR_FALLBACK;404')) {
      const dir = dirname(f);
      droppedNotFound.push('/' + relative(out, dir).split(sep).join('/') + '/');
      for (const x of ['index.html', 'index.txt']) await rm(join(dir, x), { force: true });
    }
  }

  // The Toolkit's own public namespace is shipped whole: tool scripts fetch data from it at
  // run time (e.g. /toolkit/data/*.json in the Tools Engine), which no HTML attribute shows.
  if (existsSync(join(root, 'public', 'toolkit'))) await cp(join(root, 'public', 'toolkit'), join(out, 'toolkit-assets', 'toolkit'), { recursive: true });
  // Other public files: copy exactly the ones the HTML references.
  const htmlFiles = (await walk(out)).filter((f) => f.endsWith('.html'));
  // Tool illustrations (one per tool, public/toolkit/art/<slug>.webp, see lib/toolkit/art.js)
  // ship only for the pages this export holds: an image that no exported page or script
  // references is removed, so HOLD tools add nothing to the artifact.
  const artDir = join(out, 'toolkit-assets', 'toolkit', 'art');
  if (existsSync(artDir)) {
    const usedArt = new Set();
    for (const f of (await walk(out)).filter((x) => /\.(html|js|css|rsc|txt|json)$/.test(x) && !x.startsWith(artDir))) {
      for (const m of (await readFile(f, 'utf8')).matchAll(/\/toolkit\/art\/([\w-]+\.webp)/g)) usedArt.add(m[1]);
    }
    for (const f of await readdir(artDir)) if (!usedArt.has(f)) await rm(join(artDir, f));
  }
  const referenced = new Set();
  const missing = [];
  for (const f of htmlFiles) {
    const html = await readFile(f, 'utf8');
    for (const m of html.matchAll(/(?:src|href|content|srcSet|srcset)="([^"]+)"/g)) {
      for (const part of m[1].split(',')) {
        let u = part.trim().split(/\s+/)[0];
        if (u.startsWith(SITE + '/')) u = u.slice(SITE.length);
        if (!u.startsWith('/') || u.startsWith('//')) continue;
        u = u.split(/[?#]/)[0];
        if (u.startsWith(ASSET_PREFIX + '/') || u.endsWith('/')) continue;
        if (!/\.[a-z0-9]{2,5}$/i.test(u)) continue;
        referenced.add(decodeURIComponent(u));
      }
    }
  }
  for (const u of [...referenced].sort()) {
    const src = join(root, 'public', u);
    if (existsSync(src)) {
      await mkdir(dirname(join(out, u)), { recursive: true });
      await cp(src, join(out, u));
    } else {
      missing.push(u);
    }
  }

  // The Toolkit sitemaps, identical to what app/sitemap.js serves at /sitemap/{id}.xml: the
  // same entry functions, serialized by Next's own sitemap renderer (hreflang alternates included).
  const sm = await import(pathToFileURL(join(root, 'lib/toolkit/sitemap.js')).href);
  const { resolveSitemap } = (await import(pathToFileURL(join(root, 'node_modules/next/dist/build/webpack/loaders/metadata/resolve-route-data.js')).href)).default;
  const sitemaps = Object.fromEntries(sm.toolkitSitemapIds(buildEnv).map((id) => [id,
    id === sm.TOOLKIT_SITEMAP_ID ? sm.toolkitSitemapEntries() : sm.localizedToolkitSitemapEntries(id.replace(/-toolkit$/, ''), buildEnv)]));
  const entries = Object.values(sitemaps).flat();
  if (TARGET === 'production') {
    await mkdir(join(out, 'sitemap'), { recursive: true });
    for (const [id, list] of Object.entries(sitemaps)) await writeFile(join(out, 'sitemap', `${id}.xml`), resolveSitemap(list));
  }

  // Headers. Staging is closed to crawlers at the HTTP layer as well as in the HTML.
  const { TOOLKIT_BASE } = await import(pathToFileURL(join(root, 'lib/toolkit/registry.js')).href);
  const { toolkitHeaderLines, parseHeaders, headersFor } = await import(pathToFileURL(join(root, 'scripts/finops/toolkit-headers.mjs')).href);
  const headers = toolkitHeaderLines({ production: TARGET === 'production', toolkitBase: TOOLKIT_BASE, assetPrefix: ASSET_PREFIX });
  await writeFile(join(out, '_headers'), headers.join('\n') + '\n');
  if (TARGET !== 'production') await writeFile(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

  // Verification of the artifact itself.
  const { TOOL_SLUGS, toolPath } = await import(pathToFileURL(join(root, 'lib/toolkit/registry.js')).href);
  // Embeds: every one exists, is noindex, canonical to its tool page, framed only by the rule above,
  // and the sitemap never lists one.
  const { EMBED_SLUGS, EMBED_BASE, embedPath } = await import(pathToFileURL(join(root, 'lib/toolkit/embeds.js')).href);
  const embedProblems = [];
  // The 12 embed tool pages: noindex, canonical on the tool page, never in a sitemap.
  // The gallery (EMBED_BASE) is an ordinary indexable page listed in the sitemap.
  for (const p of EMBED_SLUGS.map(embedPath)) {
    const f = join(out, p, 'index.html');
    if (!existsSync(f)) { embedProblems.push('missing embed ' + p); continue; }
    const html = await readFile(f, 'utf8');
    if (!/<meta name="robots" content="noindex/.test(html)) embedProblems.push('embed not noindex ' + p);
    const slug = p.slice(EMBED_BASE.length).replace(/\/$/, '');
    if (!html.includes(`<link rel="canonical" href="${SITE}${toolPath(slug)}"/>`)) embedProblems.push('embed canonical ' + p);
  }
  if (!existsSync(join(out, EMBED_BASE, 'index.html'))) embedProblems.push('missing embed gallery');
  if (entries.some((e) => new URL(e.url).pathname.startsWith(EMBED_BASE) && new URL(e.url).pathname !== EMBED_BASE)) embedProblems.push('embed page in a sitemap');
  if (!entries.some((e) => new URL(e.url).pathname === EMBED_BASE)) embedProblems.push('embed gallery not in the sitemap');
  // Framing: every page outside the embed set keeps X-Frame-Options SAMEORIGIN and no
  // frame-ancestors; every embed page drops it and carries the embed policy.
  const embedSet = new Set(EMBED_SLUGS.map(embedPath));
  const headerRules = parseHeaders(await readFile(join(out, '_headers'), 'utf8'));
  for (const f of htmlFilesForHeaders(out)) {
    const page = '/' + relative(out, f).split(sep).join('/').replace(/index\.html$/, '');
    const h = headersFor(headerRules, page);
    if (embedSet.has(page)) {
      if (h['x-frame-options'] || !/frame-ancestors \*/.test(h['content-security-policy'] || '') || !/geolocation=\(\)/.test(h['permissions-policy'] || '')) embedProblems.push('embed headers wrong on ' + page);
    } else if (h['x-frame-options'] !== 'SAMEORIGIN' || h['content-security-policy']) embedProblems.push('page may be framed: ' + page);
  }
  // Pages that must exist: the original registry, plus (production) every URL the production
  // sitemap publishes, which on the Tools Engine branch includes the APPROVED engine tools.
  const expectPaths = [...new Set([TOOLKIT_BASE, ...TOOL_SLUGS.map(toolPath), ...(TARGET === 'production' ? entries.map((e) => new URL(e.url).pathname) : [])])];
  const problems = [...embedProblems];
  for (const p of expectPaths) {
    const f = join(out, p, 'index.html');
    if (!existsSync(f)) { problems.push('missing page ' + p); continue; }
    const html = await readFile(f, 'utf8');
    if (!html.includes(`<link rel="canonical" href="${SITE}${p}"/>`)) problems.push('canonical mismatch ' + p);
    const robots = /<meta name="robots" content="([^"]+)"/.exec(html)?.[1];
    if (TARGET === 'production' && robots !== 'index, follow') problems.push(`robots ${robots} on ${p}`);
    if (TARGET !== 'production' && !/noindex/.test(robots || '')) problems.push(`staging page not noindex: ${p}`);
    if (/(?:src|href)="\/_next\//.test(html)) problems.push('unprefixed /_next/ reference in ' + p);
    if (!/<h1[\s>]/.test(html)) problems.push('no h1 on ' + p);
    if (TARGET === 'production') {
      // hreflang on the page equals the alternates its sitemap entry declares.
      const e = entries.find((x) => new URL(x.url).pathname === p);
      const want = Object.entries(e?.alternates?.languages || {}).map(([l, u]) => `${l} ${u}`).sort();
      const got = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).filter((t) => /\brel="alternate"/i.test(t) && /\bhreflang="/i.test(t))
        .map((t) => `${/\bhreflang="([^"]+)"/i.exec(t)[1]} ${/\bhref="([^"]+)"/i.exec(t)[1].replace(/&amp;/g, '&')}`).sort();
      if (want.join('|') !== got.join('|')) problems.push(`hreflang differs from the sitemap on ${p}: page [${got.join(', ')}] sitemap [${want.join(', ')}]`);
      const lang = p.split('/')[1];
      if (!html.includes(`<html lang="${lang}"`) && !new RegExp(`<html lang="${lang}-`).test(html)) problems.push(`html lang is not ${lang} on ${p}`);
    }
    if (/(?:src|href)="\/toolkit\/(?:art|data)\//.test(html)) problems.push('Vercel-only /toolkit/ asset path in ' + p);
  }
  if (TARGET === 'production') for (const [id, list] of Object.entries(sitemaps)) if (!list.length) problems.push('empty sitemap ' + id);
  // Publication gate: a production artifact may contain exactly the pages the production
  // sitemap publishes (APPROVED registry entries), never a HOLD/BLOCKED/preview-only page.
  if (TARGET === 'production') {
    // Embed pages are the one exception: noindex, never in a sitemap, each one checked above.
    // Approved tools held out of the index (lib/tools-engine/routing.js, INDEX_HOLD) are the
    // other: published and linked, but noindex and out of the sitemap, checked here.
    const { INDEX_HOLD } = await import(pathToFileURL(join(root, 'lib/tools-engine/routing.js')).href);
    const { toolPath } = await import(pathToFileURL(join(root, 'lib/toolkit/registry.js')).href);
    const held = new Set([...INDEX_HOLD].map(toolPath));
    const published = new Set([...entries.map((e) => new URL(e.url).pathname), ...EMBED_SLUGS.map(embedPath)]);
    for (const f of htmlFiles) {
      const rel = '/' + relative(out, f).split(sep).join('/');
      if (!/^\/[^/]+\/toolkit\//.test(rel) || !rel.endsWith('/index.html')) continue;
      const page = rel.slice(0, -'index.html'.length);
      if (held.has(page)) {
        if (published.has(page)) problems.push('index-held page in the sitemap: ' + page);
        if (!/<meta name="robots" content="noindex, follow"\/?>/.test(await readFile(f, 'utf8'))) problems.push('index-held page without noindex, follow: ' + page);
        continue;
      }
      if (!published.has(page)) problems.push('page not in the production sitemap (unapproved?): ' + page);
    }
  }
  // Every prefixed chunk the HTML references must be in the artifact.
  for (const f of htmlFiles) {
    const html = await readFile(f, 'utf8');
    // Paths appear in attributes and, JSON-escaped, in the inline RSC payload; Next
    // URL-encodes route-group brackets ([lang] -> %5Blang%5D).
    for (const m of html.matchAll(/(\/toolkit-assets\/_next\/[^"?#\\\s]+)/g)) {
      const rel = decodeURIComponent(m[1]);
      if (!existsSync(join(out, rel))) problems.push('missing chunk ' + rel);
    }
  }
  for (const u of missing) problems.push('referenced public file not found: ' + u);

  const files = await walk(out);
  const inventory = [];
  let bytes = 0;
  for (const f of files.sort()) {
    const buf = await readFile(f);
    bytes += buf.length;
    inventory.push({ path: '/' + relative(out, f).split(sep).join('/'), bytes: buf.length, sha256: sha256(buf) });
  }
  const tooBig = inventory.filter((x) => x.bytes > 25 * 1024 * 1024);
  if (tooBig.length) problems.push('files over the 25 MiB Workers asset limit: ' + tooBig.map((x) => x.path).join(', '));
  if (inventory.length > 20000) problems.push('more than 20,000 files (Workers Free asset limit)');

  let commit = null;
  const g = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' });
  if (g.status === 0) commit = g.stdout.trim();
  const manifest = {
    target: TARGET, commit, generatedAt: new Date().toISOString(), buildSeconds,
    pages: expectPaths, fileCount: inventory.length, totalBytes: bytes,
    indexable: TARGET === 'production', analytics: { gtm: buildEnv.NEXT_PUBLIC_GTM_ID || null, clarity: buildEnv.NEXT_PUBLIC_CLARITY_ID || null }, assetPrefix: ASSET_PREFIX, languages: langs, sitemaps: Object.fromEntries(Object.entries(sitemaps).map(([id, l]) => [id, l.length])), droppedNotFound, problems, files: inventory,
  };
  await writeFile(join(outRoot, `${TARGET}.manifest.json`), JSON.stringify(manifest, null, 2) + '\n');
  await rm(work, { recursive: true, force: true });

  const pageCount = inventory.filter((x) => /^\/[^/]+\/toolkit\/.*index\.html$/.test(x.path)).length;
  console.log(`Toolkit ${TARGET} artifact: ${relative(root, out)}: ${inventory.length} files, ${(bytes / 1024).toFixed(0)} KiB, ${pageCount} pages (${langs.join(', ')}), ${droppedNotFound.length} not-found page(s) dropped, build ${buildSeconds}s`);
  if (problems.length) {
    console.error('Artifact problems:\n - ' + [...new Set(problems)].join('\n - '));
    process.exit(1);
  }
}

main().catch(async (e) => {
  console.error(e);
  process.exit(1);
});
