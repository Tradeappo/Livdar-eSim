import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { V41_INLINE_SCRIPTS, V41_MARKUP } from '../lib/v41-source.js';

// V41Marketplace renders on the same origin as the app (which keeps state in
// localStorage) and the site sends no CSP, so any cross-origin script it loads
// must be pinned with Subresource Integrity. The component is JSX, so it is
// checked as source text rather than imported.
const COMPONENT = readFileSync(join(process.cwd(), 'components', 'V41Marketplace.jsx'), 'utf8');

function constant(name) {
  const m = COMPONENT.match(new RegExp(`const ${name} = '([^']+)'`));
  return m ? m[1] : null;
}

function scriptElements(source) {
  return [...source.matchAll(/<Script\b([\s\S]*?)\/>/g)].map((m) => m[1]);
}

function resolvedSrc(attrs) {
  const literal = attrs.match(/\bsrc="([^"]+)"/);
  if (literal) return literal[1];
  const ref = attrs.match(/\bsrc=\{([A-Z_][A-Z0-9_]*)\}/);
  if (ref) return constant(ref[1]);
  const tpl = attrs.match(/\bsrc=\{`([^`]+)`\}/);
  return tpl ? tpl[1] : null;
}

test('every cross-origin <Script> in V41Marketplace carries SRI and crossOrigin=anonymous', () => {
  const scripts = scriptElements(COMPONENT);
  assert.ok(scripts.length > 0, 'expected the V41 runtime script');
  for (const attrs of scripts) {
    const src = resolvedSrc(attrs);
    assert.ok(src, `could not resolve src of <Script${attrs}/>`);
    if (src.startsWith('/') && !src.startsWith('//')) continue; // same origin
    assert.match(attrs, /\bintegrity=/, `third-party script without integrity: ${src}`);
    assert.match(attrs, /\bcrossOrigin="anonymous"/, `third-party script without crossOrigin: ${src}`);
  }
});

test('jsQR is loaded from an exact pinned version with a sha384 hash', () => {
  const src = constant('JSQR_SRC');
  const integrity = constant('JSQR_INTEGRITY');
  assert.equal(src, 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js');
  // sha384 of dist/jsQR.js from the npm tarball jsqr@1.4.0 (identical on jsDelivr).
  assert.equal(integrity, 'sha384-b5Ya4Bq3qCyz39m2ISh+4DxjAIljdeFwK/BsXLuj9gugaNwAcj/ia15fxNZL9Nlx');
  assert.doesNotMatch(COMPONENT, /cdn\.jsdelivr\.net\/npm\/jsqr(?!@1\.4\.0\/dist\/jsQR\.js)/);
});

test('V41 markup and runtime do not add other external scripts', () => {
  // Scripts with src in the source artifact are stripped from the markup and not
  // served by /v41-runtime.js; the component is the only place that loads them.
  assert.doesNotMatch(V41_MARKUP, /<script\b/i);
  for (const source of V41_INLINE_SCRIPTS) {
    assert.doesNotMatch(source, /\.src\s*=\s*['"`]https?:/);
    assert.doesNotMatch(source, /createElement\(\s*['"]script['"]\s*\)/);
  }
});

test('the scanner still consumes window.jsQR (keep the script while this holds)', () => {
  assert.ok(V41_INLINE_SCRIPTS.some((s) => s.includes('window.jsQR(')));
  assert.match(V41_MARKUP, /id="scannerCanvas"/);
});
