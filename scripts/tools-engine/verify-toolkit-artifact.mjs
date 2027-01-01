// Checks a Toolkit static export before it goes to production (read only).
//
//   node scripts/tools-engine/verify-toolkit-artifact.mjs [artifact dir] [--expect-localized] [--staging]
//
// Default dir: artifacts/toolkit-static/production (scripts/finops/export-toolkit.mjs --env production).
// For every HTML page: one self canonical on https://livdar.com, robots meta that indexes,
// hreflang alternates that all point at pages present in the artifact (or English only),
// JSON-LD that parses, and every internal /xx/toolkit/ link resolving to a page in the
// artifact (a link to a HOLD tool would be a 404 in production). The page set must be the
// published tools: the original Toolkit tools, the hub, the APPROVED engine tools and, only
// with --expect-localized, their approved localized pages. The embed pages (lib/toolkit/embeds.js)
// are an exception: each must exist, be noindex and have its tool page as canonical. The other is
// an approved tool held out of the index (lib/tools-engine/routing.js, INDEX_HOLD): published, noindex.
// Exit 1 on any finding.
import fs from 'node:fs';
import path from 'node:path';
import { PAGE_TOOLS } from '../../lib/tools-engine/tools.js';
import { isIndexHeld } from '../../lib/tools-engine/routing.js';
import { EMBED_BASE, EMBED_SLUGS, embedPath } from '../../lib/toolkit/embeds.js';

const args = process.argv.slice(2);
const dir = path.resolve(args.find((a) => !a.startsWith('--')) || 'artifacts/toolkit-static/production');
const expectLocalized = args.includes('--expect-localized');
const staging = args.includes('--staging'); // the staging export is noindex by design
const SITE = 'https://livdar.com';
const findings = [];
const bad = (p, m) => findings.push(`${p}: ${m}`);

const pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else if (e.name === 'index.html') pages.push('/' + path.relative(dir, path.dirname(f)).split(path.sep).join('/') + '/');
  }
})(dir);
const present = new Set(pages);

const approved = PAGE_TOOLS.filter((t) => t.status === 'APPROVED').map((t) => `/en/toolkit/${t.slug}/`);
const hold = PAGE_TOOLS.filter((t) => t.status !== 'APPROVED').map((t) => `/en/toolkit/${t.slug}/`);
for (const u of approved) if (!present.has(u)) bad(u, 'APPROVED tool missing from the artifact');
for (const u of hold) if (present.has(u)) bad(u, 'HOLD or BLOCKED tool present in the artifact');
const localized = pages.filter((p) => !p.startsWith('/en/'));
if (localized.length && !expectLocalized) bad('artifact', `${localized.length} localized pages present without --expect-localized`);

// Embed page -> its tool page. The gallery (EMBED_BASE) is an ordinary indexable page.
const embeds = new Map(EMBED_SLUGS.map((s) => [embedPath(s), `/en/toolkit/${s}/`]));
for (const u of [EMBED_BASE, ...embeds.keys()]) if (!present.has(u)) bad(u, 'embed page missing from the artifact');
for (const p of pages) if (p.startsWith(EMBED_BASE) && p !== EMBED_BASE && !embeds.has(p)) bad(p, 'embed page not in EMBED_SLUGS');

const held = new Set(PAGE_TOOLS.filter((t) => isIndexHeld(t.slug)).map((t) => `/en/toolkit/${t.slug}/`));

const attr = (tag, name) => { const m = tag.match(new RegExp(name + '="([^"]*)"')); return m ? m[1] : null; };
for (const p of pages) {
  const html = fs.readFileSync(path.join(dir, p, 'index.html'), 'utf8');
  const links = html.match(/<link[^>]+>/g) || [];
  const canon = links.filter((l) => /rel="canonical"/.test(l)).map((l) => attr(l, 'href'));
  if (canon.length !== 1 || canon[0] !== SITE + (embeds.get(p) || p)) bad(p, `canonical ${JSON.stringify(canon)}`);
  const robots = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '';
  if (/noindex/.test(robots) !== (staging || embeds.has(p) || held.has(p))) bad(p, `robots ${robots || 'missing'}`);
  for (const l of links.filter((x) => /rel="alternate"/.test(x) && /hreflang=/.test(x))) {
    const href = attr(l, 'href') || '';
    const rel = href.replace(SITE, '');
    if (!href.startsWith(SITE) || !present.has(rel)) bad(p, `hreflang ${attr(l, 'hreflang')} -> ${href} not in the artifact`);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { bad(p, 'JSON-LD does not parse'); }
  }
  for (const m of html.matchAll(/href="((?:https:\/\/livdar\.com)?\/[a-z]{2}\/toolkit\/[^"#?]*)"/g)) {
    let u = m[1].replace(SITE, '');
    if (!u.endsWith('/')) u += '/';
    if (!present.has(u)) bad(p, `link to ${u}, not in the artifact (404 in production)`);
  }
}
const headers = path.join(dir, '_headers');
if (!staging && fs.existsSync(headers)) {
  // Rules are a path line followed by indented headers; only the embed rule may say noindex.
  let rule = '';
  for (const line of fs.readFileSync(headers, 'utf8').split('\n')) {
    if (/^\S/.test(line)) rule = line.trim();
    else if (/X-Robots-Tag:\s*noindex/i.test(line) && rule !== `${EMBED_BASE}:slug/`) bad('_headers', `X-Robots-Tag noindex for ${rule}`);
  }
}
console.log(`artifact ${dir}: ${pages.length} pages (${pages.length - localized.length} English, ${localized.length} localized); APPROVED engine tools ${approved.length}`);
console.log(findings.length ? findings.join('\n') + `\n${findings.length} finding(s)` : '0 findings');
process.exit(findings.length ? 1 : 0);
