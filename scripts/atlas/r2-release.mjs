// Replace a reviewed list of Atlas objects in R2, and nothing else.
//
//   node scripts/atlas/r2-release.mjs --list FILE --commit SHA --base VERSION [--export DIR]
//        compares only: nothing is written unless one of these is given
//        --backup    copy the live objects to atlas/_backup/VERSION/
//        --apply     write the list, then the manifest (needs the backup)
//        --restore   put the backup back, under a new manifest version
//   node scripts/atlas/r2-release.mjs --list FILE --export DIR --refresh
//        rewrites the "after" column from an export; no network
//
// The list is a TSV: key, md5 of the live object, sha256 of the new one. Keys are as in the
// export (pages/... or sitemaps/...). Every step stops on a live object that is neither the
// "before" nor the "after" of the list, on a manifest other than VERSION, and on an export
// that was not made from SHA. No key is added or deleted. A run that stops half way can be
// started again, or undone with --restore.
//
// Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, except with --refresh.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export const BUCKET = 'livdar-atlas-data';
const MANIFEST = 'atlas/manifest.json';
const KEY = /^(?:pages\/[a-z]{2}\/(?:[A-Za-z0-9_-]+\/)+model\.json|sitemaps\/(?!index\.xml$)[A-Za-z0-9_-]+\.xml)$/;
const hash = (alg, s) => createHash(alg).update(s).digest('hex');
export const md5 = (s) => hash('md5', s);
export const sha256 = (s) => hash('sha256', s);
const live = (key) => 'atlas/' + key;
const backupKey = (version, key) => 'atlas/_backup/' + version + '/' + key;
const typeOf = (key) => (key.endsWith('.xml') ? 'application/xml; charset=utf-8' : 'application/json; charset=utf-8');

export function parseList(text) {
  const [head, ...lines] = text.trimEnd().split('\n');
  if (head !== 'key\tbefore_md5\tafter_sha256') throw new Error('list: unexpected header');
  const rows = lines.map((l) => { const [key, before, after, ...rest] = l.split('\t'); return { key, before, after, rest }; });
  for (const r of rows) {
    if (!KEY.test(r.key) || !/^[0-9a-f]{32}$/.test(r.before) || !/^[0-9a-f]{64}$/.test(r.after) || r.rest.length) throw new Error('list: bad row ' + r.key);
  }
  if (!rows.length || new Set(rows.map((r) => r.key)).size !== rows.length) throw new Error('list: empty or duplicate keys');
  return rows.map(({ rest, ...r }) => r);
}
export const formatList = (rows) => 'key\tbefore_md5\tafter_sha256\n' + rows.map((r) => [r.key, r.before, r.after].join('\t')).join('\n') + '\n';

/** The new bodies, read from the export and checked against the list and the commit. */
export function readBodies({ rows, dir, commit, read = (f) => readFileSync(f, 'utf8') }) {
  if (!/^[0-9a-f]{40}$/.test(commit || '')) throw new Error('a full commit is required');
  const made = JSON.parse(read(join(dir, 'manifest.json'))).sourceCommit;
  if (made !== commit) throw new Error('the export was made from ' + made + ', not ' + commit);
  return new Map(rows.map((r) => {
    const body = read(join(dir, r.key));
    if (sha256(body) !== r.after) throw new Error('the export differs from the list: ' + r.key);
    return [r.key, body];
  }));
}

/** Which listed objects are still to be written. Throws on anything unexpected in the bucket. */
export async function compare(store, { rows, bodies, base }) {
  const manifest = await store.get(MANIFEST);
  const version = JSON.parse(manifest).version;
  if (version !== base) throw new Error('the live manifest is ' + version + ', not ' + base);
  const etags = await store.etags(prefixes(rows));
  const todo = [];
  for (const r of rows) {
    const now = etags.get(live(r.key));
    if (!now) throw new Error('not live, and this release adds nothing: ' + r.key);
    if (now === md5(bodies.get(r.key))) continue;
    if (now !== r.before) throw new Error('the live object changed since the list was made: ' + r.key);
    todo.push(r);
  }
  return { manifest, todo, done: rows.length - todo.length };
}
const prefixes = (rows) => [...new Set(rows.map((r) => live(r.key).split('/').slice(0, r.key.startsWith('pages') ? 4 : 2).join('/') + '/'))];

// What a correction may never change: where the page lives and whether it may be indexed.
const identity = (body) => {
  const r = JSON.parse(body);
  return JSON.stringify([r.path, r.kind, r.locale, r.head?.canonical, r.head?.hreflang, r.head?.robots, r.head?.noindex, r.noindex, r.model?.noindex]);
};
const locs = (xml) => (xml.match(/<loc>[^<]*<\/loc>/g) || []).join('');
export function sameIdentity(key, before, after) {
  return key.endsWith('.xml') ? locs(before) === locs(after) : identity(before) === identity(after);
}

export async function backup(store, { rows, bodies, base }) {
  const { manifest, done } = await compare(store, { rows, bodies, base });
  const have = await store.etags([backupKey(base, '')]);
  const missing = rows.filter((r) => have.get(backupKey(base, r.key)) !== r.before);
  if (done && missing.length) throw new Error('part of the list is already written and the backup is incomplete');
  await store.each(missing, async (r) => {
    const body = await store.get(live(r.key));
    if (md5(body) !== r.before) throw new Error('the live object changed during the backup: ' + r.key);
    if (!sameIdentity(r.key, body, bodies.get(r.key))) throw new Error('address, language versions or indexing would change: ' + r.key);
    await store.put(backupKey(base, r.key), body, typeOf(r.key));
  });
  await store.put(backupKey(base, 'manifest.json'), manifest, typeOf(MANIFEST));
  await requireBackup(store, { rows, base, manifest });
  return { copied: missing.length };
}

async function requireBackup(store, { rows, base, manifest }) {
  const have = await store.etags([backupKey(base, '')]);
  for (const r of rows) if (have.get(backupKey(base, r.key)) !== r.before) throw new Error('no exact backup of ' + r.key);
  if (manifest && have.get(backupKey(base, 'manifest.json')) !== md5(manifest)) throw new Error('no exact backup of the manifest');
}

const stamp = (now) => now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
// The manifest goes last: its version is part of the edge cache key, so this is the switch.
async function switchManifest(store, { from, next }) {
  const body = JSON.stringify(next);
  const versionKey = 'atlas/manifests/' + next.version + '.json';
  if ((await store.etags(['atlas/manifests/'])).has(versionKey)) throw new Error('manifest version already used');
  await store.put(versionKey, body, typeOf(MANIFEST));
  if (await store.get(MANIFEST) !== from) throw new Error('another release changed the manifest');
  await store.put(MANIFEST, body, typeOf(MANIFEST));
  if (await store.get(MANIFEST) !== body) throw new Error('the manifest was not stored as written');
  return next.version;
}

export async function apply(store, { rows, bodies, base, commit, now = new Date() }) {
  const { manifest, todo } = await compare(store, { rows, bodies, base });
  await requireBackup(store, { rows, base, manifest });
  await store.each(todo, (r) => store.put(live(r.key), bodies.get(r.key), typeOf(r.key)));
  const after = await compare(store, { rows, bodies, base });
  if (after.todo.length) throw new Error(after.todo.length + ' objects were not stored as written');
  const old = JSON.parse(manifest);
  const next = { ...old, version: stamp(now), createdAt: now.toISOString(), maintenance: { sourceCommit: commit, baseVersion: base, objects: rows.length, kind: 'reviewed-list' } };
  return { written: todo.length, version: await switchManifest(store, { from: manifest, next }) };
}

/** Put the backup of `base` back. Works after a finished release and after one that stopped. */
export async function restore(store, { rows, bodies, base, now = new Date() }) {
  const manifest = await store.get(MANIFEST);
  const current = JSON.parse(manifest);
  const ours = current.version === base || (current.maintenance?.kind === 'reviewed-list' && current.maintenance.baseVersion === base);
  if (!ours) throw new Error('a later release is live (' + current.version + '), restore by hand');
  await requireBackup(store, { rows, base });
  const old = await store.get(backupKey(base, 'manifest.json'));
  if (JSON.parse(old).version !== base) throw new Error('the backup manifest is not ' + base);
  const etags = await store.etags(prefixes(rows));
  const todo = rows.filter((r) => etags.get(live(r.key)) !== r.before);
  for (const r of todo) if (etags.get(live(r.key)) !== md5(bodies.get(r.key))) throw new Error('changed by something else: ' + r.key);
  await store.each(todo, async (r) => store.put(live(r.key), await store.get(backupKey(base, r.key)), typeOf(r.key)));
  const check = await store.etags(prefixes(rows));
  for (const r of rows) if (check.get(live(r.key)) !== r.before) throw new Error('not restored: ' + r.key);
  const next = { ...JSON.parse(old), version: stamp(now), createdAt: now.toISOString() };
  return { restored: todo.length, version: await switchManifest(store, { from: manifest, next }) };
}

/** R2 through the Cloudflare API, which allows 1,200 requests in five minutes per account user. */
export function cloudflareStore({ token, account, fetch = globalThis.fetch, perSecond = 3.5, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  if (!token || !account) throw new Error('CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are required');
  const root = 'https://api.cloudflare.com/client/v4/accounts/' + account + '/r2/buckets/' + BUCKET + '/objects';
  let slot = 0;
  async function call(url, init = {}) {
    for (let attempt = 0; ; attempt++) {
      const at = Math.max(Date.now(), slot); slot = at + 1000 / perSecond;
      await sleep(at - Date.now());
      let res = null;
      try { res = await fetch(url, { ...init, headers: { authorization: 'Bearer ' + token, ...init.headers }, signal: AbortSignal.timeout(30_000) }); } catch { /* retried below */ }
      if (res?.ok) return res;
      const again = !res || res.status === 429 || res.status >= 500;
      // The response body is not printed: it can echo the request.
      if (!again || attempt === 4) throw new Error('R2 API ' + (init.method || 'GET') + ' failed: ' + (res ? 'HTTP ' + res.status : 'no answer'));
      await sleep((Number(res?.headers.get('retry-after')) || 2 ** attempt) * 1000);
    }
  }
  const objectUrl = (key) => root + '/' + encodeURIComponent(key);
  return {
    get: async (key) => (await call(objectUrl(key))).text(),
    put: async (key, body, type) => { await call(objectUrl(key), { method: 'PUT', body, headers: { 'content-type': type } }); },
    async etags(list) {
      const out = new Map();
      for (const prefix of list) {
        let cursor = '';
        do {
          const page = await (await call(root + '?' + new URLSearchParams({ prefix, per_page: '1000', ...(cursor && { cursor }) }))).json();
          if (!page.success) throw new Error('R2 API listing failed');
          for (const o of page.result) out.set(o.key, o.etag);
          cursor = page.result_info?.is_truncated ? page.result_info.cursor : '';
          if (page.result_info?.is_truncated && !cursor) throw new Error('R2 API listing is incomplete');
        } while (cursor);
      }
      return out;
    },
    async each(items, fn, lanes = 6) {
      const queue = [...items]; let failed = false;
      await Promise.all(Array.from({ length: lanes }, async () => {
        while (queue.length && !failed) try { await fn(queue.shift()); } catch (e) { failed = true; throw e; }
      }));
    },
  };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
  const modes = ['backup', 'apply', 'restore', 'refresh'].filter((m) => process.argv.includes('--' + m));
  const known = new Set(['list', 'commit', 'base', 'export', 'backup', 'apply', 'restore', 'refresh']);
  const unknown = process.argv.slice(2).filter((a) => a.startsWith('--') && !known.has(a.slice(2)));
  if (modes.length > 1 || unknown.length || !arg('list')) throw new Error('one mode at a time, a --list, and no unknown options: ' + unknown.join(' '));
  const dir = arg('export') || '.atlas-cloudflare-export';
  let rows = parseList(readFileSync(arg('list'), 'utf8'));
  if (modes[0] === 'refresh') {
    rows = rows.map((r) => ({ ...r, after: sha256(readFileSync(join(dir, r.key), 'utf8')) }));
    writeFileSync(arg('list'), formatList(rows));
    console.log(JSON.stringify({ mode: 'refresh', objects: rows.length }));
  } else {
    const o = { rows, commit: arg('commit'), base: arg('base') };
    if (!/^\d{8}T\d{6}Z$/.test(o.base || '')) throw new Error('--base must be a manifest version');
    o.bodies = readBodies({ rows, dir, commit: o.commit });
    const store = cloudflareStore({ token: process.env.CLOUDFLARE_API_TOKEN, account: process.env.CLOUDFLARE_ACCOUNT_ID });
    const run = { backup, apply, restore }[modes[0]];
    const result = run ? await run(store, o) : await compare(store, o).then((c) => ({ toWrite: c.todo.length, alreadyWritten: c.done }));
    console.log(JSON.stringify({ mode: modes[0] || 'compare', base: o.base, objects: rows.length, ...result }));
  }
}
