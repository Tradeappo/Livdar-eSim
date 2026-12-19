import test from 'node:test';
import assert from 'node:assert/strict';
import { indexingAllowed } from '../lib/indexing.js';

test('Vercel previews stay noindex even with a broad allow flag', () => {
  assert.equal(indexingAllowed({ VERCEL_ENV: 'preview', NEXT_PUBLIC_ALLOW_INDEXING: 'true' }), false);
});

test('production can be explicitly opened or closed', () => {
  assert.equal(indexingAllowed({ VERCEL_ENV: 'production', NEXT_PUBLIC_ALLOW_INDEXING: 'true' }), true);
  assert.equal(indexingAllowed({ VERCEL_ENV: 'production', NEXT_PUBLIC_ALLOW_INDEXING: 'false' }), false);
});

// Provider-neutral build kind (lib/deploy-env.js): the same rules on Vercel, on
// Cloudflare and in a local static export.
import { deployEnv, isProductionBuild } from '../lib/deploy-env.js';

test('staging and preview builds are noindex on any provider, whatever the allow flag says', () => {
  for (const kind of ['staging', 'preview', 'development', 'something-unknown']) {
    assert.equal(indexingAllowed({ LIVDAR_DEPLOY_ENV: kind, NEXT_PUBLIC_ALLOW_INDEXING: 'true' }), false, kind);
  }
});

test('a provider-neutral production build follows the allow flag', () => {
  assert.equal(indexingAllowed({ LIVDAR_DEPLOY_ENV: 'production' }), true);
  assert.equal(indexingAllowed({ LIVDAR_DEPLOY_ENV: 'production', NEXT_PUBLIC_ALLOW_INDEXING: 'false' }), false);
});

test('the more closed provider wins when they disagree', () => {
  assert.equal(indexingAllowed({ LIVDAR_DEPLOY_ENV: 'production', VERCEL_ENV: 'preview' }), false);
  assert.equal(isProductionBuild({ LIVDAR_DEPLOY_ENV: 'production', VERCEL_ENV: 'preview' }), false);
  assert.equal(indexingAllowed({ LIVDAR_DEPLOY_ENV: 'staging', VERCEL_ENV: 'production' }), false);
  assert.equal(isProductionBuild({ LIVDAR_DEPLOY_ENV: 'staging', VERCEL_ENV: 'production' }), false);
});

test('Vercel keeps its existing behaviour without the new variable', () => {
  assert.equal(deployEnv({ VERCEL_ENV: 'production' }), 'production');
  assert.equal(deployEnv({ VERCEL_ENV: 'preview' }), 'preview');
  assert.equal(isProductionBuild({ VERCEL_ENV: 'production' }), true);
  assert.equal(isProductionBuild({ VERCEL_ENV: '' }), false);
  // No environment stated at all (local scripts, tests): unchanged, indexable unless closed.
  assert.equal(deployEnv({}), 'unset');
  assert.equal(indexingAllowed({}), true);
  assert.equal(indexingAllowed({ NEXT_PUBLIC_ALLOW_INDEXING: 'false' }), false);
});
