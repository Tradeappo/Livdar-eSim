// Family m1abroad: engine functions (owned by its builder).
//
// Four checks for people who move, work or travel across borders: an IBAN, a
// phone number in international form, the roaming data an EU plan must include,
// and a salary at another country's prices. Pure functions; every input is
// checked here. The dated tables (data.js, data/phones.js, data/fx-rates.js)
// arrive as input.snapshot from the tool definition, so only the tool's own
// page downloads them.

import { EngineInputError, round } from '../../core.js';
import { money } from '../../format.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const keyOf = (table, v, field) => {
  if (typeof v !== 'string' || !Object.hasOwn(table, v)) throw err('invalid_option', field);
  return table[v];
};

// ---- 1. IBAN --------------------------------------------------------------------------------

// The remainder of the IBAN modulo 97 with the first four characters moved to
// the end and letters read as 10 to 35 (ISO 13616, ISO 7064 MOD 97-10).
export function ibanRemainder(iban) {
  let r = 0;
  for (const ch of iban.slice(4) + iban.slice(0, 4)) {
    const n = parseInt(ch, 36);
    r = (n > 9 ? r * 100 + n : r * 10 + n) % 97;
  }
  return r;
}

const KIND = { n: /[0-9]/, a: /[A-Z]/, c: /[0-9A-Z]/ };
const KIND_TEXT = { n: 'a digit', a: 'a letter', c: 'a letter or a digit' };
const kindsOf = (structure) => [...structure.matchAll(/(\d+)([nac])/g)].flatMap(([, n, k]) => Array(Number(n)).fill(k));

export function m1Iban({ iban, snapshot }) {
  if (typeof iban !== 'string' || !iban.trim()) throw err('required', 'iban');
  const clean = iban.toUpperCase().replace(/^\s*IBAN\b[\s:]*/, '').replace(/[\s.\u2010-\u2015-]/g, '');
  const groups = clean.replace(/(.{4})(?=.)/g, '$1 ');
  const base = { verdict: null, detail: null, country: null, printed: groups, electronic: clean, lengthText: null, bankCode: null, sepa: null };
  const fail = (why, detail, more = {}) => ({ values: { ...base, ...more, why, detail } });

  if (/[^0-9A-Z]/.test(clean)) return fail('characters', `Only letters and digits belong in an IBAN, not "${clean.match(/[^0-9A-Z]/u)[0]}".`);
  if (!/^[A-Z]{2}/.test(clean)) return fail('start', 'An IBAN starts with the two letters of its country, such as DE or GB. A plain account number is not an IBAN.');
  const code = clean.slice(0, 2);
  if (!Object.hasOwn(snapshot.formats, code)) return fail('country', `${code} is not in the IBAN registry. Many countries, among them the United States, Canada and Australia, do not use IBANs.`);
  const [length, structure, bank, sepa] = snapshot.formats[code];
  const known = { country: snapshot.names[code], lengthText: `${clean.length} of ${length} characters` };
  if (clean.length !== length) {
    const d = clean.length - length;
    return fail('length', `${Math.abs(d)} ${Math.abs(d) === 1 ? 'character' : 'characters'} ${d < 0 ? 'missing' : 'too many'}: this country uses ${length}.`, known);
  }
  const kinds = ['a', 'a', 'n', 'n', ...kindsOf(structure)];
  const bad = kinds.findIndex((k, i) => !KIND[k].test(clean[i]));
  if (bad >= 0) return fail('structure', `Character ${bad + 1} is "${clean[bad]}", but it must be ${KIND_TEXT[kinds[bad]]}.`, known);
  // Check digits run from 02 to 98: 00, 01 and 99 can pass the remainder test but are never issued.
  if (ibanRemainder(clean) !== 1 || !(clean.slice(2, 4) >= '02' && clean.slice(2, 4) <= '98')) return fail('checksum', 'The length and pattern fit, but the check digits do not: a character is wrong or two are swapped.', known);
  const [from, to] = bank.split('-').map(Number);
  return {
    values: {
      ...base, ...known, why: null, verdict: 'Valid IBAN',
      bankCode: clean.slice(4 + from - 1, 4 + to),
      sepa: sepa ? 'Yes' : 'No',
    },
  };
}

// ---- 2. Phone number in international form ---------------------------------------------------

// Digits of other scripts (Arabic, Devanagari ...) as 0 to 9: each script's ten
// digits follow one another, starting at a code point that is no digit's successor.
const asciiDigits = (s) => s.replace(/\p{Nd}/gu, (d) => {
  let zero = d.codePointAt(0);
  while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && d.codePointAt(0) - zero < 9) zero -= 1;
  return String(d.codePointAt(0) - zero);
});

const fits = (row, digits) => row[3].includes(digits.length);

// Drops the trunk prefix (0, 1, 06 or 8) of a number written the home way.
function dropTrunk(iso, row, digits) {
  const trunk = row[2];
  if (iso === 'BY' && /^[80]\d{9}$/.test(digits)) return digits.slice(1);
  if (!trunk || !digits.startsWith(trunk)) return digits;
  const rest = digits.slice(trunk.length);
  // Argentine mobiles at home: area code, 15, number. From abroad: 9, area code, number.
  if (iso === 'AR' && /^1115\d{8}$/.test(rest)) return `911${rest.slice(4)}`;
  if (fits(row, rest)) return rest;
  // Brazil: 0, then the two digits of a phone company, then the number.
  if (iso === 'BR' && fits(row, rest.slice(2)) && rest.length > 11) return rest.slice(2);
  return fits(row, digits) ? digits : rest;
}

// The country of a number that already carries a country code.
function readInternational(digits, preferred, phones) {
  const codes = Object.entries(phones).filter(([, r]) => digits.startsWith(r[0]));
  if (!codes.length) return null;
  const longest = Math.max(...codes.map(([, r]) => r[0].length));
  const same = codes.filter(([, r]) => r[0].length === longest);
  const national = digits.slice(longest);
  const byDigits = same.find(([, r]) => r[5] && !r[4] && new RegExp(`^(?:${r[5]})`).test(national));
  const iso = byDigits?.[0] || same.find(([k]) => k === preferred)?.[0] || (same.find(([, r]) => r[4]) || same[0])[0];
  return { iso, national };
}

export function m1Phone({ number, country, from, snapshot }) {
  const { phones, names } = snapshot;
  if (typeof number !== 'string' || !number.trim()) throw err('required', 'number');
  const home = keyOf(phones, country, 'country');
  const caller = keyOf(phones, from, 'from');
  const base = { international: null, why: null, mobile: null, landline: null, national: null, countryName: null, whatsapp: null, link: null, note: null };
  const text = asciiDigits(number.normalize('NFKC').trim());
  if (/\p{L}/u.test(text)) return { values: { ...base, why: 'letters' } };
  const digitsOf = (s) => s.replace(/\D/g, '');

  let iso = country;
  let row = home;
  let national;
  let plus = /^\W*\+/.test(text) ? digitsOf(text.replace(/\(\s*0\s*\)/, '')) : null;
  if (plus === null) {
    const all = digitsOf(text);
    // Written with an exit code: 00, or that of the place you call from when the
    // number does not read as a local one (010 opens Korean mobiles as well as
    // calls out of Japan). Where local lengths vary widely, as in Germany, the
    // country code after the exit code decides.
    const asLocal = fits(home, dropTrunk(country, home, all));
    // 0011 out of Australia also opens with 00: the longer code wins when what
    // follows it is a complete number.
    const reads = (e) => { const r = readInternational(all.slice(e.length), country, phones); return Boolean(r) && fits(phones[r.iso], r.national); };
    const longer = [caller[1], home[1]].find((e) => e.length > 2 && e.startsWith('00') && all.startsWith(e) && reads(e));
    const exit = all.startsWith('00') ? longer || '00' : [caller[1], home[1]].find((e) => e && all.startsWith(e)
      && (!asLocal || (home[3].length > 6 && all.startsWith(e + home[0]) && fits(home, all.slice((e + home[0]).length)))));
    if (exit) plus = digitsOf(text.replace(/\(\s*0\s*\)/, '')).slice(exit.length);
    else national = dropTrunk(country, home, all);
  }
  if (plus !== null) {
    const read = readInternational(plus, country, phones);
    if (!read) return { values: { ...base, why: 'code' } };
    iso = read.iso;
    row = phones[iso];
    // "+44 020 ...": the home zero does not belong after the country code.
    national = fits(row, read.national) ? read.national : dropTrunk(iso, row, read.national);
  }
  // Outside Buenos Aires the length of the area code before the 15 is not known.
  if (iso === 'AR' && national.length === 12) return { values: { ...base, why: 'fifteen', countryName: `${names.AR} (+54)` } };
  const [cc, , trunk, lengths] = row;
  const name = names[iso];
  if (!fits(row, national)) {
    const why = national.length < lengths[0] ? 'short' : national.length > lengths.at(-1) ? 'long' : 'length';
    return { values: { ...base, why, countryName: `${name} (+${cc})` } };
  }
  const e164 = cc + national;
  const sameCode = caller[0] === cc;
  const exitCode = caller[1];
  const notes = [];
  if (iso === 'AR' && !national.startsWith('9')) notes.push('Argentina: for a mobile, put 9 after 54 and leave out the 15.');
  if (cc === '39') notes.push('Italy keeps the first 0 of a landline number after +39.');
  if (!exitCode && !sameCode) notes.push(`From a landline in ${names[from]} the exit code depends on your phone company: ask it, or use a mobile and the plus sign.`);
  return {
    values: {
      ...base,
      international: `+${cc} ${national}`,
      mobile: `+${e164}`,
      landline: sameCode ? `${trunk}${national}` : exitCode ? `${exitCode} ${cc} ${national}` : null,
      national: `${trunk}${national}`,
      countryName: `${name} (+${cc})`,
      whatsapp: `https://wa.me/${e164}`,
      link: `tel:+${e164}`,
      note: notes.length ? notes.join(' ') : null,
    },
  };
}

// ---- 3. Roaming data in the EU ---------------------------------------------------------------

// Maximum wholesale price of one GB, in euro without VAT, from 1 January 2027
// (Regulation (EU) 2022/612, Article 11).
export const DATA_CAP = 1;

export function m1Roaming({ plan, price, vatPct, gb, credit, pricePerGb, need: wanted }) {
  if (!['unlimited', 'limited', 'prepaid'].includes(plan)) throw err('invalid_option', 'plan');
  need(vatPct, 'vatPct', { min: 0, max: 30 });
  need(wanted, 'need', { min: 0, max: 10000 });
  const vat = 1 + vatPct / 100;
  let allowance;
  let unit = null; // price of one GB at home, without VAT
  let capped = true; // whether the operator may set a roaming limit at all
  if (plan === 'prepaid') {
    need(credit, 'credit', { exclusiveMin: 0, max: 10000 });
    need(pricePerGb, 'pricePerGb', { min: 0, max: 1000 });
    unit = pricePerGb / vat;
    capped = unit < DATA_CAP;
    allowance = capped ? credit / vat / DATA_CAP : credit / pricePerGb;
  } else {
    need(price, 'price', { exclusiveMin: 0, max: 10000 });
    const twice = 2 * (price / vat) / DATA_CAP;
    if (plan === 'limited') {
      need(gb, 'gb', { exclusiveMin: 0, max: 100000 });
      unit = price / vat / gb;
      capped = unit < DATA_CAP && twice < gb;
      allowance = capped ? twice : gb;
    } else allowance = twice;
  }
  const over = Math.max(0, wanted - allowance);
  return {
    values: {
      allowance: round(allowance, 2),
      rule: plan === 'prepaid' ? (capped ? 'prepaidCap' : 'prepaidFree') : capped ? 'twice' : 'full',
      priceNet: plan === 'prepaid' ? null : round(price / vat, 2),
      unit: unit === null ? null : round(unit, 2),
      left: over > 0 ? null : round(allowance - wanted, 2),
      over: over > 0 ? round(over, 2) : null,
      // Prepaid credit that is used up at the home price buys no more data; the surcharge is for data beyond a limit.
      extra: over > 0 && (capped || plan !== 'prepaid') ? round(over * DATA_CAP * vat, 2) : null,
      capWithVat: round(DATA_CAP * vat, 2),
    },
  };
}

// ---- 4. A salary at another country's prices ---------------------------------------------------

export function m1Ppp({ amount, from, to, snapshot }) {
  need(amount, 'amount', { exclusiveMin: 0, max: 1e12 });
  const { ppp, currency, names, fx } = snapshot;
  const a = keyOf(ppp, from, 'from');
  const b = keyOf(ppp, to, 'to');
  // A price level has no use for cents: small amounts keep two decimals.
  const show = (x, iso) => money(x, currency[iso], Math.abs(x) >= 100 ? 0 : 2);
  const world = amount / a;
  const rate = (iso) => (currency[iso] === fx.base ? 1 : fx.rates[currency[iso]]);
  const exchanged = rate(from) && rate(to) ? (amount / rate(from)) * rate(to) : null;
  const same = world * b;
  const level = exchanged === null ? null : round((same / exchanged - 1) * 100, 1);
  return {
    values: {
      equal: show(same, to),
      exchanged: exchanged === null ? null : show(exchanged, to),
      level: level === null || from === to ? null : level === 0 ? 'About the same' : `${Math.abs(level)}% ${level > 0 ? 'higher' : 'lower'} than at home`,
      dollars: show(world, 'US'),
      factor: `1 ${currency[from]} buys what ${Number((b / a).toPrecision(4))} ${currency[to]} buys there`,
      rows: snapshot.compare.filter((iso) => iso !== from).map((iso) => ({ country: names[iso], equal: show(world * ppp[iso], iso) })),
    },
  };
}

export const ENGINES = {
  EVERYDAY: { m1Iban, m1Phone, m1Roaming, m1Ppp },
};
