import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLlmsText } from '../app/llms.txt/route.js';
import { ui } from '../lib/content/ui.js';

// The eSIM product is retired (PR #58). Nothing is sold and no launch is planned, so
// neither llms.txt nor the unavailable-plan strings may describe an active shop or a
// coming launch ("not on sale yet", "no supplier is connected yet").

test('llms.txt describes the legacy eSIM hub as a retired reference, not a shop', () => {
  for (const text of [buildLlmsText(), buildLlmsText({ full: true })]) {
    assert.ok(!text.includes('the shop and the full destination index'),
      'llms.txt still calls the eSIM hub the shop');
    assert.ok(!/\bThe shop shows\b/.test(text), 'llms.txt still says "The shop shows" sample rows');
    assert.ok(!/No supplier is connected yet/.test(text), 'llms.txt implies a supplier is coming');
    assert.ok(!/no offer to publish yet/.test(text), 'llms.txt implies an offer is coming');
    assert.match(text, /retired legacy eSIM reference index of destinations; no plans are sold/);
    // The sample-catalogue disclosure must stay.
    assert.match(text, /illustrative placeholders/);
    assert.match(text, /must not be\s+quoted as prices/);
  }
});

test('unavailable-plan title says plans are not sold, without implying a launch', () => {
  const YET = { en: /\byet\b/i, de: /\bnoch\b/i, ro: /\bîncă\b/i };
  for (const l of ['en', 'de', 'ro']) {
    const title = ui(l).notConnectedTitle;
    assert.equal(typeof title, 'string', l + ' has no notConnectedTitle');
    assert.ok(!/not on sale yet/i.test(title), l + ' still says not on sale yet: ' + title);
    assert.ok(!YET[l].test(title), l + ' title implies a coming launch: ' + title);
  }
  assert.equal(ui('en').notConnectedTitle, 'Plans are not sold');
});

// After PRs #104/#105 the retired plan view collects no email and its clicks are no
// longer key events, so llms.txt must not claim a signup or active demand measurement.
test('llms.txt does not claim a signup or active demand measurement for the retired eSIM', () => {
  for (const text of [buildLlmsText(), buildLlmsText({ full: true })]) {
    assert.ok(!/notification signup/i.test(text), 'llms.txt still offers a notification signup');
    assert.ok(!/placeholders used to measure/i.test(text), 'llms.txt still says the samples measure demand');
    assert.ok(!/only thing a visitor can complete/i.test(text), 'llms.txt still describes a completable action');
    assert.match(text, /cannot buy a plan or sign up for anything/);
    assert.match(text, /collects no email or contact details/);
  }
});
