import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { APPROVALS } from '../lib/tools-engine/approvals.js';
import { engineToolBySlug, PAGE_TOOLS } from '../lib/tools-engine/tools.js';

test('approvals: every recorded approval names a page tool that is APPROVED, low risk or reviewed, with a valid date', () => {
  for (const [slug, date] of Object.entries(APPROVALS)) {
    const t = engineToolBySlug(slug);
    assert.ok(t && t.slug, slug);
    assert.equal(t.status, 'APPROVED', slug);
    assert.equal(t.approvedOn, date, slug);
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/, slug);
    assert.ok(t.riskClass === 'low' || t.domainReview === true, slug);
  }
});

test('approve script: dry run changes nothing and refuses regulated or unknown tools', () => {
  const regulated = PAGE_TOOLS.find((t) => t.riskClass !== 'low' && t.domainReview !== true && t.status === 'HOLD');
  const low = PAGE_TOOLS.find((t) => t.riskClass === 'low' && t.status === 'HOLD');
  let out = '';
  try { out = execFileSync('node', ['scripts/tools-engine/approve.mjs', '--slugs', [low.slug, regulated.slug, 'no-such-tool'].join(',')], { encoding: 'utf8' }); } catch (e) { out = e.stdout; }
  assert.match(out, new RegExp(`OK +${low.slug}`));
  assert.match(out, new RegExp(`REFUSED ${regulated.slug}: regulated`));
  assert.match(out, /REFUSED no-such-tool/);
  assert.match(out, /Dry run/);
});

test('approve script: an APPROVED tool is refused alone but can have its localized pages approved', () => {
  const approved = PAGE_TOOLS.find((t) => t.status === 'APPROVED');
  let out = '';
  try { out = execFileSync('node', ['scripts/tools-engine/approve.mjs', '--slugs', approved.slug], { encoding: 'utf8' }); } catch (e) { out = e.stdout; }
  assert.match(out, new RegExp(`REFUSED ${approved.slug}: already APPROVED`));
  out = execFileSync('node', ['scripts/tools-engine/approve.mjs', '--slugs', approved.slug, '--with-localizations'], { encoding: 'utf8' });
  assert.match(out, new RegExp(`OK +${approved.slug} is APPROVED already: its localized pages only`));
  assert.match(out, /Dry run/);
});
