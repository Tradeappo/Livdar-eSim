#!/usr/bin/env node
// Browser parity QA for the LIVDAR Toolkit: the same pages and the same interactions on a
// REFERENCE (live livdar.com, served by Vercel) and a CANDIDATE (the Cloudflare artifact,
// served locally by scripts/finops/serve-static.mjs or on its staging Worker).
//
//   node tests/e2e/toolkit-parity.mjs --candidate http://127.0.0.1:8787 [--reference https://livdar.com] [--out dir]
//
// For each page and each viewport (desktop 1280x900, mobile 390x844):
//   - console errors, uncaught page errors, failed same-origin requests (candidate must have none
//     the reference does not have)
//   - the hydrated visible text of <main>
//   - an interaction script on every number/text input: a valid value, an invalid one, an empty one,
//     and the visible text after each (calculation results, validation messages, empty states)
//   - horizontal overflow on mobile
// Analytics, tag managers and ad scripts are blocked on both sides so QA never reports into
// production analytics. Exit code 1 when the candidate differs from the reference.
import { createRequire } from 'node:module';
// Playwright is not a project dependency (it would add ~100 MB to every Vercel install); use
// the one installed on the machine or runner (`npm i --no-save playwright` in CI).
const { chromium, devices } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));
import { writeFile, mkdir } from 'node:fs/promises';

const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const REF = arg('--reference', 'https://livdar.com');
const CAND = arg('--candidate', 'http://127.0.0.1:8787');
const OUT = arg('--out', null);
const { TOOL_SLUGS } = await import('../../lib/toolkit/registry.js');
const PATHS = ['/en/toolkit/', ...TOOL_SLUGS.map((s) => `/en/toolkit/${s}/`)];
const BLOCK = /googletagmanager|google-analytics|clarity\.ms|emrldtp|doubleclick|facebook|hotjar/;

async function run(base, path, viewport) {
  const browser = run.browser;
  const ctx = await browser.newContext(viewport === 'mobile' ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 900 } });
  await ctx.route('**/*', (r) => (BLOCK.test(r.request().url()) ? r.abort() : r.continue()));
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|net::/.test(m.text())) errors.push('console: ' + m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + String(e.message).slice(0, 200)));
  page.on('response', (r) => { const u = new URL(r.url()); if (u.origin === new URL(base).origin && r.status() >= 400) errors.push(`http ${r.status()} ${u.pathname}`); });
  const resp = await page.goto(base + path, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(600);
  const text = async () => (await page.locator('main').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
  const states = { initial: await text() };
  const inputs = page.locator('main input[type="number"], main input[type="text"], main input:not([type]), main input[inputmode]');
  const n = Math.min(await inputs.count(), 6);
  for (let i = 0; i < n; i++) {
    const el = inputs.nth(i);
    if (!(await el.isVisible().catch(() => false)) || !(await el.isEditable().catch(() => false))) continue;
    for (const [label, v] of [['valid', '7'], ['invalid', '-99999'], ['empty', '']]) {
      await el.fill(v).catch(() => {});
      await page.waitForTimeout(150);
      states[`input${i}:${label}`] = await text();
    }
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const hydrated = await page.evaluate(() => !!document.querySelector('main') && typeof window.__next_f !== 'undefined');
  await ctx.close();
  return { status: resp.status(), errors: [...new Set(errors)], states, inputs: n, overflow, hydrated };
}

run.browser = await chromium.launch();
const report = [];
let failures = 0;
for (const path of PATHS) {
  for (const vp of ['desktop', 'mobile']) {
    const [a, b] = await Promise.all([run(REF, path, vp), run(CAND, path, vp)]);
    const diffStates = Object.keys({ ...a.states, ...b.states }).filter((k) => a.states[k] !== b.states[k]);
    const newErrors = b.errors.filter((e) => !a.errors.includes(e));
    const ok = b.status === 200 && a.status === b.status && !diffStates.length && !newErrors.length && b.overflow <= a.overflow && b.hydrated;
    if (!ok) failures++;
    report.push({ path, viewport: vp, ok, refStatus: a.status, candStatus: b.status, interactionsChecked: Object.keys(b.states).length, diffStates, newErrors, refErrors: a.errors, overflow: { ref: a.overflow, cand: b.overflow }, hydrated: b.hydrated });
    console.log(`${ok ? 'PASS' : 'FAIL'} ${vp.padEnd(7)} ${path} states=${Object.keys(b.states).length}${diffStates.length ? ' diff=' + diffStates.join(',') : ''}${newErrors.length ? ' newErrors=' + newErrors.join(' | ') : ''}${b.overflow > a.overflow ? ' overflow=' + b.overflow : ''}`);
    for (const k of diffStates.slice(0, 2)) {
      const A = (a.states[k] || '').split(' '), B = (b.states[k] || '').split(' ');
      let i = 0; while (A[i] === B[i] && i < A.length) i++;
      console.log(`     ${k}: ref «${A.slice(Math.max(0, i - 3), i + 12).join(' ')}» cand «${B.slice(Math.max(0, i - 3), i + 12).join(' ')}»`);
    }
  }
}
await run.browser.close();
if (OUT) { await mkdir(OUT, { recursive: true }); await writeFile(OUT + '/toolkit-parity.json', JSON.stringify({ reference: REF, candidate: CAND, at: new Date().toISOString(), failures, report }, null, 2)); }
console.log(`${report.length - failures}/${report.length} page-viewport checks passed`);
process.exit(failures ? 1 : 0);
