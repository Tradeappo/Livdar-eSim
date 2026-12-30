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
    assert.ok(c.limits.cpu_ms > 0 && c.limits.cpu_ms <= 300, 'a CPU cap is always set');
    assert.equal(c.vars.LIVDAR_DEPLOY_ENV, 'production', 'runtime build kind is stated, not left unset');
    assert.equal(c.routes, undefined, 'production routes are never generated');
    assert.equal(c.triggers, undefined, 'crons go to the shared dispatcher');
    assert.equal(c.env.staging.vars.LIVDAR_DEPLOY_ENV, 'staging');
    assert.equal(c.workers_dev, false, 'production is not published on workers.dev');
    assert.equal(c.env.staging.workers_dev, true);
  }
  assert.equal(wranglerConfig({ name: 'x', target: 'opennext-worker' }).assets.binding, 'ASSETS');
  assert.equal(wranglerConfig({ name: 'x', target: 'workers-static-assets' }).assets.not_found_handling, 'single-page-application');
  const on = wranglerConfig({ name: 'x', target: 'opennext-worker' });
  assert.equal(on.find_additional_modules, true);
  assert.deepEqual(on.rules[0].globs, ['data/**/*']);
  assert.equal(wranglerConfig({ name: 'x', target: 'workers-static-assets' }).limits.cpu_ms, 50);
});

test('parity: entity spellings of the same character are not a difference', async () => {
  const { decodeEntities } = await import('../scripts/cf-migrate/parity.mjs');
  assert.equal(decodeEntities('l&#39;an'), decodeEntities('l&#x27;an'));
  assert.equal(decodeEntities('a &amp; b'), 'a & b');
  const a = extract('<title>L&#39;an</title>');
  const b = extract('<title>L&#x27;an</title>');
  assert.equal(a.title, b.title);
});

test('bundle-runtime-files: only routes that render on request carry their traced data', async () => {
  const m = await import('../scripts/cf-migrate/bundle-runtime-files.mjs');
  const manifest = {
    routes: { '/en/esim': {}, '/robots.txt': {} },
    dynamicRoutes: { '/[lang]/weather/[[...path]]': { fallback: false }, '/[lang]/cities/[[...path]]': { fallback: null } },
  };
  assert.equal(m.rendersAtRuntime('/[lang]/weather/[[...path]]', manifest), false);
  assert.equal(m.rendersAtRuntime('/[lang]/cities/[[...path]]', manifest), true);
  assert.equal(m.rendersAtRuntime('/robots.txt', manifest), false);
  assert.equal(m.rendersAtRuntime('/api/runtime', manifest), true);
  assert.equal(m.routeKeyFromNft('/p/.next/server/app', '/p/.next/server/app/[lang]/cities/[[...path]]/page.js.nft.json'), '/[lang]/cities/[[...path]]');

  const root = mkdtempSync(join(tmpdir(), 'cfrt-'));
  try {
    const app = join(root, '.next', 'server', 'app');
    for (const d of ['[lang]/cities/[[...path]]', '[lang]/weather/[[...path]]']) mkdirSync(join(app, d), { recursive: true });
    mkdirSync(join(root, 'data'), { recursive: true });
    writeFileSync(join(root, 'data', 'small.json'), '{}');
    writeFileSync(join(root, 'data', 'huge.json'), 'x'.repeat(1000));
    writeFileSync(join(root, '.next', 'prerender-manifest.json'), JSON.stringify(manifest));
    const nft = (files) => JSON.stringify({ version: 1, files });
    writeFileSync(join(app, '[lang]/cities/[[...path]]/page.js.nft.json'), nft(['../../../../../../data/small.json', '../../../../../../node_modules/x/index.js', '../../../../chunks/1.js']));
    writeFileSync(join(app, '[lang]/weather/[[...path]]/page.js.nft.json'), nft(['../../../../../../data/huge.json']));
    const p = m.plan({ projectRoot: root });
    assert.deepEqual([...p.files.keys()], ['data/small.json'], 'prebuilt routes, node_modules and .next are left out');
    assert.deepEqual(p.runtime, ['/[lang]/cities/[[...path]]']);
  } finally { rmSync(root, { recursive: true, force: true }); }

  assert.ok(m.globCovers(['data/**/*'], 'data/atlas/cohorts/by-group/languages.json'));
  assert.ok(!m.globCovers(['data/**/*'], 'lib/toolkit/data/x.json'));
  const cfg = JSON.parse(m.stripJsonc('{\n // c\n "rules": [{ "type": "Data", "globs": ["data/**/*"] }], /* b */ "vars": {"A": "1"},\n "env": {"staging": {"vars": {}}},\n}'));
  assert.deepEqual(cfg.rules[0].globs, ['data/**/*'], 'comment markers inside strings survive');
  assert.deepEqual(m.missingVars(cfg, ['A']), ['staging: A']);
});

test('secrets providers: Neon names derived from two URIs, owner list deduplicated, no relay', async () => {
  const s = await import('../scripts/cf-migrate/secrets.mjs');
  assert.equal(s.relay, undefined, 'no route reads Vercel write-only values');
  const pooled = 'postgresql://app_owner:p%40ss@ep-x-pooler.eu.aws.neon.tech/shop?sslmode=require&channel_binding=require';
  const direct = 'postgresql://app_owner:p%40ss@ep-x.eu.aws.neon.tech/shop?sslmode=require&channel_binding=require';
  const d = s.neonDerived(pooled, direct);
  assert.equal(d.get('DATABASE_URL'), pooled);
  assert.equal(d.get('POSTGRES_URL_NON_POOLING'), direct);
  assert.equal(d.get('PGPASSWORD'), 'p@ss');
  assert.equal(d.get('PGHOST_UNPOOLED'), 'ep-x.eu.aws.neon.tech');
  assert.equal(d.get('PGDATABASE'), 'shop');
  assert.ok(!d.get('POSTGRES_URL_NO_SSL').includes('sslmode'));
  assert.ok(d.get('POSTGRES_PRISMA_URL').includes('pgbouncer=true'));
  const inv = {
    a: [{ key: 'STRIPE_SECRET_KEY', type: 'sensitive', target: 'production', branch: '' }, { key: 'DATABASE_URL', type: 'sensitive', target: 'production', branch: '' }, { key: 'GTM', type: 'plain', target: 'production', branch: '' }],
    b: [{ key: 'STRIPE_SECRET_KEY', type: 'sensitive', target: 'production', branch: '' }, { key: 'DATABASE_URL', type: 'sensitive', target: 'production', branch: '' }],
  };
  const o = s.ownerList(inv, new Set(['a']));
  assert.equal(o.names, 2);
  assert.deepEqual(o.groups.Stripe, [{ name: 'STRIPE_SECRET_KEY', projects: ['a', 'b'] }]);
  assert.deepEqual(o.groups['Neon / Postgres'], [{ name: 'DATABASE_URL', projects: ['b'] }]);
  const sup = new Map([['STRIPE_SECRET_KEY', 'shared'], ['b:STRIPE_SECRET_KEY', 'own']]);
  assert.equal(s.suppliedValue(sup, 'a', 'wa', 'STRIPE_SECRET_KEY'), 'shared');
  assert.equal(s.suppliedValue(sup, 'b', 'wb', 'STRIPE_SECRET_KEY'), 'own');
  assert.equal(s.providerOf('DOCUMENT_SIGNING_SECRET'), 'Internal (keep the current value)');
  const pre = s.neonDerived(pooled, direct, 'DATABASE_');
  assert.equal(pre.get('DATABASE_PGHOST'), 'ep-x-pooler.eu.aws.neon.tech');
  assert.equal(pre.get('DATABASE_POSTGRES_URL_NON_POOLING'), direct);
  assert.equal(s.providerOf('DATABASE_POSTGRES_PRISMA_URL'), 'Neon / Postgres');
  assert.equal(s.ownerList({ z: [{ key: 'CRON_SECRET', type: 'sensitive', target: 'production', branch: '' }] }).names, 0);
});

test('secrets dedup: shared values are grouped without exposing them', async () => {
  const s = await import('../scripts/cf-migrate/secrets.mjs');
  const g = s.sharedValueGroups([
    { project: 'a', name: 'STRIPE_SECRET_KEY', value: 'k1' },
    { project: 'b', name: 'STRIPE_SECRET_KEY', value: 'k1' },
    { project: 'b', name: 'RESEND_API_KEY', value: 'k2' },
    { project: 'c', name: 'EMPTY', value: '' },
    { project: 'd', name: 'EMPTY', value: '' },
  ]);
  assert.deepEqual(g, [['a:STRIPE_SECRET_KEY', 'b:STRIPE_SECRET_KEY']]);
  assert.ok(!JSON.stringify(g).includes('k1'));
  const p = s.planFromInventory({
    x: [{ key: 'A', type: 'sensitive', target: 'production', branch: '' }, { key: 'VERCEL_URL', type: 'plain', target: 'production', branch: '' }, { key: 'B', type: 'encrypted', target: 'preview', branch: '' }],
    y: [{ key: 'A', type: 'encrypted', target: 'preview+production', branch: '' }],
  });
  assert.equal(p.total, 2);
  assert.equal(p.writeOnly, 1);
  assert.deepEqual(p.sharedNames, [{ name: 'A', projects: 2 }]);
});

test('db-move: encrypted backup round trip, tamper and wrong passphrase refused, states compared', async () => {
  const { encryptFile, decryptFile, sha256File, compareStates, checkPassphrase } = await import('../scripts/cf-migrate/db-move.mjs');
  const { readFileSync, statSync } = await import('node:fs');
  const dir = mkdtempSync(join(tmpdir(), 'dbmove-test-'));
  try {
    const plain = join(dir, 'db.dump');
    const data = Buffer.alloc(300_000).map((_, i) => (i * 31) & 0xff);
    writeFileSync(plain, data);
    const pass = 'correct horse battery staple 42';
    await encryptFile(plain, join(dir, 'db.dump.enc'), pass);
    const enc = readFileSync(join(dir, 'db.dump.enc'));
    assert.equal(enc.subarray(0, 5).toString(), 'LVDB1');
    assert.equal(enc.includes(data.subarray(1000, 1064)), false, 'ciphertext does not contain the plaintext');
    assert.equal(statSync(join(dir, 'db.dump.enc')).mode & 0o777, 0o600);
    await decryptFile(join(dir, 'db.dump.enc'), join(dir, 'out'), pass);
    assert.deepEqual(readFileSync(join(dir, 'out')), data);
    assert.equal(await sha256File(join(dir, 'out')), await sha256File(plain));
    await assert.rejects(decryptFile(join(dir, 'db.dump.enc'), join(dir, 'bad'), 'a different passphrase here'), /wrong passphrase or the file was altered/);
    const tampered = Buffer.from(enc); tampered[5000] ^= 1;
    writeFileSync(join(dir, 'tampered.enc'), tampered);
    await assert.rejects(decryptFile(join(dir, 'tampered.enc'), join(dir, 'bad2'), pass), /altered/);
    assert.throws(() => checkPassphrase('short'), /20 characters/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
  const a = { schema: 'x', extensions: 'pgcrypto', sequences: ['public.s=5'], sums: { 'public.t': { rows: 2, sum: 'h' } } };
  assert.deepEqual(compareStates(a, structuredClone(a)), []);
  assert.deepEqual(compareStates(a, { ...a, sums: { 'public.t': { rows: 2, sum: 'z' } } }), ['table public.t: same row count, different content']);
  assert.deepEqual(compareStates(a, { ...a, sequences: ['public.s=4'] }), ['1 sequence values']);
});

test('secrets regeneration: only allowed internal names, CRON_SECRET kept in step with the dispatcher', async () => {
  const s = await import('../scripts/cf-migrate/secrets.mjs');
  const r = s.resolveRegeneration(['CRON_SECRET', 'ADMIN_SESSION_SECRET', 'STRIPE_SECRET_KEY', 'JWT_SECRET'], ['CRON_SECRET', 'ADMIN_SESSION_SECRET', 'JWT_SECRET']);
  assert.deepEqual(r.regenerate, ['CRON_SECRET', 'ADMIN_SESSION_SECRET']);
  assert.deepEqual(r.missing, ['STRIPE_SECRET_KEY', 'JWT_SECRET'], 'a name outside REGENERABLE is never regenerated, even if listed');
  assert.deepEqual(s.resolveRegeneration(['CRON_SECRET'], []).missing, ['CRON_SECRET'], 'regeneration is opt-in per project');
  const kept = s.resolveRegeneration(['CRON_SECRET', 'ADMIN_SESSION_SECRET'], ['CRON_SECRET', 'ADMIN_SESSION_SECRET'], new Set(['CRON_SECRET', 'ADMIN_SESSION_SECRET']), true);
  assert.deepEqual(kept.keep, ['CRON_SECRET', 'ADMIN_SESSION_SECRET'], 'a second run keeps the values already on the Worker');
  const resync = s.resolveRegeneration(['CRON_SECRET'], ['CRON_SECRET'], new Set(['CRON_SECRET']), false);
  assert.deepEqual(resync.regenerate, ['CRON_SECRET'], 'a dispatcher without the mirror gets a fresh pair');
  const owner = s.resolveRegeneration(['STRIPE_SECRET_KEY', 'RESEND_API_KEY'], [], new Set(['STRIPE_SECRET_KEY']));
  assert.deepEqual(owner.keep, ['STRIPE_SECRET_KEY'], 'a value the owner entered on the Worker counts as present');
  assert.deepEqual(owner.missing, ['RESEND_API_KEY']);
  assert.equal(s.mirrorName('shop-app'), 'CRON_SECRET_SHOP_APP');
  assert.ok(s.isBuildPublic('NEXT_PUBLIC_SITE_URL') && !s.isBuildPublic('STRIPE_SECRET_KEY'));
  assert.match(s.PLACEHOLDER, /status: 503/);
  assert.match(s.PLACEHOLDER, /noindex/);
});
