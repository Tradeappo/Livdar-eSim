// Package J, 27 December 2026: the display rules of four APPROVED regulated
// travel tools, checked against the official texts read that day, and the
// cancellation notice rule of Regulation (EC) No 261/2004, Article 5(1)(c), in
// the flight delay compensation calculator.
//
// Every expected value below is worked out by hand from the official text
// quoted next to it (not read back from the engine): the verdict a text gives,
// the band amount, half of it, or zero.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug, ENGINE_TOOLKIT_REVIEWED } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { isShown } from '../lib/tools-engine/form-state.js';
import { FIELD_VISIBILITY } from '../lib/tools-engine/field-visibility.js';

const defaultsOf = (tool) => resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });

test('etias-eta-checker: the nationality is asked again in airside transit', () => {
  // GOV.UK, Visa to pass through the UK in transit (Content API, read on 27 December 2026): "You might need a Direct
  // Airside Transit visa if you: will be changing flights in the UK on your way to another country; will not go through
  // UK border control", and "What you need to do depends on your nationality". The Immigration (Passenger Transit Visa)
  // Order 2014, article 3: "Subject to article 4, a transit passenger is required to hold a transit visa", a transit
  // passenger being a national of a country in its Schedule 1 (article 2). So the nationality matters in airside transit
  // and the rule that hid it there is removed; the field is asked for another passport, as before the rule.
  const tool = engineToolBySlug('etias-eta-checker');
  assert.equal(FIELD_VISIBILITY['etias-eta-checker'].nationality, undefined);
  const nationality = tool.inputs.find((f) => f.name === 'nationality');
  const base = defaultsOf(tool);
  for (const route of ['stay', 'landside', 'airside']) {
    for (const permission of [false, true]) assert.equal(isShown(nationality, { ...base, route, permission }), true, `${route}, permission ${permission}`);
  }
  for (const passport of ['britishIrish', 'dual', 'botc']) assert.equal(isShown(nationality, { ...base, passport }), false, passport);
  // The answer is unchanged: no ETA in airside transit (GOV.UK ETA page: "You do not need an ETA to travel to the UK if
  // ... you're transiting through a UK airport without passing through border control (airside)").
  for (const n of ['usa', 'europe', 'visa', 'unsure']) assert.equal(runTool(tool, { ...base, route: 'airside', nationality: n }).values.verdict, 'airside', n);
});

test('international-driving-permit-checker: the length of stay is asked for every country and licence', () => {
  // GOV.UK Driving abroad, international driving permit table (Content API, read on 27 December 2026, the 144 rows equal
  // the tool's snapshot). Belgium: "You can use a UK, Gibraltar, Guernsey, Jersey, or Isle of Man photocard driving licence
  // for up to 6 months without an IDP"; Denmark: the same licences "for periods up to 90 days"; Portugal: "for periods up to
  // 185 days". FCDO travel advice, Nigeria (updated 17 December 2026): "You can drive in Nigeria with a UK driving licence
  // for up to 3 months. If you stay longer than 3 months, you will need a 1968 international driving permit (IDP)." The
  // stay matters with those licences and in those countries, where the rule hid it, so the rule is removed.
  const tool = engineToolBySlug('international-driving-permit-checker');
  assert.equal(FIELD_VISIBILITY['international-driving-permit-checker'], undefined);
  const stay = tool.inputs.find((f) => f.name === 'stay');
  const base = defaultsOf(tool);
  for (const [country, licence] of [['belgium', 'crown'], ['denmark', 'iom'], ['portugal', 'crown'], ['nigeria', 'gbni'], ['france', 'gbni'], ['singapore', 'gbni']]) {
    for (const hire of [false, true]) assert.equal(isShown(stay, { ...base, country, licence, hire }), true, `${country} ${licence} hire ${hire}`);
  }
  // The answers are unchanged (worked examples): France needs no IDP with a GB or NI photocard (table: no IDP in the EU);
  // Germany allows 6 months (181 days at least), so 120 days needs none; the Bahamas need a 1968 IDP over 90 days.
  const verdict = (o) => runTool(tool, { ...base, ...o }).values.verdict;
  assert.equal(verdict({ country: 'france', stay: 14 }), 'notNeeded');
  assert.equal(verdict({ country: 'germany', stay: 120 }), 'notNeeded');
  assert.equal(verdict({ country: 'the-bahamas', stay: 120 }), 'needed');
});

test('passport-validity-checker: the issue date is asked under both rules', () => {
  // FCDO travel advice, entry requirements (GOV.UK Content API, read on 27 December 2026), for destinations outside the
  // Schengen area, checked with the months rule: Bosnia and Herzegovina, "have a 'date of issue' less than 10 years before
  // the date you arrive" and "have an 'expiry date' at least 90 days after the date you plan to leave"; Montenegro, "have
  // been issued less than 10 years before the date you enter Montenegro". The issue date matters under the months rule
  // too, so the rule that hid it there is removed. The months rule still checks the expiry only (method: "Other rules:
  // expiry on or after departure + the months you enter").
  const tool = engineToolBySlug('passport-validity-checker');
  assert.equal(FIELD_VISIBILITY['passport-validity-checker'].issued, undefined);
  const issued = tool.inputs.find((f) => f.name === 'issued');
  const base = defaultsOf(tool);
  for (const rule of ['schengen', 'custom']) assert.equal(isShown(issued, { ...base, rule }), true, rule);
  // Worked example, by hand: Schengen Borders Code Article 6(1)(a)(i), valid "at least three months after the intended
  // date of departure": leaving 20 April 2027 needs an expiry on or after 20 July 2027; 30 June 2027 is too early.
  const old = runTool(tool, { ...base, rule: 'schengen', issued: '2016-05-01', expiry: '2027-06-30', departure: '2027-04-20' });
  assert.equal(old.values.needed, '2027-07-20');
  assert.equal(old.values.ok, false);
  // Months rule, 6 months after leaving on 20 April 2027: 20 October 2027; the issue date does not change the answer.
  const months = (iso) => runTool(tool, { ...base, rule: 'custom', extraMonths: 6, issued: iso, expiry: '2027-10-20', departure: '2027-04-20' }).values;
  assert.equal(months('2019-03-01').ok, true);
  assert.equal(months('2010-01-01').ok, true);
  assert.equal(months('2010-01-01').issuedOk, null);
});
