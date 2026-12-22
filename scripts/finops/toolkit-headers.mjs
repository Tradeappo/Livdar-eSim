// The Toolkit artifact's _headers file (Workers static assets), and a matcher that
// computes the headers a path receives, so the export and the tests can prove which
// pages may be framed. Used by scripts/finops/export-toolkit.mjs.
//
// Every page keeps X-Frame-Options: SAMEORIGIN. Only the embed pages
// (lib/toolkit/embeds.js, docs/seo-microtools/EMBEDS.md) may be framed by other
// sites, and they get a strict policy of their own:
//   - frame-ancestors *         any site may frame them (the purpose of an embed);
//   - script-src 'self' 'unsafe-inline'  the page's own chunks and Next's inline
//     bootstrap only: no tag manager, no Clarity, no analytics beacon can load,
//     even for a visitor who consented on livdar.com;
//   - connect-src 'self'        the only request is the static place list;
//   - object-src, base-uri, form-action, frame-src, worker-src closed;
//   - Permissions-Policy        camera, microphone, geolocation, payment and the
//     like off (no embed tool uses them);
//   - X-Robots-Tag: noindex     as the pages' own meta robots.

export const EMBED_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-src 'none'",
  "worker-src 'none'",
  'frame-ancestors *',
].join('; ');

export const EMBED_PERMISSIONS = 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), display-capture=(), publickey-credentials-get=(), publickey-credentials-create=()';

export function toolkitHeaderLines({ production, toolkitBase, assetPrefix }) {
  const sec = ['  X-Content-Type-Options: nosniff', '  Referrer-Policy: strict-origin-when-cross-origin', '  X-Frame-Options: SAMEORIGIN'];
  return [
    '/*', ...sec, ...(production ? [] : ['  X-Robots-Tag: noindex, nofollow, noarchive']),
    `${assetPrefix}/_next/static/*`, '  Cache-Control: public, max-age=31536000, immutable',
    `${assetPrefix}/toolkit/art/*`, '  Cache-Control: public, max-age=86400',
    // Sorts after /* (UTF-8 order), so its detach removes the SAMEORIGIN set there.
    // The placeholder matches the 12 embed tool pages only: the gallery at
    // /en/toolkit/embed/ is an ordinary indexable page and keeps SAMEORIGIN.
    `${toolkitBase}embed/:slug/`, '  ! X-Frame-Options', `  Content-Security-Policy: ${EMBED_CSP}`, `  Permissions-Policy: ${EMBED_PERMISSIONS}`, '  X-Robots-Tag: noindex',
  ];
}

// Parse a _headers text into rules { pattern, set: [[name, value]], detach: [name] }.
export function parseHeaders(text) {
  const rules = [];
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { rules.push({ pattern: line.trim(), set: [], detach: [] }); continue; }
    const t = line.trim();
    if (t.startsWith('! ')) rules.at(-1).detach.push(t.slice(2).trim().toLowerCase());
    else { const i = t.indexOf(':'); rules.at(-1).set.push([t.slice(0, i).trim().toLowerCase(), t.slice(i + 1).trim()]); }
  }
  return rules;
}

const toRegex = (pattern) => new RegExp('^' + pattern.split(/(\*|:[A-Za-z]\w*)/).map((p) => (p === '*' ? '.*' : /^:[A-Za-z]/.test(p) ? '[^/]+' : p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))).join('') + '$');

// The headers a path receives: matching rules in UTF-8 byte order of the pattern,
// detaches of a rule before its assignments, repeated headers joined with ", ".
// This mirrors the documented behaviour of Workers static assets; the live check
// in docs/seo-microtools/EMBEDS.md confirms it on the real platform.
export function headersFor(rules, path) {
  const out = new Map();
  const sorted = [...rules].sort((a, b) => Buffer.compare(Buffer.from(a.pattern), Buffer.from(b.pattern)));
  for (const r of sorted) {
    if (r.pattern.startsWith('http') || !toRegex(r.pattern).test(path)) continue;
    for (const d of r.detach) out.delete(d);
    for (const [n, v] of r.set) out.set(n, out.has(n) ? out.get(n) + ', ' + v : v);
  }
  return Object.fromEntries(out);
}
