import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ui } from '../lib/content/ui.js';

// The eSIM product is retired: no plans are sold. A destination page with zero plans
// must not render plan slots, a "Select this plan" button or a "View plans" heading
// next to the notice that nothing is sold. Those elements implied a purchase.

const LOCALES = ['en', 'de', 'ro'];
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

// The removed slot titles (no longer in ui.js), kept here so they cannot come back.
const SLOT_TITLE = { en: 'Plan slot', de: 'Tarifplatz', ro: 'Loc de plan' };

test('destination page renders the "View plans" heading only when plans exist', () => {
  const src = read('app/[lang]/[...slug]/page.jsx');
  const all = src.split('<h2>{t.viewPlans}</h2>').length - 1;
  const gated = src.split('{plans.length ? <h2>{t.viewPlans}</h2> : null}').length - 1;
  assert.equal(gated, 1, 'the View plans heading is not gated on plans.length');
  assert.equal(all, gated, 'an ungated View plans heading remains on the destination page');
  // The client payload must not ship the plan/CTA strings either when nothing is sold.
  assert.ok(
    src.includes('strings={plans.length ? t : { notConnectedTitle: t.notConnectedTitle, notConnectedBody: t.notConnectedBody }}'),
    'PlanShop still receives every ui string when there are no plans'
  );
  assert.ok(!/<PlanShop[^>]*strings=\{t\}/.test(src), 'PlanShop still receives the full ui strings');
});

test('destination page renders the check_availability CTA only when plans exist', () => {
  const src = read('app/[lang]/[...slug]/page.jsx');
  // The Cta has no href there: it was a no-op primary button implying a purchase.
  const ctas = src.split('event="check_availability"').length - 1;
  assert.equal(ctas, 1, 'expected exactly one check_availability CTA in the destination template');
  const block = src.slice(src.indexOf('<p>{t.notConnectedTitle}</p>'), src.indexOf('event="check_availability"'));
  assert.ok(block.length > 0, 'retired notice no longer precedes the availability CTA');
  assert.match(block, /\{plans\.length \? \(\s*<Cta\s+label=\{t\.checkAvailability\}\s*$/, 'check_availability CTA is not gated on plans.length');
  assert.ok(!/<Cta[^>]*label=\{t\.checkAvailability\}[^>]*href=/.test(src), 'availability CTA unexpectedly gained an href');
  // The notice itself stays on the retired page.
  assert.equal(src.split('<p>{t.notConnectedTitle}</p>').length - 1, 1, 'retired notice lost from the inline CTA block');
});

test('PlanShop unavailable branch has no plan slots and no select button (source)', () => {
  const src = read('components/PlanShop.jsx');
  const branch = src.slice(src.lastIndexOf('data-stage="unavailable"'));
  assert.ok(branch.length > 0 && src.includes('data-stage="unavailable"'), 'unavailable state missing');
  for (const bad of ['<button', 'onSelect', 'selectPlan', 'plan-card', 'planSlot', 'valueNotSet', 'PLAN_FIELDS']) {
    assert.ok(!branch.includes(bad), 'unavailable state still renders ' + bad);
  }
  assert.ok(branch.includes('strings.notConnectedTitle') && branch.includes('strings.notConnectedBody'), 'retired notice lost');
});

test('slot strings are gone from ui.js in every locale', () => {
  for (const l of LOCALES) {
    const t = ui(l);
    for (const key of ['planSlotTitle', 'planSlotAria', 'planSlotNote']) assert.equal(t[key], undefined, l + ' still defines ' + key);
  }
});

// Server-render the zero-plan state when the dev dependencies are installed (local
// runs and any CI step after `npm ci`). The source checks above always run.
let renderPlanShop = null;
try {
  const req = createRequire(ROOT + 'package.json');
  const esbuild = req('esbuild');
  const out = esbuild.buildSync({
    stdin: {
      contents: "export { default as PlanShop } from './components/PlanShop.jsx';",
      resolveDir: ROOT,
      loader: 'jsx',
    },
    bundle: true,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    packages: 'external',
    loader: { '.jsx': 'jsx' },
    write: false,
    logLevel: 'silent',
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, req);
  const { renderToStaticMarkup } = req('react-dom/server');
  const { createElement } = req('react');
  renderPlanShop = (props) => renderToStaticMarkup(createElement(mod.exports.PlanShop, props));
} catch (err) {
  renderPlanShop = null;
  console.log('# PlanShop render check skipped (dev dependencies not installed): ' + err.message);
}

test('zero-plan PlanShop server HTML has no plan slot, select button or View plans', { skip: !renderPlanShop && 'dev dependencies not installed' }, () => {
  for (const l of LOCALES) {
    const t = ui(l);
    const html = renderPlanShop({ plans: [], strings: t, locale: l, destination: 'japan', region: 'asia', connected: false });
    assert.match(html, /data-stage="unavailable"/, l + ' did not render the unavailable state');
    assert.ok(html.includes(t.notConnectedBody.replace(/'/g, '&#x27;')) || html.includes(t.notConnectedBody), l + ' lost the retired notice');
    for (const bad of [t.selectPlan, t.viewPlans, SLOT_TITLE[l], t.valueNotSet]) {
      assert.ok(!html.includes(bad), l + ' zero-plan HTML still contains "' + bad + '"');
    }
    assert.ok(!/<button/.test(html), l + ' zero-plan HTML still renders a button');
    assert.ok(!/plan-card|plan-skeleton/.test(html), l + ' zero-plan HTML still renders a plan card');
  }
});

test('PlanShop with real plans still renders them with a select button', { skip: !renderPlanShop && 'dev dependencies not installed' }, () => {
  const t = ui('en');
  const plans = [{ id: 'p1', title: 'Plan one', data: '1 GB', validity: '7 days', hotspot: 'yes', network: 'A' }];
  const html = renderPlanShop({ plans, strings: t, locale: 'en', destination: 'japan', region: 'asia', connected: true });
  assert.match(html, /data-stage="browse"/);
  assert.ok(html.includes('Plan one') && html.includes(t.selectPlan), 'plan list path regressed');
});
