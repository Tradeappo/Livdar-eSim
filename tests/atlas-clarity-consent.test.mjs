// Microsoft Clarity must load only after statistics consent, on the Next.js pages AND on
// the Atlas pages the Cloudflare Worker renders. Both print the same loader from
// lib/clarity-consent.js; these tests run that loader against a fake DOM and check that
// the Worker document prints exactly it (and nothing at all when no id is configured).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { clarityConsentLoader, scriptLiteral } from '../lib/clarity-consent.js';
import { CONSENT_COOKIE, CONSENT_VERSION, applyConsent } from '../lib/analytics.js';

const ROOT = new URL('../', import.meta.url);

/** Run the loader in a sandbox with a fake document; record every script insertion. */
function runLoader(id, cookie = '') {
  const inserted = [];
  const cookieWrites = [];
  const document = {
    get cookie() { return cookie; },
    set cookie(v) { cookieWrites.push(v); },
    createElement: (tag) => ({ tag }),
    getElementsByTagName: () => [{ parentNode: { insertBefore: (el) => inserted.push(el) } }],
  };
  const sandbox = { document, location: { hostname: 'livdar.com' }, setTimeout: (fn) => fn() };
  // `window` is the global, as in a browser: window.clarity and window.__livdarClarity
  // land on the sandbox object.
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(clarityConsentLoader(id), sandbox);
  const queued = () => ((sandbox.clarity && sandbox.clarity.q) || []).map((a) => Array.from(a));
  return { sandbox, inserted, cookieWrites, queued };
}

const consentCookie = (value) => CONSENT_COOKIE + '=' + encodeURIComponent(JSON.stringify(value));
const clarityScripts = (r) => r.inserted.filter((el) => el.tag === 'script' && /clarity\.ms/.test(el.src || ''));

test('an empty Clarity id prints nothing', () => {
  assert.equal(clarityConsentLoader(''), '');
  assert.equal(clarityConsentLoader(undefined), '');
});

test('no consent cookie: the loader requests no Clarity script', () => {
  const r = runLoader('abc123');
  assert.equal(clarityScripts(r).length, 0);
  assert.equal(typeof r.sandbox.__livdarClarity, 'function', 'the consent hook must be exposed');
});

test('statistics:false, a stale consent version or a malformed cookie: nothing loads', () => {
  for (const cookie of [
    consentCookie({ v: CONSENT_VERSION, statistics: false, marketing: true }),
    consentCookie({ v: CONSENT_VERSION + 1, statistics: true, marketing: true }),
    consentCookie({ v: CONSENT_VERSION - 1, statistics: true, marketing: true }),
    consentCookie({ statistics: true }),
    CONSENT_COOKIE + '=%7Bnot-json',
    'other=1; x' + CONSENT_COOKIE + '=' + encodeURIComponent(JSON.stringify({ v: CONSENT_VERSION, statistics: true })),
  ]) {
    assert.equal(clarityScripts(runLoader('abc123', cookie)).length, 0, 'loaded for cookie ' + cookie);
  }
});

test('stored statistics consent at the current version loads Clarity exactly once', () => {
  const r = runLoader('abc123', 'a=1; ' + consentCookie({ v: CONSENT_VERSION, statistics: true, marketing: false }));
  const s = clarityScripts(r);
  assert.equal(s.length, 1);
  assert.equal(s[0].src, 'https://www.clarity.ms/tag/abc123');
  // JSON round trip: the queued objects come from the vm realm.
  assert.deepEqual(JSON.parse(JSON.stringify(r.queued().find((a) => a[0] === 'consentv2'))),
    ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }]);
  r.sandbox.__livdarClarity({ statistics: true, marketing: false });
  assert.equal(clarityScripts(r).length, 1, 'a second grant must not insert a second tag');
});

test('only the boolean true counts as stored statistics consent (hand-edited cookies do not)', () => {
  for (const statistics of ['true', 1, 'yes', {}, [1]]) {
    const r = runLoader('abc123', consentCookie({ v: CONSENT_VERSION, statistics, marketing: true }));
    assert.equal(clarityScripts(r).length, 0, 'loaded for statistics=' + JSON.stringify(statistics));
  }
  const ok = runLoader('abc123', consentCookie({ v: CONSENT_VERSION, statistics: true, marketing: false }));
  assert.equal(clarityScripts(ok).length, 1, 'statistics:true must still load');
});

test('only the boolean true counts as consent through the hook; marketing must be true for ad_Storage', () => {
  for (const statistics of ['true', 1]) {
    const r = runLoader('abc123');
    r.sandbox.__livdarClarity({ statistics, marketing: true });
    assert.equal(clarityScripts(r).length, 0, 'hook loaded for statistics=' + JSON.stringify(statistics));
  }
  const r = runLoader('abc123');
  r.sandbox.__livdarClarity({ statistics: true, marketing: 'true' });
  assert.equal(clarityScripts(r).length, 1, 'statistics:true must load');
  const signals = r.queued().filter((a) => a[0] === 'consentv2').map((a) => JSON.parse(JSON.stringify(a[1])));
  assert.ok(signals.length > 0);
  assert.ok(signals.every((s) => s.ad_Storage === 'denied'), 'a string marketing value must not grant ad_Storage');
  const m = runLoader('abc123');
  m.sandbox.__livdarClarity({ statistics: true, marketing: true });
  assert.ok(m.queued().some((a) => a[0] === 'consentv2' && a[1].ad_Storage === 'granted'), 'marketing:true must grant ad_Storage');
});

test('grant through the consent hook loads; withdrawal stops, denies and purges cookies', () => {
  const r = runLoader('abc123');
  r.sandbox.__livdarClarity({ statistics: false, marketing: false });
  assert.equal(clarityScripts(r).length, 0, 'a refusal must not load Clarity');
  r.sandbox.__livdarClarity({ statistics: true, marketing: true });
  assert.equal(clarityScripts(r).length, 1);
  r.sandbox.__livdarClarity({ statistics: false, marketing: false });
  const q = r.queued();
  assert.ok(q.some((a) => a[0] === 'stop'), 'withdrawal must call clarity("stop")');
  assert.ok(q.some((a) => a[0] === 'consentv2' && a[1].analytics_Storage === 'denied'), 'withdrawal must send consentv2 denied');
  assert.ok(r.cookieWrites.some((w) => w.startsWith('_clck=; Max-Age=0')), 'withdrawal must purge Clarity cookies');
});

test('a page load without statistics consent purges Clarity cookies; with consent it does not', () => {
  const purged = (r) => r.cookieWrites.some((w) => w.startsWith('_clck=; Max-Age=0'));
  assert.ok(purged(runLoader('abc123')));
  assert.ok(purged(runLoader('abc123', consentCookie({ v: CONSENT_VERSION, statistics: false, marketing: false }))));
  assert.ok(!purged(runLoader('abc123', consentCookie({ v: CONSENT_VERSION, statistics: true, marketing: false }))));
});

test('an id with quotes or </script> cannot break out of the string or the script element', () => {
  const evil = 'x"</script><script>alert(1)</script>\'\u2028\u2029';
  const src = clarityConsentLoader(evil);
  assert.ok(!/<\/script/i.test(src), 'the loader contains a closing script tag');
  assert.ok(!src.includes('<'), 'the loader contains a raw <');
  assert.ok(!src.includes('\u2028') && !src.includes('\u2029'));
  assert.ok(src.includes('var id=' + scriptLiteral(evil) + ','));
  // And it still means the same string once parsed.
  const r = runLoader(evil, consentCookie({ v: CONSENT_VERSION, statistics: true }));
  assert.equal(clarityScripts(r)[0].src, 'https://www.clarity.ms/tag/' + evil);
});

test('applyConsent (used by the shared ConsentBanner, also the Atlas island) drives the hook', () => {
  const seen = [];
  const prev = globalThis.window;
  globalThis.window = { dataLayer: [], __livdarClarity: (c) => seen.push(c) };
  try {
    applyConsent({ statistics: true, marketing: false });
    applyConsent({ statistics: false, marketing: false });
  } finally {
    if (prev === undefined) delete globalThis.window; else globalThis.window = prev;
  }
  assert.deepEqual(seen.map((c) => c.statistics), [true, false]);
  // The Worker's consent island is the same component, wrapped by hand.
  const render = readFileSync(new URL('cloudflare/src/render.jsx', ROOT), 'utf8');
  assert.match(render, /island\('ConsentBanner', ConsentBanner\)/);
  const banner = readFileSync(new URL('components/ConsentBanner.jsx', ROOT), 'utf8');
  assert.match(banner, /applyConsent\(stored\)/);
  assert.match(banner, /applyConsent\(choice\)/);
});

test('the layout and the Worker print the one shared loader, not a raw Clarity tag', () => {
  for (const rel of ['app/[lang]/layout.jsx', 'cloudflare/src/render.jsx']) {
    const source = readFileSync(new URL(rel, ROOT), 'utf8');
    assert.match(source, /clarityConsentLoader\(/, rel + ' does not use lib/clarity-consent.js');
    assert.ok(!source.includes('clarity.ms/tag'), rel + ' carries its own Clarity tag');
  }
});

// The Worker document itself. Needs the harness from `node cloudflare/build.mjs` and an
// export from `node scripts/atlas/export-cloudflare.mjs`; rendered in a child process for
// the same reason as tests/atlas-cloudflare.test.mjs (react-dom keeps a handle open).
const EXPORT_DIR = new URL('.atlas-cloudflare-export/', ROOT);
const harness = new URL('cloudflare/dist/render.harness.mjs', ROOT);
const renderSkip = !existsSync(harness) ? 'run `node cloudflare/build.mjs` first'
  : !existsSync(new URL('manifest.json', EXPORT_DIR)) ? 'run `node scripts/atlas/export-cloudflare.mjs` first' : false;

test('Worker document: no Clarity id is byte-identical to no analytics option; an id prints only the gated loader', { skip: renderSkip }, () => {
  const out = join(tmpdir(), 'atlas-clarity-render.' + process.pid + '.json');
  const script = join(tmpdir(), 'atlas-clarity-render.' + process.pid + '.mjs');
  writeFileSync(script, `
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const [harness, dir, out] = process.argv.slice(2);
const { renderDocument } = await import(harness);
const manifest = JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8'));
const idx = JSON.parse(await readFile(join(dir, 'upload-index.json'), 'utf8'));
const path = Object.keys(idx.objects).find((k) => !k.startsWith('sitemap:') && idx.objects[k].kind === 'data');
const record = JSON.parse(await readFile(join(dir, 'pages' + path + 'model.json'), 'utf8'));
const r = (o) => renderDocument(record, { locales: manifest.locales, ...o });
await writeFile(out, JSON.stringify({
  plain: r({ noindex: false, gtmId: 'GTM-TEST' }),
  emptyClarity: r({ noindex: false, gtmId: 'GTM-TEST', clarityId: '' }),
  withClarity: r({ noindex: false, gtmId: 'GTM-TEST', clarityId: 'abc"</script>' }),
}));
process.exit(0);
`);
  try {
    execFileSync(process.execPath, [script, harness.pathname, EXPORT_DIR.pathname, out], { stdio: 'inherit' });
    const { plain, emptyClarity, withClarity } = JSON.parse(readFileSync(out, 'utf8'));
    assert.equal(emptyClarity, plain, 'an empty Clarity id changed the document');
    assert.ok(!/clarity/i.test(emptyClarity), 'an empty Clarity id still printed Clarity');
    assert.ok(emptyClarity.includes('googletagmanager.com/gtm.js'), 'the tag container must be unchanged');
    const m = withClarity.match(/<script id="livdar-clarity">([\s\S]*?)<\/script>/);
    assert.ok(m, 'no Clarity loader printed for a configured id');
    assert.equal(m[1], clarityConsentLoader('abc"</script>'));
    assert.ok(!/<script[^>]+src="https:\/\/www\.clarity\.ms/.test(withClarity), 'an unconditional Clarity tag is in the markup');
    assert.equal(withClarity.replace(m[0], ''), plain, 'a Clarity id changed more than the loader script');
  } finally {
    rmSync(out, { force: true });
    rmSync(script, { force: true });
  }
});
