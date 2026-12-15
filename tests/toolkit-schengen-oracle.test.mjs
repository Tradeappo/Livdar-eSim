// Schengen calculator against an independent oracle.
//
// The oracle below is written from the rule text only, with plain arrays and
// no shared code: a day of stay is lawful when the days spent in the area on
// that day and the 179 days before it are at most 90, entry and exit days
// counting in full (European Commission; Council wording of Regulation (EU)
// No 610/2013). Thousands of random itineraries must give the same answers.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assess } from '../lib/toolkit/calc/schengen.js';

const MS = 86400000;
const iso = (n) => new Date(n * MS).toISOString().slice(0, 10);
const num = (s) => Date.parse(s + 'T00:00:00Z') / MS;

function oracle(trips, refIso) {
  const ref = num(refIso);
  const present = new Map();
  for (const t of trips) for (let d = num(t.entry); d <= num(t.exit); d++) present.set(d, true);
  const count = (days, day) => { let n = 0; for (const d of days.keys()) if (d <= day && d > day - 180) n++; return n; };
  const used = count(present, ref);
  const over = [...present.keys()].filter((d) => count(present, d) > 90).sort((a, b) => a - b);
  let max = 0;
  if (!present.has(ref)) {
    for (let k = 1; k <= 90; k++) {
      const day = ref + k - 1;
      if (present.has(day)) break;
      const trial = new Map(present);
      for (let j = 0; j < k; j++) trial.set(ref + j, true);
      // Lawful if no day of the new stay is over 90, and no recorded day that
      // was lawful before becomes unlawful.
      let ok = true;
      for (const d of trial.keys()) {
        const now = count(trial, d);
        if (now <= 90) continue;
        if (!present.has(d) || count(present, d) <= 90) { ok = false; break; }
      }
      if (!ok) break;
      max = k;
    }
  }
  return { used, over: over.map(iso), max };
}

function rng(seed) { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }

test('schengen matches the independent oracle on 3,000 random itineraries', () => {
  const r = rng(20261215);
  const base = num('2026-01-01');
  for (let n = 0; n < 3000; n++) {
    const trips = [];
    const count = 1 + Math.floor(r() * 5);
    for (let i = 0; i < count; i++) {
      const a = base + Math.floor(r() * 500);
      trips.push({ entry: iso(a), exit: iso(a + Math.floor(r() * (r() < 0.2 ? 120 : 40))) });
    }
    const ref = iso(base + Math.floor(r() * 600));
    const got = assess(trips, ref);
    const want = oracle(trips, ref);
    assert.equal(got.usedOnRef, want.used, JSON.stringify({ trips, ref }));
    assert.deepEqual(got.overstays.map((o) => o.date), want.over, JSON.stringify({ trips, ref }));
    assert.equal(got.maxStayFromRef, want.max, JSON.stringify({ trips, ref }));
  }
});

test('schengen boundary cases from the rule text', () => {
  // 90 days in, 90 out: re-entry is possible on day 181 after the first entry.
  const t = [{ entry: '2026-01-01', exit: '2026-03-31' }];
  // 29 Jun is the 180th day counted from 1 Jan, so 1 Jan is still in the period.
  assert.equal(assess(t, '2026-06-29').usedOnRef, 90);
  assert.equal(assess(t, '2026-06-29').maxStayFromRef, 0);
  assert.equal(assess(t, '2026-06-29').nextEntryDay, '2026-06-30');
  // From 30 Jun one old day leaves for each new day, so a 90-day stay fits.
  assert.equal(assess(t, '2026-06-30').usedOnRef, 89);
  assert.equal(assess(t, '2026-06-30').maxStayFromRef, 90);
  assert.equal(assess(t, '2026-06-30').lastPermittedDay, '2026-09-27');
  // Leap year: 2028-02-29 is a day like any other.
  const leap = assess([{ entry: '2028-02-01', exit: '2028-03-01' }], '2028-03-01');
  assert.equal(leap.usedOnRef, 30);
});
