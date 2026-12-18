import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../lib/atlas/atlas-model.js';
import { RANKINGS } from '../lib/atlas/rankings.js';

const LANGS = ['en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'pl', 'ja'];
const page = (r, language) => build({ family: r.family, surface: 'rankings', entity: r.id, language, market: null, keyword: null });

// Whether a text states a number as a whole token (199, not 1990 or 1.99).
const states = (text, n) => new RegExp('(^|[^\\d.,])' + n + '($|[^\\d.,])').test(text);

test('every ranking and language lists exactly as many countries as the page states', () => {
  // The description, answer, method line and FAQ quote the number of countries
  // measured, and the FAQ says a missing country is one the measure does not
  // reach. The table therefore has to carry that many rows, including on the
  // world lists, which run past the fifty rows the table used to stop at.
  let above50 = 0;
  let built = 0;
  for (const r of RANKINGS) {
    for (const L of LANGS) {
      const m = page(r, L);
      if (m.refused) continue;
      built++;
      const n = m.table.rows.length;
      if (n > 50) above50++;
      // The description, answer and method line state the count the table carries.
      assert.ok(states(m.description, n), r.id + ' in ' + L + ' lists ' + n + ' countries but the description says: ' + m.description);
      assert.ok(states(m.paragraphs[0], n), r.id + ' in ' + L + ' lists ' + n + ' countries but the answer says: ' + m.paragraphs[0]);
      assert.ok(states(m.paragraphs[2], n), r.id + ' in ' + L + ' lists ' + n + ' countries but the method says: ' + m.paragraphs[2]);
      // One row per country, no country twice.
      assert.equal(new Set(m.table.rows.map((row) => row.cells[1])).size, n, r.id + ' in ' + L + ' repeats a country');
      // Ranks run 1..n without gaps, so the last row is the other end of the list.
      m.table.rows.forEach((row, i) => assert.equal(row.cells[0], String(i + 1)));
    }
  }
  assert.ok(built >= RANKINGS.length * LANGS.length - 2, 'only ' + built + ' ranking pages built');
  assert.ok(above50 > 0, 'no ranking above fifty countries, so this test no longer covers the cap');
});

test('the two world lists are the same countries in opposite order', () => {
  // With every row listed, the cheapest and the most expensive world lists
  // cover the same population; a truncated table would show two disjoint tops.
  const cheap = page(RANKINGS.find((r) => r.id === 'cheapest-countries'), 'en');
  const dear = page(RANKINGS.find((r) => r.id === 'most-expensive-countries'), 'en');
  assert.equal(cheap.table.rows.length, dear.table.rows.length);
  const a = new Set(cheap.table.rows.map((r) => r.cells[1]));
  const b = new Set(dear.table.rows.map((r) => r.cells[1]));
  assert.deepEqual([...a].sort(), [...b].sort());
});

// The value cell is formatted for the page language (num(): Intl, at most two
// decimals), so read it back with that language's own separators rather than
// assuming a dot.
const parseCell = (text, language) => {
  const parts = new Intl.NumberFormat(language).formatToParts(12345.6);
  const group = parts.find((p) => p.type === 'group')?.value;
  const decimal = parts.find((p) => p.type === 'decimal').value;
  let s = String(text).replace(/\s/g, '');
  if (group) s = s.split(group).join('');
  const v = Number(s.split(decimal).join('.'));
  assert.ok(Number.isFinite(v), 'cannot read the value cell ' + JSON.stringify(text) + ' in ' + language);
  return v;
};

// The direction a ranking's own title claims, read from its id rather than
// from its `direction` field, so that a flipped field is caught too.
const worldBuiltInEnglish = () => !page(RANKINGS.find((r) => r.id === 'cheapest-countries'), 'en').refused && !page(RANKINGS.find((r) => r.id === 'most-expensive-countries'), 'en').refused;

const claimedDirection = (id) => (id.startsWith('cheapest') ? 'asc' : id.startsWith('most-expensive') ? 'desc' : null);

test('every ranking table is sorted by its measure in the direction its title claims', () => {
  // rows.length matching the stated count says nothing about order: a table
  // listed back to front, or with two rows swapped, still has every country
  // once and ranks 1..n. The ranked value itself has to move the right way.
  let checked = 0;
  for (const r of RANKINGS) {
    const dir = claimedDirection(r.id);
    assert.ok(dir, r.id + ' does not say which end of the list it is');
    assert.equal(r.direction, dir, r.id + ' sorts ' + r.direction + ' but its title claims ' + dir);
    for (const L of LANGS) {
      const m = page(r, L);
      if (m.refused) continue;
      const rows = m.table.rows;
      assert.ok(rows.length >= 2, r.id + ' in ' + L + ' has too few rows to have an order');
      rows.forEach((row, i) => assert.equal(row.cells[0], String(i + 1), r.id + ' in ' + L + ' rank ' + row.cells[0] + ' at row ' + (i + 1)));
      const values = rows.map((row) => parseCell(row.cells[2], L));
      for (let i = 1; i < values.length; i++) {
        const ok = dir === 'asc' ? values[i - 1] <= values[i] : values[i - 1] >= values[i];
        assert.ok(ok, r.id + ' in ' + L + ' is out of ' + dir + ' order at rank ' + i + '/' + (i + 1) + ': ' + values[i - 1] + ' then ' + values[i]);
      }
      // A list that runs the wrong way end to end would still fail above, but
      // an all-equal column would pass it; require the ends to differ.
      const first = values[0];
      const last = values[values.length - 1];
      assert.ok(dir === 'asc' ? first < last : first > last, r.id + ' in ' + L + ' does not run ' + dir + ': ' + first + ' .. ' + last);
      checked++;
    }
  }
  // Both world lists and the Europe list, in every language they build in.
  for (const id of ['cheapest-countries', 'most-expensive-countries', 'cheapest-countries-europe']) {
    assert.ok(RANKINGS.some((r) => r.id === id), id + ' is no longer declared, so this test no longer covers it');
  }
  assert.ok(checked >= RANKINGS.length * LANGS.length - 2, 'only ' + checked + ' ranking tables checked');
});

test('the cheapest world list is the most expensive world list read backwards', () => {
  // Strict row by row reversal does not hold: the World Bank ratio has tied
  // values, and the ascending sort is stable, so tied countries keep the same
  // relative order in both lists rather than swapping. What must hold is that
  // the runs of equal displayed values come in exactly reverse order and hold
  // the same countries. Ties within a run are not an ordering claim the page
  // makes, so their internal order is not asserted.
  const runs = (m, L) => {
    const out = [];
    for (const row of m.table.rows) {
      const v = parseCell(row.cells[2], L);
      if (!out.length || out[out.length - 1].v !== v) out.push({ v, countries: [] });
      out[out.length - 1].countries.push(row.cells[1]);
    }
    return out.map((g) => ({ v: g.v, countries: g.countries.sort() }));
  };
  let compared = 0;
  for (const L of LANGS) {
    const cheap = page(RANKINGS.find((r) => r.id === 'cheapest-countries'), L);
    const dear = page(RANKINGS.find((r) => r.id === 'most-expensive-countries'), L);
    if (cheap.refused || dear.refused) continue;
    compared++;
    const a = runs(cheap, L);
    const b = runs(dear, L).reverse();
    assert.ok(a.length > 1, 'the world list has a single value, so its order proves nothing');
    assert.deepEqual(a, b, 'the cheapest world list in ' + L + ' is not the most expensive one reversed');
    // Where a country's value is unique the reversal is exact: first of one is
    // last of the other.
    if (a[0].countries.length === 1) assert.equal(cheap.table.rows[0].cells[1], dear.table.rows[dear.table.rows.length - 1].cells[1]);
    if (a[a.length - 1].countries.length === 1) assert.equal(dear.table.rows[0].cells[1], cheap.table.rows[cheap.table.rows.length - 1].cells[1]);
  }
  assert.ok(compared >= 1 && worldBuiltInEnglish(), 'the world lists were not compared in English');
});
