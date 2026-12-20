// Family j3leisure: values checked by hand against the cited formulas
// (Concept2 watts = 2.80 / pace³; MLB FIP; ESPN GAA; Rules of Handicapping
// rules 5 and 6; World Athletics combined events tables; ICC net run rate;
// NFL passer rating; TPWD and UAEX weight formulas; static equilibrium;
// ideal gas law with NIST R and ISO 2533 air; NIAAA standard drinks;
// equal tempered strings and frets with A4 = 440 Hz).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES } from '../lib/tools-engine/families/j3leisure/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j3leisure/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const RAW = ENGINES.EVERYDAY;
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...resolveDefaults(t, {}), ...ex });
  assert.ok(r.ok, `${slug} ${id} ${r.errorCode} ${r.field}`);
  return r.values;
};
const near = (q, b, rel = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Math.abs(a - b) <= rel * Math.abs(b) + 1e-9, `${a} vs ${b}`);
};
const finite = (v, path = '') => {
  if (typeof v === 'number') assert.ok(Number.isFinite(v), `non finite at ${path}`);
  else if (Array.isArray(v)) v.forEach((x, i) => finite(x, `${path}.${i}`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) finite(x, `${path}.${k}`);
};

test('j3leisure: eighteen HOLD tools, batch 33, ids QI001 to QI018, art and gate', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 18);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 18 }, (_, i) => `QI${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 33);
    assert.equal(t.family, 'j3leisure');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    // A health class tool keeps its domain review open while it is on HOLD.
    const open = t.riskClass === 'health' ? ['risk.reviewed'] : [];
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, open, t.slug);
  }
  assert.deepEqual(TOOLS().filter((t) => t.riskClass !== 'low').map((t) => t.slug), ['horse-weight-calculator']);
});

test('j3leisure: defaults and every example run with finite values', () => {
  for (const t of TOOLS()) {
    for (const e of [{ id: 'defaults', input: {} }, ...t.examples]) {
      const r = runTool(t, { ...resolveDefaults(t, {}), ...e.input });
      assert.ok(r.ok, `${t.slug} ${e.id}`);
      finite(r.values, `${t.slug}.${e.id}`);
    }
  }
});

test('erg: watts = 2.80 / pace³', () => {
  near(E.j3lErg({ mode: 'split', splitMin: 2, splitSec: 5 }).watts, 2.8 / 0.25 ** 3); // 179.2 W
  assert.equal(E.j3lErg({ mode: 'split', splitMin: 2, splitSec: 5 }).time2k, '8:20.0');
  assert.equal(E.j3lErg({ mode: 'watts', watts: 200 }).split, '2:00.5 /500 m'); // 500 x (2.8 / 200)^(1/3) = 120.5 s
  near(E.j3lErg({ mode: 'piece', distance: 2000, hours: 0, minutes: 7, seconds: 30 }).watts, 2.8 / (450 / 2000) ** 3);
  assert.deepEqual(code(RAW.j3lErg, { mode: 'piece', distance: 2000, hours: 0, minutes: 0, seconds: 0 }), ['below_min', 'seconds']);
  assert.deepEqual(code(RAW.j3lErg, { mode: 'split', splitMin: 11, splitSec: 0 }), ['above_max', 'splitMin']);
});

test('FIP, goals against average and passer rating', () => {
  near(runEx('fip-calculator').fip, (13 * 13 + 3 * 55 - 2 * 200) / (180 + 1 / 3) + 3.1); // 2.734
  near(runEx('fip-calculator', 'reliever').fip, (13 * 6 + 3 * 27 - 2 * 70) / (65 + 2 / 3) + 3.1);
  assert.deepEqual(code(RAW.j3lFip, { hr: 1, bb: 1, k: 1, ipFull: 0, ipOuts: '0' }), ['below_min', 'ipFull']);
  near(runEx('goals-against-average-calculator').gaa, 1.5); // 45 x 60 / 1800
  near(runEx('goals-against-average-calculator').savePct, 95); // 855 / 900
  near(runEx('goals-against-average-calculator', 'short').gaa, (3 * 60) / 58.5);
  assert.deepEqual(code(RAW.j3lGaa, { ga: 5, minutes: 60, shots: 4 }), ['below_min', 'shots']);
  // Passer rating: a = (68.33% - 30%) x 0.05 ... each part 0 to 2.375; sum / 6 x 100.
  const pr = (att, comp, yds, td, ints) => {
    const c = (x) => Math.min(2.375, Math.max(0, x));
    return ((c((comp / att - 0.3) * 5) + c((yds / att - 3) * 0.25) + c((td / att) * 20) + c(2.375 - (ints / att) * 25)) / 6) * 100;
  };
  near(runEx('passer-rating-calculator').rating, pr(502, 343, 4643, 45, 6));
  near(runEx('passer-rating-calculator', 'perfect').rating, 158.33333333, 1e-8);
  assert.deepEqual(code(RAW.j3lPasserRating, { att: 10, comp: 11, yds: 50, td: 0, ints: 0 }), ['above_max', 'comp']);
});

test('golf Handicap Index (Rule 5) and Course Handicap (Rule 6)', () => {
  const v = runEx('golf-handicap-calculator');
  near(v.index, 12.8); // lowest 2 of 8: 12.5 and 13.1
  near(v.best, 12.5); // 113 / 125 x (85 - 71.2) = 12.48
  assert.equal(v.course, 15); // 12.8 x 131 / 113 + (72.5 - 72) = 15.34
  const three = runEx('golf-handicap-calculator', 'three');
  near(three.index, 10.5); // lowest 1 of 3, minus 2.0
  assert.deepEqual(code(RAW.j3lHandicap, { rounds: [{ score: 80, rating: 72, slope: 113 }], courseRating: 72, slope: 113, par: 72 }), ['too_few_items', 'rounds']);
});

test('heptathlon: 1988 world record scores 7,291', () => {
  const v = runEx('heptathlon-calculator', 'record');
  assert.equal(v.total, 7291);
  assert.equal(v.day1 + v.day2, 7291);
  // 100 m hurdles: 9.23076 x (26.7 - 12.69)^1.835 = 1,172 points, truncated
  assert.ok(runEx('heptathlon-calculator', 'club').total < 5000);
  assert.deepEqual(code(RAW.j3lHeptathlon, { hurdles: 9, highJump: 1.8, shotPut: 14, run200: 24, longJump: 6, javelin: 40, run800Min: 2, run800Sec: 10 }), ['below_min', 'hurdles']);
});

test('magic number and net run rate', () => {
  assert.equal(runEx('magic-number-calculator').magic, 1); // 162 + 1 - 95 - 67
  assert.equal(runEx('magic-number-calculator', 'early').magic, 162 + 1 - 80 - 62);
  assert.deepEqual(code(RAW.j3lMagicNumber, { games: 162, leaderW: 100, leaderL: 70, chaserW: 50, chaserL: 50 }), ['above_max', 'leaderL']);
  near(runEx('net-run-rate-calculator', 'one').nrr, 180 / 20 - 160 / 20);
  // The side bowled out in 18.4 overs is charged its full 20 overs.
  near(runEx('net-run-rate-calculator').nrr, 330 / 40 - 311 / (20 + 17 + 2 / 6));
  assert.deepEqual(code(RAW.j3lNetRunRate, { matches: [{ quota: 20, runsFor: 100, oversFor: 10.7, allOutFor: 'no', runsAgainst: 90, oversAgainst: 20, allOutAgainst: 'no' }] }), ['above_max', 'matches.0.oversFor']);
});

test('fish and horse weight formulas', () => {
  near(runEx('fish-weight-calculator').lb, (26 * 20.25 ** 2) / 800);
  near(runEx('fish-weight-calculator', 'trout').lb, ((50 / 2.54) * (26 / 2.54) ** 2) / 800);
  assert.deepEqual(code(RAW.j3lFishWeight, { unit: 'in', length: 0, girth: 10 }), ['below_min', 'length']);
  near(runEx('horse-weight-calculator').lb, (70 ** 2 * 78) / 330);
  near(runEx('horse-weight-calculator', 'metric').kg, (((185 / 2.54) ** 2 * (165 / 2.54)) / 330) * 0.45359237);
  assert.deepEqual(code(RAW.j3lHorseWeight, { unit: 'in', girth: 10, length: 60 }), ['below_min', 'girth']);
});

test('hammock tension and helium lift', () => {
  near(runEx('hammock-hang-calculator').tension, 80); // 80 / (2 sin 30°)
  near(runEx('hammock-hang-calculator', 'flat').tension, 180 / (2 * Math.sin((15 * Math.PI) / 180)));
  assert.deepEqual(code(RAW.j3lHammock, { unit: 'metric', weight: 80, angle: 30, distance: 3, hammock: 3 }), ['above_max', 'hammock']);
  const rhoAir = (101325 * 0.0289644) / (8.314462618 * 293.15);
  const rhoHe = (101325 * 0.004002602) / (8.314462618 * 293.15);
  const v = runEx('helium-balloon-calculator');
  near(v.rhoAir, rhoAir);
  near(v.gross, ((4 / 3) * Math.PI * 0.14 ** 3) * (rhoAir - rhoHe) * 1000);
  assert.equal(v.needed, Math.ceil(100 / (v.gross.n - 3)));
  assert.deepEqual(code(RAW.j3lHelium, { unit: 'cm', diameter: 5, balloonGrams: 5 }), ['above_max', 'balloonGrams']);
});

test('party drinks, microwave time and herbs', () => {
  const p = runEx('party-drink-calculator');
  near(p.total, 200); // 50 guests x 4 h x 1
  near(p.beers, 80);
  assert.equal(p.wineBottles, Math.ceil(80 / (25.36 / 5)));
  near(runEx('party-drink-calculator', 'wedding').total, 720);
  assert.equal(runEx('microwave-wattage-calculator').seconds, 225); // 180 x 1000 / 800
  assert.equal(runEx('microwave-wattage-calculator', 'popcorn').seconds, Math.round((150 * 900) / 1100));
  near(runEx('fresh-to-dried-herbs-converter').tsp, 1); // 1 tbsp = 3 tsp, 3:1
  near(runEx('fresh-to-dried-herbs-converter', 'back').tsp, 6);
});

test('string tension, frets and intervals', () => {
  const mu = 7850 * Math.PI * (0.005 * 0.0254) ** 2; // plain steel 0.010 in
  const f = 440 * 2 ** (-5 / 12); // E4
  near(runEx('guitar-string-tension-calculator').newtons, mu * (2 * 0.6477 * f) ** 2);
  near(runEx('guitar-string-tension-calculator').freq, f);
  assert.ok(runEx('guitar-string-tension-calculator', 'bass').lbf.n > 10);
  near(runEx('fret-calculator').first, 25.5 * (1 - 2 ** (-1 / 12)));
  near(runEx('fret-calculator', 'metric').twelfth, 324);
  near(runEx('fret-calculator', 'metric').last, 648 * (1 - 2 ** (-24 / 12)));
  const fifth = runEx('music-interval-calculator');
  assert.equal(fifth.name, 'Perfect fifth');
  assert.equal(fifth.inversion, 'Perfect fourth');
  near(fifth.ratio, 2 ** (7 / 12));
  assert.equal(runEx('music-interval-calculator', 'tenth').semitones, 15);
});
