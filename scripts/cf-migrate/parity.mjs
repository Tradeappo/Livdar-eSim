#!/usr/bin/env node
// Parity check between a reference deployment (the current production origin) and a
// candidate (a Cloudflare staging Worker or a local `wrangler dev`). It compares what
// search engines and users depend on, not byte equality: status, redirect target,
// canonical, hreflang set, robots directives, title, description, h1, JSON-LD blocks and
// content type. Third-party script injection and build ids are ignored.
//
// Usage:
//   node scripts/cf-migrate/parity.mjs --ref https://origin.example --cand http://127.0.0.1:8799 \
//     [--paths paths.txt] [--sitemap-sample 40] [--expect-noindex] [--json out.json]
//     [--max-p95 ms] [--max-p95-vs-ref factor]   performance gate, exit 1 when exceeded
// --expect-noindex: the candidate is a staging build, so it must carry noindex while the
//   reference does not; that difference is then checked instead of reported.
// Exit codes: 0 parity, 1 differences, 2 the check could not run.

import { readFileSync, writeFileSync } from 'node:fs';

const arg = (name, def = null) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : def;
};
const flag = (name) => process.argv.includes(name);

const first = (re, html) => {
  const m = html.match(re);
  return m ? m[1].trim().replace(/\s+/g, ' ') : null;
};

// Absolute URLs are compared by path so the reference and candidate hosts can differ.
const pathOf = (u, host) => {
  if (!u) return u;
  try { const x = new URL(u, host); return x.pathname + x.search; } catch { return u; }
};

// Two renderers may encode the same character differently (&#39; and &#x27; are
// both an apostrophe), so text fields are compared after decoding.
export function decodeEntities(s) {
  if (s == null) return s;
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return named[e.toLowerCase()] ?? m;
  });
}

export function extract(html, headers = {}, base = 'http://x') {
  const robotsMeta = first(/<meta[^>]+name=["']robots["'][^>]*content=["']([^"']+)/i, html);
  const hreflang = [...html.matchAll(/<link[^>]+rel=["']alternate["'][^>]*>/gi)]
    .map((m) => {
      const lang = (m[0].match(/hreflang=["']([^"']+)/i) || [])[1];
      const href = (m[0].match(/href=["']([^"']+)/i) || [])[1];
      return lang ? `${lang}=${pathOf(href, base)}` : null;
    })
    .filter(Boolean)
    .sort();
  const jsonLd = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].length;
  return {
    title: decodeEntities(first(/<title[^>]*>([\s\S]*?)<\/title>/i, html)),
    description: decodeEntities(first(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)/i, html)),
    canonical: pathOf(first(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)/i, html), base),
    robots: [robotsMeta, headers['x-robots-tag'] || null].filter(Boolean).join(' | ') || null,
    hreflang: hreflang.join(' '),
    h1: decodeEntities(first(/<h1[^>]*>([\s\S]*?)<\/h1>/i, html)?.replace(/<[^>]+>/g, '') ?? null),
    jsonLd,
  };
}

async function probe(base, path) {
  const t0 = performance.now();
  const res = await fetch(new URL(path, base), { redirect: 'manual', headers: { 'user-agent': 'livdar-parity-check/1.0', 'accept-language': 'en' } });
  const ms = Math.round(performance.now() - t0);
  const headers = Object.fromEntries(res.headers);
  const type = (headers['content-type'] || '').split(';')[0];
  const out = { status: res.status, type, ms, location: pathOf(headers.location || null, base) };
  if (type === 'text/html' && res.status === 200) Object.assign(out, extract(await res.text(), headers, base));
  else await res.arrayBuffer().catch(() => {});
  return out;
}

const isNoindex = (r) => /noindex/i.test(r || '');

export function compare(ref, cand, { expectNoindex = false } = {}) {
  const diffs = [];
  for (const k of ['status', 'location', 'type', 'title', 'description', 'canonical', 'hreflang', 'h1', 'jsonLd', 'robots']) {
    // Bodies of redirects and errors carry no SEO signal; their content type varies by host.
    if (k === 'type' && ref.status !== 200) continue;
    if (k === 'robots' && expectNoindex) {
      if (cand.status === 200 && cand.type === 'text/html' && !isNoindex(cand.robots)) diffs.push({ field: 'robots', ref: ref.robots, cand: cand.robots, why: 'staging must be noindex' });
      continue;
    }
    if ((ref[k] ?? null) !== (cand[k] ?? null)) diffs.push({ field: k, ref: ref[k] ?? null, cand: cand[k] ?? null });
  }
  return diffs;
}

async function sitemapSample(base, n) {
  const urls = [];
  const queue = ['/sitemap.xml'];
  while (queue.length && urls.length < 4000) {
    const res = await fetch(new URL(queue.shift(), base));
    if (!res.ok) continue;
    const xml = await res.text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    if (/<sitemapindex/i.test(xml)) queue.push(...locs.map((l) => pathOf(l, base)));
    else urls.push(...locs.map((l) => pathOf(l, base)));
  }
  if (urls.length <= n) return urls;
  const step = urls.length / n;
  return Array.from({ length: n }, (_, i) => urls[Math.floor(i * step)]);
}

async function main() {
  const ref = arg('--ref');
  const cand = arg('--cand');
  if (!ref || !cand) {
    console.error('usage: parity.mjs --ref <url> --cand <url> [--paths file] [--sitemap-sample N] [--expect-noindex] [--json out]');
    return 2;
  }
  let paths = [];
  const pf = arg('--paths');
  if (pf) paths = readFileSync(pf, 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));
  const n = Number(arg('--sitemap-sample', '0'));
  if (n > 0) paths.push(...(await sitemapSample(ref, n)));
  paths = [...new Set(paths)];
  if (!paths.length) { console.error('no paths'); return 2; }

  const results = [];
  let failed = 0;
  for (const p of paths) {
    let r; let c;
    try { [r, c] = await Promise.all([probe(ref, p), probe(cand, p)]); } catch (e) {
      results.push({ path: p, error: String(e.message || e) }); failed += 1; continue;
    }
    const diffs = compare(r, c, { expectNoindex: flag('--expect-noindex') });
    if (diffs.length) failed += 1;
    results.push({ path: p, refMs: r.ms, candMs: c.ms, status: c.status, diffs });
    console.log(`${diffs.length ? 'DIFF' : 'ok  '} ${String(c.status).padEnd(3)} ${String(c.ms).padStart(5)}ms ${p}${diffs.length ? '  ' + diffs.map((d) => d.field).join(',') : ''}`);
  }
  const candMs = results.filter((x) => x.candMs != null).map((x) => x.candMs).sort((a, b) => a - b);
  const pct = (q) => candMs[Math.min(candMs.length - 1, Math.floor(q * candMs.length))];
  console.log(`\n${paths.length - failed}/${paths.length} paths at parity; candidate p50 ${pct(0.5)} ms, p95 ${pct(0.95)} ms`);
  const out = arg('--json');
  if (out) writeFileSync(out, JSON.stringify({ ref, cand, at: new Date().toISOString(), results }, null, 2));
  // Performance gate: the candidate's p95 must stay under the budget, and, with
  // --max-p95-vs-ref, no worse than that multiple of the reference's own p95.
  const refMs = results.filter((x) => x.refMs != null).map((x) => x.refMs).sort((a, b) => a - b);
  const refP95 = refMs[Math.min(refMs.length - 1, Math.floor(0.95 * refMs.length))];
  let slow = false;
  if (arg('--max-p95') && pct(0.95) > Number(arg('--max-p95'))) { slow = true; console.log(`PERF candidate p95 ${pct(0.95)} ms over budget ${arg('--max-p95')} ms`); }
  if (arg('--max-p95-vs-ref') && refP95 && pct(0.95) > refP95 * Number(arg('--max-p95-vs-ref'))) { slow = true; console.log(`PERF candidate p95 ${pct(0.95)} ms over ${arg('--max-p95-vs-ref')}x reference p95 ${refP95} ms`); }
  return failed || slow ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) main().then((c) => process.exit(c), (e) => { console.error(e); process.exit(2); });
