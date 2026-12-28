// Family m1abroad: the IBAN examples printed in the SWIFT registry, phone
// numbers whose international form is known, the worked examples of the BEREC
// roaming guidelines and salaries recomputed from the World Bank factors.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, ibanRemainder } from '../lib/tools-engine/families/m1abroad/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/m1abroad/tools.js';
import { IBAN_FORMATS, PPP } from '../lib/tools-engine/families/m1abroad/data.js';
import { PHONES } from '../lib/tools-engine/data/phones.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool } from '../lib/tools-engine/run.js';

const RAW = ENGINES.EVERYDAY;
const run = (slug, input) => runTool(engineToolBySlug(slug), input).values;
const iban = (s) => run('iban-checker', { iban: s });
const phone = (number, country, from = 'US') => run('international-phone-number-converter', { number, country, from });
const roam = (input) => run('eu-roaming-data-calculator', { need: 0, vatPct: 0, ...input });

test('m1abroad: four HOLD tools, art for each, gate passes', () => {
  const tools = TOOLS();
  assert.deepEqual(tools.map((t) => t.id), ['MD001', 'MD002', 'MD003', 'MD004']);
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.ok(RAW[t.fn] && ART[t.slug], t.slug);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
  assert.deepEqual(tools.filter((t) => t.privateInput).map((t) => t.slug), ['iban-checker', 'international-phone-number-converter']);
});

// The electronic format examples of the registry, release 103.
const REGISTRY = `AD1200012030200359100100 AE070331234567890123456 AL47212110090000000235698741 AT611904300234573201
AZ21NABZ00000000137010001944 BA391290079401028494 BE68539007547034 BG80BNBG96611020345678 BH67BMAG00001299123456
BI4210000100010000332045181 BR1800360305000010009795493C1 BY13NBRB3600900000002Z00AB00 CH9300762011623852957
CR05015202001026284066 CY17002001280000001200527600 CZ6508000000192000145399 DE89370400440532013000
DJ2100010000000154000100186 DK5000400440116243 DO28BAGR00000001212453611324 EE382200221020145685
EG380019000500000000263180002 ES9121000418450200051332 FI2112345600000785 FK88SC123456789012 FO6264600001631634
FR1420041010050500013M02606 GB29NWBK60161331926819 GE29NB0000000101904917 GI75NWBK000000007099453 GL8964710001000206
GR1601101250000000012300695 GT82TRAJ01020000001210029690 HN88CABF00000000000250005469 HR1210010051863000160
HU42117730161111101800000000 IE29AIBK93115212345678 IL620108000000099999999 IQ98NBIQ850123456789012
IS140159260076545510730339 IT60X0542811101000000123456 JO94CBJO0010000000000131000302 KW81CBKU0000000000001234560101
KZ86125KZT5004100100 LB62099900000001001901229114 LC55HEMM000100010012001200023015 LI21088100002324013AA
LT121000011101001000 LU280019400644750000 LV80BANK0000435195001 LY83002048000020100120361
MC5811222000010123456789030 MD24AG000225100013104168 ME25505000012345678951 MK07250120000058984
MN121234123456789123 MR1300020001010000123456753 MT84MALT011000012345MTLCAST001S MU17BOMM0101101030300200000MUR
NI45BAPR00000013000003558124 NL91ABNA0417164300 NO9386011117947 OM810180000001299123456 PK36SCBL0000001123456702
PL61109010140000071219812874 PS92PALS000000000400123456702 PT50000201231234567890154 QA58DOHB00001234567890ABCDEFG
RO49AAAA1B31007593840000 RS35260005601001611379 RU0304452522540817810538091310419 SA0380000000608010167519
SC18SSCB11010000000000001497USD SD2129010501234001 SE4550000000058398257466 SI56263300012039086 SK3112000000198742637541
SM86U0322509800000000270100 SO211000001001000100141 ST23000100010051845310146 SV62CENR00000000000000700025
TL380080012345678910157 TN5910006035183598478831 TR330006100519786457841326 UA213223130000026007233566001
VA59001123000012345678 VG96VPVG0000012345678901 XK051212012345678906`.split(/\s+/);

test('IBAN: every registry example passes, and one wrong or swapped character never does', () => {
  assert.equal(REGISTRY.length, 88);
  assert.deepEqual(Object.keys(IBAN_FORMATS).filter((c) => !REGISTRY.some((r) => r.startsWith(c))), ['YE']);
  for (const s of REGISTRY) {
    const v = iban(s);
    assert.equal(v.verdict, 'Valid IBAN', `${s}: ${v.detail}`);
    assert.equal(v.electronic, s);
    assert.equal(v.printed.replaceAll(' ', ''), s);
    for (let i = 4; i < s.length; i += 1) {
      const c = s[i];
      const other = /\d/.test(c) ? String((Number(c) + 1) % 10) : c === 'Z' ? 'A' : String.fromCharCode(c.charCodeAt(0) + 1);
      assert.equal(iban(s.slice(0, i) + other + s.slice(i + 1)).verdict, null, `${s} at ${i + 1}`);
    }
  }
});

test('IBAN: what is wrong is named', () => {
  const why = (s) => [iban(s).why, iban(s).detail];
  assert.equal(iban(' iban: de89 3704-0044 0532 0130 00 ').verdict, 'Valid IBAN');
  assert.equal(iban('DE89 3704 0044 0532 0130 00').bankCode, '37040044');
  assert.deepEqual([iban('CH9300762011623852957').sepa, iban('AE070331234567890123456').sepa], ['Yes', 'No']);
  assert.equal(why('DE89 3704 0044 0532 0310 00')[0], 'checksum');
  assert.deepEqual(why('FR14 2004 1010 0505 0001 3M02 60'), ['length', '1 character missing: this country uses 27.']);
  assert.deepEqual(why('DE89 3704 0044 0532 0130 0000'), ['length', '2 characters too many: this country uses 22.']);
  assert.deepEqual(why('DE89 37O4 0044 0532 0130 00'), ['structure', 'Character 7 is "O", but it must be a digit.']);
  assert.equal(why('US64 SVBK 0000 0000')[0], 'country');
  assert.equal(why('12345678')[0], 'start');
  assert.equal(why('DE89/3704')[0], 'characters');
  assert.throws(() => RAW.m1Iban({ iban: '  ', snapshot: {} }), (e) => e.code === 'required');
  // 00, 01 and 99 satisfy the remainder for some numbers but are never issued.
  for (const cc of ['00', '01', '99']) {
    for (let n = 0; n < 97; n += 1) {
      const s = `BE${cc}${String(n).padStart(12, '0')}`;
      if (ibanRemainder(s) === 1) assert.equal(iban(s).why, 'checksum', s);
    }
  }
});

test('phone: trunk prefixes, codes and exit codes', () => {
  const n = (...a) => phone(...a).international;
  assert.equal(n('020 7946 0958', 'GB'), '+44 2079460958');
  assert.equal(phone('020 7946 0958', 'GB', 'US').landline, '011 44 2079460958');
  assert.equal(phone('020 7946 0958', 'GB', 'AU').landline, '0011 44 2079460958');
  assert.equal(phone('020 7946 0958', 'GB', 'JP').landline, '010 44 2079460958');
  assert.equal(phone('020 7946 0958', 'GB', 'GB').landline, '02079460958');
  assert.equal(phone('020 7946 0958', 'GB', 'SG').landline, null);
  assert.match(phone('020 7946 0958', 'GB', 'SG').note, /depends on your phone company/);
  assert.equal(n('06 6982 1234', 'IT'), '+39 0669821234');
  assert.equal(n('06 1 234 5678', 'HU'), '+36 12345678');
  assert.equal(n('8 (912) 345-67-89', 'RU'), '+7 9123456789');
  assert.equal(n('612 34 56 78', 'ES'), '+34 612345678');
  assert.equal(n('1-212-555-0123', 'US'), '+1 2125550123');
  assert.equal(n('0721 234 567', 'RO'), '+40 721234567');
  assert.equal(n('0 15 11 98765-4321', 'BR'), '+55 11987654321');
  assert.equal(n('4455 6677', 'QA'), '+974 44556677');
  // Buenos Aires mobiles lose the 15 and take a 9; elsewhere the area code is unknown.
  assert.equal(n('011 15 2345-6789', 'AR'), '+54 91123456789');
  assert.equal(phone('0351 15 234-5678', 'AR').why, 'fifteen');
});

test('phone: numbers that already carry a code, whatever country is chosen', () => {
  const n = (...a) => phone(...a).international;
  assert.equal(n('+44 (0)20 7946 0958', 'FR'), '+44 2079460958');
  assert.equal(n('+44 020 7946 0958', 'FR'), '+44 2079460958');
  assert.equal(n('0049 30 901820', 'DE'), '+49 30901820');
  assert.equal(n('011 49 30 901820', 'DE', 'US'), '+49 30901820');
  assert.equal(n('0113 496 0000', 'GB', 'US'), '+44 1134960000');
  assert.equal(n('010-1234-5678', 'KR', 'JP'), '+82 1012345678');
  assert.equal(phone('+1 246 234 5678', 'US').countryName, 'Barbados (+1)');
  assert.equal(phone('+7 701 234 5678', 'RU').countryName, 'Kazakhstan (+7)');
  assert.equal(n('+٤٤ ٢٠ ٧٩٤٦ ٠٩٥٨', 'GB'), '+44 2079460958');
  assert.deepEqual(['+999 123', '7946 0958', '020 7946 0958 123', '1-800-FLOWERS'].map((s) => phone(s, 'GB').why), ['code', 'short', 'long', 'letters']);
});

test('phone: every country has a code, lengths and a name, and a home number survives the round trip', () => {
  assert.equal(Object.keys(PHONES).length, 245);
  const names = engineToolBySlug('international-phone-number-converter').snapshot.names;
  for (const [iso, [cc, exit, trunk, lengths]] of Object.entries(PHONES)) {
    assert.match(cc, /^[1-9]\d{0,2}$/, iso);
    assert.match(exit, /^\d*$/, iso);
    assert.ok(names[iso] && lengths.length, iso);
    const national = '2'.repeat(lengths.at(-1));
    const v = phone(`${trunk}${national}`, iso, iso);
    assert.equal(v.mobile, `+${cc}${national}`, iso);
  }
});

test('roaming: the legal formula, with the examples of the BEREC guidelines at the 2027 cap', () => {
  // BEREC gives them at EUR 2 per GB; at EUR 1 the same plans give twice the data.
  assert.equal(roam({ plan: 'unlimited', price: 40 }).allowance, 80);
  assert.equal(roam({ plan: 'prepaid', credit: 20, pricePerGb: 0.5 }).allowance, 20);
  // 10 euro for 4 GB is 2.50 per GB: not an open bundle, all 4 GB count.
  assert.deepEqual([roam({ plan: 'limited', price: 10, gb: 4 }).allowance, roam({ plan: 'limited', price: 10, gb: 4 }).rule], [4, 'full']);
  // The formula never gives more than the plan holds at home.
  assert.equal(roam({ plan: 'limited', price: 10, gb: 15 }).allowance, 15);
  assert.equal(roam({ plan: 'limited', price: 10, gb: 50 }).allowance, 20);
  assert.equal(roam({ plan: 'limited', price: 10, gb: 10 }).rule, 'full');
  const v = roam({ plan: 'unlimited', price: 25, vatPct: 20, need: 50 });
  assert.deepEqual([v.allowance, v.over, v.extra, v.left, v.priceNet], [41.67, 8.33, 10, null, 20.83]);
  const dear = roam({ plan: 'prepaid', credit: 20, pricePerGb: 4, need: 6 });
  assert.deepEqual([dear.allowance, dear.rule, dear.over, dear.extra], [5, 'prepaidFree', 1, null]);
});

test('purchasing power: the World Bank factors, both ways', () => {
  const x = (amount, from, to) => run('purchasing-power-parity-calculator', { amount, from, to });
  assert.equal(Object.keys(PPP).length, 82);
  assert.equal(PPP.US, 1);
  assert.equal(x(60000, 'US', 'ES').equal, '€36,471');
  assert.equal(x(36471.36, 'ES', 'US').equal, 'US$60,000');
  assert.equal(x(3000, 'GB', 'PT').equal, '€2,458');
  assert.equal(x(50000, 'DE', 'DE').equal, '€50,000');
  assert.equal(x(50000, 'DE', 'DE').level, null);
  assert.match(x(60000, 'US', 'ES').level, /lower than at home$/);
  // No ECB rate for the dirham: the exchange figure is left out, never guessed.
  assert.equal(x(60000, 'US', 'AE').exchanged, null);
  assert.equal(x(60000, 'US', 'AE').equal, 'AED\u00a0151,619');
});

test('phone: 0011 out of Australia is read as one exit code, and 00 still works there', () => {
  const go = (number, from) => phone(number, 'GB', from).mobile;
  assert.equal(go('0011 33 1 23 45 67 89', 'AU'), '+33123456789');
  assert.equal(go('00 33 1 23 45 67 89', 'AU'), '+33123456789');
  assert.equal(go('00 1 212 555 0123', 'AU'), '+12125550123');
});

test('phone: Belarus drops the 80, and dials it at home', () => {
  for (const n of ['8 029 491-19-11', '029 491-19-11', '294911911', '+375 29 491-19-11']) assert.equal(phone(n, 'BY').mobile, '+375294911911', n);
  assert.equal(phone('294911911', 'BY').national, '80294911911');
});
