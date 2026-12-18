// Tool-first UI audit of every Toolkit and engine tool page, in a real
// browser (Playwright, Chromium), at a phone and a desktop width.
//
// For each page it records: HTTP status, robots, whether the tool section is
// the first functional block after the H1 (no prose or section before it),
// where the first input starts on screen, whether a result is shown on load,
// horizontal overflow, console errors, and the position of the explanations
// (they must come after the tool in the document and start below it).
//
// Usage: node scripts/toolkit/ui-audit.mjs <baseUrl> <outDir> [--shots slug,slug]
// For a protected Vercel preview, set AUDIT_SHARE to the _vercel_share token: each
// browser context opens the share link once so Vercel sets its access cookie.
// Writes <outDir>/ui-audit.json and screenshots for the slugs listed.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TOOLS } from '../../lib/toolkit/registry.js';
import { LOCALIZED_PAGES, localizedPath } from '../../lib/tools-engine/i18n/index.js';

const [base = 'http://localhost:3000', outDir = 'reports/toolkit-ui-audit'] = process.argv.slice(2);
const shotsArg = process.argv.indexOf('--shots');
const SHOTS = new Set(shotsArg > 0 ? process.argv[shotsArg + 1].split(',') : []);
mkdirSync(outDir, { recursive: true });

const manifest = readFileSync(new URL('../../docs/seo-microtools/URL_MANIFEST.csv', import.meta.url), 'utf8').trim().split('\n').slice(1)
  .map((l) => l.split(',')).filter((c) => c[2] === 'tool').map((c) => ({ url: c[1], status: c[3] }));
const urls = [
  ...TOOLS.map((t) => ({ url: `/en/toolkit/${t.slug}/`, status: 'PUBLISHED' })),
  ...manifest,
  ...LOCALIZED_PAGES.map((p) => ({ url: localizedPath(p.lang, p.slug), status: 'LOCALIZED_PREVIEW' })),
];

const VIEWPORTS = { mobile: { width: 390, height: 844 }, desktop: { width: 1366, height: 900 } };
const browser = await chromium.launch();
const results = [];
for (const [vpName, viewport] of Object.entries(VIEWPORTS)) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  if (process.env.AUDIT_SHARE) {
    const p0 = await ctx.newPage();
    await p0.goto(`${base}/en/toolkit/?_vercel_share=${process.env.AUDIT_SHARE}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await p0.close();
  }
  for (const u of urls) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 200)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    let status = 0;
    try {
      const resp = await page.goto(base + u.url, { waitUntil: 'networkidle', timeout: 45000 });
      status = resp?.status() ?? 0;
      await page.waitForTimeout(300);
      const m = await page.evaluate(() => {
        const app = document.querySelector('.tk-app');
        const h1 = document.querySelector('h1');
        const firstField = app?.querySelector('input, select, textarea, button');
        const result = app?.querySelector('.tk-result, [class*="result"], [role="status"]');
        const folds = document.querySelector('.tk-folds, .tk-content, .tk-prose');
        const rect = (el) => (el ? el.getBoundingClientRect() : null);
        // Prose between the H1 and the tool: paragraphs or sections other than the intro line.
        let between = 0;
        if (h1 && app) {
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
          let started = false;
          for (let n = walker.currentNode; n; n = walker.nextNode()) {
            if (n === h1) { started = true; continue; }
            if (n === app) break;
            if (started && /^(P|SECTION|ARTICLE|H2|UL|OL)$/.test(n.tagName) && !n.classList.contains('tk-intro') && !h1.parentElement.contains(n)) between += (n.innerText || '').length;
          }
        }
        // A stat value that wraps onto a second line (a number broken in two).
        const wrapped = [...document.querySelectorAll('.tk-stat-value')].filter((el) => {
          const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.2;
          return el.getBoundingClientRect().height > lh * 1.5 && !/\s/.test(el.innerText.trim());
        }).map((el) => el.innerText.trim());
        const robots = document.querySelector('meta[name="robots"]')?.content || '';
        return {
          robots, lang: document.documentElement.lang, h1: h1?.innerText?.slice(0, 80),
          hasApp: !!app, firstFieldTop: Math.round(rect(firstField)?.top ?? -1), appTop: Math.round(rect(app)?.top ?? -1),
          resultShown: !!result && (result.innerText || '').trim().length > 0,
          proseBeforeToolChars: between,
          contentAfterTool: !!(folds && app && (app.compareDocumentPosition(folds) & Node.DOCUMENT_POSITION_FOLLOWING)),
          wrappedValues: wrapped,
          overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
          viewportH: window.innerHeight,
        };
      });
      const slug = u.url.split('/').filter(Boolean).pop();
      if (SHOTS.has(slug)) await page.screenshot({ path: join(outDir, `${slug}-${vpName}.png`), fullPage: false });
      results.push({ viewport: vpName, ...u, http: status, ...m, errors });
    } catch (e) {
      results.push({ viewport: vpName, ...u, http: status, failed: String(e.message).slice(0, 200), errors });
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close();

const issues = (r) => [
  r.failed && 'load_failed', r.http !== 200 && `http_${r.http}`, !r.hasApp && 'no_tool_section',
  r.proseBeforeToolChars > 0 && 'prose_before_tool', r.firstFieldTop < 0 && 'no_input',
  r.firstFieldTop > r.viewportH && 'first_input_below_fold', !r.resultShown && 'no_result_on_load',
  r.hasApp && !r.contentAfterTool && 'content_not_after_tool', r.overflowX && 'horizontal_overflow',
  r.errors?.length && 'console_errors', r.wrappedValues?.length && 'value_broken_across_lines',
  r.status !== 'PUBLISHED' && r.status !== 'APPROVED' && !/noindex/.test(r.robots || '') && 'preview_not_noindex',
].filter(Boolean);
for (const r of results) r.issues = issues(r);
const summary = {
  base, date: new Date().toISOString(), pages: urls.length, checks: results.length,
  pass: results.filter((r) => !r.issues.length).length,
  byIssue: results.flatMap((r) => r.issues).reduce((a, k) => ({ ...a, [k]: (a[k] || 0) + 1 }), {}),
  firstInputTop: Object.fromEntries(Object.keys(VIEWPORTS).map((v) => {
    const tops = results.filter((r) => r.viewport === v && r.firstFieldTop >= 0).map((r) => r.firstFieldTop).sort((a, b) => a - b);
    return [v, { min: tops[0], median: tops[Math.floor(tops.length / 2)], max: tops[tops.length - 1] }];
  })),
};
writeFileSync(join(outDir, 'ui-audit.json'), JSON.stringify({ summary, results }, null, 1) + '\n');
console.log(JSON.stringify(summary, null, 1));
for (const r of results.filter((r) => r.issues.length)) console.log(r.viewport, r.url, r.issues.join(' '), r.errors?.[0] || '');
