// The coverage matrix (docs/seo-microtools/COVERAGE_MATRIX.*) is generated
// from the registries; this fails when a tool, a language or a question was
// added without regenerating it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

test('coverage matrix is up to date', () => {
  const out = execFileSync(process.execPath, ['scripts/tools-engine/coverage-matrix.mjs', '--check'], { encoding: 'utf8' });
  assert.match(out, /up to date/);
});
