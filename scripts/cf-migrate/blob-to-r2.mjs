#!/usr/bin/env node
// Copy every object of one Vercel Blob store into one Cloudflare R2 bucket and prove each copy.
//
// Safety:
//   - additive only: nothing is ever deleted or overwritten in Vercel Blob; in R2 an object that
//     already exists with the same size and SHA-256 is skipped, one that differs is reported and
//     left alone unless --overwrite;
//   - dry run by default (lists both sides, writes nothing); --apply performs the copy;
//   - credentials are read from environment variables NAMED on the command line (never passed as
//     arguments, never printed): the Blob read-write token of the store, and the Cloudflare API
//     token (or the session proxy, which injects it);
//   - every copied object is read back from R2 and compared (size and SHA-256) before it counts;
//   - the report holds pathnames, sizes and hashes only, never object contents.
// The R2 key is the Blob pathname, so code can map an existing Blob URL to its R2 object by
// taking the URL path. Content-Type and Cache-Control travel with the object; the original Blob
// URL is stored as custom metadata `blob-url` for audits.
//
// Writing to R2 needs the owner's approval (AGENTS.md: R2 writes). A 21 MB copy is inside the
// R2 free tier (10 GB-month storage, 1 M Class A operations per month).
//
// Usage:
//   node scripts/cf-migrate/blob-to-r2.mjs --blob-token-env BLOB_TOKEN --bucket NAME
//        [--account ID] [--prefix p/] [--list-api storage|vercel] [--only-keys file] [--apply] [--overwrite] [--json report.json]
// --list-api vercel: list through vercel.com/api/blob instead of blob.vercel-storage.com.
// --only-keys: a file with one pathname per line; every other object is left out of the run
// (for example the failures of an earlier run, so the rest is not downloaded again).
// R2 calls that hit the Cloudflare API rate limit (HTTP 429) or a 5xx are retried a bounded
// number of times with backoff (Retry-After when given); anything else fails at once.
// Exit codes: 0 everything present and identical in R2 (or dry run done), 1 differences or
// failures, 2 usage.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const BLOB_API = 'https://blob.vercel-storage.com';
// The same listing through vercel.com (the route the current SDK uses). Useful when a proxy
// injects another store's token for blob.vercel-storage.com: this host carries the token given.
const LIST_APIS = { storage: { url: BLOB_API, version: '11' }, vercel: { url: 'https://vercel.com/api/blob/', version: '13' } };
const DEFAULT_ACCOUNT = '6399a10eac8a470f6a2d98a589e767c4';

export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

// R2 REST object path: slashes stay literal, every other reserved character is encoded.
export const r2KeyPath = (key) => key.split('/').map(encodeURIComponent).join('/');

export function blobKey(blob) {
  if (blob.pathname) return blob.pathname;
  return decodeURIComponent(new URL(blob.url).pathname.replace(/^\//, ''));
}

export async function listBlobs({ token, prefix = '', listApi = 'storage', fetchImpl = fetch }) {
  const api = LIST_APIS[listApi];
  if (!api) throw new Error(`unknown list api ${listApi}`);
  const out = [];
  let cursor;
  do {
    const u = new URL(api.url);
    u.searchParams.set('limit', '1000');
    if (prefix) u.searchParams.set('prefix', prefix);
    if (cursor) u.searchParams.set('cursor', cursor);
    const r = await fetchImpl(u, { headers: { authorization: `Bearer ${token}`, 'x-api-version': api.version } });
    if (!r.ok) throw new Error(`blob list failed: HTTP ${r.status}`);
    const page = await r.json();
    out.push(...(page.blobs || []));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

async function readBlob(blob, token, fetchImpl) {
  const r = await fetchImpl(blob.downloadUrl || blob.url, { headers: { authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`blob read failed: HTTP ${r.status}`);
  return { body: Buffer.from(await r.arrayBuffer()), contentType: r.headers.get('content-type'), cacheControl: r.headers.get('cache-control') };
}

// Bounded retry for the Cloudflare API: 429 and 5xx only, at most `tries` attempts in all.
export function withRetry(fetchImpl, { tries = 6, baseMs = 2000, maxMs = 60000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  return async (input, init) => {
    for (let i = 1; ; i++) {
      const r = await fetchImpl(input, init);
      if ((r.status !== 429 && r.status < 500) || i >= tries) return r;
      const after = Number(r.headers.get('retry-after'));
      await sleep(Math.min(maxMs, after > 0 ? after * 1000 : baseMs * 2 ** (i - 1)));
    }
  };
}

function r2Client({ account, bucket, apiBase, fetchImpl: rawFetch, retry = {} }) {
  const fetchImpl = withRetry(rawFetch, retry);
  const base = `${apiBase.replace(/\/$/, '')}/accounts/${account}/r2/buckets/${encodeURIComponent(bucket)}/objects/`;
  const auth = { authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN || 'injected-by-proxy'}` };
  return {
    async get(key) {
      const r = await fetchImpl(base + r2KeyPath(key), { headers: auth });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`r2 get failed: HTTP ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    },
    async put(key, body, { contentType, cacheControl, blobUrl, sha }) {
      const headers = { ...auth, 'content-type': contentType || 'application/octet-stream', 'content-length': String(body.length) };
      if (cacheControl) headers['cache-control'] = cacheControl;
      if (blobUrl) headers['x-amz-meta-blob-url'] = blobUrl;
      if (sha) headers['x-amz-meta-blob-sha256'] = sha;
      const r = await fetchImpl(base + r2KeyPath(key), { method: 'PUT', headers, body });
      if (!r.ok) throw new Error(`r2 put failed: HTTP ${r.status}`);
    },
  };
}

export async function copyStore({ token, bucket, account = DEFAULT_ACCOUNT, prefix = '', listApi = 'storage', onlyKeys = null, apply = false, overwrite = false, apiBase = process.env.CLOUDFLARE_API_BASE_URL || 'https://api.cloudflare.com/client/v4', fetchImpl = fetch, retry = {}, log = () => {} }) {
  const r2 = r2Client({ account, bucket, apiBase, fetchImpl, retry });
  const listed = await listBlobs({ token, prefix, listApi, fetchImpl });
  const blobs = onlyKeys ? listed.filter((b) => onlyKeys.has(blobKey(b))) : listed;
  const report = { bucket, apply, objects: blobs.length, bytes: 0, copied: 0, identical: 0, wouldCopy: 0, differs: 0, failed: 0, items: [] };
  for (const blob of blobs) {
    const key = blobKey(blob);
    const item = { key, size: blob.size ?? null, contentType: blob.contentType ?? null, uploadedAt: blob.uploadedAt ?? null, status: '' };
    report.bytes += blob.size || 0;
    try {
      const src = await readBlob(blob, token, fetchImpl);
      if (blob.size != null && src.body.length !== blob.size) throw new Error(`downloaded ${src.body.length} bytes, listing says ${blob.size}`);
      item.size = src.body.length;
      item.contentType = src.contentType || item.contentType;
      item.sha256 = sha256(src.body);
      const existing = await r2.get(key);
      if (existing && sha256(existing) === item.sha256) { item.status = 'identical'; report.identical++; }
      else if (existing && !overwrite) { item.status = 'differs'; report.differs++; }
      else if (!apply) { item.status = existing ? 'would-overwrite' : 'would-copy'; report.wouldCopy++; }
      else {
        await r2.put(key, src.body, { contentType: src.contentType || blob.contentType, cacheControl: src.cacheControl, blobUrl: blob.url, sha: item.sha256 });
        const back = await r2.get(key);
        if (!back || back.length !== src.body.length || sha256(back) !== item.sha256) throw new Error('read-back mismatch');
        item.status = 'copied'; report.copied++;
      }
    } catch (e) {
      item.status = 'failed'; item.error = String(e.message || e).slice(0, 200); report.failed++;
    }
    report.items.push(item);
    log(`${item.status.padEnd(15)} ${item.size ?? '?'} ${key}`);
  }
  report.ok = report.failed === 0 && report.differs === 0 && (apply ? report.copied + report.identical === report.objects : true);
  return report;
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const argv = process.argv.slice(2);
  const arg = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : undefined);
  const tokenEnv = arg('--blob-token-env');
  const bucket = arg('--bucket');
  if (!tokenEnv || !bucket || !process.env[tokenEnv]) {
    console.error('usage: --blob-token-env VAR --bucket NAME [--account ID] [--prefix p/] [--list-api storage|vercel] [--only-keys file] [--apply] [--overwrite] [--json file]');
    process.exit(2);
  }
  const report = await copyStore({
    token: process.env[tokenEnv], bucket, account: arg('--account') || DEFAULT_ACCOUNT, prefix: arg('--prefix') || '',
    listApi: arg('--list-api') || 'storage',
    onlyKeys: arg('--only-keys') ? new Set(readFileSync(arg('--only-keys'), 'utf8').split('\n').map((l) => l.trim()).filter(Boolean)) : null,
    apply: argv.includes('--apply'), overwrite: argv.includes('--overwrite'), log: (l) => console.log(l),
  });
  const { items, ...summary } = report;
  console.log(JSON.stringify(summary));
  if (arg('--json')) writeFileSync(arg('--json'), JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}
