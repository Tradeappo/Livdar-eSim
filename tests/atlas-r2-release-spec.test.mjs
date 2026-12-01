// The reviewed R2 maintenance specification (data/atlas/r2-maintenance/release.json)
// must be valid and, for internal-link swaps, already materialised in the stored cohort
// page models, so the export the release job compares is exactly the reviewed change.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { validateSpec } from '../cloudflare/maintenance-core.mjs';

const ROOT = new URL('../', import.meta.url);
const SPEC = new URL('data/atlas/r2-maintenance/release.json', ROOT);

test('R2 maintenance specification is valid and its link swaps are in the stored models', { skip: !existsSync(SPEC) }, () => {
  const spec = validateSpec(JSON.parse(readFileSync(SPEC, 'utf8')));
  if (!spec.fields.includes('model.links')) return;
  const pages = new Map();
  for (const c of ['001', '002', '003', '004']) {
    for (const p of JSON.parse(readFileSync(new URL('data/atlas/cohorts/cohort-' + c + '-pages.json', ROOT), 'utf8')).pages) pages.set(p.path, p);
  }
  for (const [key, pairs] of Object.entries(spec.links)) {
    const path = key.slice('atlas/pages'.length, -'model.json'.length);
    const src = pages.get(path);
    assert.ok(src, key + ' is not a stored cohort page');
    const hrefs = src.links.map((l) => l.href);
    for (const { from, to } of pairs) {
      const target = pages.get(to);
      assert.ok(target, to + ' is not a stored cohort page');
      assert.equal(target.locale, src.locale, key + ' -> ' + to + ' crosses languages');
      assert.ok(!hrefs.includes(from), key + ' still links ' + from);
      const entry = src.links.filter((l) => l.href === to);
      assert.equal(entry.length, 1, key + ' must link ' + to + ' exactly once');
      assert.equal(entry[0].text, target.h1, key + ' anchor must be the target heading');
      assert.equal(entry[0].family, target.family, key + ' link family must match the target family');
    }
  }
});
