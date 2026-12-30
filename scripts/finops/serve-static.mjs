#!/usr/bin/env node
// Minimal local server for a static artifact, behaving like Cloudflare Workers static
// assets with html_handling "auto-trailing-slash" and not_found_handling "404-page":
//   /dir/  -> /dir/index.html     /dir -> 307 /dir/     unknown -> 404.html with status 404
// It also applies the artifact's _headers file (exact paths and trailing "*" globs).
// For local QA only:  node scripts/finops/serve-static.mjs <dir> [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';

const dir = resolve(process.argv[2] || 'artifacts/toolkit-static/staging');
const port = Number(process.argv[3] || 8787);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

const rules = [];
try {
  let cur = null;
  for (const line of (await readFile(join(dir, '_headers'), 'utf8')).split('\n')) {
    if (!line.trim()) continue;
    if (!/^\s/.test(line)) { cur = { pattern: line.trim(), headers: [] }; rules.push(cur); }
    else if (cur) { const i = line.indexOf(':'); cur.headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]); }
  }
} catch {}
const match = (p, pat) => pat.endsWith('*') ? p.startsWith(pat.slice(0, -1)) : p === pat;
const isFile = async (f) => { try { return (await stat(f)).isFile(); } catch { return false; } };

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let p = decodeURIComponent(url.pathname);
  if (p.includes('..')) { res.writeHead(400).end(); return; }
  for (const r of rules) if (match(p, r.pattern)) for (const [k, v] of r.headers) res.setHeader(k, v);
  let file = join(dir, p);
  let status = 200;
  if (p.endsWith('/')) file = join(file, 'index.html');
  else if (!(await isFile(file)) && (await isFile(join(file, 'index.html')))) { res.writeHead(307, { location: p + '/' + url.search }).end(); return; }
  if (!(await isFile(file))) { file = join(dir, '404.html'); status = 404; }
  try {
    const body = await readFile(file);
    res.writeHead(status, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch { res.writeHead(404).end('not found'); }
}).listen(port, () => console.log(`serving ${dir} on http://127.0.0.1:${port}`));
