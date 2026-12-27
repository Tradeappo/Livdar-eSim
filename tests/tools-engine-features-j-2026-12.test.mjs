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
  // No ETA in airside transit (GOV.UK ETA page: "You do not need an ETA to travel to the UK if ... you're transiting
  // through a UK airport without passing through border control (airside)"). Since dd7c5ff0 (Wave 13b) a visa national,
  // or someone unsure of their group, is also told to check the Direct Airside Transit visa: the field now matters there.
  for (const n of ['usa', 'europe']) assert.equal(runTool(tool, { ...base, route: 'airside', nationality: n }).values.verdict, 'airside', n);
  for (const n of ['visa', 'unsure']) assert.equal(runTool(tool, { ...base, route: 'airside', nationality: n }).values.verdict, 'airsideCheck', n);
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

test('flight-delay-compensation-calculator: a cancellation the passenger was told of in time (Article 5(1)(c))', async () => {
  // Regulation (EC) No 261/2004, Article 5(1)(c) (EUR-Lex; the UK text on legislation.gov.uk has the same words, both read
  // on 27 December 2026): compensation "unless: (i) they are informed of the cancellation at least two weeks before the
  // scheduled time of departure; or (ii) ... between two weeks and seven days before ... and are offered re-routing,
  // allowing them to depart no more than two hours before the scheduled time of departure and to reach their final
  // destination less than four hours after the scheduled time of arrival; or (iii) ... less than seven days before ...
  // no more than one hour before ... less than two hours after". Article 7(1): EUR 250, 400, 600 (UK: GBP 220, 350,
  // 520); Article 7(2): half when the reroute arrives no more than 2, 3 or 4 hours late. Regulation (EU) 2026/2202, new
  // Article 5(5), for EU flights from 23 October 2027: 14 calendar days, or less than 14 days with a reroute leaving no
  // more than one hour early and arriving less than two hours late; new Article 7(2): half only over 3,500 km, up to
  // 4 hours late. Every amount below is the band amount, half of it or zero, read off those texts.
  const { readFileSync } = await import('node:fs');
  const { placeIndex } = await import('../lib/tools-engine/places.js');
  const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));
  const tool = engineToolBySlug('flight-delay-compensation-calculator');
  const base = defaultsOf(tool);
  const route = (o, d) => ({ origin: places.get(o), destination: places.get(d) });
  const SHORT = route('LHR', 'CDG'), MEDIUM = route('LHR', 'ATH'), LONG = route('FRA', 'JFK'), UK_LONG = route('LHR', 'JFK');
  const run = (o) => runTool(tool, { ...base, problem: 'cancelled', flightDate: '2027-01-10', ...o }, { places });
  const due = (o) => run(o).values.due;
  // The distance bands the cases rely on.
  assert.equal(run(SHORT).values.band, 'Up to 1,500 km');
  assert.equal(run(MEDIUM).values.band, '1,500 to 3,500 km');
  assert.equal(run(LONG).values.band, 'Over 3,500 km');
  assert.equal(run({ ...UK_LONG, regime: 'uk' }).values.band, 'Over 3,500 km');

  // (i) Told at least 2 weeks before: nothing, whatever the reroute, in each band and under both regimes.
  for (const r of [SHORT, MEDIUM, LONG]) for (const regime of ['eu', 'uk']) {
    const x = run({ ...r, regime, notice: 'over14', rerouteDelayHours: 10, rerouteEarlyHours: 5 });
    assert.equal(x.values.due, 0, `${regime} over14`);
    assert.equal(x.values.reason, 'cancellation_notice_over14');
    assert.deepEqual(x.warnings.filter((w) => w.startsWith('cancellation_')), ['cancellation_notice_over14']);
    assert.ok(!x.warnings.includes('extraordinary_circumstances'));
  }

  // (ii) Told at least 7 days but less than 2 weeks before: nothing with a reroute leaving no more than 2 hours early and
  // arriving less than 4 hours late. Boundaries: 2 hours early is still within, 4 hours late is not.
  const mid = { notice: 'days7to14' };
  assert.equal(due({ ...SHORT, ...mid, rerouteEarlyHours: 2, rerouteDelayHours: 3.99 }), 0);
  assert.equal(due({ ...MEDIUM, ...mid, rerouteEarlyHours: 2, rerouteDelayHours: 3.99 }), 0);
  assert.equal(run({ ...LONG, ...mid, rerouteEarlyHours: 2, rerouteDelayHours: 3.99 }).values.reason, 'cancellation_reroute_days7to14');
  // Leaving 2.5 hours early: not within (ii); arriving 1 hour late, Article 7(2) halves: 250 / 2 = 125.
  assert.equal(due({ ...SHORT, ...mid, rerouteEarlyHours: 2.5, rerouteDelayHours: 1 }), 125);
  // Arriving exactly 4 hours late: not within (ii). Article 7(2)(c) "does not exceed ... by four hours": 600 / 2 = 300
  // over 3,500 km; 4 hours is past the 2 hour limit of the short band, so EUR 250 in full, and past 3 hours: EUR 400.
  assert.equal(due({ ...LONG, ...mid, rerouteDelayHours: 4 }), 300);
  assert.equal(due({ ...SHORT, ...mid, rerouteDelayHours: 4 }), 250);
  assert.equal(due({ ...MEDIUM, ...mid, rerouteDelayHours: 4 }), 400);
  // No reroute offered: the full amount.
  assert.equal(due({ ...MEDIUM, ...mid }), 400);

  // (iii) Told less than 7 days before (the default): nothing with a reroute leaving no more than 1 hour early and
  // arriving less than 2 hours late. An offer of a flight at the original times counts once ticked.
  assert.equal(base.notice, 'under7');
  assert.equal(due({ ...LONG, rerouteOffered: true }), 0);
  assert.equal(due({ ...LONG }), 600, 'no reroute offered: the full amount, as before the notice was asked');
  assert.equal(due({ ...SHORT, rerouteEarlyHours: 1, rerouteDelayHours: 1.99 }), 0);
  assert.equal(run({ ...MEDIUM, rerouteDelayHours: 1.5 }).values.reason, 'cancellation_reroute_under7');
  // Leaving 1.5 hours early: not within (iii); arriving 1 hour late is within every band's limit: half.
  assert.equal(due({ ...SHORT, rerouteEarlyHours: 1.5, rerouteDelayHours: 1 }), 125);
  assert.equal(due({ ...MEDIUM, rerouteEarlyHours: 1.5, rerouteDelayHours: 1 }), 200);
  assert.equal(due({ ...LONG, rerouteEarlyHours: 1.5, rerouteDelayHours: 1 }), 300);
  // Leaving 3 hours early and arriving on time, ticked as offered: Article 7(2) halves (the arrival does not exceed the
  // scheduled one by 2 hours).
  assert.equal(due({ ...SHORT, rerouteOffered: true, rerouteEarlyHours: 3 }), 125);
  // Arriving exactly 2 hours late: not within (iii); Article 7(2) halves in each band (2, 3 and 4 hour limits).
  assert.equal(due({ ...SHORT, rerouteDelayHours: 2 }), 125);
  assert.equal(due({ ...MEDIUM, rerouteDelayHours: 2 }), 200);
  assert.equal(due({ ...LONG, rerouteDelayHours: 2 }), 300);
  assert.equal(due({ ...SHORT, rerouteDelayHours: 2.5 }), 250);

  // The default notice keeps the earlier answer for every reroute outside (iii): half when the reroute arrives within
  // the band's limit, else the full amount (the formula of Article 7(2) as the tool applied it before).
  for (const [r, amount, limit] of [[SHORT, 250, 2], [MEDIUM, 400, 3], [LONG, 600, 4]]) {
    for (const late of [0, 2, 2.5, 3, 3.5, 4, 4.5, 6]) {
      assert.equal(due({ ...r, rerouteDelayHours: late }), late > 0 && late <= limit ? amount / 2 : amount, `${amount} band, ${late} h`);
    }
  }

  // UK261: the same Article 5(1)(c), amounts in pounds, no intra-EU band.
  const uk = { regime: 'uk' };
  assert.equal(due({ ...UK_LONG, ...uk, notice: 'over14' }), 0);
  assert.equal(due({ ...SHORT, ...uk, notice: 'days7to14', rerouteEarlyHours: 2, rerouteDelayHours: 3 }), 0);
  assert.equal(due({ ...SHORT, ...uk, notice: 'days7to14', rerouteEarlyHours: 2, rerouteDelayHours: 4 }), 220);
  assert.equal(due({ ...MEDIUM, ...uk, rerouteDelayHours: 1.5 }), 0);
  assert.equal(due({ ...MEDIUM, ...uk, rerouteDelayHours: 2.5 }), 175);
  assert.equal(due({ ...UK_LONG, ...uk, rerouteEarlyHours: 3, rerouteDelayHours: 1 }), 260);
  assert.equal(run({ ...UK_LONG, ...uk, rerouteDelayHours: 1 }).warnings[0], 'cancellation_reroute_under7');

  // EU flights from 23 October 2027: 14 calendar days, else a reroute within 1 hour early and under 2 hours late,
  // whichever of the two shorter notices is chosen; the reduction only over 3,500 km.
  const later = { flightDate: '2028-01-10' };
  const amendedNotice = run({ ...MEDIUM, ...later, notice: 'over14', rerouteDelayHours: 10 });
  assert.equal(amendedNotice.values.due, 0);
  assert.deepEqual(amendedNotice.warnings, ['cancellation_notice_amended', 'eu261_amended_2027']);
  // UK261 is not amended: the same date keeps Article 5(1)(c)(i).
  assert.equal(run({ ...UK_LONG, regime: 'uk', ...later, notice: 'over14' }).values.reason, 'cancellation_notice_over14');
  const amendedReroute = run({ ...SHORT, ...later, notice: 'days7to14', rerouteEarlyHours: 1, rerouteDelayHours: 1.5 });
  assert.equal(amendedReroute.values.due, 0);
  assert.deepEqual(amendedReroute.warnings, ['cancellation_reroute_amended', 'eu261_amended_2027']);
  assert.equal(due({ ...SHORT, ...later, rerouteDelayHours: 1.99 }), 0);
  // Within (ii) of the old text but not of the new one: 2 hours early, 3 hours late. New Article 7(2)(a) halves only
  // a reroute "at a later time", and the cuts of new Article 7(3) for an earlier reroute (if taken) are not applied:
  // the full amount in every band. A reroute leaving on time and arriving 3 hours late is halved over 3,500 km only.
  assert.equal(due({ ...SHORT, ...later, notice: 'days7to14', rerouteEarlyHours: 2, rerouteDelayHours: 3 }), 250);
  assert.equal(due({ ...MEDIUM, ...later, notice: 'days7to14', rerouteEarlyHours: 2, rerouteDelayHours: 3 }), 400);
  assert.equal(due({ ...LONG, ...later, notice: 'days7to14', rerouteEarlyHours: 2, rerouteDelayHours: 3 }), 600);
  assert.equal(due({ ...LONG, ...later, notice: 'days7to14', rerouteDelayHours: 3 }), 300);
  assert.equal(due({ ...MEDIUM, ...later, notice: 'days7to14', rerouteDelayHours: 3 }), 400);
  // Before that date the old text applies: the same reroute is within (ii).
  assert.equal(due({ ...SHORT, notice: 'days7to14', rerouteEarlyHours: 2, rerouteDelayHours: 3 }), 0);

  // A delay and a denied boarding do not read the notice or the reroute's departure.
  const denied = { ...LONG, problem: 'denied', notice: 'over14', rerouteEarlyHours: 0.5 };
  assert.equal(due(denied), 600);
  assert.equal(due({ ...denied, rerouteDelayHours: 1.5 }), 300);
  assert.equal(due({ ...LONG, problem: 'delay', delayHours: 5, notice: 'over14', rerouteOffered: true }), 600);
  // Denied boarding with a reroute that arrives on time: Article 7(2) allows the 50% cut for an arrival that "does not
  // exceed the scheduled arrival time" by 2, 3 or 4 hours, so 0 hours late halves it too once the passenger says a
  // reroute was offered (before, 0 hours read as no reroute and the full amount was given).
  assert.equal(due({ ...denied, rerouteOffered: true }), 300);
  assert.equal(due({ ...SHORT, problem: 'denied', rerouteOffered: true }), 125);
  assert.equal(due({ ...SHORT, problem: 'denied', rerouteOffered: true, rerouteDelayHours: 2.5 }), 250);

  // The notice and the reroute's departure are asked for a cancellation only, the offer for a cancellation or a denied
  // boarding; the notice choices carry the boundaries of the text: 14 days or more is (i), 7 days or more but under 14
  // is (ii), under 7 days is (iii).
  for (const name of ['notice', 'rerouteOffered', 'rerouteEarlyHours']) {
    const f = tool.inputs.find((i) => i.name === name);
    assert.equal(isShown(f, { ...base, problem: 'cancelled' }), true, name);
    assert.equal(isShown(f, { ...base, problem: 'delay' }), false, `${name} delay`);
    assert.equal(isShown(f, { ...base, problem: 'denied' }), name === 'rerouteOffered', `${name} denied`);
  }
  const labels = Object.fromEntries(tool.inputs.find((i) => i.name === 'notice').options.map((o) => [o.value, o.label]));
  assert.equal(labels.over14, '2 weeks (14 days) or more');
  assert.equal(labels.days7to14, '7 days to under 2 weeks');
  assert.equal(labels.under7, 'Less than 7 days');
  assert.match(tool.inputs.find((i) => i.name === 'notice').label, /before departure/);
  assert.equal(runTool(tool, { ...base, ...LONG, problem: 'cancelled', notice: 'later' }, { places }).ok, false);

  // The default page and the worked examples keep their results: EUR 600 for Frankfurt to New York 5 hours late,
  // GBP 520 for London to New York under UK261, EUR 400 for Madrid to Berlin cancelled with a reroute 5 hours late.
  const def = runTool(tool, base, { places });
  assert.equal(def.values.dueText, 'EUR 600');
  assert.deepEqual(def.warnings, ['extraordinary_circumstances']);
  assert.equal(runTool(tool, { ...base, ...route('LHR', 'JFK'), regime: 'uk', problem: 'delay', delayHours: 5 }, { places }).values.dueText, 'GBP 520');
  assert.equal(runTool(tool, { ...base, ...route('MAD', 'BER'), regime: 'eu', problem: 'cancelled', delayHours: 0, rerouteDelayHours: 5, intraEu: true }, { places }).values.dueText, 'EUR 400');
});
