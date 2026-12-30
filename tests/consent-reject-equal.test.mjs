// The consent banner offers "Reject" with the same prominence as "Accept all".
// Owner decision of 30.12.2026; legal deadline 22.03.2027.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../components/ConsentBanner.jsx', import.meta.url), 'utf8');
const classOf = (label) => {
  const i = src.indexOf(`{strings.${label}}`);
  assert.ok(i > 0, label);
  const open = src.lastIndexOf('<button', i);
  return src.slice(open, i).match(/className="([^"]+)"/)[1];
};

test('consent banner: Reject is styled like Accept all', () => {
  assert.equal(classOf('consentReject'), classOf('consentAccept'));
  assert.match(classOf('consentReject'), /\bbtn-primary\b/);
});

test('consent banner: Reject sets every optional category to false', () => {
  const i = src.indexOf('{strings.consentReject}');
  const open = src.lastIndexOf('<button', i);
  assert.match(src.slice(open, i), /decide\(\{ statistics: false, marketing: false \}\)/);
});
