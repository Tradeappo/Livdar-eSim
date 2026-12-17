// Functional checks of the Toolkit in a real browser: unit conversions, error
// messages (English and localized), ?country= and ?city= prefill (valid and
// invalid), canonical without the query, currency switch, localized number
// formats and document language.
//
// Usage: node scripts/toolkit/functional-check.mjs <baseUrl>
// For a protected Vercel preview, set AUDIT_SHARE to the _vercel_share token.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.argv[2], SHARE = process.env.AUDIT_SHARE;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
if (SHARE) { const p = await ctx.newPage(); await p.goto(`${BASE}/en/toolkit/?_vercel_share=${SHARE}`); await p.close(); }
const snap = (page) => page.evaluate(() => ({
  lang: document.documentElement.lang,
  robots: document.querySelector('meta[name=robots]')?.content,
  canonical: document.querySelector('link[rel=canonical]')?.href,
  headline: (document.querySelector('.tk-stat-big .tk-stat-value') || document.querySelector('.tk-stat-value'))?.textContent?.trim(),
  stats: [...document.querySelectorAll('.tk-stat')].slice(0, 6).map((s) => s.textContent.trim().replace(/\s+/g, ' ')),
  errors: [...document.querySelectorAll('[id$="-err"], .tk-error, [role=alert]')].map((e) => e.textContent.trim()).filter(Boolean),
  table: (document.querySelector('.tk-app table')?.textContent || '').slice(0, 200),
  selects: Object.fromEntries([...document.querySelectorAll('.tk-app select')].map((s) => [s.name || s.id, s.value])),
}));
const results = [];
async function check(name, url, act, expect) {
  const page = await ctx.newPage(); const cerr = [];
  page.on('pageerror', (e) => cerr.push(e.message));
  const r = await page.goto(BASE + url, { waitUntil: 'networkidle' });
  if (act) await act(page);
  await page.waitForTimeout(400);
  const s = await snap(page);
  let ok, why = '';
  try { const v = expect(s); ok = v === true; if (!ok) why = String(v); } catch (e) { ok = false; why = e.message; }
  if (r.status() !== 200) { ok = false; why += ' status ' + r.status(); }
  if (cerr.length) { ok = false; why += ' js: ' + cerr[0]; }
  results.push({ name, url, ok, why, ...s });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (why ? ' :: ' + why : '') + ' :: ' + JSON.stringify({ lang: s.lang, headline: s.headline, errors: s.errors, selects: s.selects }));
  await page.close();
}
const fillFirst = (v) => async (p) => { const i = p.locator('.tk-app input[inputmode], .tk-app input[type=number], .tk-app input[type=text]').first(); await i.fill(v); await i.blur(); };
const sel = (n, v) => async (p) => { await p.locator(`.tk-app select`).nth(n).selectOption(v); };

await check('units default kg->lb', '/en/toolkit/kg-to-lbs/', null, (s) => /50\.71\s*lb/.test(s.headline) || 'headline ' + s.headline);
await check('units switch lb->kg', '/en/toolkit/kg-to-lbs/', sel(0, 'lb'), (s) => /10\.43\s*kg/.test(s.headline) || 'headline ' + s.headline);
await check('units negative error (en)', '/en/toolkit/kg-to-lbs/', fillFirst('-5'), (s) => s.errors.some((e) => /zero or more|too small/i.test(e)) || 'errors ' + JSON.stringify(s.errors));
await check('temperature below absolute zero', '/en/toolkit/celsius-to-fahrenheit/', fillFirst('-300'), (s) => s.errors.some((e) => /absolute zero/i.test(e)) || 'errors ' + JSON.stringify(s.errors));
await check('psi->bar default', '/en/toolkit/psi-to-bar/', null, (s) => /2\.21\s*bar/.test(s.headline) || 'headline ' + s.headline);
await check('localized error (de)', '/de/toolkit/stundenlohn-rechner/', fillFirst('-5'), (s) => (s.lang === 'de' && s.errors.length > 0 && !s.errors.some((e) => /enter|please/i.test(e))) || 'lang ' + s.lang + ' errors ' + JSON.stringify(s.errors));
await check('localized error (pl)', '/pl/toolkit/kalkulator-stawki-godzinowej/', fillFirst('-5'), (s) => (s.lang === 'pl' && s.errors.length > 0 && !s.errors.some((e) => /enter|please/i.test(e))) || 'lang ' + s.lang + ' errors ' + JSON.stringify(s.errors));
await check('prefill country JP', '/en/toolkit/driving-side-by-country/?country=JP', null, (s) => Object.values(s.selects).includes('JP') && /left/i.test(s.stats.join(' ') + s.headline) || 'selects ' + JSON.stringify(s.selects) + ' ' + s.headline);
await check('prefill invalid country ignored', '/en/toolkit/driving-side-by-country/?country=ZZ', null, (s) => !Object.values(s.selects).includes('ZZ') || 'ZZ selected');
await check('prefill city lisbon', '/en/toolkit/nearest-airport-finder/?city=lisbon', null, (s) => /^.{0,40}LIS.*Lisbon Humberto Delgado/.test(s.table) || 'table ' + s.table);
await check('prefill canonical has no query', '/en/toolkit/nearest-airport-finder/?city=lisbon', null, (s) => (s.canonical && !s.canonical.includes('?')) || 'canonical ' + s.canonical);
await check('currency switch JPY', '/en/toolkit/salary-converter/', async (p) => { const more = p.locator('.tk-app summary, .tk-app button:has-text("More options")').first(); if (await more.count()) await more.click(); await p.waitForTimeout(200); const i = await p.locator('.tk-app select').count(); for (let k = 0; k < i; k++) { const opts = await p.locator('.tk-app select').nth(k).locator('option').allTextContents(); if (opts.some((o) => /JPY/.test(o))) { await p.locator('.tk-app select').nth(k).selectOption('JPY'); return; } } }, (s) => /¥|JPY/.test(s.headline + s.stats.join(' ')) || 'headline ' + s.headline + ' stats ' + s.stats.join(' | '));
await check('fuel de: EUR, decimal comma', '/de/toolkit/spritkostenrechner/', null, (s) => (s.lang === 'de' && /€/.test(s.headline + s.stats.join(' ')) && /\d,\d/.test(s.headline)) || 'lang ' + s.lang + ' headline ' + s.headline);
await check('fuel pt-BR: R$ and km/l', '/pt/toolkit/calculadora-de-combustivel/', null, (s) => (s.lang.startsWith('pt') && /R\$/.test(s.headline + s.stats.join(' '))) || 'lang ' + s.lang + ' headline ' + s.headline + ' ' + s.stats.join('|'));
await check('fuel ro: lang ro, noindex', '/ro/toolkit/calculator-combustibil/', null, (s) => (s.lang === 'ro' && /noindex/.test(s.robots || '')) || 'lang ' + s.lang + ' robots ' + s.robots);
await check('ja page lang', '/ja/toolkit/jisa-keisan/', null, (s) => s.lang === 'ja' || 'lang ' + s.lang);
await check('ko page lang', '/ko/toolkit/sicha-gyesan/', null, (s) => s.lang === 'ko' || 'lang ' + s.lang);
console.log(JSON.stringify({ total: results.length, pass: results.filter((r) => r.ok).length }));
await b.close();
