// Owner decision, 28 December 2026: where official UK sources about Nigeria
// still conflict, give no verdict, show the uncertainty with both sources and
// send the reader to the Nigerian authority.
//
// Both pages read through the GOV.UK Content API on 28 December 2026:
// - GOV.UK "Check if you need an international driving permit (IDP)" (page
//   updated 29 January 2025): the row "Nigeria | 1968" has no note.
// - FCDO travel advice, Nigeria, Safety and security (updated 17 December
//   2026): "You can drive in Nigeria with a UK driving licence for up to 3
//   months." "If you stay longer than 3 months, you will need a 1968
//   international driving permit (IDP). For stays of more than a year, you
//   will need a Nigerian driver's licence."
// They agree on the 1968 convention and differ on short stays and on stays
// over a year, so the checker shows the data-driven status 'uncertain'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { reIdp } from '../lib/tools-engine/families/regeurope/engines.js';
import { IDP_ROWS, IDP_UNCERTAIN } from '../lib/tools-engine/families/regeurope/idp-data.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const run = (o) => reIdp({ country: 'nigeria', licence: 'gbni', stay: 14, hire: false, ...o }).values;

test('idp nigeria: the row keeps the published type and note, with the uncertain rule', () => {
  const row = IDP_ROWS.find((r) => r[0] === 'nigeria');
  assert.deepEqual(row, ['nigeria', 'Nigeria', '1968', 'uncertain', '', '']);
  // Every uncertain row has its sources, and every source entry is an uncertain row.
  assert.deepEqual(IDP_ROWS.filter((r) => r[3] === 'uncertain').map((r) => r[0]), Object.keys(IDP_UNCERTAIN));
  assert.equal(IDP_ROWS.filter((r) => r[3] === 'needed').length, 91, 'no other row changed rule');
});

test('idp nigeria: no verdict for a UK licence, whatever the stay or car hire', () => {
  for (const licence of ['gbni', 'paper']) {
    for (const stay of [1, 14, 90, 91, 120, 365, 366, 3650]) {
      for (const hire of [false, true]) {
        const v = run({ licence, stay, hire });
        assert.equal(v.verdict, 'uncertain', `${licence} ${stay} ${hire}`);
        assert.equal(v.type, 't1968', 'both sources imply the 1968 convention');
      }
    }
  }
  // Crown dependency licences keep "check with the embassy": the FCDO text speaks of a UK licence only.
  assert.equal(run({ licence: 'crown' }).verdict, 'crown');
  assert.equal(run({ licence: 'iom' }).verdict, 'crown');
  assert.equal(run({ licence: 'crown' }).sources, null);
});

test('idp nigeria: both sources quoted with their convention, and the authority named', () => {
  const v = run({});
  assert.match(v.sources, /GOV\.UK, Driving abroad: check if you need an international driving permit \(table, page updated 29 January 2025\), read on 28 December 2026/);
  assert.match(v.sources, /permit type "1968" and no note/);
  assert.match(v.sources, /FCDO travel advice, Nigeria: Safety and security \(updated 17 December 2026\), read on 28 December 2026/);
  assert.match(v.sources, /"You can drive in Nigeria with a UK driving licence for up to 3 months\."/);
  assert.match(v.sources, /If you stay longer than 3 months, you will need a 1968 international driving permit \(IDP\)\. For stays of more than a year, you will need a Nigerian driver’s licence\./);
  assert.equal(v.sources.match(/implies the 1968 convention/g).length, 2);
  assert.match(v.confirm, /Federal Road Safety Corps \(FRSC/);
  assert.match(v.confirm, /Nigerian High Commission or embassy/);
  for (const s of IDP_UNCERTAIN.nigeria.sources) assert.match(s.url, /^https:\/\/www\.gov\.uk\//);
});

test('idp nigeria: the result card shows the status like any other, and other countries are unchanged', () => {
  const t = engineToolBySlug('international-driving-permit-checker');
  assert.ok(t.terms.uncertain, 'the uncertain status has its words');
  assert.match(t.terms.uncertain, /Official UK sources differ/);
  const paths = t.output.stats.map((s) => s.path);
  assert.ok(paths.includes('sources') && paths.includes('confirm'));
  assert.ok(t.sources.some((s) => s.url === 'https://www.gov.uk/foreign-travel-advice/nigeria/safety-and-security'));
  const base = resolveDefaults(t, { today: '2026-12-28' });
  const r = runTool(t, { ...base, country: 'nigeria' });
  assert.equal(r.ok, true);
  assert.equal(r.values.verdict, 'uncertain');
  const fr = runTool(t, base);
  assert.equal(fr.values.verdict, 'notNeeded');
  assert.equal(fr.values.sources, null, 'no sources line outside an uncertain country');
  assert.equal(runTool(t, { ...base, country: 'ghana' }).values.verdict, reIdp({ country: 'ghana', licence: 'gbni', stay: 14 }).values.verdict);
  assert.equal(reIdp({ country: 'japan', licence: 'gbni', stay: 14 }).values.verdict, 'needed');
});
