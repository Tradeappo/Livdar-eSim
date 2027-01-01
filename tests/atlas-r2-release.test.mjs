import test from 'node:test';
import assert from 'node:assert/strict';
import { parseList, formatList, readBodies, compare, backup, apply, restore, cloudflareStore, md5, sha256 } from '../scripts/atlas/r2-release.mjs';

const BASE = '20261229T103106Z';
const COMMIT = 'a'.repeat(40);
const page = (slug, text, extra = {}) => JSON.stringify({ path: '/en/weather/' + slug + '/', kind: 'data', locale: 'en', head: { title: text, canonical: 'https://livdar.com/en/weather/' + slug + '/' }, model: { h1: slug }, ...extra });
const map = (date) => '<url><loc>https://livdar.com/en/weather/a/</loc><lastmod>' + date + '</lastmod></url>';

function setup({ failPutAt = Infinity } = {}) {
  const A = 'pages/en/weather/a/model.json', B = 'pages/en/weather/b/model.json', S = 'sitemaps/x-en.xml';
  const before = { [A]: page('a', 'old'), [B]: page('b', 'old'), [S]: map('2026') };
  const bodies = new Map([[A, page('a', 'new')], [B, page('b', 'new')], [S, map('2027')]]);
  const objects = new Map(Object.entries(before).map(([k, v]) => ['atlas/' + k, v]));
  objects.set('atlas/pages/en/weather/c/model.json', page('c', 'untouched'));
  objects.set('atlas/manifest.json', JSON.stringify({ version: BASE, counts: { total: 3 } }));
  const first = new Map(objects); let puts = 0;
  const store = {
    writes: [], limit: failPutAt,
    get: async (k) => { if (!objects.has(k)) throw new Error('missing ' + k); return objects.get(k); },
    put: async (k, v) => { if (++puts > store.limit) throw new Error('network'); store.writes.push(k); objects.set(k, v); },
    etags: async (ps) => new Map([...objects].filter(([k]) => ps.some((p) => k.startsWith(p))).map(([k, v]) => [k, md5(v)])),
    each: async (items, fn) => { for (const i of items) await fn(i); },
  };
  const rows = Object.keys(before).map((key) => ({ key, before: md5(before[key]), after: sha256(bodies.get(key)) }));
  return { store, objects, first, o: { rows, bodies, base: BASE, commit: COMMIT }, A, B, S };
}
const livePart = (m) => [...m].filter(([k]) => /^atlas\/(pages|sitemaps)\//.test(k));

test('the list: round trip, and no key outside pages and sitemaps', () => {
  const { o } = setup();
  assert.deepEqual(parseList(formatList(o.rows)), o.rows);
  for (const key of ['manifest.json', '../pages/en/a/model.json', 'pages/en/../x/model.json', '_backup/x', 'sitemaps/index.xml']) assert.throws(() => parseList(formatList([{ ...o.rows[0], key }])), /bad row/, key);
  assert.throws(() => parseList(formatList([o.rows[0], o.rows[0]])), /duplicate/);
});

test('the export must come from the named commit and match the list', () => {
  const { o } = setup();
  const files = (commit, change) => (f) => (f.endsWith('manifest.json') ? JSON.stringify({ sourceCommit: commit }) : o.bodies.get(f.slice(2)) + (change || ''));
  assert.equal(readBodies({ rows: o.rows, dir: 'd', commit: COMMIT, read: files(COMMIT) }).size, 3);
  assert.throws(() => readBodies({ rows: o.rows, dir: 'd', commit: COMMIT, read: files(COMMIT + '-dirty') }), /made from/);
  assert.throws(() => readBodies({ rows: o.rows, dir: 'd', commit: COMMIT, read: files(COMMIT, ' ') }), /differs from the list/);
});

test('comparing writes nothing and stops on a changed object, a missing one, or another manifest', async () => {
  const s = setup();
  assert.equal((await compare(s.store, s.o)).todo.length, 3);
  assert.deepEqual(s.store.writes, []);
  await assert.rejects(compare(s.store, { ...s.o, base: '20270101T000000Z' }), /live manifest is/);
  s.objects.set('atlas/' + s.A, page('a', 'someone else'));
  await assert.rejects(compare(s.store, s.o), /changed since/);
  s.objects.delete('atlas/' + s.A);
  await assert.rejects(compare(s.store, s.o), /adds nothing/);
});

test('no write without an exact backup', async () => {
  const s = setup();
  await assert.rejects(apply(s.store, s.o), /no exact backup/);
  await backup(s.store, s.o);
  s.objects.set('atlas/_backup/' + BASE + '/' + s.B, 'damaged');
  s.store.writes.length = 0;
  await assert.rejects(apply(s.store, s.o), /no exact backup/);
  assert.deepEqual(s.store.writes, []);
});

test('apply writes the list and then the manifest; restore brings back every byte under a new version', async () => {
  const s = setup();
  await backup(s.store, s.o);
  assert.deepEqual(livePart(s.objects), livePart(s.first));
  s.store.writes.length = 0;
  const r = await apply(s.store, { ...s.o, now: new Date('2027-01-02T18:00:00Z') });
  assert.equal(r.version, '20270102T180000Z');
  assert.deepEqual(s.store.writes.slice(0, 3).sort(), s.o.rows.map((x) => 'atlas/' + x.key).sort());
  assert.deepEqual(s.store.writes.slice(3), ['atlas/manifests/20270102T180000Z.json', 'atlas/manifest.json']);
  for (const [k, v] of s.o.bodies) assert.equal(s.objects.get('atlas/' + k), v);
  assert.equal(s.objects.get('atlas/pages/en/weather/c/model.json'), page('c', 'untouched'));
  const back = await restore(s.store, { ...s.o, now: new Date('2027-01-02T19:00:00Z') });
  assert.equal(back.restored, 3);
  assert.deepEqual(livePart(s.objects), livePart(s.first));
  const m = JSON.parse(s.objects.get('atlas/manifest.json'));
  assert.equal(m.version, '20270102T190000Z'); assert.equal(m.maintenance, undefined);
});

test('a run that stops half way leaves the manifest, and can be finished or undone', async () => {
  for (const finish of [apply, restore]) {
    const s = setup();
    await backup(s.store, s.o);
    s.store.limit = 5; // four backup writes, then one page
    await assert.rejects(apply(s.store, s.o), /network/);
    assert.equal(JSON.parse(s.objects.get('atlas/manifest.json')).version, BASE);
    s.store.limit = Infinity;
    await finish(s.store, s.o);
    if (finish === restore) assert.deepEqual(livePart(s.objects), livePart(s.first));
    else for (const [k, v] of s.o.bodies) assert.equal(s.objects.get('atlas/' + k), v);
  }
});

test('the backup step refuses a page whose address or indexing would change', async () => {
  for (const changed of [page('a', 'new', { noindex: true }), page('z', 'new')]) {
    const s = setup();
    s.o.bodies.set(s.A, changed);
    await assert.rejects(backup(s.store, s.o), /would change/);
  }
});

test('restore refuses when a later release is live', async () => {
  const s = setup();
  await backup(s.store, s.o); await apply(s.store, s.o);
  s.objects.set('atlas/manifest.json', JSON.stringify({ version: '20270105T000000Z' }));
  await assert.rejects(restore(s.store, s.o), /later release/);
});

test('the API client follows pages of a listing, retries a busy answer, and hides error bodies', async () => {
  const seen = []; let busy = 1;
  const fetch = async (url, init) => {
    seen.push([init.method || 'GET', url]);
    if (busy-- > 0) return new Response('', { status: 429 });
    const c = new URL(url).searchParams.get('cursor');
    return Response.json({ success: true, result: [{ key: c ? 'k2' : 'k1', etag: 'e' }], result_info: c ? { is_truncated: false } : { is_truncated: true, cursor: 'n' } });
  };
  const store = cloudflareStore({ token: 't', account: 'a', fetch, sleep: async () => {} });
  assert.deepEqual([...(await store.etags(['atlas/'])).keys()], ['k1', 'k2']);
  assert.equal(seen.length, 3);
  const bad = cloudflareStore({ token: 't', account: 'a', sleep: async () => {}, fetch: async () => new Response('secret', { status: 403 }) });
  await assert.rejects(bad.get('k'), (e) => /HTTP 403/.test(e.message) && !/secret/.test(e.message));
});
