// Family j3leisure: engine functions (owned by its builder).
//
// Sport scores and statistics (rowing erg splits, FIP, goals against average,
// golf Handicap Index, heptathlon points, magic number, net run rate, passer
// rating), outdoor and party helpers (fish and horse weight, hammock hang,
// helium balloons, party drinks), the kitchen (microwave wattage, fresh and
// dried herbs) and music (string tension, fret positions, intervals). Pure
// functions; every input is checked here as well as by the form schema.

import { EngineInputError } from '../../core.js';
import { BP_NOTES, bpNoteHz } from '../buildphys/engines.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pick = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const qty = (n, u) => (u ? { n: Object.is(n, -0) ? 0 : n, u } : { n: Object.is(n, -0) ? 0 : n });
const nf = (d) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: d });
const fx = (x, d = 2) => nf(d).format(x);
const r1 = (x) => Math.sign(x) * Math.round(Math.abs(x) * 10 + 1e-9) / 10; // nearest tenth, halves away from zero

export const J3L_LB = 0.45359237; // kg, exact
export const J3L_IN = 0.0254; // m, exact
export const J3L_LBF = 4.4482216152605; // N, exact
export const J3L_G0 = 9.80665; // m/s², exact

// "1:52.4" style text for a time in seconds.
export function j3lClock(sec, d = 1) {
  const s = Math.round(sec * 10 ** d) / 10 ** d;
  const h = Math.floor(s / 3600); const m = Math.floor((s - h * 3600) / 60); const r = s - h * 3600 - m * 60;
  const rs = r.toFixed(d).padStart(d ? d + 3 : 2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${rs}` : `${m}:${rs}`;
}

// ---- 1. Rowing erg: split and watts (Concept2) --------------------------------------

// Concept2: watts = 2.80 / pace³, pace = seconds per metre.
export const J3L_C2 = 2.8;
const ERG_SPLITS = [95, 100, 105, 110, 115, 120, 125, 130, 135, 140, 150];

export function j3lErg({ mode = 'split', splitMin = 2, splitSec = 5, watts = 180, distance = 2000, hours = 0, minutes = 7, seconds = 30 }) {
  pick(mode, ['split', 'watts', 'piece'], 'mode');
  let split;
  const rows = [];
  if (mode === 'split') {
    split = need(splitMin, 'splitMin', { min: 1, max: 10, int: true }) * 60 + need(splitSec, 'splitSec', { min: 0, max: 59.9 });
    rows.push({ step: 'Pace', working: `${j3lClock(split)} per 500 m = ${fx(split, 1)} s / 500 m = ${fx(split / 500, 5)} s per metre` });
  } else if (mode === 'watts') {
    need(watts, 'watts', { min: 1, max: 2000 });
    split = 500 * Math.cbrt(J3L_C2 / watts);
    rows.push({ step: 'Pace', working: `cube root of (2.80 / ${fx(watts, 1)} W) = ${fx(split / 500, 5)} s per metre, x 500 = ${j3lClock(split)}` });
  } else {
    need(distance, 'distance', { min: 100, max: 100000 });
    const t = need(hours, 'hours', { min: 0, max: 24, int: true }) * 3600 + need(minutes, 'minutes', { min: 0, max: 59, int: true }) * 60 + need(seconds, 'seconds', { min: 0, max: 59.9 });
    if (t <= 0) throw err('below_min', 'seconds');
    split = (t / distance) * 500;
    rows.push({ step: 'Split', working: `${j3lClock(t)} over ${fx(distance, 0)} m = ${fx(t, 1)} s x 500 / ${fx(distance, 0)} = ${j3lClock(split)} per 500 m` });
  }
  const pace = split / 500;
  const w = J3L_C2 / pace ** 3;
  rows.push({ step: 'Watts', working: `2.80 / ${fx(pace, 5)}³ = ${fx(w, 1)} W` });
  return {
    values: {
      split: `${j3lClock(split)} /500 m`, watts: qty(w, 'W'), time2k: j3lClock(pace * 2000), time5k: j3lClock(pace * 5000),
      speed: qty(1 / pace, 'm/s'), per1000: `${j3lClock(pace * 1000)} /1000 m`, rows,
      table: [...new Set([...ERG_SPLITS, Math.round(split)])].sort((a, b) => a - b).map((s) => ({ split: `${j3lClock(s, 0)}`, watts: qty(J3L_C2 / (s / 500) ** 3, 'W'), time2k: j3lClock((s / 500) * 2000) })),
    },
    assumptions: ['Concept2 formula: watts = 2.80 / pace³, with the pace in seconds per metre.'],
  };
}

// ---- 2. FIP ------------------------------------------------------------------------

// Innings in baseball notation: 180.1 is 180 and one out (180 1/3 innings).
const innings = (full, outs) => full + outs / 3;

export function j3lFip({ hr, bb, hbp = 0, k, ipFull, ipOuts = '0', constant = 3.1 }) {
  const HR = need(hr, 'hr', { min: 0, max: 1000, int: true });
  const BB = need(bb, 'bb', { min: 0, max: 1000, int: true });
  const HBP = need(hbp, 'hbp', { min: 0, max: 1000, int: true });
  const K = need(k, 'k', { min: 0, max: 1000, int: true });
  const outs = Number(pick(String(ipOuts), ['0', '1', '2'], 'ipOuts'));
  const ip = innings(need(ipFull, 'ipFull', { min: 0, max: 400, int: true }), outs);
  if (ip <= 0) throw err('below_min', 'ipFull');
  need(constant, 'constant', { min: 0, max: 10 });
  const core = (13 * HR + 3 * (BB + HBP) - 2 * K) / ip;
  const fip = core + constant;
  return {
    values: {
      fip: qty(fip), core: qty(core), ip: `${ipFull}.${outs} (${fx(ip, 4)} innings)`,
      k9: qty((K * 9) / ip), bb9: qty((BB * 9) / ip), hr9: qty((HR * 9) / ip), kbb: BB ? qty(K / BB) : qty(K),
      rows: [
        { step: 'Innings', working: `${ipFull}.${outs} = ${ipFull} + ${outs}/3 = ${fx(ip, 4)}` },
        { step: 'Weighted events', working: `13 x ${HR} + 3 x (${BB} + ${HBP}) - 2 x ${K} = ${13 * HR + 3 * (BB + HBP) - 2 * K}` },
        { step: 'FIP', working: `${13 * HR + 3 * (BB + HBP) - 2 * K} / ${fx(ip, 4)} + ${fx(constant, 3)} = ${fx(fip, 2)}` },
      ],
    },
    assumptions: ['FIP = (13 HR + 3 (BB + HBP) - 2 K) / IP + the FIP constant of the league and season (MLB glossary).'],
  };
}

// ---- 3. Goals against average --------------------------------------------------------

export function j3lGaa({ ga, minutes, seconds = 0, shots, gameLength = 60 }) {
  const GA = need(ga, 'ga', { min: 0, max: 10000, int: true });
  const t = need(minutes, 'minutes', { min: 0, max: 100000 }) + need(seconds, 'seconds', { min: 0, max: 59, int: true }) / 60;
  if (t <= 0) throw err('below_min', 'minutes');
  const SA = need(shots, 'shots', { min: 0, max: 100000, int: true });
  if (SA < GA) throw err('below_min', 'shots');
  need(gameLength, 'gameLength', { min: 1, max: 120 });
  const gaa = (GA * gameLength) / t;
  return {
    values: {
      gaa: qty(gaa), savePct: SA ? qty(((SA - GA) / SA) * 100, '%') : qty(0, '%'), saves: SA - GA, games: qty(t / gameLength),
      perShot: SA ? qty(SA / (t / gameLength)) : qty(0),
      rows: [
        { step: 'GAA', working: `${GA} x ${fx(gameLength, 2)} / ${fx(t, 2)} min = ${fx(gaa, 3)}` },
        { step: 'Save percentage', working: SA ? `(${SA} - ${GA}) / ${SA} = ${fx((SA - GA) / SA, 4)}` : 'No shots entered' },
      ],
    },
    assumptions: ['GAA = goals against x game length / minutes played; save percentage = saves / shots against.'],
  };
}

// ---- 4. Golf Handicap Index (World Handicap System) ------------------------------------

// Rules of Handicapping, Rule 5.2a: with n differentials, the lowest k are
// averaged and the adjustment added. 20 scores: lowest 8 (Rule 5.2b).
export const J3L_WHS_TABLE = { 3: [1, -2], 4: [1, -1], 5: [1, 0], 6: [2, -1], 7: [2, 0], 8: [2, 0], 9: [3, 0], 10: [3, 0], 11: [3, 0], 12: [4, 0], 13: [4, 0], 14: [4, 0], 15: [5, 0], 16: [5, 0], 17: [6, 0], 18: [6, 0], 19: [7, 0], 20: [8, 0] };
export const j3lDifferential = (score, rating, slope, pcc = 0) => r1((113 / slope) * (score - rating - pcc));

export function j3lHandicap({ rounds = [], courseRating = 72, slope = 113, par = 72 }) {
  if (!Array.isArray(rounds) || rounds.length < 3) throw err('too_few_items', 'rounds');
  if (rounds.length > 20) throw err('too_many_items', 'rounds');
  const diffs = rounds.map((r, i) => {
    need(r.score, `rounds.${i}.score`, { min: 40, max: 200, int: true });
    need(r.rating, `rounds.${i}.rating`, { min: 50, max: 90 });
    need(r.slope, `rounds.${i}.slope`, { min: 55, max: 155, int: true });
    need(r.pcc ?? 0, `rounds.${i}.pcc`, { min: -1, max: 3, int: true });
    return { i: i + 1, score: r.score, rating: r.rating, slope: r.slope, pcc: r.pcc ?? 0, diff: j3lDifferential(r.score, r.rating, r.slope, r.pcc ?? 0) };
  });
  need(courseRating, 'courseRating', { min: 50, max: 90 });
  need(slope, 'slope', { min: 55, max: 155, int: true });
  need(par, 'par', { min: 54, max: 80, int: true });
  const [k, adj] = J3L_WHS_TABLE[diffs.length];
  const lowest = [...diffs].sort((a, b) => a.diff - b.diff || a.i - b.i).slice(0, k);
  const used = new Set(lowest.map((d) => d.i));
  const avg = lowest.reduce((s, d) => s + d.diff, 0) / k;
  const index = Math.min(54, r1(avg + adj));
  const course = Math.round(index * (slope / 113) + (courseRating - par));
  return {
    values: {
      index: qty(index), used: `Lowest ${k} of ${diffs.length}`, adjustment: qty(adj), average: qty(avg), course,
      best: qty(lowest[0].diff),
      rows: diffs.map((d) => ({ round: d.i, score: d.score, working: `(113 / ${d.slope}) x (${d.score} - ${fx(d.rating, 1)} - ${d.pcc})`, diff: qty(d.diff), used: used.has(d.i) ? 'Used' : '' })),
    },
    assumptions: [
      'Score Differential = (113 / Slope Rating) x (Adjusted Gross Score - Course Rating - PCC), rounded to the nearest tenth (Rule 5.1).',
      `With ${diffs.length} differentials the lowest ${k} are averaged${adj ? ` and ${adj.toFixed(1)} is added` : ''} (Rule 5.2), rounded to the nearest tenth, at most 54.0.`,
      'Course Handicap = Handicap Index x (Slope Rating / 113) + (Course Rating - par), rounded to a whole number (Rule 6.1).',
    ],
  };
}

// ---- 5. Heptathlon points ------------------------------------------------------------------

// World Athletics (IAAF) Scoring Tables for Combined Events, women's heptathlon:
// track points = A (B - T)^C, field points = A (M - B)^C, rounded down.
// Times in seconds, jumps in centimetres, throws in metres.
export const J3L_HEPT = [
  ['hurdles', '100 m hurdles', 'track', 9.23076, 26.7, 1.835, 1],
  ['highJump', 'High jump', 'field', 1.84523, 75, 1.348, 1],
  ['shotPut', 'Shot put', 'field', 56.0211, 1.5, 1.05, 1],
  ['run200', '200 m', 'track', 4.99087, 42.5, 1.81, 1],
  ['longJump', 'Long jump', 'field', 0.188807, 210, 1.41, 2],
  ['javelin', 'Javelin throw', 'field', 15.9803, 3.8, 1.04, 2],
  ['run800', '800 m', 'track', 0.11193, 254, 1.88, 2],
];
export const j3lHeptPoints = (kind, a, b, c, p) => {
  const x = kind === 'track' ? b - p : p - b;
  return x > 0 ? Math.floor(a * x ** c + 1e-9) : 0;
};

export function j3lHeptathlon({ hurdles, highJump, shotPut, run200, longJump, javelin, run800Min = 2, run800Sec }) {
  const perf = {
    hurdles: need(hurdles, 'hurdles', { min: 10, max: 30 }),
    highJump: need(highJump, 'highJump', { min: 0.5, max: 2.5 }) * 100,
    shotPut: need(shotPut, 'shotPut', { min: 1, max: 25 }),
    run200: need(run200, 'run200', { min: 20, max: 60 }),
    longJump: need(longJump, 'longJump', { min: 1, max: 9 }) * 100,
    javelin: need(javelin, 'javelin', { min: 1, max: 90 }),
    run800: need(run800Min, 'run800Min', { min: 1, max: 5, int: true }) * 60 + need(run800Sec, 'run800Sec', { min: 0, max: 59.99 }),
  };
  const shown = { hurdles: `${fx(perf.hurdles)} s`, highJump: `${fx(perf.highJump / 100)} m`, shotPut: `${fx(perf.shotPut)} m`, run200: `${fx(perf.run200)} s`, longJump: `${fx(perf.longJump / 100)} m`, javelin: `${fx(perf.javelin)} m`, run800: j3lClock(perf.run800, 2) };
  const rows = J3L_HEPT.map(([key, label, kind, a, b, c, day]) => ({ event: label, mark: shown[key], points: j3lHeptPoints(kind, a, b, c, perf[key]), day }));
  const total = rows.reduce((s, r) => s + r.points, 0);
  const day1 = rows.filter((r) => r.day === 1).reduce((s, r) => s + r.points, 0);
  return {
    values: {
      total, day1, day2: total - day1, best: rows.reduce((m, r) => (r.points > m.points ? r : m)).event,
      average: qty(total / 7), rows,
    },
    assumptions: ['World Athletics combined events scoring: track points = A (B - time)^C, field points = A (mark - B)^C, rounded down; jumps in centimetres, throws in metres.'],
  };
}

// ---- 6. Magic number -------------------------------------------------------------------

export function j3lMagicNumber({ games = 162, leaderW, leaderL, chaserW, chaserL, tiebreak = 'none' }) {
  const G = need(games, 'games', { min: 1, max: 200, int: true });
  const lw = need(leaderW, 'leaderW', { min: 0, max: 200, int: true }); const ll = need(leaderL, 'leaderL', { min: 0, max: 200, int: true });
  const cw = need(chaserW, 'chaserW', { min: 0, max: 200, int: true }); const cl = need(chaserL, 'chaserL', { min: 0, max: 200, int: true });
  pick(tiebreak, ['none', 'leader'], 'tiebreak');
  if (lw + ll > G) throw err('above_max', 'leaderL');
  if (cw + cl > G) throw err('above_max', 'chaserL');
  const plus = tiebreak === 'none' ? 1 : 0;
  const magic = G + plus - lw - cl;
  const chaserMax = G - cl;
  const status = magic <= 0 ? 'clinched' : 'alive';
  return {
    values: {
      magic: Math.max(0, magic), status, leaderLeft: G - lw - ll, chaserLeft: G - cw - cl, chaserMax,
      gamesBehind: qty(((lw - ll) - (cw - cl)) / 2),
      rows: [
        { step: 'Magic number', working: `${G} games ${plus ? '+ 1 ' : ''}- ${lw} leader wins - ${cl} losses of the second team = ${magic}` },
        { step: 'Best case of the second team', working: `${G} - ${cl} losses = ${chaserMax} wins at most` },
      ],
    },
    assumptions: [plus ? 'The leader must finish ahead: a tie in the standings is not enough (G + 1 - W - L).' : 'The leader holds the tiebreaker, so finishing level is enough (G - W - L).'],
  };
}

// ---- 7. Net run rate (cricket) -----------------------------------------------------------

// Overs in cricket notation: 18.4 is 18 overs and 4 balls (18 4/6 overs).
export function j3lOvers(x, field) {
  need(x, field, { min: 0, max: 50 });
  const whole = Math.floor(x + 1e-9); const balls = Math.round((x - whole) * 10);
  if (balls > 5 || Math.abs(x - whole - balls / 10) > 1e-6) throw err('above_max', field);
  return whole + balls / 6;
}

export function j3lNetRunRate({ matches = [] }) {
  if (!Array.isArray(matches) || matches.length < 1) throw err('invalid_list', 'matches');
  if (matches.length > 30) throw err('too_many_items', 'matches');
  let rf = 0; let of = 0; let ra = 0; let ob = 0;
  const rows = matches.map((m, i) => {
    const quota = need(m.quota, `matches.${i}.quota`, { min: 1, max: 50, int: true });
    const RF = need(m.runsFor, `matches.${i}.runsFor`, { min: 0, max: 1000, int: true });
    const RA = need(m.runsAgainst, `matches.${i}.runsAgainst`, { min: 0, max: 1000, int: true });
    let OF = j3lOvers(m.oversFor, `matches.${i}.oversFor`); let OB = j3lOvers(m.oversAgainst, `matches.${i}.oversAgainst`);
    if (OF > quota) throw err('above_max', `matches.${i}.oversFor`);
    if (OB > quota) throw err('above_max', `matches.${i}.oversAgainst`);
    if (m.allOutFor === 'yes') OF = quota;
    if (m.allOutAgainst === 'yes') OB = quota;
    if (OF <= 0) throw err('below_min', `matches.${i}.oversFor`);
    if (OB <= 0) throw err('below_min', `matches.${i}.oversAgainst`);
    rf += RF; of += OF; ra += RA; ob += OB;
    const overs = (x) => { const t = fx(x, 4); return `${t} ${t === '1' ? 'over' : 'overs'}`; };
    return { match: i + 1, forText: `${RF} in ${overs(OF)}`, againstText: `${RA} in ${overs(OB)}`, nrr: qty(RF / OF - RA / OB) };
  });
  const nrr = rf / of - ra / ob;
  return {
    values: {
      nrr: qty(nrr), forRate: qty(rf / of), againstRate: qty(ra / ob), runsFor: rf, oversFor: qty(of), runsAgainst: ra, oversAgainst: qty(ob), rows,
    },
    assumptions: [
      'NRR = total runs scored / total overs faced - total runs conceded / total overs bowled, over the whole competition, not an average of match rates.',
      'A side bowled out is counted as having used its full quota of overs.',
    ],
  };
}

// ---- 8. NFL passer rating -----------------------------------------------------------------

const cap = (x) => Math.max(0, Math.min(2.375, x));

export function j3lPasserRating({ att, comp, yds, td, ints }) {
  const A = need(att, 'att', { min: 1, max: 10000, int: true });
  const C = need(comp, 'comp', { min: 0, max: 10000, int: true });
  if (C > A) throw err('above_max', 'comp');
  const Y = need(yds, 'yds', { min: -10000, max: 100000, int: true });
  const T = need(td, 'td', { min: 0, max: 10000, int: true });
  const I = need(ints, 'ints', { min: 0, max: 10000, int: true });
  if (T + I > A) throw err('above_max', 'td');
  const a = cap((C / A - 0.3) * 5); const b = cap((Y / A - 3) * 0.25); const c = cap((T / A) * 20); const d = cap(2.375 - (I / A) * 25);
  const rating = ((a + b + c + d) / 6) * 100;
  return {
    values: {
      rating: qty(rating), compPct: qty((C / A) * 100, '%'), ypa: qty(Y / A, 'yd'), tdPct: qty((T / A) * 100, '%'), intPct: qty((I / A) * 100, '%'),
      rows: [
        { part: 'Completions', working: `(${C} / ${A} - 0.3) x 5`, points: qty(a) },
        { part: 'Yards', working: `(${Y} / ${A} - 3) x 0.25`, points: qty(b) },
        { part: 'Touchdowns', working: `${T} / ${A} x 20`, points: qty(c) },
        { part: 'Interceptions', working: `2.375 - ${I} / ${A} x 25`, points: qty(d) },
      ],
    },
    assumptions: ['NFL formula: each part is held between 0 and 2.375; rating = sum / 6 x 100, so 158.3 is the highest possible.'],
  };
}

// ---- 9. Fish weight --------------------------------------------------------------------

export function j3lFishWeight({ unit = 'in', length, girth, divisor = 800 }) {
  pick(unit, ['in', 'cm'], 'unit');
  const k = unit === 'in' ? 1 : 1 / 2.54;
  const L = need(length, 'length', { exclusiveMin: 0, max: 500 }) * k;
  const G = need(girth, 'girth', { exclusiveMin: 0, max: 500 }) * k;
  need(divisor, 'divisor', { min: 100, max: 5000 });
  const lb = (L * G * G) / divisor;
  // Tenths of an ounce first, then pounds and ounces: 3.9993 lb is 4 lb 0 oz, never 3 lb 16 oz.
  const tenths = Math.round(lb * 160); const whole = Math.floor(tenths / 160); const oz = (tenths - whole * 160) / 10;
  return {
    values: {
      lb: qty(lb, 'lb'), kg: qty(lb * J3L_LB, 'kg'), lbOz: `${whole} lb ${fx(oz, 1)} oz`, lengthIn: qty(L, 'in'), girthIn: qty(G, 'in'),
      rows: [{ step: 'Weight', working: `${fx(L, 2)} in x ${fx(G, 2)} in x ${fx(G, 2)} in / ${fx(divisor, 0)} = ${fx(lb, 2)} lb` }],
    },
    assumptions: ['Weight in pounds = length x girth² / divisor, with both in inches; 800 fits fish of average build.'],
  };
}

// ---- 10. Horse weight ------------------------------------------------------------------

export function j3lHorseWeight({ unit = 'in', girth, length }) {
  pick(unit, ['in', 'cm'], 'unit');
  const k = unit === 'in' ? 1 : 1 / 2.54;
  const G = need(girth, 'girth', { min: 20, max: 300 }) * k;
  const L = need(length, 'length', { min: 20, max: 300 }) * k;
  const lb = (G * G * L) / 330;
  return {
    values: {
      lb: qty(lb, 'lb'), kg: qty(lb * J3L_LB, 'kg'), girthIn: qty(G, 'in'), lengthIn: qty(L, 'in'),
      rows: [{ step: 'Weight', working: `${fx(G, 2)} x ${fx(G, 2)} x ${fx(L, 2)} / 330 = ${fx(lb, 1)} lb` }],
    },
    assumptions: ['Weight in pounds = heart girth² x body length / 330, both in inches (extension formula for adult horses).'],
  };
}

// ---- 11. Hammock hang -------------------------------------------------------------------

export function j3lHammock({ unit = 'metric', weight, angle = 30, distance, hammock, sit = unit === 'metric' ? 0.45 : 1.5 }) {
  pick(unit, ['metric', 'us'], 'unit');
  const kg = need(weight, 'weight', { min: 1, max: 1100 }) * (unit === 'metric' ? 1 : J3L_LB);
  need(angle, 'angle', { min: 5, max: 85 });
  const lu = unit === 'metric' ? 1 : 0.3048;
  const D = need(distance, 'distance', { min: 1, max: 100 }) * lu;
  const H = need(hammock, 'hammock', { min: 1, max: 33 }) * lu;
  if (H >= D) throw err('above_max', 'hammock');
  const S = need(sit, 'sit', { min: 0, max: 30 }) * lu;
  const th = (angle * Math.PI) / 180;
  const tKgf = kg / (2 * Math.sin(th));
  const run = (D - H) / 2;
  const strap = run / Math.cos(th); const rise = run * Math.tan(th);
  // Sitting in the middle is a point load: each strap and its half of the
  // hammock form one straight line at the hang angle, so the seat is
  // (H / 2) tan θ below the hammock ends and (D / 2) tan θ below the hang points.
  const sag = (H / 2) * Math.tan(th);
  const L = (m) => (unit === 'metric' ? qty(m, 'm') : qty(m / 0.3048, 'ft'));
  return {
    values: {
      tension: unit === 'metric' ? qty(tKgf, 'kgf') : qty(tKgf / J3L_LB, 'lbf'), newtons: qty(tKgf * J3L_G0, 'N'), ratio: qty(1 / (2 * Math.sin(th))),
      strap: L(strap), rise: L(rise), run: L(run),
      hang: L(S + sag + rise), endHeight: L(S + sag), sag: L(sag),
      table: [10, 15, 20, 25, 30, 35, 45, 60].map((a) => ({ angle: qty(a, '°'), ratio: qty(1 / (2 * Math.sin((a * Math.PI) / 180))), tension: unit === 'metric' ? qty(kg / (2 * Math.sin((a * Math.PI) / 180)), 'kgf') : qty(kg / J3L_LB / (2 * Math.sin((a * Math.PI) / 180)), 'lbf') })),
    },
    assumptions: ['Static load shared by two lines at the same angle to the horizontal: tension per line = weight / (2 sin angle). Bouncing or dropping into the hammock adds load.'],
  };
}

// ---- 12. Helium balloons -------------------------------------------------------------------

export const J3L_R = 8.314462618; // J/(mol K), CODATA 2018
export const J3L_M_AIR = 0.0289644; // kg/mol, dry air of the standard atmosphere (ISO 2533)
export const J3L_M_HE = 0.004002602; // kg/mol, helium (IUPAC standard atomic weight)

export function j3lHelium({ unit = 'cm', diameter, tempC = 20, pressure = 1013.25, balloonGrams = 3, payload = 0, tank = 0 }) {
  pick(unit, ['cm', 'in'], 'unit');
  const dm = need(diameter, 'diameter', { min: 2, max: 300 }) * (unit === 'cm' ? 0.01 : J3L_IN);
  const T = need(tempC, 'tempC', { min: -40, max: 50 }) + 273.15;
  const p = need(pressure, 'pressure', { min: 500, max: 1100 }) * 100;
  need(balloonGrams, 'balloonGrams', { min: 0, max: 1000 });
  need(payload, 'payload', { min: 0, max: 100000 });
  need(tank, 'tank', { min: 0, max: 100000 });
  const rhoAir = (p * J3L_M_AIR) / (J3L_R * T); const rhoHe = (p * J3L_M_HE) / (J3L_R * T);
  const litres = (Math.PI * dm ** 3) / 6 * 1000;
  const gross = (rhoAir - rhoHe) * litres; // grams (kg/m³ = g/L)
  const net = gross - balloonGrams;
  if (net <= 0) throw err('above_max', 'balloonGrams');
  const needed = payload > 0 ? Math.ceil(payload / net - 1e-9) : 0;
  return {
    values: {
      gross: qty(gross, 'g'), net: qty(net, 'g'), litres: qty(litres, 'L'), perLitre: qty(rhoAir - rhoHe, 'g/L'),
      needed, fromTank: tank > 0 ? Math.floor(tank / litres + 1e-9) : 0,
      rhoAir: qty(rhoAir, 'kg/m³'), rhoHe: qty(rhoHe, 'kg/m³'),
    },
    assumptions: [
      'Lift = (density of air - density of helium) x balloon volume; densities from the ideal gas law ρ = p M / (R T) at the temperature and pressure you set.',
      'The balloon is taken as a sphere of the diameter you measure; pure helium, dry air.',
    ],
  };
}

// ---- 13. Party drinks ----------------------------------------------------------------------

// NIAAA US standard drink: 5 fl oz of wine, 12 fl oz of beer, 1.5 fl oz of spirits.
export const J3L_FLOZ = 29.5735295625; // mL, US fluid ounce (NIST)
export function j3lPartyDrinks({ guests, hours, perHour = 1, wine = 40, beer = 40, spirits = 20, wineBottle = 750, spiritsBottle = 750 }) {
  const n = need(guests, 'guests', { min: 1, max: 10000, int: true });
  const h = need(hours, 'hours', { min: 0.5, max: 24 });
  need(perHour, 'perHour', { min: 0.1, max: 5 });
  for (const [v, f] of [[wine, 'wine'], [beer, 'beer'], [spirits, 'spirits']]) need(v, f, { min: 0, max: 100 });
  if (wine + beer + spirits > 100 + 1e-9) throw err('above_max', 'spirits');
  need(wineBottle, 'wineBottle', { min: 100, max: 3000 });
  need(spiritsBottle, 'spiritsBottle', { min: 100, max: 3000 });
  const total = n * h * perHour;
  const wineDrinks = total * wine / 100; const beerDrinks = total * beer / 100; const spiritDrinks = total * spirits / 100;
  const softDrinks = Math.max(0, total - wineDrinks - beerDrinks - spiritDrinks);
  const perWine = wineBottle / (5 * J3L_FLOZ); const perSpirit = spiritsBottle / (1.5 * J3L_FLOZ);
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`; // 1 bottle, 2 bottles
  return {
    values: {
      total: qty(total), wineBottles: Math.ceil(wineDrinks / perWine - 1e-9), beers: Math.ceil(beerDrinks - 1e-9), spiritBottles: Math.ceil(spiritDrinks / perSpirit - 1e-9),
      soft: Math.max(0, Math.ceil(softDrinks - 1e-9)), perGuest: qty(h * perHour),
      rows: [
        { drink: 'Wine (5 fl oz glass)', serves: qty(wineDrinks), per: qty(perWine), buy: `${count(Math.ceil(wineDrinks / perWine - 1e-9), 'bottle', 'bottles')} of ${fx(wineBottle, 0)} mL` },
        { drink: 'Beer (12 fl oz)', serves: qty(beerDrinks), per: qty(1), buy: count(Math.ceil(beerDrinks - 1e-9), 'can or bottle', 'cans or bottles') },
        { drink: 'Spirits (1.5 fl oz)', serves: qty(spiritDrinks), per: qty(perSpirit), buy: `${count(Math.ceil(spiritDrinks / perSpirit - 1e-9), 'bottle', 'bottles')} of ${fx(spiritsBottle, 0)} mL` },
        { drink: 'Soft drinks', serves: qty(softDrinks), per: qty(1), buy: count(Math.ceil(softDrinks - 1e-9), 'serving', 'servings') },
      ],
    },
    assumptions: ['Drinks = guests x hours x drinks per guest per hour, split by your shares; servings are US standard drink sizes (NIAAA).'],
  };
}

// ---- 14. Microwave wattage ---------------------------------------------------------------

const MW_POWERS = [600, 700, 800, 900, 1000, 1100, 1200];
export function j3lMicrowave({ minutes, seconds = 0, packWatts = 1000, yourWatts = 800 }) {
  const t = need(minutes, 'minutes', { min: 0, max: 120, int: true }) * 60 + need(seconds, 'seconds', { min: 0, max: 59, int: true });
  if (t <= 0) throw err('below_min', 'seconds');
  const W1 = need(packWatts, 'packWatts', { min: 100, max: 3000 });
  const W2 = need(yourWatts, 'yourWatts', { min: 100, max: 3000 });
  const t2 = (t * W1) / W2;
  const s = Math.round(t2);
  return {
    values: {
      time: `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`, seconds: s, factor: qty(W1 / W2), energy: qty((W1 * t) / 3.6e6, 'kWh'),
      table: [...new Set([...MW_POWERS, W2])].sort((a, b) => a - b).map((w) => { const x = Math.round((t * W1) / w); return { watts: qty(w, 'W'), time: `${Math.floor(x / 60)} min ${String(x % 60).padStart(2, '0')} s` }; }),
    },
    assumptions: ['Same energy into the food: new time = pack time x pack wattage / your wattage.'],
  };
}

// ---- 15. Fresh and dried herbs ----------------------------------------------------------------

// US customary: 1 tbsp = 3 tsp, 1 cup = 16 tbsp = 48 tsp; 1 tsp = 4.92892159375 mL (NIST).
export const J3L_TSP = 4.92892159375;
const HERB_UNITS = { tsp: [1, 'tsp'], tbsp: [3, 'tbsp'], cup: [48, 'cup'], ml: [1 / J3L_TSP, 'mL'] };

export function j3lHerbs({ direction = 'freshToDried', amount, unit = 'tbsp', ratio = 3 }) {
  pick(direction, ['freshToDried', 'driedToFresh'], 'direction');
  pick(unit, Object.keys(HERB_UNITS), 'unit');
  need(amount, 'amount', { exclusiveMin: 0, max: 10000 });
  need(ratio, 'ratio', { min: 1, max: 10 });
  const tspIn = amount * HERB_UNITS[unit][0];
  const tspOut = direction === 'freshToDried' ? tspIn / ratio : tspIn * ratio;
  return {
    values: {
      tsp: qty(tspOut, 'tsp'), tbsp: qty(tspOut / 3, 'tbsp'), ml: qty(tspOut * J3L_TSP, 'mL'), cups: qty(tspOut / 48, 'cup'),
      rows: [{ step: direction === 'freshToDried' ? 'Dried' : 'Fresh', working: `${fx(amount, 3)} ${HERB_UNITS[unit][1]} = ${fx(tspIn, 3)} tsp ${direction === 'freshToDried' ? '/' : 'x'} ${fx(ratio, 2)} = ${fx(tspOut, 3)} tsp` }],
    },
    assumptions: [`${fx(ratio, 2)} parts of chopped fresh leaves for 1 part of crumbled dried leaves, by volume.`],
  };
}

// ---- 16. Guitar string tension ----------------------------------------------------------------

// Mersenne's law: f = (1 / 2L) sqrt(T / μ), so T = μ (2 L f)². Plain steel: μ = ρ π d² / 4.
export const J3L_STEEL = 7850; // kg/m³ (EN 1993-1-1)
export const J3L_LB_PER_IN = J3L_LB / J3L_IN; // kg/m for 1 lb/in

export function j3lStringTension({ scaleUnit = 'in', scale, pitch = 'note', note = '4', octave = 4, freq = 329.63, a4 = 440, string = 'plain', gauge = 0.010, unitWeight = 0.00002215 }) {
  pick(scaleUnit, ['in', 'mm'], 'scaleUnit');
  const L = need(scale, 'scale', { min: 10, max: 1000 }) * (scaleUnit === 'in' ? J3L_IN : 0.001);
  pick(pitch, ['note', 'freq'], 'pitch');
  need(a4, 'a4', { min: 400, max: 480 });
  let f;
  if (pitch === 'note') {
    pick(String(note), BP_NOTES.map((_, i) => String(i)), 'note');
    need(octave, 'octave', { min: 0, max: 8, int: true });
    f = bpNoteHz((octave + 1) * 12 + Number(note), a4);
  } else f = need(freq, 'freq', { min: 10, max: 5000 });
  pick(string, ['plain', 'unitWeight'], 'string');
  let mu;
  if (string === 'plain') { const d = need(gauge, 'gauge', { min: 0.005, max: 0.1 }) * J3L_IN; mu = (J3L_STEEL * Math.PI * d * d) / 4; } else mu = need(unitWeight, 'unitWeight', { min: 0.000001, max: 0.01 }) * J3L_LB_PER_IN;
  const N = mu * (2 * L * f) ** 2;
  return {
    values: {
      lbf: qty(N / J3L_LBF, 'lbf'), newtons: qty(N, 'N'), kgf: qty(N / J3L_G0, 'kgf'), freq: qty(f, 'Hz'),
      gm: qty(mu * 1000, 'g/m'), length: qty(L * 1000, 'mm'),
      rows: [
        { step: 'Mass per length', working: string === 'plain' ? `7,850 kg/m³ x π x ${fx(gauge, 4)} in² / 4 = ${(mu / J3L_LB_PER_IN).toExponential(4)} lb/in` : `${(mu / J3L_LB_PER_IN).toExponential(4)} lb/in from the maker's table` },
        { step: 'Tension', working: `${(mu).toExponential(4)} kg/m x (2 x ${fx(L, 4)} m x ${fx(f, 2)} Hz)² = ${fx(N, 2)} N` },
      ],
    },
    assumptions: ['T = μ (2 L f)², from Mersenne\'s law for an ideal flexible string vibrating between the nut and the saddle.'],
  };
}

// ---- 17. Fret positions -----------------------------------------------------------------------

export function j3lFrets({ unit = 'in', scale, frets = 22 }) {
  pick(unit, ['in', 'mm'], 'unit');
  const L = need(scale, 'scale', { min: 10, max: 1000 });
  const n = need(frets, 'frets', { min: 1, max: 36, int: true });
  const u = unit;
  const pos = (k) => L * (1 - 2 ** (-k / 12));
  const rows = Array.from({ length: n }, (_, i) => ({ fret: i + 1, fromNut: qty(pos(i + 1), u), fromPrevious: qty(pos(i + 1) - pos(i), u), toSaddle: qty(L - pos(i + 1), u) }));
  return {
    values: {
      twelfth: qty(pos(12), u), first: qty(pos(1), u), last: qty(pos(n), u), ratio: qty(2 ** (1 / 12)), rows,
    },
    assumptions: ['Twelve tone equal temperament: each fret shortens the vibrating length by the factor 2^(1/12), so fret n sits at L (1 - 2^(-n/12)) from the nut.'],
  };
}

// ---- 18. Music intervals ----------------------------------------------------------------------

export const J3L_INTERVALS = ['Unison', 'Minor second', 'Major second', 'Minor third', 'Major third', 'Perfect fourth', 'Tritone (augmented fourth or diminished fifth)', 'Perfect fifth', 'Minor sixth', 'Major sixth', 'Minor seventh', 'Major seventh', 'Octave'];
const JUST = [[1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [45, 32], [3, 2], [8, 5], [5, 3], [9, 5], [15, 8], [2, 1]];
export function j3lIntervalName(semis) {
  if (semis <= 12) return J3L_INTERVALS[semis];
  const oct = Math.floor(semis / 12); const rest = semis % 12;
  if (rest === 0) return `${oct} octaves`;
  return `${J3L_INTERVALS[rest]} plus ${oct === 1 ? 'an octave' : `${oct} octaves`}`;
}

export function j3lInterval({ note1 = '0', octave1 = 4, note2 = '4', octave2 = 4, a4 = 440 }) {
  for (const [v, f] of [[note1, 'note1'], [note2, 'note2']]) pick(String(v), BP_NOTES.map((_, i) => String(i)), f);
  need(octave1, 'octave1', { min: 0, max: 8, int: true }); need(octave2, 'octave2', { min: 0, max: 8, int: true });
  need(a4, 'a4', { min: 400, max: 480 });
  const m1 = (octave1 + 1) * 12 + Number(note1); const m2 = (octave2 + 1) * 12 + Number(note2);
  const lo = Math.min(m1, m2); const hi = Math.max(m1, m2); const semis = hi - lo;
  const simple = semis % 12 === 0 && semis > 0 ? 12 : semis % 12;
  // A compound interval: the simple just ratio doubled for each octave above it, in lowest terms.
  let [jn, jd] = JUST[simple];
  jn *= 2 ** ((semis - simple) / 12);
  while (jd % 2 === 0 && jn % 2 === 0) { jn /= 2; jd /= 2; }
  const label = (m) => `${BP_NOTES[m % 12]}${Math.floor(m / 12) - 1}`;
  return {
    values: {
      name: j3lIntervalName(semis), semitones: semis, cents: semis * 100, ratio: qty(2 ** (semis / 12)),
      just: `${jn}:${jd} (${fx(1200 * Math.log2(jn / jd), 1)} cents)`, inversion: J3L_INTERVALS[12 - simple],
      low: `${label(lo)}, ${fx(bpNoteHz(lo, a4), 2)} Hz`, high: `${label(hi)}, ${fx(bpNoteHz(hi, a4), 2)} Hz`,
      table: J3L_INTERVALS.map((nm, i) => ({ semitones: i, name: nm, ratio: qty(2 ** (i / 12)), just: `${JUST[i][0]}:${JUST[i][1]}` })),
    },
    assumptions: ['Twelve tone equal temperament: each semitone multiplies the frequency by 2^(1/12) and is 100 cents; the just ratio is the nearest simple whole number ratio of the interval.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    j3lErg, j3lFip, j3lGaa, j3lHandicap, j3lHeptathlon, j3lMagicNumber, j3lNetRunRate, j3lPasserRating, j3lFishWeight, j3lHorseWeight,
    j3lHammock, j3lHelium, j3lPartyDrinks, j3lMicrowave, j3lHerbs, j3lStringTension, j3lFrets, j3lInterval,
  },
};
