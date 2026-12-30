// Recorded domain reviews (lib/tools-engine/domain-reviews.js): each record names a
// regulated page tool, carries its date, outcome and dated official sources, and
// sets domainReview without changing the status. Owner rules: no health tool, no
// jurisdiction payroll or tax tool and not odds-calculator.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOMAIN_REVIEWS } from '../lib/tools-engine/domain-reviews.js';
import { engineToolBySlug, PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

// Jurisdiction payroll, tax and benefit tools: they stay HOLD with no domain review.
const OWNER_HOLD = [
  'take-home-pay-calculator', 'stamp-duty-calculator', '401k-calculator', 'ira-calculator', 'fgts-calculator', 'ptu-calculator',
  'ike-ikze-calculator', 'commuter-allowance-calculator', 'company-car-tax-calculator', 'parental-benefit-calculator',
  'statutory-pension-calculator', 'survivor-pension-calculator', 'trade-tax-calculator', '13th-month-pay-calculator',
  'social-security-contributions-calculator', 'unemployment-benefit-calculator', 'vacation-pay-calculator', 'severance-pay-calculator',
  'dsr-calculator', 'poland-pension-calculator', 'ppk-calculator', 'capital-gains-tax-calculator', 'car-tax-calculator',
  'maternity-leave-calculator', 'sick-pay-calculator', 'bike-leasing-calculator', 'plusvalia-municipal-calculator',
  'minimum-wage-by-country', 'eu-import-vat-calculator', 'city-tourist-tax-calculator', 'holiday-entitlement-calculator', 'odds-calculator',
  // Its net result applies the Brazilian income tax and IOF tables (package O), so it is a tax tool.
  'cdb-cdi-calculator',
];

// Reviewed tools released under the owner's standing approval (2026-12-20) after
// independent validation. The review itself never changes the status: approvals.js does.
const RELEASED_AFTER_REVIEW = {
  'international-driving-permit-checker': 'Wave 10', 'flight-delay-compensation-calculator': 'Wave 10',
  'mileage-reimbursement-calculator': 'Wave 10', 'per-diem-calculator': 'Wave 10', 'passport-validity-checker': 'Wave 10',
  'eu-duty-free-allowance-checker': 'Wave 10', 'baggage-claim-deadline-calculator': 'Wave 10', 'notice-period-calculator': 'Wave 10',
  'etias-eta-checker': 'Wave 11',
  'pet-travel-document-checklist': 'Wave 12', 'deposit-return-deadline-calculator': 'Wave 12', 'cash-declaration-checker': 'Wave 12',
  'train-delay-compensation-calculator': 'Wave 12', 'inheritance-share-calculator': 'Wave 12', 'pmi-calculator': 'Wave 12',
  // late-payment-interest-calculator and motorway-vignette-checker: reviewed, approved on 1 January 2027 when their
  // values come into force (held out of Wave 13a, which ships before that day).
};

test('domain reviews: every record names a regulated HOLD page tool, with date, outcome and dated sources', () => {
  const slugs = Object.keys(DOMAIN_REVIEWS);
  assert.ok(slugs.length > 0);
  for (const slug of slugs) {
    const r = DOMAIN_REVIEWS[slug];
    const t = engineToolBySlug(slug);
    assert.ok(t, slug);
    assert.equal(t.riskClass, 'regulated', `${slug}: only regulated tools are reviewed here`);
    assert.ok(!OWNER_HOLD.includes(slug), `${slug}: owner rule, stays HOLD without a domain review`);
    assert.match(r.date, /^\d{4}-\d{2}-\d{2}$/, slug);
    assert.ok(['PASS', 'FIX_THEN_PASS'].includes(r.outcome), slug);
    assert.ok(r.sources.length > 0 || (r.note || '').length > 20, `${slug}: sources, or a note saying why there is none`);
    for (const s of r.sources) {
      assert.match(s.url, /^https:\/\//, slug);
      // Every source says on which day it was read (a later review reads again on a later day).
      assert.match(s.name, /read on \d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d/, slug);
    }
    assert.equal(t.domainReview, true, slug);
    assert.equal(t.domainReviewedOn, r.date, slug);
    assert.equal(t.status, RELEASED_AFTER_REVIEW[slug] ? 'APPROVED' : 'HOLD', `${slug}: a domain review does not approve the tool`);
    assert.ok(!checkTool(t).failed.includes('risk.reviewed'), slug);
  }
});

test('domain reviews: a released reviewed tool has a recorded approval', () => {
  for (const slug of Object.keys(RELEASED_AFTER_REVIEW)) {
    assert.ok(DOMAIN_REVIEWS[slug], `${slug}: released only after a recorded review`);
    assert.equal(engineToolBySlug(slug).status, 'APPROVED', slug);
  }
});

test('domain reviews: tools without a record keep the review gate closed', () => {
  for (const t of PAGE_TOOLS.filter((x) => x.riskClass !== 'low' && !DOMAIN_REVIEWS[x.slug])) {
    assert.notEqual(t.domainReview, true, t.slug);
    assert.ok(checkTool(t).failed.includes('risk.reviewed'), t.slug);
  }
  for (const slug of OWNER_HOLD) assert.notEqual(engineToolBySlug(slug)?.domainReview, true, slug);
  // A tax tool cannot pass the gate as a low risk tool: the CDB net result applies tax tables.
  const cdb = engineToolBySlug('cdb-cdi-calculator');
  assert.equal(cdb.riskClass, 'regulated');
  assert.equal(cdb.status, 'HOLD');
  assert.ok(checkTool(cdb).failed.includes('risk.reviewed'));
  for (const t of PAGE_TOOLS.filter((x) => x.riskClass === 'health')) assert.notEqual(t.domainReview, true, t.slug);
});
