import test from 'node:test';
import assert from 'node:assert/strict';
import { copyStore, r2KeyPath, blobKey } from '../scripts/cf-migrate/blob-to-r2.mjs';

function fakes({ blobs, r2 = new Map(), failPut = false }) {
  const calls = [];
  const fetchImpl = async (input, init = {}) => {
    const url = new URL(String(input));
    const method = init.method || 'GET';
    calls.push(`${method} ${url.host}${url.pathname}`);
    if (url.host === 'blob.vercel-storage.com' && url.pathname === '/') {
      return Response.json({ blobs: blobs.map(({ body, ...b }) => b), hasMore: false });
    }
    if (url.host.endsWith('blob.vercel-storage.com')) {
      assert.match(init.headers.authorization, /^Bearer /);
      const b = blobs.find((x) => x.url === String(input));
      return new Response(b.body, { headers: { 'content-type': b.contentType } });
    }
    const key = decodeURIComponent(url.pathname.split('/objects/')[1]);
    if (method === 'PUT') {
      if (failPut) return new Response('no', { status: 500 });
      r2.set(key, Buffer.from(init.body));
      return Response.json({ success: true });
    }
    if (method === 'DELETE') throw new Error('the tool must never delete');
    return r2.has(key) ? new Response(r2.get(key)) : new Response('', { status: 404 });
  };
  return { fetchImpl, calls, r2 };
}

const B = (pathname, text, contentType = 'image/webp') => ({
  url: `https://abc.public.blob.vercel-storage.com/${pathname}`, pathname, size: Buffer.byteLength(text), contentType, body: text,
});

test('dry run writes nothing and counts what would be copied', async () => {
  const f = fakes({ blobs: [B('menus/a.webp', 'aaa'), B('menus/b c.webp', 'bbbb')] });
  const rep = await copyStore({ token: 't', bucket: 'b', fetchImpl: f.fetchImpl, apiBase: 'https://cf.test/client/v4' });
  assert.equal(rep.wouldCopy, 2);
  assert.equal(rep.copied, 0);
  assert.equal(f.r2.size, 0);
  assert.ok(!f.calls.some((c) => c.startsWith('PUT')));
  assert.equal(rep.ok, true);
});

test('apply copies, reads back and verifies; second run is idempotent', async () => {
  const f = fakes({ blobs: [B('docs/x.pdf', '%PDF-1', 'application/pdf'), B('menus/b c.webp', 'bbbb')] });
  const opts = { token: 't', bucket: 'b', apply: true, fetchImpl: f.fetchImpl, apiBase: 'https://cf.test/client/v4' };
  const rep = await copyStore(opts);
  assert.equal(rep.copied, 2);
  assert.equal(rep.ok, true);
  assert.equal(f.r2.get('menus/b c.webp').toString(), 'bbbb');
  const again = await copyStore(opts);
  assert.equal(again.identical, 2);
  assert.equal(again.copied, 0);
});

test('an existing different object is reported, not overwritten', async () => {
  const r2 = new Map([['k.txt', Buffer.from('other')]]);
  const f = fakes({ blobs: [B('k.txt', 'mine', 'text/plain')], r2 });
  const rep = await copyStore({ token: 't', bucket: 'b', apply: true, fetchImpl: f.fetchImpl, apiBase: 'https://cf.test/client/v4' });
  assert.equal(rep.differs, 1);
  assert.equal(rep.ok, false);
  assert.equal(r2.get('k.txt').toString(), 'other');
});

test('a failed upload fails the run without touching Blob', async () => {
  const f = fakes({ blobs: [B('a.txt', 'x', 'text/plain')], failPut: true });
  const rep = await copyStore({ token: 't', bucket: 'b', apply: true, fetchImpl: f.fetchImpl, apiBase: 'https://cf.test/client/v4' });
  assert.equal(rep.failed, 1);
  assert.equal(rep.ok, false);
  assert.ok(!f.calls.some((c) => c.startsWith('DELETE')));
});

test('keys keep slashes and encode the rest', () => {
  assert.equal(r2KeyPath('a b/c#d.png'), 'a%20b/c%23d.png');
  assert.equal(blobKey({ url: 'https://x.public.blob.vercel-storage.com/a%20b/c.png' }), 'a b/c.png');
});
