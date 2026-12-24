// Family datafacts: exact values of every engine, checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dfGoldValue, dfPassportPhoto, dfVignette, dfMinimumWage, dfEuImport, dfCityTax, dfHamburgBand,
  DF_EU_VAT, DF_MIN_WAGE, DF_PHOTO, DF_CITY_TAX, DF_VIGNETTES,
} from '../lib/tools-engine/families/datafacts/engines.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';

const code = (fn, c, field) => assert.throws(fn, (e) => e.code === c && (field === undefined || e.field === field));

test('gold: melt value from weight, purity and price', () => {
  // 10 g x 18 / 24 = 7.5 g pure; x 100 = 750. 7.5 / 31.1034768 = 0.2411 ozt.
  const v = dfGoldValue({ metal: 'gold', weight: 10, weightUnit: 'g', purity: 18, purityUnit: 'karat', price: 100, priceUnit: 'g' }).values;
  assert.deepEqual([v.value, v.pureGrams, v.pureOzt, v.purityPct, v.karat, v.fineness, v.perGramItem, v.offer], [750, 7.5, 0.2411, 75, 18, 750, 75, null]);
  assert.deepEqual(v.purities.map((r) => [r.purity, r.value]), [['k24', 1000], ['k22', 916.67], ['k21', 875], ['k18', 750], ['k14', 583.33], ['k10', 416.67], ['k9', 375]]);
  // 1 ozt sterling at 30 per ozt: 0.925 x 30 = 27.75; offer 80% = 22.20.
  const s = dfGoldValue({ metal: 'silver', weight: 1, weightUnit: 'ozt', purity: 925, purityUnit: 'fineness', price: 30, priceUnit: 'ozt', payoutPct: 80 }).values;
  assert.deepEqual([s.value, s.pureGrams, s.pureOzt, s.offer, s.offerGap, s.karat], [27.75, 28.771, 0.925, 22.2, 5.55, null]);
  // 2 tola = 23.3276076 g; x 22 / 24 = 21.3836403 g; x 9,000 = 192,452.76.
  const t = dfGoldValue({ metal: 'gold', weight: 2, weightUnit: 'tola', purity: 22, purityUnit: 'karat', price: 9000, priceUnit: 'g' }).values;
  assert.deepEqual([t.value, t.grams, t.pureGrams], [192452.76, 23.328, 21.384]);
  // Price per kg, purity in percent, pennyweight: 20 dwt = 31.1034768 g x 0.5 x 50 = 777.59.
  const k = dfGoldValue({ metal: 'platinum', weight: 20, weightUnit: 'dwt', purity: 50, purityUnit: 'pct', price: 50000, priceUnit: 'kg' }).values;
  assert.equal(k.value, 777.59);
  code(() => dfGoldValue({ weight: 10, purity: 25, purityUnit: 'karat', price: 100 }), 'above_max', 'purity');
  code(() => dfGoldValue({ weight: 0, purity: 18, price: 100 }), 'below_min', 'weight');
  code(() => dfGoldValue({ weight: 10, purity: 18, price: 100, weightUnit: 'lb' }), 'invalid_option', 'weightUnit');
  code(() => dfGoldValue({ weight: 2e6, weightUnit: 'kg', purity: 18, price: 100 }), 'above_max', 'weight');
  code(() => dfGoldValue({ weight: 10, purity: 18, price: 100, payoutPct: 120 }), 'above_max', 'payoutPct');
});

test('passport photo: sizes, pixels and head heights', () => {
  const us = dfPassportPhoto({ country: 'us', dpi: '300' }).values;
  assert.deepEqual([us.size, us.sizeIn, us.px300, us.px600, us.head, us.headPx, us.bg], ['50.8 x 50.8 mm', '2 x 2 in', '600 x 600 px', '1200 x 1200 px', '25 to 35 mm', '295 to 413 px', 'whiteOff']);
  // 35 / 25.4 x 600 = 826.8 -> 827; 45 -> 1062.99 -> 1063; 29 mm -> 685; 34 mm -> 803.
  const uk = dfPassportPhoto({ country: 'uk', dpi: '600' }).values;
  assert.deepEqual([uk.size, uk.px300, uk.px600, uk.head, uk.headPx, uk.digital], ['35 x 45 mm', '413 x 531 px', '827 x 1063 px', '29 to 34 mm', '685 to 803 px', 'uk600']);
  // Schengen: 70% to 80% of 45 mm = 31.5 to 36 mm.
  const sv = dfPassportPhoto({ country: 'schengen', dpi: '300' }).values;
  assert.deepEqual([sv.head, sv.headPx, sv.headPct], ['31.5 to 36 mm', '372 to 425 px', '70% to 80% of the photo height']);
  const au = dfPassportPhoto({ country: 'au', dpi: '300' }).values;
  assert.deepEqual([au.size, au.rangeNote], ['35 to 40 x 45 to 50 mm', 'range']);
  const nz = dfPassportPhoto({ country: 'nz', dpi: '300' }).values;
  assert.deepEqual([nz.head, nz.headPx, nz.note], [null, null, 'nz80']);
  const cn = dfPassportPhoto({ country: 'cn', dpi: '300' }).values;
  assert.deepEqual([cn.size, cn.px300, cn.head], ['33 x 48 mm', '390 x 567 px', '28 to 33 mm']);
  assert.equal(us.all.length, Object.keys(DF_PHOTO).length);
  code(() => dfPassportPhoto({ country: 'xx' }), 'invalid_option', 'country');
  code(() => dfPassportPhoto({ country: 'us', dpi: '150' }), 'invalid_option', 'dpi');
});

test('vignettes: cheapest cover of the trip', () => {
  const at7 = dfVignette({ country: 'at', vehicle: 'car', days: 7 }).values;
  assert.deepEqual([at7.total, at7.passes, at7.singlePass, at7.single, at7.annual, at7.wait, at7.cur], [13, 1, 'd10', 13, 108.9, null, 'EUR']);
  // 12 days: two 10 day passes (26.00) beat a 2 month pass (32.60). ASFINAG tariffs from 1 January 2027.
  const at12 = dfVignette({ country: 'at', vehicle: 'car', days: 12 }).values;
  assert.deepEqual([at12.total, at12.passes, at12.plan[0].pass, at12.wait], [26, 2, 'd10', null]);
  // 25 days: one 2 month pass (32.60) beats three 10 day passes (39.00); online waiting period.
  const at25 = dfVignette({ country: 'at', vehicle: 'car', days: 25 }).values;
  assert.deepEqual([at25.total, at25.passes, at25.plan[0].pass, at25.wait], [32.6, 1, 'm2', 'atWait']);
  // Tie: Slovakia 30 days = one 30 day pass (17.10); fewer passes wins over equal cost.
  assert.equal(dfVignette({ country: 'sk', vehicle: 'car', days: 30 }).values.passes, 1);
  // 11 days: 10 day + 1 day = 22.80 < 32.60.
  const at11 = dfVignette({ country: 'at', vehicle: 'car', days: 11 }).values;
  assert.deepEqual([at11.total, at11.passes, at11.saving], [22.8, 2, 9.8]);
  assert.deepEqual(at11.plan, [{ pass: 'd10', count: 1, price: 13, subtotal: 13 }, { pass: 'd1', count: 1, price: 9.8, subtotal: 9.8 }]);
  // Hungary 20 days (rates from 1 January 2027): monthly 11,320 < two 10 day passes 13,980.
  assert.equal(dfVignette({ country: 'hu', vehicle: 'car', days: 20 }).values.total, 11320);
  // Slovenia motorcycle 14 days: 2 x 8 = 16; 7 days 8.
  const si = dfVignette({ country: 'si', vehicle: 'moto', days: 14 }).values;
  assert.deepEqual([si.total, si.passes, si.single, si.saving], [16, 2, 32, 16]);
  // Czechia 35 days: 30 days + 10 days = 780 CZK. Slovakia 1 day: 8.10; 2 days: one
  // 10 day pass (10.80) is cheaper than two day passes (16.20).
  assert.equal(dfVignette({ country: 'cz', vehicle: 'car', days: 35 }).values.total, 780);
  assert.equal(dfVignette({ country: 'sk', vehicle: 'car', days: 1 }).values.total, 8.1);
  assert.deepEqual([dfVignette({ country: 'sk', vehicle: 'car', days: 2 }).values.total, dfVignette({ country: 'sk', vehicle: 'car', days: 2 }).values.singlePass], [10.8, 'd10']);
  const ch = dfVignette({ country: 'ch', vehicle: 'moto', days: 3 }).values;
  assert.deepEqual([ch.total, ch.cur, ch.singlePass], [40, 'CHF', 'yCh']);
  const czm = dfVignette({ country: 'cz', vehicle: 'moto', days: 5 }).values;
  assert.deepEqual([czm.total, czm.needed, czm.plan, czm.single], [0, 'no', [], null]);
  // A full year: the annual pass.
  assert.equal(dfVignette({ country: 'at', vehicle: 'moto', days: 365 }).values.total, 43.5);
  assert.equal(DF_VIGNETTES.cz.car.find((p) => p.id === 'y').price, 2570);
  code(() => dfVignette({ country: 'bg', days: 3 }), 'invalid_option', 'country');
  code(() => dfVignette({ country: 'at', days: 0 }), 'below_min', 'days');
  code(() => dfVignette({ country: 'at', days: 366 }), 'above_max', 'days');
  code(() => dfVignette({ country: 'at', days: 2.5 }), 'not_an_integer', 'days');
});

test('minimum wage: monthly and hourly conversions', () => {
  // 1,425 x 12 / 52 / 40 = 8.22; week 328.85; year 17,100.
  const es = dfMinimumWage({ country: 'es', hours: 40 }).values;
  assert.deepEqual([es.monthly, es.hourly, es.weekly, es.yearly, es.eur, es.eurHourly, es.cur], [1425, 8.22, 328.85, 17100, 1425, 8.22, 'EUR']);
  // US 7.25 x 40 x 52 / 12 = 1,256.67.
  const us = dfMinimumWage({ country: 'us', hours: 40 }).values;
  assert.deepEqual([us.monthly, us.hourly, us.weekly, us.yearly, us.eur], [1256.67, 7.25, 290, 15080, null]);
  // UK 12.71 x 37.5 = 476.63 a week; x 52 / 12 = 2,065.38 a month.
  const uk = dfMinimumWage({ country: 'uk', hours: 37.5 }).values;
  assert.deepEqual([uk.monthly, uk.weekly], [2065.38, 476.63]);
  const au = dfMinimumWage({ country: 'au', hours: 38 }).values;
  assert.deepEqual([au.hourly, au.officialHours, au.officialWeekly], [26.44, 38, 1004.9]);
  // Czechia: CZK 22,400 and EUR 923; 923 x 12 / 52 / 40 = 5.33.
  const cz = dfMinimumWage({ country: 'cz', hours: 40 }).values;
  assert.deepEqual([cz.monthly, cz.cur, cz.eur, cz.eurHourly, cz.hourly], [22400, 'CZK', 923, 5.33, 129.23]);
  assert.equal(es.all.length, Object.keys(DF_MIN_WAGE).length);
  code(() => dfMinimumWage({ country: 'it', hours: 40 }), 'invalid_option', 'country');
  code(() => dfMinimumWage({ country: 'de', hours: 0 }), 'below_min', 'hours');
  code(() => dfMinimumWage({ country: 'de', hours: 81 }), 'above_max', 'hours');
});

test('EU import: flat duty up to EUR 150, duty rate above, VAT base', () => {
  // Germany: duty 3; VAT 19% x 93 = 17.67; total 110.67.
  const de = dfEuImport({ country: 'de', goods: 80, shipping: 10, lines: 1, vatMode: 'import' }).values;
  assert.deepEqual([de.duty, de.vatBase, de.vat, de.total, de.extra, de.extraPct, de.dutyRule, de.when], [3, 93, 17.67, 110.67, 20.67, 23, 'flat', 'delivery']);
  // IOSS: VAT on 90 only: 20% = 18; duty 2 x 3 = 6.
  const fr = dfEuImport({ country: 'fr', goods: 80, shipping: 10, lines: 2, vatMode: 'ioss' }).values;
  assert.deepEqual([fr.duty, fr.vatBase, fr.vat, fr.total, fr.when, fr.iossNote], [6, 90, 18, 114, 'checkout', null]);
  // Above 150: duty 12% x 425 = 51; VAT 25% x 476 = 119; total 425 + 51 + 119 + 15 = 610.
  const se = dfEuImport({ country: 'se', goods: 400, shipping: 25, lines: 1, vatMode: 'import', dutyPct: 12, handling: 15 }).values;
  assert.deepEqual([se.duty, se.vatBase, se.vat, se.total, se.dutyRule], [51, 476, 119, 610, 'rate']);
  // IOSS above 150 is not possible: paid on import, with a note.
  const io = dfEuImport({ country: 'fi', goods: 200, shipping: 0, vatMode: 'ioss', dutyPct: 0 }).values;
  assert.deepEqual([io.when, io.iossNote, io.vat], ['delivery', 'iossOver', 51]);
  // Exactly 150 is still a low value consignment.
  assert.equal(dfEuImport({ country: 'lu', goods: 150, shipping: 0 }).values.dutyRule, 'flat');
  assert.equal(Object.keys(DF_EU_VAT).length, 27);
  assert.deepEqual([DF_EU_VAT.hu, DF_EU_VAT.fi, DF_EU_VAT.lu, DF_EU_VAT.ro, DF_EU_VAT.ee, DF_EU_VAT.sk], [27, 25.5, 17, 21, 24, 23]);
  code(() => dfEuImport({ country: 'uk', goods: 10 }), 'invalid_option', 'country');
  code(() => dfEuImport({ country: 'de', goods: 0 }), 'below_min', 'goods');
  code(() => dfEuImport({ country: 'de', goods: 10, lines: 0 }), 'below_min', 'lines');
  code(() => dfEuImport({ country: 'de', goods: 10, vatMode: 'x' }), 'invalid_option', 'vatMode');
});

test('city tourist tax: per person, percentage, per room, bands and caps', () => {
  const paris = dfCityTax({ city: 'paris', stay: 'star4', nights: 3, guests: 2, exemptGuests: 0, price: 150 }).values;
  assert.deepEqual([paris.total, paris.perNight, paris.perPerson, paris.payers, paris.taxedNights, paris.rule, paris.exempt], [50.7, 16.9, 8.45, 2, 3, 'person', 'u18']);
  // Paris unclassified rental: 200 / 2 x 16.25% = 16.25, capped at 15.93; 1 payer x 2 nights = 31.86.
  const pr = dfCityTax({ city: 'paris', stay: 'rental', nights: 2, guests: 2, exemptGuests: 1, price: 200 }).values;
  assert.deepEqual([pr.perPerson, pr.total, pr.rule], [15.93, 31.86, 'parisPct']);
  // 100 / 2 x 16.25% = 8.125 -> 8.13 per person.
  assert.equal(dfCityTax({ city: 'paris', stay: 'rental', nights: 1, guests: 2, price: 100 }).values.total, 16.26);
  // Barcelona rental 9.50 x 2 payers x 7 nights (cap) = 133.
  const bcn = dfCityTax({ city: 'barcelona', stay: 'rental', nights: 10, guests: 4, exemptGuests: 2, price: 180 }).values;
  assert.deepEqual([bcn.total, bcn.taxedNights, bcn.capNote], [133, 7, 'capped']);
  // Amsterdam 12.5% x 140 x 4 = 70.
  const ams = dfCityTax({ city: 'amsterdam', stay: 'star3', nights: 4, guests: 2, price: 140 }).values;
  assert.deepEqual([ams.total, ams.perNight, ams.ratePct, ams.payers, ams.base], [70, 17.5, 12.5, null, 'exVat']);
  // Cologne 5% of 100 x 1.07 = 5.35 a night.
  assert.equal(dfCityTax({ city: 'cologne', stay: 'star3', nights: 1, guests: 1, price: 100 }).values.total, 5.35);
  // Edinburgh 5% x 120 x 5 nights (cap of 5 for 7 nights) = 30.
  assert.equal(dfCityTax({ city: 'edinburgh', stay: 'star4', nights: 7, guests: 2, price: 120 }).values.total, 30);
  // Rome campsite 3 x 2 x 5 (cap) = 30; Rome 4 star 7.50 x 2 x 3 = 45.
  assert.equal(dfCityTax({ city: 'rome', stay: 'camping', nights: 8, guests: 2, price: 40 }).values.total, 30);
  assert.equal(dfCityTax({ city: 'rome', stay: 'star4', nights: 3, guests: 2, price: 150 }).values.total, 45);
  // Brussels per room: 5 x 3 = 15 whatever the guests; bed and breakfast 4.
  assert.deepEqual([dfCityTax({ city: 'brussels', stay: 'star4', nights: 3, guests: 3, price: 150 }).values.total, dfCityTax({ city: 'brussels', stay: 'bnb', nights: 3, guests: 3, price: 150 }).values.total], [15, 12]);
  // Prague CZK 50 x 2 x 4 = 400.
  const prg = dfCityTax({ city: 'prague', stay: 'star3', nights: 4, guests: 2, price: 3000 }).values;
  assert.deepEqual([prg.total, prg.cur], [400, 'CZK']);
  // Hamburg: 150 / 2 = 75 net per guest -> 2.40 band; x 2 x 2 nights = 9.60.
  assert.equal(dfCityTax({ city: 'hamburg', stay: 'star3', nights: 2, guests: 2, price: 150 }).values.total, 9.6);
  assert.deepEqual([dfHamburgBand(10), dfHamburgBand(10.01), dfHamburgBand(400), dfHamburgBand(401), dfHamburgBand(450), dfHamburgBand(451)], [0, 0.6, 9.6, 10.8, 10.8, 12]);
  // Vienna 5% x 200 x 2 = 20; Berlin 7.5% x 200 x 2 = 30; Lisbon 4 x 2 x 7 = 56; Porto 3 x 1 x 3 = 9.
  assert.equal(dfCityTax({ city: 'vienna', stay: 'luxury', nights: 2, guests: 2, price: 200 }).values.total, 20);
  assert.equal(dfCityTax({ city: 'berlin', stay: 'luxury', nights: 2, guests: 2, price: 200 }).values.total, 30);
  assert.equal(dfCityTax({ city: 'lisbon', stay: 'rental', nights: 9, guests: 2, price: 100 }).values.total, 56);
  assert.equal(dfCityTax({ city: 'porto', stay: 'hostel', nights: 3, guests: 2, exemptGuests: 1, price: 30 }).values.total, 9);
  assert.equal(paris.compare.length, Object.keys(DF_CITY_TAX).length);
  code(() => dfCityTax({ city: 'venice', stay: 'star4', nights: 1, guests: 1 }), 'invalid_option', 'city');
  code(() => dfCityTax({ city: 'paris', stay: 'star4', nights: 1, guests: 2, exemptGuests: 2 }), 'above_max', 'exemptGuests');
  code(() => dfCityTax({ city: 'paris', stay: 'star4', nights: 61, guests: 2 }), 'above_max', 'nights');
  code(() => dfCityTax({ city: 'paris', stay: 'villa', nights: 1, guests: 2 }), 'invalid_option', 'stay');
});

test('vignettes: the car option is a passenger car, and the limits name the dearer van classes', () => {
  // The prices are Slovenian class 2A and Hungarian D1. Vans can be class 2B or D2, which cost more.
  const tool = engineToolBySlug('motorway-vignette-checker');
  const car = tool.inputs.find((i) => i.name === 'vehicle').options.find((o) => o.value === 'car');
  assert.doesNotMatch(car.label, /van|motorhome/i);
  const limits = tool.limits.join(' ');
  assert.match(limits, /class 2B/);
  assert.match(limits, /D2 vignette/);
});
