import test from 'node:test';
import assert from 'node:assert/strict';
import { scanText } from '../scripts/finops/secret-scan.mjs';

// Fixtures are assembled at run time so this file never holds a literal that looks real.
const fake = (prefix, n, ch = 'a') => prefix + ch.repeat(n);

test('flags common credential shapes', () => {
  const cases = {
    'github-token': fake('ghp_', 36),
    'stripe-live-key': fake('sk_' + 'live_', 24),
    'stripe-webhook-secret': fake('whsec_', 32),
    'aws-access-key': 'AKIA' + 'ABCDEFGHIJKLMNOP',
    'anthropic-key': fake('sk-' + 'ant-', 30),
  };
  for (const [rule, value] of Object.entries(cases)) {
    const found = scanText(`const x = "${value}";`);
    assert.deepEqual(found, [{ line: 1, rule }], rule);
  }
});

test('a PEM header counts only with key material after it', () => {
  const header = '-----BEGIN ' + 'PRIVATE KEY-----';
  const body = 'M'.repeat(64);
  assert.deepEqual(scanText(header + '\n' + body), [{ line: 1, rule: 'private-key-block' }]);
  assert.deepEqual(scanText('"private_key": "' + header + '\\n' + body + '"'), [{ line: 1, rule: 'private-key-block' }]);
  assert.deepEqual(scanText('Paste the value, beginning `' + header + '`.'), []);
});

test('reports the line, never the value', () => {
  const found = scanText('ok\nok\n' + fake('ghp_', 40));
  assert.equal(found.length, 1);
  assert.equal(found[0].line, 3);
  assert.equal(Object.keys(found[0]).includes('value'), false);
});

test('ignores names, placeholders and test keys', () => {
  const clean = [
    'CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}',
    'process.env.STRIPE_SECRET_KEY',
    'sk_test_' + 'x'.repeat(24),
    'Authorization: Bearer YOUR_ACCESS_TOKEN',
    'ghp_short',
  ];
  for (const line of clean) assert.deepEqual(scanText(line), [], line);
});
