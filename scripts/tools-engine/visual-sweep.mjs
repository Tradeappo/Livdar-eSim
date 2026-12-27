#!/usr/bin/env node
// Visual and functional sweep of every Toolkit page in a real browser
// (Playwright, Chromium, already installed with the repository's
// devDependencies), at a phone and a desktop width. Local, no cost, no network
// beyond the server it is pointed at. Used as the gate before each wave.
//
//   node scripts/finops/export-toolkit.mjs --env staging     (build the pages, about 1 minute)
//   node scripts/tools-engine/visual-sweep.mjs                (serves that artifact itself)
//
// Options
//   --dir DIR                 artifact to serve and list pages from
//                             (default artifacts/toolkit-static/staging)
//   --base URL                check a running server instead (pages from --dir if it
//                             exists, otherwise from the registry)
//   --only a,b                slugs (English or localized), paths, or "hub"
//   --lang en,de              languages
//   --viewports 390,1280      widths in px
//   --concurrency N           pages in parallel per viewport (default 6)
//   --limit N                 first N pages only (a quick look)
//   --screenshots-on-fail DIR full-page screenshot of each failing page load
//                             (default artifacts/visual-sweep/shots; "none" to skip)
//   --json OUT                machine-readable results (default artifacts/visual-sweep/visual-sweep.json)
//   --md OUT                  short Markdown summary (default artifacts/visual-sweep/visual-sweep.md)
//   --allow-known FILE        accepted, documented issues
//                             (default scripts/tools-engine/visual-sweep-known.txt)
//
// Exit status: 0 when every page load passes (or fails only on accepted
// issues), 1 when any fails, 2 on a usage error. artifacts/ is gitignored.
//
// Checks per page and viewport (docs/seo-microtools/VISUAL_SWEEP.md):
//   http         HTTP 200
//   js           no page error, no console error
//   net          no same-origin request failing or answered with 4xx/5xx
//   overflow     document scrollWidth <= viewport width + 1
//   h1           exactly one h1, visible
//   form         tool pages: the tool box (.tk-tool; engine tools .tk-engine) with inputs, settled
//   result       tool pages: a visible, non-empty result, or the designed empty state
//                (no server-rendered result and a visible hint or message in the box)
//   badtext      no NaN, undefined, Infinity or [object Object] in the tool box
//   interaction  changing a numeric input updates the result or shows a validation message
//   img          every img has an alt attribute and no loaded image is broken
//   clip         no text cut off at the viewport edge or inside a clipping box (best effort)
//   l10n         localized engine pages: no English label or interface word where the
//                language has its own (best effort, from the same packs as i18n-audit)

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync, statSync, readdirSync, createReadStream } from 'node:fs';
import { join, resolve, dirname, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHECKS, pagesFromFiles, classifyPath, selectPages, parseViewports, parseAllowKnown, allowedBy, summarize, markdown } from './visual-sweep-pages.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(import.meta.url)('playwright');

// ---------------------------------------------------------------- options
const argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.indexOf('--' + name); return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : dflt; };
const list = (s) => (s ? String(s).split(',').map((x) => x.trim()).filter(Boolean) : null);
if (argv.includes('--help') || argv.includes('-h')) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 42).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
let VIEWPORTS, CONC, LIMIT;
try {
  VIEWPORTS = parseViewports(opt('viewports', '390,1280'));
  CONC = Math.max(1, Math.min(16, Number(opt('concurrency', '6')) || 6));
  LIMIT = Number(opt('limit', '0')) || 0;
} catch (e) { console.error(e.message); process.exit(2); }
const DIR = resolve(root, opt('dir', 'artifacts/toolkit-static/staging'));
const BASE_ARG = opt('base', '');
const SHOTS = opt('screenshots-on-fail', 'artifacts/visual-sweep/shots');
const SHOT_DIR = SHOTS === 'none' ? null : resolve(root, SHOTS);
const JSON_OUT = resolve(root, opt('json', 'artifacts/visual-sweep/visual-sweep.json'));
const MD_OUT = resolve(root, opt('md', 'artifacts/visual-sweep/visual-sweep.md'));
const KNOWN = resolve(root, opt('allow-known', 'scripts/tools-engine/visual-sweep-known.txt'));
let known = [];
try { known = existsSync(KNOWN) ? parseAllowKnown(readFileSync(KNOWN, 'utf8')) : []; } catch (e) { console.error(e.message); process.exit(2); }

// ---------------------------------------------------------------- registry
const tools = await import('../../lib/tools-engine/tools.js');
const toolkit = await import('../../lib/toolkit/registry.js');
const i18n = await import('../../lib/tools-engine/i18n/index.js');
const { wordless } = await import('../../lib/tools-engine/i18n/audit.js');
const lookups = {
  engine: (slug) => { const t = tools.engineToolBySlug(slug); return t ? { id: t.id, status: t.status } : null; },
  toolkit: (slug) => toolkit.TOOL_SLUGS.includes(slug),
  localized: (lang, slug) => i18n.localizedPage(lang, slug),
};

function walk(dir, base = dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'toolkit-assets') walk(p, base, out); } else if (e.name === 'index.html') out.push(p.slice(base.length).split(sep).join('/'));
  }
  return out;
}
function registryPaths() {
  // Everything a staging (preview) build routes: the English hub and tools of
  // every status, the localized hubs and pages.
  const langs = [...new Set(i18n.LOCALIZED_PAGES.map((p) => p.lang))];
  return ['/en/toolkit/', ...toolkit.TOOL_SLUGS.map((s) => `/en/toolkit/${s}/`), ...tools.PAGE_TOOLS.map((t) => `/en/toolkit/${t.slug}/`),
    ...langs.map((l) => i18n.localizedHubPath(l)), ...i18n.LOCALIZED_PAGES.map((p) => i18n.localizedPath(p.lang, p.slug))];
}
const fromDir = existsSync(join(DIR, 'en', 'toolkit', 'index.html'));
if (!BASE_ARG && !fromDir) {
  console.error(`No artifact at ${DIR}. Build it with: node scripts/finops/export-toolkit.mjs --env staging (or pass --base URL).`);
  process.exit(2);
}
const allPaths = fromDir ? pagesFromFiles(walk(DIR)) : registryPaths();
let pages = selectPages(allPaths.map((p) => classifyPath(p, lookups)), { only: list(opt('only')), lang: list(opt('lang')) });
if (LIMIT) pages = pages.slice(0, LIMIT);
if (!pages.length) { console.error('No page matches the filters.'); process.exit(2); }

// English strings that must not show on a localized engine page because the
// language has its own: labels, options, result labels, table columns and the
// interface words. Only strings that differ from the translation, have words,
// and are not themselves a translation on the same page.
const EN_UI = { moreOptions: 'More options', addRow: 'Add a row', again: 'Generate again', loading: 'Loading the calculator…', allTools: 'All tools', continueIn: 'Continue in LIVDAR',
  shortAnswer: 'The short answer', examples: 'Worked examples', howItWorks: 'How it works', limits: 'Limits and assumptions', sources: 'Sources and review', related: 'Related tools', faq: 'Questions', useLocation: 'Use my location' };
function forbiddenEnglish(page) {
  if (page.kind !== 'engine' || page.lang === 'en') return [];
  const base = tools.engineToolBySlug(page.enSlug);
  if (!base) return [];
  const loc = i18n.localizeTool(base, page.lang);
  const pairs = [];
  const add = (en, local) => { if (en && local != null) pairs.push([String(en).trim(), String(local).trim()]); };
  add(base.h1, loc.h1);
  base.inputs.forEach((f, i) => {
    const g = loc.inputs[i] || {};
    add(f.label, g.label);
    if (f.options && f.geo !== 'country' && f.name !== 'currency') f.options.forEach((o, j) => add(o.label, g.options?.[j]?.label));
    (f.item || []).forEach((it, j) => add(it.label, g.item?.[j]?.label));
  });
  const o = base.output || {}, lo = loc.output || {};
  add(o.headline?.label, lo.headline?.label);
  (o.stats || []).forEach((s, i) => add(s.label, lo.stats?.[i]?.label));
  (o.table?.columns || []).forEach((c, i) => add(c.label, lo.table?.columns?.[i]?.label));
  if (o.schedule) {
    add(o.schedule.label, lo.schedule?.label);
    o.schedule.columns.forEach((c, i) => add(c.label, lo.schedule?.columns?.[i]?.label));
  }
  add(o.bars?.label, lo.bars?.label);
  if (o.chart) {
    add(o.chart.label, lo.chart?.label);
    add(o.chart.x.label, lo.chart?.x?.label);
    o.chart.series.forEach((s, i) => add(s.label, lo.chart?.series?.[i]?.label));
    (o.chart.marks || []).forEach((m, i) => add(m.label, lo.chart?.marks?.[i]?.label));
  }
  const ui = i18n.UI[page.lang] || {};
  for (const [k, en] of Object.entries(EN_UI)) if (typeof ui[k] === 'string') add(en, ui[k]);
  const localSet = new Set(pairs.map(([, l]) => l));
  return [...new Set(pairs.filter(([en, l]) => en !== l && !wordless(en) && en.length > 2 && !localSet.has(en)).map(([en]) => en))];
}
// The server-rendered HTML had a result (the first result is rendered on the server).
const ssrResult = (html) => /class="tk-result"/.test(html);

// ---------------------------------------------------------------- static server
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };
function serve(dir) {
  const srv = createServer((req, res) => {
    let p;
    try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    let file = resolve(dir, '.' + p);
    if (file !== dir && !file.startsWith(dir + sep)) { res.writeHead(403).end(); return; }
    try { if (statSync(file).isDirectory()) file = join(file, 'index.html'); } catch { /* not found below */ }
    if (!existsSync(file)) {
      const nf = join(dir, '404.html');
      res.writeHead(404, { 'content-type': TYPES['.html'] });
      if (existsSync(nf)) createReadStream(nf).pipe(res); else res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'max-age=3600' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}
let server = null;
let BASE = BASE_ARG.replace(/\/$/, '');
if (!BASE) { server = await serve(DIR); BASE = `http://127.0.0.1:${server.address().port}`; }
const ORIGIN = new URL(BASE).origin;

// ---------------------------------------------------------------- in-page inspection
// Runs inside the page. Returns raw observations; the verdicts are made below.
function inspect({ forbidden }) {
  const vw = window.innerWidth;
  const visible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) !== 0;
  };
  const desc = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  // Fixed layers (the menu drawer, the consent bar) are placed on purpose; sticky ones are in the flow and checked.
  const fixedUp = (el) => { for (let a = el; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).position === 'fixed') return true; return false; };
  const scrollerUp = (el) => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
  const srOnly = (el) => { const r = el.getBoundingClientRect(); return r.width <= 2 || r.height <= 2 || getComputedStyle(el).clip !== 'auto'; };

  const de = document.documentElement;
  const scrollWidth = Math.max(de.scrollWidth, document.body ? document.body.scrollWidth : 0);
  // The innermost elements past the right edge: what to fix.
  let overflowEls = [];
  if (scrollWidth > vw + 1) {
    const past = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 && r.width > 0 && !fixedUp(e); });
    overflowEls = past.filter((e) => !past.some((o) => o !== e && e.contains(o))).slice(0, 4).map(desc);
  }

  const h1s = [...document.querySelectorAll('h1')];
  const box = document.querySelector('.tk-app .tk-tool') || document.querySelector('.tk-tool');
  const boxText = box ? box.innerText : '';
  const bad = boxText.match(/.{0,30}(\bNaN\b|\bundefined\b|-?\bInfinity\b|\[object Object\]).{0,30}/);
  const result = box ? box.querySelector('.tk-result') : null;
  const messages = box ? [...box.querySelectorAll('.tk-error, [role=alert], .tk-notice, .tk-hint')].filter(visible).map((e) => e.textContent.trim()).filter(Boolean) : [];
  const inputs = box ? [...box.querySelectorAll('input, select, textarea, [role=combobox], button')].filter(visible).length : 0;

  // Text cut off: at the viewport edge (outside a scrollable box), or inside a
  // box that hides what overflows it without an ellipsis.
  const clipped = [];
  for (const el of document.querySelectorAll('body *')) {
    if (clipped.length >= 5) break;
    const t = ownText(el);
    if (!t || !visible(el) || srOnly(el) || fixedUp(el)) continue;
    const r = el.getBoundingClientRect();
    // Partly across an edge (an element wholly off screen, like the skip link, is hidden on purpose).
    const across = (r.left < vw - 1 && r.right > vw + 1) || (r.left < -1 && r.right > 1);
    if (across && !scrollerUp(el)) { clipped.push(`${desc(el)} at edge: "${t.slice(0, 40)}"`); continue; }
    const cs = getComputedStyle(el);
    if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip') && cs.textOverflow !== 'ellipsis' && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) clipped.push(`${desc(el)} cut: "${t.slice(0, 40)}"`);
  }

  const imgs = [...document.querySelectorAll('img')];
  const imgNoAlt = imgs.filter((i) => !i.hasAttribute('alt')).map((i) => (i.getAttribute('src') || '').slice(0, 80));
  const imgBroken = imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('loading') !== 'lazy' && (i.getAttribute('src') || '')).map((i) => (i.getAttribute('src') || '').slice(0, 80));

  let english = [];
  if (forbidden.length) {
    const f = new Set(forbidden);
    const seen = new Set();
    for (const el of document.querySelectorAll('main label, main legend, main summary, main th, main .tk-stat-label, main option, main button, main figcaption, main h1, main h2, main h3, main .tk-fold summary')) {
      const t = (el.tagName === 'OPTION' ? el.textContent : ownText(el) || el.textContent).trim();
      if (f.has(t) && !seen.has(t)) { seen.add(t); english.push(t); }
    }
  }

  return {
    title: document.title, lang: de.lang, vw, scrollWidth, overflowEls,
    h1Count: h1s.length, h1Visible: h1s.some(visible),
    box: !!box, engine: !!(box && box.classList.contains('tk-engine')), busy: !!(box && box.getAttribute('aria-busy') === 'true'), inputs,
    result: !!(result && visible(result) && result.innerText.trim().length > 0),
    messages: messages.slice(0, 3), bad: bad ? bad[0] : '',
    clipped, imgNoAlt: imgNoAlt.slice(0, 5), imgBroken: imgBroken.slice(0, 5), english,
  };
}

// Result and messages of the tool box, to tell whether an input change did something.
function snapBox() {
  const box = document.querySelector('.tk-app .tk-tool') || document.querySelector('.tk-tool');
  if (!box) return { result: '', msg: '' };
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const r = box.querySelector('.tk-result');
  return {
    result: r && vis(r) ? r.innerText : '',
    msg: [...box.querySelectorAll('.tk-error, [role=alert], .tk-notice.tk-bad, .tk-notice.tk-warn')].filter(vis).map((e) => e.textContent.trim()).join(' | '),
    text: box.innerText,
  };
}

// Changes up to three visible numeric inputs, one at a time, to a few values;
// passes as soon as the result changes or a validation message appears.
async function interact(page) {
  const sel = '.tk-tool input[inputmode="decimal"]:visible, .tk-tool input[inputmode="numeric"]:visible, .tk-tool input[type="number"]:visible';
  const inputs = page.locator(sel);
  const n = Math.min(await inputs.count(), 3);
  if (!n) return { state: 'n/a' };
  const before = await page.evaluate(snapBox);
  for (let i = 0; i < n; i++) {
    const inp = inputs.nth(i);
    const v0 = await inp.inputValue().catch(() => '');
    const x = Number(String(v0).replace(/\s/g, '').replace(',', '.'));
    const cands = Number.isFinite(x) && v0 !== '' ? [String(Math.round(x * 2) + 1), String(Math.round(x) + 3), '1', '-1'] : ['7', '100', '-1'];
    for (const v of cands) {
      if (v === v0) continue;
      try { await inp.fill(v, { timeout: 3000 }); } catch { break; }
      let after = before;
      for (let k = 0; k < 10; k++) {
        await page.waitForTimeout(100);
        after = await page.evaluate(snapBox);
        if (after.result !== before.result || after.msg !== before.msg) break;
      }
      if (after.result && after.result !== before.result) return { state: 'updated', input: i, value: v, after };
      if (after.msg && after.msg !== before.msg) return { state: 'validation', input: i, value: v, message: after.msg.slice(0, 120), after };
    }
    await inp.fill(v0).catch(() => {});
    await page.waitForTimeout(100);
  }
  return { state: 'unchanged', inputs: n };
}

// ---------------------------------------------------------------- one page load
async function check(page, p, vw, sink) {
  sink.length = 0;
  const failures = [];
  const skipped = [];
  const fail = (c, d) => failures.push({ check: c, detail: String(d).slice(0, 300) });
  let status = 0; let html = '';
  try {
    const r = await page.goto(BASE + p.path, { waitUntil: 'load', timeout: 45000 });
    status = r ? r.status() : 0;
    html = r ? await r.text().catch(() => '') : '';
  } catch (e) { fail('http', 'navigation: ' + e.message.split('\n')[0]); }
  if (status && status !== 200) fail('http', 'HTTP ' + status);
  if (!status) return { failures, skipped: CHECKS.filter((c) => c !== 'http'), info: {} };
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  if (p.kind !== 'hub') await page.waitForFunction(() => { const b = document.querySelector('.tk-tool'); return !b || b.getAttribute('aria-busy') !== 'true'; }, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(150);
  const forbidden = forbiddenEnglish(p);
  let i;
  try { i = await page.evaluate(inspect, { forbidden }); } catch (e) { fail('js', 'inspect: ' + e.message.split('\n')[0]); return { failures, skipped, info: {} }; }

  if (i.scrollWidth > vw + 1) fail('overflow', `scrollWidth ${i.scrollWidth} > ${vw}: ${i.overflowEls.join(', ')}`);
  if (i.h1Count !== 1 || !i.h1Visible) fail('h1', `${i.h1Count} h1, visible ${i.h1Visible}`);
  if (i.imgNoAlt.length) fail('img', 'no alt: ' + i.imgNoAlt.join(', '));
  if (i.imgBroken.length) fail('img', 'broken: ' + i.imgBroken.join(', '));
  if (i.clipped.length) fail('clip', i.clipped.join('; '));
  if (forbidden.length) { if (i.english.length) fail('l10n', 'English: ' + i.english.slice(0, 5).map((s) => `"${s}"`).join(', ')); } else skipped.push('l10n');

  const info = { title: i.title, lang: i.lang };
  if (p.kind === 'engine' || p.kind === 'toolkit') {
    if (!i.box) fail('form', 'no tool box (.tk-tool)');
    else if (p.kind === 'engine' && !i.engine) fail('form', 'tool box without .tk-engine');
    else if (i.busy) fail('form', 'form never settled (aria-busy)');
    else if (!i.inputs) fail('form', 'no visible input');
    if (i.box) {
      const ssr = ssrResult(html);
      info.ssrResult = ssr;
      if (!i.result) {
        if (p.kind === 'engine' && !ssr && i.messages.length) info.emptyState = i.messages[0].slice(0, 120);
        else fail('result', i.messages.length ? 'no result; shows: ' + i.messages.join(' / ').slice(0, 160) : 'no visible result');
      }
      if (i.bad) fail('badtext', i.bad);
      const it = await interact(page).catch((e) => ({ state: 'error', error: e.message.split('\n')[0] }));
      info.interaction = it.state;
      if (it.state === 'n/a') skipped.push('interaction');
      else if (it.state === 'unchanged') fail('interaction', `${it.inputs} numeric input(s) changed, result and messages unchanged`);
      else if (it.state === 'error') fail('interaction', it.error);
      else if (it.after) {
        const b = (it.after.text || '').match(/.{0,30}(\bNaN\b|\bundefined\b|-?\bInfinity\b|\[object Object\]).{0,30}/);
        if (b && !i.bad) fail('badtext', `after input ${it.input} = ${it.value}: ${b[0]}`);
      }
    }
  } else skipped.push('form', 'result', 'badtext', 'interaction');

  await page.waitForTimeout(50);
  const js = sink.filter((e) => e.type === 'js');
  const net = sink.filter((e) => e.type === 'net');
  if (js.length) fail('js', [...new Set(js.map((e) => e.text))].slice(0, 3).join(' | '));
  if (net.length) fail('net', [...new Set(net.map((e) => e.text))].slice(0, 3).join(' | '));
  return { failures, skipped, info };
}

// ---------------------------------------------------------------- run
const t0 = Date.now();
console.log(`visual sweep: ${pages.length} pages x ${VIEWPORTS.length} viewports, concurrency ${CONC}, base ${BASE}`);
let browser = await chromium.launch();
const results = [];
if (SHOT_DIR) mkdirSync(SHOT_DIR, { recursive: true });
const shotName = (p, vw) => p.path.replace(/^\/|\/$/g, '').replace(/[^a-z0-9-]+/gi, '_') + `@${vw}.jpg`;
const RECYCLE = 40; // a fresh tab every 40 loads keeps the memory of a long run flat

for (const vw of VIEWPORTS) {
  const ctxOptions = { viewport: { width: vw, height: vw < 700 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: vw < 700, hasTouch: vw < 700, locale: 'en-US', timezoneId: 'UTC' };
  let ctx = await browser.newContext(ctxOptions);
  // A crashed browser (memory pressure on a shared machine) is relaunched once per crash.
  let relaunching = null;
  const ensureCtx = async () => {
    if (browser.isConnected()) return;
    relaunching ||= (async () => { browser = await chromium.launch(); ctx = await browser.newContext(ctxOptions); })().finally(() => { relaunching = null; });
    await relaunching;
  };
  const queue = [...pages];
  let done = 0;
  await Promise.all(Array.from({ length: CONC }, async () => {
    const sink = [];
    let page = null; let uses = 0;
    const fresh = async () => {
      if (page) await page.close().catch(() => {});
      await ensureCtx();
      page = await ctx.newPage();
      uses = 0;
      page.on('pageerror', (e) => sink.push({ type: 'js', text: 'pageerror: ' + String(e.message).split('\n')[0].slice(0, 200) }));
      page.on('console', (m) => { if (m.type() === 'error') sink.push({ type: 'js', text: 'console: ' + m.text().slice(0, 200) }); });
      page.on('requestfailed', (r) => { if (r.url().startsWith(ORIGIN) && !/ERR_ABORTED/.test(r.failure()?.errorText || '')) sink.push({ type: 'net', text: `failed ${r.url().slice(ORIGIN.length, ORIGIN.length + 120)} ${r.failure()?.errorText || ''}` }); });
      page.on('response', (r) => { if (r.url().startsWith(ORIGIN) && r.status() >= 400 && r.request().resourceType() !== 'document') sink.push({ type: 'net', text: `${r.status()} ${r.url().slice(ORIGIN.length, ORIGIN.length + 120)}` }); });
    };
    // A crashed tab is not a verdict on the page: it is reported, and the retry runs in a new tab.
    const safeCheck = async (p) => {
      if (!page || page.isClosed() || ++uses > RECYCLE) await fresh();
      try { return await check(page, p, vw, sink); } catch (e) {
        await fresh().catch(() => {});
        return { failures: [{ check: 'js', detail: 'browser: ' + String(e.message).split('\n')[0].slice(0, 200) }], skipped: [], info: {} };
      }
    };
    while (queue.length) {
      const p = queue.shift();
      let r = await safeCheck(p);
      let retried = false;
      // One retry for a failing load: a timing hiccup under load is not a defect.
      let firstFailures;
      if (r.failures.length) { retried = true; firstFailures = r.failures; const r2 = await safeCheck(p); if (r2.failures.length <= r.failures.length) r = r2; }
      const failures = []; const allowed = [];
      for (const f of r.failures) { const a = allowedBy(known, p, vw, f.check); if (a) allowed.push({ ...f, reason: a.reason }); else failures.push(f); }
      let shot = '';
      if (failures.length && SHOT_DIR) { shot = join(SHOT_DIR, shotName(p, vw)); await page.screenshot({ path: shot, fullPage: true, type: 'jpeg', quality: 50 }).catch(() => { shot = ''; }); }
      results.push({ path: p.path, lang: p.lang, slug: p.slug, enSlug: p.enSlug, kind: p.kind, status: p.status, id: p.id, viewport: vw, ok: !failures.length, failures, allowed, skipped: r.skipped, retried, ...(retried && !r.failures.length ? { flaky: firstFailures } : {}), screenshot: shot ? shot.slice(root.length + 1) : '', ...r.info });
      if (++done % 100 === 0) console.log(`  ${vw}px ${done}/${pages.length} (${Math.round((Date.now() - t0) / 1000)} s, ${results.filter((x) => !x.ok).length} failing)`);
    }
    if (page) await page.close().catch(() => {});
  }));
  await ctx.close().catch(() => {});
}
await browser.close().catch(() => {});
if (server) server.close();

const seconds = Math.round((Date.now() - t0) / 1000);
results.sort((a, b) => a.path.localeCompare(b.path) || a.viewport - b.viewport);
const summary = summarize(results);
const meta = { base: server ? `${DIR.slice(root.length + 1)} (served locally)` : BASE, viewports: VIEWPORTS, seconds };
mkdirSync(dirname(JSON_OUT), { recursive: true });
mkdirSync(dirname(MD_OUT), { recursive: true });
writeFileSync(JSON_OUT, JSON.stringify({ generatedAt: new Date().toISOString(), ...meta, checks: CHECKS, allowKnown: known.length, summary: { ...summary, failures: undefined }, results }, null, 1) + '\n');
writeFileSync(MD_OUT, markdown(summary, meta) + '\n');
console.log(`done in ${seconds} s: ${summary.runs} page loads, ${summary.failed} failing (${summary.failingPages} pages). JSON ${JSON_OUT.slice(root.length + 1)}, summary ${MD_OUT.slice(root.length + 1)}`);
for (const [c, n] of Object.entries(summary.byCheck)) if (n.fail || n.allowed) console.log(`  ${c}: ${n.fail} failing, ${n.allowed} accepted`);
process.exit(summary.failed ? 1 : 0);
