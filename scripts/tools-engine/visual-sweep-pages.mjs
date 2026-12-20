// Page list, known-issue list and summary of the visual sweep
// (scripts/tools-engine/visual-sweep.mjs). Pure functions with no browser and
// no registry import, so tests/visual-sweep-pages.test.mjs can run them in
// npm test; the sweep passes the registry lookups in.

export const CHECKS = ['http', 'js', 'net', 'overflow', 'h1', 'form', 'result', 'badtext', 'interaction', 'img', 'clip', 'l10n'];

// '/de/toolkit/farbrechner/index.html' -> '/de/toolkit/farbrechner/'. Only the
// Toolkit's own HTML pages (hub and tools); 404.html, RSC payloads and assets
// are not pages.
export function pagesFromFiles(files) {
  const out = new Set();
  for (const f of files) {
    const p = String(f).replace(/\\/g, '/').replace(/^\.?\/*/, '/');
    const m = p.match(/^\/([a-z]{2}(?:-[a-z]{2,4})?)\/toolkit\/(?:([^/]+)\/)?index\.html$/i);
    if (m) out.add(`/${m[1]}/toolkit/${m[2] ? m[2] + '/' : ''}`);
  }
  return [...out];
}

// One page path with what the registry says about it. `lookups`:
//   engine(slug)          -> { id, status } | null   (English engine tool)
//   toolkit(slug)         -> true | false             (hand-written Toolkit tool)
//   localized(lang, slug) -> { enSlug, kind } | null  (localized page)
export function classifyPath(path, lookups) {
  const m = String(path).match(/^\/([^/]+)\/toolkit\/(?:([^/]+)\/)?$/);
  if (!m) return { path, lang: '', slug: '', kind: 'other', enSlug: '', status: '', id: '' };
  const [, lang, slug = ''] = m;
  if (!slug) return { path, lang, slug: '', kind: 'hub', enSlug: '', status: '', id: '' };
  if (lang === 'en') {
    const e = lookups.engine(slug);
    if (e) return { path, lang, slug, kind: 'engine', enSlug: slug, status: e.status || '', id: e.id || '' };
    if (lookups.toolkit(slug)) return { path, lang, slug, kind: 'toolkit', enSlug: slug, status: 'PUBLISHED', id: '' };
    return { path, lang, slug, kind: 'other', enSlug: slug, status: '', id: '' };
  }
  const p = lookups.localized(lang, slug);
  if (!p) return { path, lang, slug, kind: 'other', enSlug: '', status: '', id: '' };
  if (p.kind === 'toolkit') return { path, lang, slug, kind: 'toolkit', enSlug: p.enSlug, status: 'PUBLISHED', id: '' };
  const e = lookups.engine(p.enSlug);
  return { path, lang, slug, kind: 'engine', enSlug: p.enSlug, status: e?.status || '', id: e?.id || '' };
}

const ORDER = { hub: 0, toolkit: 1, engine: 2, other: 3 };
// Filters (--only slugs, matched against the page slug or its English slug,
// or a full path; --lang codes) and a stable order: English first, hubs first.
export function selectPages(pages, { only = null, lang = null } = {}) {
  const o = only && only.length ? new Set(only) : null;
  const l = lang && lang.length ? new Set(lang) : null;
  return pages
    .filter((p) => !o || o.has(p.slug) || o.has(p.enSlug) || o.has(p.path) || (p.kind === 'hub' && o.has('hub')))
    .filter((p) => !l || l.has(p.lang))
    .sort((a, b) => (a.lang === 'en' ? 0 : 1) - (b.lang === 'en' ? 0 : 1) || a.lang.localeCompare(b.lang) || ORDER[a.kind] - ORDER[b.kind] || a.path.localeCompare(b.path));
}

export function parseViewports(s) {
  const v = String(s || '390,1280').split(',').map((x) => Number(x.trim())).filter((x) => Number.isInteger(x) && x >= 200 && x <= 4000);
  if (!v.length) throw new Error(`--viewports: no valid width in "${s}"`);
  return [...new Set(v)];
}

// Known, accepted issues. One per line:
//   <slug|path|*> <check|*> [<viewport>|*] # reason (required)
// Blank lines and lines starting with # are ignored. A line without a reason
// is an error: an accepted issue must say why it is accepted.
export function parseAllowKnown(text) {
  const entries = [];
  String(text || '').split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const hash = line.indexOf('#');
    const reason = hash >= 0 ? line.slice(hash + 1).trim() : '';
    const parts = (hash >= 0 ? line.slice(0, hash) : line).trim().split(/\s+/);
    if (parts.length < 2 || parts.length > 3) throw new Error(`allow-known line ${i + 1}: expected "<slug|path|*> <check|*> [viewport] # reason"`);
    if (!reason) throw new Error(`allow-known line ${i + 1}: a reason after # is required`);
    const [page, check, vp = '*'] = parts;
    if (check !== '*' && !CHECKS.includes(check)) throw new Error(`allow-known line ${i + 1}: unknown check "${check}" (${CHECKS.join(', ')})`);
    if (vp !== '*' && !/^\d+$/.test(vp)) throw new Error(`allow-known line ${i + 1}: viewport must be a width or *`);
    entries.push({ page, check, viewport: vp, reason, line: i + 1 });
  });
  return entries;
}

export function allowedBy(entries, page, viewport, check) {
  return entries.find((e) => (e.page === '*' || e.page === page.path || e.page === page.slug || e.page === page.enSlug)
    && (e.check === '*' || e.check === check)
    && (e.viewport === '*' || Number(e.viewport) === Number(viewport))) || null;
}

// Counts by check (fail and allowed per check, pass is everything else that
// ran) and the list of failures, for the JSON and the Markdown summary.
export function summarize(results) {
  const byCheck = Object.fromEntries(CHECKS.map((c) => [c, { fail: 0, allowed: 0, skipped: 0 }]));
  for (const r of results) {
    for (const f of r.failures) byCheck[f.check].fail++;
    for (const f of r.allowed) byCheck[f.check].allowed++;
    for (const c of r.skipped || []) byCheck[c].skipped++;
  }
  const failing = results.filter((r) => r.failures.length);
  const pages = new Set(results.map((r) => r.path)).size;
  return {
    pages,
    runs: results.length,
    passed: results.length - failing.length,
    failed: failing.length,
    failingPages: new Set(failing.map((r) => r.path)).size,
    byCheck,
    failures: failing.map((r) => ({ path: r.path, viewport: r.viewport, kind: r.kind, status: r.status, failures: r.failures })),
  };
}

export function markdown(summary, meta) {
  const L = [];
  L.push('# Visual sweep', '');
  L.push(`Base: ${meta.base}. Viewports: ${meta.viewports.join(', ')} px. Pages: ${summary.pages}. Page loads: ${summary.runs}. Time: ${meta.seconds} s.`, '');
  L.push(`Result: ${summary.failed ? `${summary.failed} page load(s) failing on ${summary.failingPages} page(s)` : 'no failures'}.`, '');
  L.push('| Check | Failed | Accepted (allow list) | Not applicable |', '| --- | ---: | ---: | ---: |');
  for (const [c, n] of Object.entries(summary.byCheck)) L.push(`| ${c} | ${n.fail} | ${n.allowed} | ${n.skipped} |`);
  L.push('');
  if (summary.failures.length) {
    L.push('## Failures', '');
    const max = meta.maxList ?? 300;
    for (const f of summary.failures.slice(0, max)) L.push(`- ${f.path} @${f.viewport}: ${f.failures.map((x) => `${x.check} (${String(x.detail).replace(/\|/g, '/').slice(0, 160)})`).join('; ')}`);
    if (summary.failures.length > max) L.push(`- and ${summary.failures.length - max} more (see the JSON)`);
    L.push('');
  }
  return L.join('\n');
}
