#!/usr/bin/env node
// Vercel to Cloudflare compatibility scan for one or more project checkouts.
//
// It reads source files and manifests only: it installs nothing, builds nothing and never
// reads .env files or secret values. Environment variable NAMES referenced in code are
// collected so the secret transfer can be planned; values are never touched.
//
// Usage: node scripts/cf-migrate/scan.mjs <repo-dir> [<repo-dir> ...] [--json out.json]
// Output: a JSON report per project (target, plan need, blockers, changes) and a short
// table on stdout. Per-project results belong in private storage, not in this public repo.

import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, relative, basename } from 'node:path';

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', '.open-next', '.vercel', '.wrangler', 'dist', 'build', 'out',
  'coverage', '.turbo', 'backups', 'ui-backup', 'generated', 'reports', 'docs', 'memory',
]);
const CODE_EXT = /\.(?:[cm]?[jt]sx?)$/;
const MAX_FILE = 512 * 1024;

// Dependency rules: what each package means on Workers. `level` is one of
// blocker (cannot run on Workers as is), change (small code or config change), review.
export const DEP_RULES = {
  puppeteer: { level: 'blocker', note: 'Headless Chrome cannot run in a Worker: use Browser Rendering (@cloudflare/puppeteer) or keep this part on its current host.' },
  'puppeteer-core': { level: 'blocker', note: 'Headless Chrome cannot run in a Worker: use Browser Rendering (@cloudflare/puppeteer) or keep this part on its current host.' },
  '@sparticuz/chromium': { level: 'blocker', note: 'Lambda Chromium binary: not loadable in a Worker; Browser Rendering replaces it.' },
  'playwright-core': { level: 'review', note: 'Fine in tests; in runtime code it needs Browser Rendering (@cloudflare/playwright).' },
  sharp: { level: 'blocker', note: 'Native module: use Cloudflare Images or the Images binding.' },
  bcrypt: { level: 'blocker', note: 'Native module: switch to bcryptjs (same hashes).' },
  canvas: { level: 'blocker', note: 'Native module.' },
  nodemailer: { level: 'change', note: 'SMTP over raw TCP: send through an HTTP mail API (Resend is already used in the portfolio).' },
  pdfkit: { level: 'change', note: 'Loads font files from disk at runtime: bundle fonts as data or generate PDFs with pdf-lib.' },
  '@prisma/client': { level: 'change', note: 'Needs a driver adapter (@prisma/adapter-neon or adapter-pg) and the no-Rust-engine client; Prisma 6.16 or later recommended.' },
  '@vercel/postgres': { level: 'review', note: 'Wraps @neondatabase/serverless; works over HTTP/WebSocket with nodejs_compat if POSTGRES_URL is set. The database itself does not move.' },
  '@neondatabase/serverless': { level: 'ok', note: 'Works in Workers (HTTP and WebSocket drivers).' },
  pg: { level: 'review', note: 'Works with nodejs_compat over TCP sockets; Hyperdrive (free on both plans) adds pooling.' },
  '@vercel/blob': { level: 'review', note: 'SDK works outside Vercel with its token while the Vercel store exists; leaving Vercel fully means copying objects to R2 and rewriting stored URLs.' },
  '@vercel/analytics': { level: 'change', note: 'Vercel-only beacon: replace with Cloudflare Web Analytics (free) or keep as a no-op.' },
  '@vercel/speed-insights': { level: 'change', note: 'Vercel-only: replace with Cloudflare Web Analytics Core Web Vitals.' },
  '@vercel/functions': { level: 'change', note: 'waitUntil/geolocation helpers: use ctx.waitUntil and request.cf.' },
  '@vercel/kv': { level: 'change', note: 'Use Workers KV or Upstash directly.' },
  '@vercel/og': { level: 'review', note: 'Use workers-og or next/og through OpenNext (wasm, size cost).' },
  express: { level: 'review', note: 'Runs in a Worker with nodejs_compat through httpServerHandler, or port routes to Hono.' },
  'next-auth': { level: 'review', note: 'v4 runs with nodejs_compat; set NEXTAUTH_URL to the production host.' },
  stripe: { level: 'review', note: 'Use Stripe.createFetchHttpClient() and constructEventAsync() with SubtleCrypto for webhooks.' },
  twilio: { level: 'review', note: 'Node SDK relies on Node http: verify under nodejs_compat or call the REST API with fetch.' },
  'node-cron': { level: 'change', note: 'In-process timers do not survive: use Cron Triggers.' },
  ws: { level: 'review', note: 'Use the WebSocket API of Workers.' },
  '@aws-sdk/client-s3': { level: 'review', note: 'Works with nodejs_compat; R2 binding avoids it.' },
  resend: { level: 'ok', note: 'HTTP API, works in Workers.' },
  jose: { level: 'ok', note: 'WebCrypto, works in Workers.' },
};

const SOURCE_RULES = [
  { key: 'fs-runtime', level: 'review', re: /\b(?:readFileSync|writeFileSync|readdirSync|createReadStream|createWriteStream)\s*\(/, note: 'Runtime file system access: in a Worker only bundled files are readable and nothing persists.' },
  { key: 'child-process', level: 'blocker', re: /from\s+['"](?:node:)?child_process['"]|require\(['"](?:node:)?child_process['"]\)/, note: 'Subprocesses are not available in Workers.' },
  // Verified 2026-12-17 in an OpenNext pilot under workerd with nodejs_compat: the synchronous call
// accepted a correctly signed event (200) and rejected a tampered signature (400). Only a Worker
// without nodejs_compat needs constructEventAsync. Kept as a finding so the webhook is re-tested.
  { key: 'stripe-sync-webhook', level: 'review', re: /\.webhooks\.constructEvent\s*\(/, note: 'Works under OpenNext with nodejs_compat (verified); re-test with a signed test event on staging.' },
  { key: 'edge-runtime', level: 'ok', re: /export\s+const\s+runtime\s*=\s*['"]edge['"]/, note: 'Edge runtime routes: OpenNext runs them in the main Worker.' },
  { key: 'max-duration', level: 'review', re: /export\s+const\s+maxDuration\s*=/, note: 'Long Vercel functions: Workers allow long wall time but CPU is capped (10 ms Free, 30 s default Paid).' },
  { key: 'isr', level: 'review', re: /export\s+const\s+revalidate\s*=\s*\d|revalidatePath\(|revalidateTag\(|next:\s*\{\s*revalidate/, note: 'ISR: served from static assets plus the regional Cache API (no R2/KV); time-based revalidation happens per data center, on-demand revalidatePath/Tag needs a tag cache.' },
  { key: 'next-image', level: 'review', re: /from\s+['"]next\/image['"]/, note: 'next/image optimisation goes through Cloudflare Images (5,000 unique transformations a month free), or set unoptimized.' },
  { key: 'node-middleware', level: 'blocker', re: /export\s+const\s+config\s*=\s*\{[^}]*runtime\s*:\s*['"]nodejs['"]/s, note: 'Node.js middleware (Next 15.2+) is not supported by OpenNext.' },
];

// Also `env.NAME` and `env['NAME']`, for code that receives process.env as a parameter
// (a missed name here once hid a Stripe webhook secret). Names are a lower bound either way:
// a name built at runtime is invisible, so migration copies every variable, not only these.
const ENV_RE = /process\.env\.([A-Z][A-Z0-9_]{1,80})|process\.env\[['"]([A-Z][A-Z0-9_]{1,80})['"]\]|import\.meta\.env\.([A-Z][A-Z0-9_]{1,80})|\benv\.([A-Z][A-Z0-9_]{2,80})\b|\benv\[['"]([A-Z][A-Z0-9_]{2,80})['"]\]/g;
const BUILTIN_ENV = new Set(['NODE_ENV', 'VERCEL', 'VERCEL_ENV', 'VERCEL_URL', 'VERCEL_REGION', 'CI', 'PORT', 'NEXT_RUNTIME', 'VERCEL_GIT_COMMIT_SHA', 'VERCEL_GIT_COMMIT_REF', 'VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_BRANCH_URL']);

function walk(dir, root, out) {
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name.startsWith('.') && e.name !== '.github') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name) || /^(?:tests?|__tests__|e2e|scripts|prisma\/migrations)$/.test(e.name)) continue;
      walk(p, root, out);
    } else if (CODE_EXT.test(e.name) && !/\.(?:test|spec)\.[cm]?[jt]sx?$/.test(e.name)) {
      out.push(relative(root, p));
    }
  }
  return out;
}

function readJson(path) {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return null; }
}

function findPackages(root) {
  const found = [];
  const visit = (dir, depth) => {
    if (depth > 3) return;
    const pkg = join(dir, 'package.json');
    if (existsSync(pkg)) found.push(relative(root, pkg) || 'package.json');
    let entries = [];
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (e.isDirectory() && !SKIP_DIRS.has(e.name) && !e.name.startsWith('.') && !/^(?:tests?|src)$/.test(e.name)) visit(join(dir, e.name), depth + 1);
    }
  };
  visit(root, 0);
  return found;
}

export function classifyFramework(pkg) {
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  if (deps.next) return { framework: 'next', version: String(deps.next).replace(/^[^\d]*/, '') };
  if (deps['react-scripts'] || deps['@craco/craco']) return { framework: 'create-react-app', version: deps['react-scripts'] || '' };
  if (deps.vite) return { framework: 'vite', version: deps.vite };
  if (deps.express) return { framework: 'express', version: deps.express };
  if (deps.wrangler && !deps.next) return { framework: 'worker', version: deps.wrangler };
  return { framework: 'unknown', version: '' };
}

function nextConfigOutput(root) {
  for (const f of ['next.config.js', 'next.config.mjs', 'next.config.ts', 'next.config.cjs']) {
    const p = join(root, f);
    if (existsSync(p)) {
      const t = readFileSync(p, 'utf8');
      const m = t.match(/output\s*:\s*['"](\w+)['"]/);
      return { file: f, output: m ? m[1] : null, imagesUnoptimized: /unoptimized\s*:\s*true/.test(t) };
    }
  }
  return null;
}

function vercelJson(root) {
  const v = readJson(join(root, 'vercel.json'));
  if (!v) return null;
  return {
    crons: (v.crons || []).map((c) => ({ path: c.path, schedule: c.schedule })),
    redirects: (v.redirects || []).length,
    rewrites: (v.rewrites || []).length,
    headers: (v.headers || []).length,
    functions: v.functions ? Object.keys(v.functions).length : 0,
    services: v.services ? Object.keys(v.services) : [],
    regions: v.regions || null,
    cleanUrls: !!v.cleanUrls,
    trailingSlash: v.trailingSlash ?? null,
  };
}

export function scanProject(root) {
  const name = basename(root);
  const packages = findPackages(root).map((rel) => ({ rel, pkg: readJson(join(root, rel)) || {} }));
  const apps = packages.map(({ rel, pkg }) => ({ package: rel, ...classifyFramework(pkg) }))
    .filter((a) => a.framework !== 'unknown');
  const depsAll = {};
  for (const { pkg } of packages) Object.assign(depsAll, pkg.dependencies || {});

  const findings = [];
  for (const dep of Object.keys(depsAll).sort()) {
    const r = DEP_RULES[dep];
    if (r) findings.push({ kind: 'dependency', key: dep, level: r.level, note: r.note, count: 1 });
  }

  const files = walk(root, root, []);
  const envNames = new Set();
  const srcHits = new Map();
  let routeHandlers = 0; let serverActions = 0; let pages = 0;
  for (const f of files) {
    let text;
    try {
      if (statSync(join(root, f)).size > MAX_FILE) continue;
      text = readFileSync(join(root, f), 'utf8');
    } catch { continue; }
    if (/(?:^|\/)route\.[jt]sx?$/.test(f)) routeHandlers += 1;
    if (/(?:^|\/)page\.[jt]sx?$/.test(f)) pages += 1;
    if (/^\s*['"]use server['"]/m.test(text)) serverActions += 1;
    for (const m of text.matchAll(ENV_RE)) {
      const n = m[1] || m[2] || m[3] || m[4] || m[5];
      if (n && !BUILTIN_ENV.has(n)) envNames.add(n);
    }
    for (const rule of SOURCE_RULES) {
      if (rule.re.test(text)) {
        const hit = srcHits.get(rule.key) || { kind: 'source', key: rule.key, level: rule.level, note: rule.note, count: 0, files: [] };
        hit.count += 1;
        if (hit.files.length < 5) hit.files.push(f);
        srcHits.set(rule.key, hit);
      }
    }
  }
  findings.push(...srcHits.values());

  const nextCfg = nextConfigOutput(root);
  const vj = vercelJson(root);
  const middleware = ['middleware.ts', 'middleware.js', 'src/middleware.ts', 'src/middleware.js'].find((f) => existsSync(join(root, f))) || null;
  if (vj && vj.crons.length) findings.push({ kind: 'platform', key: 'vercel-crons', level: 'change', note: `${vj.crons.length} Vercel cron(s): map to Cron Triggers (5 per account on Free, 1,000 on Paid).`, count: vj.crons.length });
  if (vj && (vj.redirects || vj.rewrites || vj.headers)) findings.push({ kind: 'platform', key: 'vercel-routing', level: 'change', note: 'vercel.json redirects, rewrites or headers are not read on Cloudflare: move them to next.config, _redirects/_headers or the Worker.', count: vj.redirects + vj.rewrites + vj.headers });
  if (vj && vj.services.length) findings.push({ kind: 'platform', key: 'vercel-services', level: 'change', note: `vercel.json services (${vj.services.join(', ')}): deploy each as its own Worker or as assets plus a Worker.`, count: vj.services.length });

  return { name, apps, nextConfig: nextCfg, middleware, vercel: vj, counts: { files: files.length, pages, routeHandlers, serverActions }, envNames: [...envNames].sort(), findings, verdict: verdict(apps, nextCfg, findings, routeHandlers, serverActions) };
}

// Target and plan. The Free plan caps CPU at 10 ms per request, which server rendering of
// a real Next.js page usually exceeds, so any server-rendered app is marked paid-required
// until a measured staging run proves otherwise.
export function verdict(apps, nextCfg, findings, routeHandlers = 0, serverActions = 0) {
  const blockers = findings.filter((f) => f.level === 'blocker').map((f) => f.key);
  const next = apps.find((a) => a.framework === 'next');
  const spa = apps.find((a) => a.framework === 'create-react-app' || a.framework === 'vite');
  const api = apps.find((a) => a.framework === 'express');
  let target; let plan;
  if (next && nextCfg && nextCfg.output === 'export') { target = 'workers-static-assets'; plan = 'free'; }
  else if (next) { target = 'opennext-worker'; plan = 'paid-required'; }
  else if (spa && api) { target = 'static-assets-plus-api-worker'; plan = 'free-possible'; }
  else if (spa) { target = 'workers-static-assets'; plan = 'free'; }
  else if (api) { target = 'api-worker'; plan = 'free-possible'; }
  else { target = 'manual-review'; plan = 'unknown'; }
  const effort = blockers.length ? 'high' : findings.filter((f) => f.level === 'change').length > 3 ? 'medium' : 'low';
  return { target, plan, blockers, effort, dynamic: { routeHandlers, serverActions } };
}

function main(argv) {
  const out = argv.indexOf('--json');
  const jsonPath = out >= 0 ? argv[out + 1] : null;
  const dirs = argv.filter((a, i) => !a.startsWith('--') && (out < 0 || i !== out + 1));
  if (!dirs.length) {
    console.error('usage: scan.mjs <repo-dir> [...] [--json out.json]');
    return 2;
  }
  const reports = dirs.map((d) => scanProject(d));
  for (const r of reports) {
    const v = r.verdict;
    console.log(`${r.name}\t${r.apps.map((a) => `${a.framework}@${a.version}`).join('+') || '?'}\t${v.target}\t${v.plan}\teffort=${v.effort}\tblockers=${v.blockers.join(',') || 'none'}\tenv=${r.envNames.length}`);
  }
  if (jsonPath) writeFileSync(jsonPath, JSON.stringify({ generatedAt: new Date().toISOString(), reports }, null, 2));
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(main(process.argv.slice(2)));
