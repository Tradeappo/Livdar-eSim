// Universal Tools Engine: the shared contract every engine function follows.
//
// An engine is a pure function of explicit inputs. It never fetches, never
// reads the clock unless the caller passes a date, and never turns a missing
// value into zero. Invalid input does not throw into the page: it comes back
// as a result with an errorCode and the field it concerns, so the form can say
// which field is wrong and the analytics can count tool_error without the
// value the reader typed.
//
// CalculationResult { ok, values, units, assumptions, warnings, errorCode,
//   field, formulaVersion }
//
// Input schemas are plain data (see schemaField below) so the same declaration
// drives the validator here, the form in the browser and the tests.

export class EngineInputError extends Error {
  constructor(code, field, message) {
    super(message || code);
    this.code = code;
    this.field = field;
  }
}

// One field of an input schema.
//   type: 'number' | 'integer' | 'text' | 'date' | 'datetime-local' | 'time' | 'zone' | 'select' | 'boolean' | 'place' | 'airport' | 'list'
//   min, max (numbers, inclusive), required (default true), default
export const schemaField = (name, type, opts = {}) => ({ name, type, required: true, ...opts });

const isFiniteNumber = (x) => typeof x === 'number' && Number.isFinite(x);

// Typed numbers follow the page language (numberFormatOf). In English,
// Japanese and Korean a comma groups thousands and a dot is the decimal
// point; in the other Toolkit languages the comma is the decimal separator
// and a dot or a space groups thousands. Without a known language the reading
// is the one this function always had, except that a single comma followed
// by exactly three digits groups thousands ("55,000").
export const DECIMAL_POINT_LANGS = ['en', 'ja', 'ko'];
export const DECIMAL_COMMA_LANGS = ['de', 'es', 'fr', 'it', 'pl', 'pt', 'ro', 'hu', 'id'];
// 'point', 'comma', or null (unknown).
export function numberFormatOf(lang) {
  const base = String(lang || '').toLowerCase().split(/[-_]/)[0];
  if (DECIMAL_POINT_LANGS.includes(base)) return 'point';
  if (DECIMAL_COMMA_LANGS.includes(base)) return 'comma';
  return null;
}

// The text of a typed number in the canonical form Number() reads, and
// whether a thousands separator was taken out of it (`grouped`: the form can
// show what it understood). Only the separators change: everything else is
// left to Number() as before, so plain integers, dot decimals, negatives and
// empty input read as they always did.
//   both a comma and a dot: the last of them is the decimal separator, in any
//     language ("1,234.5" and "1.234,5" are both 1234.5);
//   several commas: thousands groups ("12,34,567" = 1234567);
//   one comma: a decimal, except in English, Japanese, Korean or an unknown
//     language when exactly three digits follow it and one to three digits
//     (not a leading zero) come before it ("55,000" = 55000, "1,5" = 1.5);
//   several dots in groups of three: thousands ("1.234.567");
//   one dot: a decimal, except in a decimal-comma language when exactly three
//     digits follow it ("55.000" = 55000);
//   spaces (also no-break and narrow no-break spaces) are taken out.
export function readNumberText(raw, format = null) {
  const trimmed = String(raw).trim();
  let s = trimmed.replace(/\s/g, '');
  let grouped = /\d\s+\d/.test(trimmed);
  const commas = (s.match(/,/g) || []).length;
  const dots = (s.match(/\./g) || []).length;
  const legacy = () => (/^-?\d+,\d+$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, ''));
  let text;
  if (commas && dots) {
    if (s.lastIndexOf('.') > s.lastIndexOf(',')) {
      // Comma groups, dot decimal: the reading this function always had.
      text = s.replace(/,/g, '');
      grouped = true;
    } else if (/^[+-]?\d{1,3}(\.\d{3})+,\d+$/.test(s)) {
      text = s.replace(/\./g, '').replace(',', '.');
      grouped = true;
    } else text = legacy();
  } else if (commas > 1) {
    text = s.replace(/,/g, '');
    if (/^[+-]?\d+(,\d+)+$/.test(s)) grouped = true;
  } else if (commas === 1) {
    if (format !== 'comma' && /^[+-]?[1-9]\d{0,2},\d{3}$/.test(s)) { text = s.replace(',', ''); grouped = true; }
    else text = legacy();
  } else if (dots > 1 && /^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) {
    text = s.replace(/\./g, '');
    grouped = true;
  } else if (dots === 1 && format === 'comma' && /^[+-]?[1-9]\d{0,2}\.\d{3}$/.test(s)) {
    text = s.replace('.', '');
    grouped = true;
  } else text = s;
  return { text, grouped };
}

export function toNumber(raw, format = null) {
  if (typeof raw === 'number') return raw;
  if (typeof raw !== 'string') return NaN;
  const { text } = readNumberText(raw, format);
  if (text === '') return NaN;
  return Number(text);
}

// What the form shows under a number field when the value it understood is
// not the text typed in a way a reader could misread (a thousands separator
// was taken out): the value without grouping, with the page's decimal
// separator ("55000", "1234,5"). Empty when there is nothing to show.
export function readAsText(raw, format = null) {
  if (typeof raw !== 'string') return '';
  const { text, grouped } = readNumberText(raw, format);
  if (!grouped || text === '') return '';
  const n = Number(text);
  if (!isFiniteNumber(n)) return '';
  const plain = String(n);
  return format === 'comma' ? plain.replace('.', ',') : plain;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export function isIsoDate(s) {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

export function isTimeZone(z) {
  if (typeof z !== 'string' || !z) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: z });
    return true;
  } catch {
    return false;
  }
}

// Validate and coerce raw form values against a schema. Returns the clean
// values or throws EngineInputError for the first bad field.
// `opts.numberFormat` ('point', 'comma' or null: numberFormatOf) is how typed
// numbers are read, from the language of the page the form is on.
export function validate(schema, raw, opts = {}) {
  const out = {};
  const format = opts.numberFormat || null;
  for (const f of schema) {
    let v = raw?.[f.name];
    const empty = v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
    if (empty) {
      if (f.default !== undefined) v = f.default;
      else if (f.required === false) { out[f.name] = undefined; continue; }
      else throw new EngineInputError('required', f.name);
    }
    switch (f.type) {
      case 'number':
      case 'integer': {
        const n = toNumber(v, format);
        if (!isFiniteNumber(n)) throw new EngineInputError('not_a_number', f.name);
        if (f.type === 'integer' && !Number.isInteger(n)) throw new EngineInputError('not_an_integer', f.name);
        if (f.min !== undefined && n < f.min) throw new EngineInputError('below_min', f.name);
        if (f.max !== undefined && n > f.max) throw new EngineInputError('above_max', f.name);
        if (f.exclusiveMin !== undefined && n <= f.exclusiveMin) throw new EngineInputError('below_min', f.name);
        out[f.name] = n;
        break;
      }
      case 'date':
        if (!isIsoDate(v)) throw new EngineInputError('invalid_date', f.name);
        out[f.name] = v;
        break;
      case 'datetime-local':
        if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) || !isIsoDate(v.slice(0, 10))) throw new EngineInputError('invalid_datetime', f.name);
        { const [h, m] = v.slice(11).split(':').map(Number); if (h > 23 || m > 59) throw new EngineInputError('invalid_datetime', f.name); }
        out[f.name] = v;
        break;
      case 'time':
        if (typeof v !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) throw new EngineInputError('invalid_time', f.name);
        out[f.name] = v;
        break;
      case 'zone':
        if (!isTimeZone(v)) throw new EngineInputError('invalid_zone', f.name);
        out[f.name] = v;
        break;
      case 'select':
        if (!f.options.some((o) => o.value === v)) throw new EngineInputError('invalid_option', f.name);
        out[f.name] = v;
        break;
      case 'text': {
        // Free text stays in the browser: it is never sent to analytics.
        if (typeof v !== 'string') throw new EngineInputError('invalid_text', f.name);
        const t = v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
        if (t.length > (f.maxLength || 80)) throw new EngineInputError('too_long', f.name);
        out[f.name] = t;
        break;
      }
      case 'boolean':
        out[f.name] = v === true || v === 'true' || v === 'on' || v === 1;
        break;
      case 'place':
        if (!v || typeof v !== 'object' || !Number.isFinite(v.lat) || !Number.isFinite(v.lon) || v.lat < -90 || v.lat > 90 || v.lon < -180 || v.lon > 180) throw new EngineInputError('invalid_place', f.name);
        if (f.kinds && !f.kinds.includes(v.kind)) throw new EngineInputError('invalid_place', f.name);
        out[f.name] = v;
        break;
      case 'airport':
        if (typeof v !== 'string' || !/^[A-Za-z]{3}$/.test(v.trim())) throw new EngineInputError('invalid_airport', f.name);
        out[f.name] = v.trim().toUpperCase();
        break;
      case 'list':
        if (!Array.isArray(v)) throw new EngineInputError('invalid_list', f.name);
        if (f.minItems !== undefined && v.length < f.minItems) throw new EngineInputError('too_few_items', f.name);
        if (f.maxItems !== undefined && v.length > f.maxItems) throw new EngineInputError('too_many_items', f.name);
        out[f.name] = v.map((row, i) => {
          try {
            return validate(f.item, row, opts);
          } catch (e) {
            if (e instanceof EngineInputError) throw new EngineInputError(e.code, `${f.name}.${i}.${e.field}`);
            throw e;
          }
        });
        break;
      default:
        throw new Error(`unknown field type ${f.type}`);
    }
  }
  return out;
}

// Run an engine function safely: schema validation, then the pure function.
// Never throws for bad input.
export function run(engineFn, schema, raw, meta = {}, ctx) {
  try {
    const input = validate(schema, raw, { numberFormat: numberFormatOf(ctx && ctx.lang) });
    const r = engineFn(input, ctx);
    return { ok: true, values: r.values ?? r, units: r.units || {}, assumptions: r.assumptions || [], warnings: r.warnings || [], formulaVersion: meta.formulaVersion || '1', input };
  } catch (e) {
    if (e instanceof EngineInputError) return { ok: false, errorCode: e.code, field: e.field, values: null, warnings: [], assumptions: [] };
    throw e;
  }
}

// Money and decimals. Arithmetic on cents avoids 0.1 + 0.2 surprises in sums
// of prices. Rounding is half away from zero at the given number of places.
export function round(x, places = 2) {
  if (!isFiniteNumber(x)) return x;
  const f = 10 ** places;
  const r = Math.round(Math.abs(x) * f + Number.EPSILON * f) / f;
  return x < 0 ? -r : r;
}

export function sumCents(values) {
  return values.reduce((a, v) => a + Math.round(v * 100), 0) / 100;
}
