// December 2026: a Gibraltar, Guernsey, Jersey or Isle of Man licence follows the
// country note of the GOV.UK table where the note names it with the UK photocard
// licence, instead of "check with the embassy" everywhere. Found by the engine
// audit (the length of stay, shown for these licences since package J, changed
// nothing) and by the UK domain review. Every note below is quoted from the
// snapshot (GOV.UK "Check if you need an international driving permit", page
// updated 29 January 2025, read through the Content API on 19 December 2026,
// re-read on 27 December 2026 with the 144 rows unchanged).
import test from 'node:test';
import assert from 'node:assert/strict';
import { reIdp } from '../lib/tools-engine/families/regeurope/engines.js';
import { IDP_ROWS } from '../lib/tools-engine/families/regeurope/idp-data.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';

const run = (o) => reIdp({ country: 'france', licence: 'gbni', stay: 14, hire: false, ...o }).values.verdict;
const asm = (o) => reIdp({ country: 'france', licence: 'gbni', stay: 14, hire: false, ...o }).assumptions;

test('idp: the crownOk and iomOk flags restate the notes, row by row', () => {
  const ALL = /UK, Gibraltar, Guernsey, Jersey,? or Isle of Man photocard/;
  const GJ = /UK, Gibraltar, Guernsey,? or Jersey photocard/;
  for (const [code, , , , flags, note] of IDP_ROWS) {
    const f = flags.split(' ');
    assert.equal(f.includes('crownOk'), ALL.test(note) || GJ.test(note), `${code} crownOk`);
    assert.equal(f.includes('iomOk'), ALL.test(note) && !/licence from the Isle of Man/.test(note), `${code} iomOk`);
  }
  assert.equal(IDP_ROWS.filter((r) => r[4].split(' ').includes('crownOk')).length, 21);
  assert.equal(IDP_ROWS.filter((r) => r[4].split(' ').includes('iomOk')).length, 15);
});

test('idp: Gibraltar, Guernsey and Jersey licences follow the note where it names them', () => {
  // Belgium: "You can use a UK, Gibraltar, Guernsey, Jersey, or Isle of Man photocard driving licence for up to 6
  // months without an IDP." 6 months are at least 181 days.
  assert.equal(run({ country: 'belgium', licence: 'crown', stay: 181 }), 'notNeeded');
  assert.equal(run({ country: 'belgium', licence: 'crown', stay: 182 }), 'needed');
  // Portugal: the same licences "for periods up to 185 days".
  assert.equal(run({ country: 'portugal', licence: 'crown', stay: 185 }), 'notNeeded');
  assert.equal(run({ country: 'portugal', licence: 'crown', stay: 186 }), 'needed');
  // Estonia: "a UK, Gibraltar, Guernsey, or Jersey photocard driving licence for periods up to 90 days".
  assert.equal(run({ country: 'estonia', licence: 'crown', stay: 90 }), 'notNeeded');
  assert.equal(run({ country: 'estonia', licence: 'crown', stay: 91 }), 'needed');
  // Czechia and Hungary name them with no limit.
  assert.equal(run({ country: 'czechia', licence: 'crown', stay: 400 }), 'notNeeded');
  assert.equal(run({ country: 'hungary', licence: 'crown', stay: 400 }), 'notNeeded');
  // Notes that do not name them, or name only some of them, keep "check with the embassy". Croatia: "If you hold a
  // driving licence from Gibraltar, Jersey, Guernsey or the Isle of Man, you may need an IDP"; Malta: "a UK,
  // Gibraltar, or Jersey photocard ... If you hold a licence from Guernsey or the Isle of Man, you may need an IDP";
  // France names only the UK licence.
  for (const country of ['croatia', 'malta', 'cyprus', 'france', 'japan']) assert.equal(run({ country, licence: 'crown' }), 'crown', country);
});

test('idp: an Isle of Man licence follows the note only where it is named and nothing else is said', () => {
  // Denmark: "a UK, Gibraltar, Guernsey, Jersey, or Isle of Man photocard licence for periods up to 90 days".
  assert.equal(run({ country: 'denmark', licence: 'iom', stay: 90 }), 'notNeeded');
  assert.equal(run({ country: 'denmark', licence: 'iom', stay: 91 }), 'needed');
  assert.equal(run({ country: 'austria', licence: 'iom', stay: 400 }), 'notNeeded');
  // Italy and Latvia name it, then say it needs an IDP; Germany, Estonia and Hungary say so too.
  for (const country of ['italy', 'latvia', 'germany', 'estonia', 'hungary']) assert.equal(run({ country, licence: 'iom' }), 'needed', country);
  // Czechia: "If you hold a paper driving licence, or a licence from the Isle of Man, you may need an IDP."
  assert.equal(run({ country: 'czechia', licence: 'iom' }), 'crown');
  assert.equal(run({ country: 'france', licence: 'iom' }), 'crown');
  // A paper licence is unchanged everywhere.
  for (const country of ['belgium', 'france', 'austria']) assert.equal(run({ country, licence: 'paper' }), 'paper', country);
});

test('idp: the length of stay now counts for these licences, and the photocard condition is said', () => {
  assert.notEqual(run({ country: 'belgium', licence: 'crown', stay: 30 }), run({ country: 'belgium', licence: 'crown', stay: 200 }));
  assert.match(asm({ country: 'belgium', licence: 'crown', stay: 30 }).join(' '), /photocard licence: with a paper licence/);
  assert.deepEqual(asm({ country: 'belgium', licence: 'crown', stay: 200 }), []);
  assert.deepEqual(asm({ country: 'belgium' }), []);
  assert.deepEqual(asm({ country: 'france', licence: 'crown' }), []);
  const method = engineToolBySlug('international-driving-permit-checker').method.join(' ');
  assert.match(method, /Gibraltar, Guernsey and Jersey in 21 countries, the Isle of Man in 15/);
});
