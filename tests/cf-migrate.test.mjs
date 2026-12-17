import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanProject, verdict } from '../scripts/cf-migrate/scan.mjs';
import { classify, parseValuesFile } from '../scripts/cf-migrate/sync-env.mjs';
import { extract, compare } from '../scripts/cf-migrate/parity.mjs';

test('scan: a Next.js app with puppeteer, Stripe sync webhooks and Vercel crons', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cfscan-'));
  try {
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ dependencies: { next: '15.5.29', 'puppeteer-core': '25', stripe: '19', '@vercel/blob': '2' } }));
    writeFileSync(join(dir, 'next.config.ts'), 'export default {}');
    writeFileSync(join(dir, 'vercel.json'), JSON.stringify({ crons: [{ path: '/api/cron/a', schedule: '0 8 * * *' }] }));
    mkdirSync(join(dir, 'app/api/webhooks'), { recursive: true });
    writeFileSync(join(dir, 'app/api/webhooks/route.ts'), "const e = stripe.webhooks.constructEvent(b, s, process.env.STRIPE_WEBHOOK_SECRET);\nexport const maxDuration = 60;");
    const r = scanProject(dir);
    assert.equal(r.verdict.target, 'opennext-worker');
    assert.equal(r.verdict.plan, 'paid-required');
    assert.deepEqual(r.verdict.blockers, ['puppeteer-core']);
    assert.ok(r.findings.some((f) => f.key === 'stripe-sync-webhook'));
    assert.ok(r.findings.some((f) => f.key === 'vercel-crons'));
    assert.deepEqual(r.envNames, ['STRIPE_WEBHOOK_SECRET']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('verdict: static export and SPA targets fit the Free plan', () => {
  assert.equal(verdict([{ framework: 'next' }], { output: 'export' }, []).plan, 'free');
  assert.equal(verdict([{ framework: 'create-react-app' }], null, []).plan, 'free');
  assert.equal(verdict([{ framework: 'create-react-app' }, { framework: 'express' }], null, []).plan, 'free-possible');
});

test('sync-env: write-only values are never treated as copyable; branch values are ignored', () => {
  const envs = [
    { key: 'A', type: 'encrypted', target: ['production'], id: '1' },
    { key: 'B', type: 'sensitive', target: ['production'], id: '2' },
    { key: 'C', type: 'plain', target: ['preview'], id: '3' },
    { key: 'D', type: 'encrypted', target: ['production'], gitBranch: 'x', id: '4' },
    { key: 'VERCEL_URL', type: 'plain', target: ['production'], id: '5' },
  ];
  const { readable, writeOnly } = classify(envs);
  assert.deepEqual(readable.map((e) => e.key), ['A']);
  assert.deepEqual(writeOnly.map((e) => e.key), ['B']);
  const v = parseValuesFile('B="x y"\n# c\nexport E=1\nbad line');
  assert.equal(v.get('B'), 'x y');
  assert.equal(v.get('E'), '1');
  assert.equal(v.size, 2);
});

test('parity: hosts may differ, SEO fields may not; staging must be noindex', () => {
  const html = (host, robots) => `<html><head><title>T</title><meta name="description" content="D"><link rel="canonical" href="${host}/en/x/"><link rel="alternate" hreflang="ro" href="${host}/ro/x/">${robots ? `<meta name="robots" content="${robots}">` : ''}</head><body><h1>H</h1></body></html>`;
  const ref = { status: 200, type: 'text/html', ...extract(html('https://a.example'), {}, 'https://a.example') };
  const same = { status: 200, type: 'text/html', ...extract(html('https://b.example', 'noindex'), {}, 'https://b.example') };
  assert.deepEqual(compare(ref, same, { expectNoindex: true }), []);
  const indexed = { ...same, robots: null };
  assert.deepEqual(compare(ref, indexed, { expectNoindex: true }).map((d) => d.field), ['robots']);
  assert.deepEqual(compare(ref, { ...same, canonical: '/en/y/' }, { expectNoindex: true }).map((d) => d.field), ['canonical']);
});

test('scaffold: FinOps defaults are present in every generated config', async () => {
  const { wranglerConfig } = await import('../scripts/cf-migrate/scaffold.mjs');
  for (const target of ['opennext-worker', 'workers-static-assets', 'static-assets-plus-api-worker']) {
    const c = wranglerConfig({ name: 'x', target });
    assert.equal(c.preview_urls, false);
    assert.ok(c.limits.cpu_ms <= 50);
    assert.equal(c.routes, undefined, 'production routes are never generated');
    assert.equal(c.triggers, undefined, 'crons go to the shared dispatcher');
    assert.equal(c.env.staging.vars.LIVDAR_DEPLOY_ENV, 'staging');
  }
  assert.equal(wranglerConfig({ name: 'x', target: 'opennext-worker' }).assets.binding, 'ASSETS');
  assert.equal(wranglerConfig({ name: 'x', target: 'workers-static-assets' }).assets.not_found_handling, 'single-page-application');
});
