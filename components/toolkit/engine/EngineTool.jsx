'use client';

// The form and result of one engine tool, drawn from its declarative entry in
// lib/tools-engine/tools.js. Inputs marked `advanced` sit under "More
// options"; everything recalculates as the reader types, with no submit
// button. The calculation is runTool(), the same function the tests and the
// quality gate run.
//
// Analytics: tool_view, tool_start and tool_complete as in every Toolkit
// tool, plus tool_error with the error code and the field name only. No
// event carries a value the reader typed, a place or a location.

import { useEffect, useMemo, useRef, useState } from 'react';
import { resolveDefaults, resultFor, outputFor } from '../../../lib/tools-engine/run-core.js';
import { engineNow, loadEngine } from '../../../lib/tools-engine/engine-client.js';
import { toState, staticState, browserDefaults, isShown } from '../../../lib/tools-engine/form-state.js';
import { placeIndex, searchPlaces, placeLabel } from '../../../lib/tools-engine/places.js';
import { formatValue, pick, nullHeadline, MESSAGES } from '../../../lib/tools-engine/format.js';
import { pushEvent } from '../../../lib/analytics.js';
import { appDestinationFor, appDestinationForOption } from '../../../lib/tools-engine/destinations.js';
import { prefillFromQuery } from '../../../lib/tools-engine/prefill.js';
import { assumptionIn, messageIn, fill } from '../../../lib/tools-engine/i18n/browser.js';
import { resultTextIn } from '../../../lib/tools-engine/i18n/result-text.js';

// Tells the page's LIVDAR button which app destination this result is about.
export const TOOL_DESTINATION_EVENT = 'livdar:tool-destination';
import CurrencyPicker from '../CurrencyPicker.jsx';
import CurrencyCompare from '../CurrencyCompare.jsx';
import { storedCurrency, detectCurrency, initialCurrency, currencyLabel } from '../../../lib/tools-engine/currencies.js';
import { languageOf } from '../../../lib/tools-engine/i18n/locales.js';
import { NumberInput, DateInput, Select, Segmented, Check, Field, Result, Stat, Meter, Notice, RemoveButton, AddButton, useToolAnalytics } from '../ui.jsx';
import { applyPresets } from '../../../lib/tools-engine/presets.js';
import { toolkitPublic } from '../../../lib/toolkit/public-base.js';

const TOOL_ERROR = 'tool_error';

// Interface words. English is the default and matches the published pages; a
// localized page (lang) reads lib/tools-engine/i18n/ui.js.
const EN = {
  noGeo: 'Location is not available in this browser.', yourLocation: 'Your location', geoDenied: 'Location was not shared. Type a place instead.', city: 'City',
  locating: 'Finding you…', useLocation: 'Use my location', checkValue: 'Check this value.', checkValues: 'Check the values above.', addRow: 'Add a row',
  removeRow: (n) => `Remove row ${n}`, moreOptions: 'More options', again: 'Generate again', loading: 'Loading the calculator…', loadingPlaces: 'Loading airports and cities…', resultOf: (n) => `${n} result`,
  keypad: 'Calculator keypad', keyClear: 'Clear all', keyBack: 'Delete the last character',
  notMeaningful: 'Not meaningful',
  simulation: 'A mathematical simulation from your inputs, not financial, tax or legal advice. Binding figures come from your bank, lender or tax authority.',
};
function strings(l10n) {
  if (!l10n) return { ...EN, lang: undefined, msg: (c) => MESSAGES[c], asm: (a) => a };
  const u = l10n.ui;
  return { ...EN, ...u, removeRow: (n) => `${u.removeRow} ${n}`, resultOf: (n) => fill(u.resultOf, n), lang: l10n.lang, msg: (c) => messageIn(l10n, c, MESSAGES[c]), asm: (a) => assumptionIn(l10n, a), txt: (v) => resultTextIn(l10n.assumptions, l10n.lang, v) };
}

// The place file is fetched once per page, only by tools that need it.
let placesPromise = null;
function loadPlaces() {
  if (!placesPromise) {
    placesPromise = fetch(toolkitPublic('data/places.json'))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(placeIndex)
      .catch((e) => { placesPromise = null; throw e; });
  }
  return placesPromise;
}

function zoneList() {
  try {
    return Intl.supportedValuesOf('timeZone');
  } catch {
    return ['UTC'];
  }
}


function PlaceInput({ field, value, onChange, error, places, placesError, t }) {
  const [q, setQ] = useState(value ? placeLabel(value) : '');
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const list = useMemo(() => (places && open && q.trim().length >= 2 ? searchPlaces(places, q, field.kinds ? { kinds: field.kinds } : undefined) : []), [places, q, open]);
  const listId = 'pl-' + field.name;

  const choose = (p) => {
    onChange(p);
    setQ(placeLabel(p));
    setOpen(false);
  };
  const locate = () => {
    if (!navigator.geolocation) { setGeoError(t.noGeo); return; }
    setLocating(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const p = { kind: 'point', name: t.yourLocation, lat: Math.round(pos.coords.latitude * 1000) / 1000, lon: Math.round(pos.coords.longitude * 1000) / 1000 };
        onChange(p);
        setQ(t.yourLocation);
      },
      () => { setLocating(false); setGeoError(t.geoDenied); },
      { maximumAge: 600000, timeout: 10000 },
    );
  };

  return (
    <Field label={field.label} error={error || geoError || (placesError ? t.msg('data_unavailable') : '')}>
      {({ id, describedBy, invalid }) => (
        <div className="tk-place">
          <input
            id={id}
            type="text"
            role="combobox"
            aria-expanded={list.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            autoComplete="off"
            placeholder={field.placeholder}
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={(e) => { e.target.select(); setOpen(true); }}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
          />
          {list.length ? (
            <ul className="tk-place-list" id={listId} role="listbox">
              {list.map((p) => (
                <li key={p.kind + (p.iata || p.id)} role="option" aria-selected="false" onMouseDown={(e) => { e.preventDefault(); choose(p); }}>
                  <span className="tk-place-kind">{p.kind === 'airport' ? p.iata : t.city}</span>
                  <span>{p.kind === 'airport' ? `${p.name}${p.municipality ? ', ' + p.municipality : ''}` : p.name} <small>{p.country}</small></span>
                </li>
              ))}
            </ul>
          ) : null}
          {field.geolocate ? (
            <button type="button" className="tk-link-btn tk-locate" onClick={locate} disabled={locating}>
              {locating ? t.locating : t.useLocation}
            </button>
          ) : null}
        </div>
      )}
    </Field>
  );
}

// On a page in another language, a zone also carries its name in that
// language from the browser (Intl longGeneric: "Nordamerikanische
// Ostküstenzeit", "アメリカ東部時間"). Only once the browser list is loaded, so the
// server render and the first client render stay the same.
function zoneName(z, lang) {
  try {
    const part = new Intl.DateTimeFormat(lang, { timeZone: z, timeZoneName: 'longGeneric' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName');
    return part && !/^(GMT|UTC)/.test(part.value) ? part.value : '';
  } catch {
    return '';
  }
}

function ZoneInput({ field, value, onChange, error, zones, lang }) {
  const local = lang && lang !== 'en' && zones.length > 0;
  const label = (z) => {
    const id = z.replace(/_/g, ' ');
    const name = local ? zoneName(z, lang) : '';
    return name ? `${name} (${id})` : id;
  };
  const options = (zones.includes(value) ? zones : [value, ...zones]).map((z) => ({ value: z, label: label(z) }));
  return <Select label={field.label} value={value} onChange={onChange} options={options} error={error} name={field.name} />;
}

function ListInput({ field, rows, onChange, errorField, t }) {
  const blank = () => Object.fromEntries(field.item.map((i) => {
    if (i.type === 'select') {
      const used = new Set(rows.map((r) => r[i.name]));
      return [i.name, (i.options.find((o) => !used.has(o.value)) || i.options[0]).value];
    }
    return [i.name, i.default === undefined ? '' : String(i.default)];
  }));
  const set = (idx, name, v) => onChange(rows.map((r, j) => (j === idx ? { ...r, [name]: v } : r)));
  const full = field.maxItems !== undefined && rows.length >= field.maxItems;
  const min = field.minItems || 0;
  return (
    <fieldset className={field.wide ? 'tk-list tk-list-wide' : 'tk-list'}>
      <legend>{field.label}</legend>
      {rows.map((row, idx) => (
        <div className="tk-card tk-engine-row" key={idx}>
          <div className="tk-grid-2 tk-keep-2">
            {field.item.map((i) => {
              const err = errorField === `${field.name}.${idx}.${i.name}` ? 'x' : '';
              const label = `${i.label}`;
              if (i.type === 'select') return <Select key={i.name} label={label} value={row[i.name]} options={i.options} onChange={(v) => set(idx, i.name, v)} />;
              if (i.type === 'date') return <DateInput key={i.name} label={label} value={row[i.name]} onChange={(v) => set(idx, i.name, v)} error={err && t.msg('invalid_date')} />;
              // A text or date-time cell is its own input type, as the same field is
              // outside a list, so a phone opens the keyboard it needs (letters for a
              // name or a note, the date and time picker for a booking).
              if (i.type === 'text') {
                return (
                  <Field key={i.name} label={label} error={err && t.checkValue}>
                    {({ id, describedBy, invalid }) => <input id={id} className="tk-dt" type="text" autoComplete="off" maxLength={i.maxLength || 80} placeholder={i.placeholder} value={row[i.name] || ''} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => set(idx, i.name, e.target.value)} />}
                  </Field>
                );
              }
              if (i.type === 'datetime-local' || i.type === 'time') {
                return (
                  <Field key={i.name} label={label} error={err && t.msg(i.type === 'time' ? 'invalid_time' : 'invalid_datetime')}>
                    {({ id, describedBy, invalid }) => <input id={id} className="tk-dt" type={i.type} value={row[i.name] || ''} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => set(idx, i.name, e.target.value)} />}
                  </Field>
                );
              }
              return <NumberInput key={i.name} label={label} value={row[i.name]} onChange={(v) => set(idx, i.name, v)} suffix={i.suffix} error={err && t.checkValue} inputMode={i.type === 'integer' ? 'numeric' : 'decimal'} />;
            })}
          </div>
          <RemoveButton onClick={() => onChange(rows.filter((_, j) => j !== idx))} label={t.removeRow(idx + 1)} disabled={rows.length <= min} />
        </div>
      ))}
      <AddButton onClick={() => onChange([...rows, blank()])} disabled={full}>{t.addRow}</AddButton>
    </fieldset>
  );
}

// An expression field with an on-screen calculator keypad (field.keypad): the
// keys write into the same text the reader can type, at the caret, so the
// engine's own parser does the arithmetic. The decimal key is the reader's
// separator (a comma in German); the parser reads both.
const KEYPAD = [
  ['clear'], ['back'], ['('], [')'], ['÷'],
  ['7'], ['8'], ['9'], ['×'], ['√', '√('],
  ['4'], ['5'], ['6'], ['-'], ['x²', '^2'],
  ['1'], ['2'], ['3'], ['+'], ['%'],
  ['0'], ['dec'], ['π'], ['^'], ['!'],
];
const decimalOf = (lang) => {
  try { return new Intl.NumberFormat(lang || 'en').formatToParts(1.5).find((p) => p.type === 'decimal')?.value || '.'; } catch { return '.'; }
};
function KeypadText({ field, value, onChange, error, t }) {
  const ref = useRef(null);
  const caret = useRef(null);
  const text = value || '';
  const dec = decimalOf(t.lang);
  const max = field.maxLength || 80;
  const mark = () => { const el = ref.current; if (el && el.selectionStart != null) caret.current = [el.selectionStart, el.selectionEnd ?? el.selectionStart]; };
  const press = (key, insert) => {
    const [a, b] = caret.current && caret.current[1] <= text.length ? caret.current : [text.length, text.length];
    let next; let at;
    if (key === 'clear') { next = ''; at = 0; }
    else if (key === 'back') { const from = a === b ? Math.max(0, a - 1) : a; next = text.slice(0, from) + text.slice(b); at = from; }
    else {
      const ins = key === 'dec' ? dec : insert || key;
      next = text.slice(0, a) + ins + text.slice(b); at = a + ins.length;
      if (next.length > max) return;
    }
    caret.current = [at, at];
    onChange(next);
  };
  return (
    <Field label={field.label} hint={field.hint} error={error}>
      {({ id, describedBy, invalid }) => (
        <div className="tk-keypad-wrap">
          <input id={id} ref={ref} className="tk-dt tk-keypad-input" type="text" autoComplete="off" spellCheck={false} maxLength={max} placeholder={field.placeholder} value={text} aria-invalid={invalid || undefined} aria-describedby={describedBy}
            onChange={(e) => { caret.current = [e.target.selectionStart ?? e.target.value.length, e.target.selectionEnd ?? e.target.value.length]; onChange(e.target.value); }}
            onSelect={mark} onKeyUp={mark} onClick={mark} />
          <div className="tk-keypad" role="group" aria-label={t.keypad}>
            {KEYPAD.map(([key, insert]) => (
              <button key={key} type="button" className={'tk-key' + (/^\d$|^dec$/.test(key) ? ' tk-key-num' : '') + (key === 'clear' || key === 'back' ? ' tk-key-edit' : '')}
                aria-label={key === 'clear' ? t.keyClear : key === 'back' ? t.keyBack : undefined}
                onClick={() => press(key, insert)}>
                {key === 'clear' ? 'C' : key === 'back' ? '⌫' : key === 'dec' ? dec : key}
              </button>
            ))}
          </div>
        </div>
      )}
    </Field>
  );
}

// A slider goes with a numeric field whose bounds make a sensible span around
// its default (a rate, a percentage, a term in years, an angle); not with
// open-ended amounts, whose max is only a sanity bound.
const niceStep = (span) => {
  const raw = span / 200;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((k) => k * p).find((s) => s >= raw);
};
export function sliderRange(field) {
  if ((field.type !== 'number' && field.type !== 'integer') || field.min == null || field.max == null || typeof field.default !== 'number') return null;
  const span = field.max - field.min;
  if (!(span > 0) || field.default < field.min || field.default > field.max) return null;
  if (!(span <= 120 || (span <= 1000 && field.default >= span / 40))) return null;
  const step = field.step || (field.type === 'integer' ? 1 : niceStep(span));
  return { min: field.min, max: field.max, step };
}

// A select of two to four short choices reads better as a segmented control.
export const segmentedSelect = (field) => field.type === 'select' && !field.picker && field.options.length >= 2 && field.options.length <= 4
  && field.options.reduce((a, o) => a + String(o.label).length, 0) <= 26;

function Input({ field, value, onChange, error, ctx }) {
  const t = ctx.t;
  const common = { label: field.label, error, name: field.name };
  switch (field.type) {
    case 'number':
    case 'integer':
      return <NumberInput {...common} value={value} onChange={onChange} suffix={field.suffix} hint={field.hint} inputMode={field.type === 'integer' ? 'numeric' : 'decimal'} range={sliderRange(field)} decimal={decimalOf(t.lang)} />;
    case 'date':
      return <DateInput {...common} value={value || ''} onChange={onChange} />;
    case 'datetime-local':
    case 'time':
      return (
        <Field label={field.label} error={error}>
          {({ id, describedBy, invalid }) => <input id={id} className="tk-dt" type={field.type} value={value || ''} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />}
        </Field>
      );
    case 'text':
      if (field.keypad) return <KeypadText field={field} value={value} onChange={onChange} error={error} t={t} />;
      return (
        <Field label={field.label} error={error}>
          {({ id, describedBy, invalid }) => <input id={id} className="tk-dt" type="text" autoComplete="off" maxLength={field.maxLength || 80} placeholder={field.placeholder} value={value || ''} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />}
        </Field>
      );
    case 'select':
      // A national financial product: its one currency, shown, not chosen.
      if (field.picker === 'currency' && field.fixed) {
        return (
          <Field label={field.label} error={error}>
            {({ id }) => <output id={id} className="tk-fixed-currency">{currencyLabel(value, ctx.t.lang || 'en')}</output>}
          </Field>
        );
      }
      if (field.picker === 'currency') return <CurrencyPicker label={field.label} value={value} onChange={onChange} lang={ctx.t.lang || 'en'} error={error} pageCurrency={field.default} />;
      if (segmentedSelect(field)) return <Segmented label={field.label} value={String(value)} options={field.options.map((o) => ({ ...o, value: String(o.value) }))} onChange={(v) => onChange(field.options.find((o) => String(o.value) === v)?.value ?? v)} name={field.name} />;
      return <Select {...common} value={value} options={field.options} onChange={onChange} />;
    case 'boolean':
      return <Check label={field.label} checked={!!value} onChange={onChange} name={field.name} />;
    case 'zone':
      return <ZoneInput field={field} value={value} onChange={onChange} error={error} zones={ctx.zones} lang={t.lang} />;
    case 'place':
      return <PlaceInput field={field} value={value} onChange={onChange} error={error} places={ctx.places} placesError={ctx.placesError} t={t} />;
    default:
      return null;
  }
}

// A plain CSS bar chart of rows { label, value }: no chart library, readable
// without colour, and the same figures are in the table below it.
function BarChart({ rows, label, format, opts }) {
  const max = Math.max(0, ...rows.map((r) => Math.abs(r.value) || 0));
  if (!rows.length || !max) return null;
  return (
    <figure className="tk-engine-bars">
      <figcaption>{label}</figcaption>
      <ol>
        {rows.map((r) => (
          <li key={r.label}>
            <span className="tk-engine-bars-label">{r.label}</span>
            <span className="tk-engine-bars-track" aria-hidden="true"><span style={{ width: `${(Math.abs(r.value) / max) * 100}%` }} /></span>
            <span className="tk-engine-bars-value">{formatValue(format || 'num2', r.value, opts)}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

// A QR matrix (rows of '0' and '1') or a 1D barcode (a string of '0' and '1'
// modules) as an SVG drawn from the engine's values, with an SVG download.
// Pure data in, no image library; the quiet zone is part of the drawing.
function codeSvg(v) {
  if (!v) return null;
  if (Array.isArray(v.matrix)) {
    const n = v.matrix.length; const q = v.quiet ?? 4; const size = n + 2 * q;
    let d = '';
    v.matrix.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '1') d += `M${x + q} ${y + q}h1v1h-1z`; });
    return { w: size, h: size, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>` };
  }
  if (typeof v.bars === 'string') {
    const q = v.quiet ?? 10; const h = v.height ?? 60; const w = v.bars.length + 2 * q;
    let d = '';
    for (let i = 0; i < v.bars.length; i++) if (v.bars[i] === '1') d += `M${i + q} 0h1v${h}h-1z`;
    return { w, h: h + 14, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h + 14}" shape-rendering="crispEdges"><rect width="${w}" height="${h + 14}" fill="#fff"/><path d="${d}" fill="#000"/><text x="${w / 2}" y="${h + 11}" font-family="monospace" font-size="10" text-anchor="middle">${String(v.text || '').replace(/[<&>]/g, '')}</text></svg>` };
  }
  return null;
}
function CodeVisual({ value, label, file }) {
  const c = codeSvg(value);
  if (!c) return null;
  const href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(c.svg);
  return (
    <figure className="tk-engine-code">
      <img src={href} alt={label} width={Math.min(320, c.w * 8)} style={{ maxWidth: '100%', height: 'auto', imageRendering: 'pixelated' }} />
      <figcaption><a href={href} download={file || 'code.svg'}>SVG</a></figcaption>
    </figure>
  );
}

function ResultView({ tool, result, t, hidden = false }) {
  const values = result.values;
  const opts = { currency: result.input.currency || 'EUR', locale: t.lang };
  const o = outputFor(tool.output, result.input);
  // 'term' values are keys the tool names in its own words (tool.terms).
  // A 'text' result of a memory page is translated by its template (i18n/result-text.js).
  const fv = (format, v) => (format === 'text' && tool.resultText && t.txt && v != null) ? t.txt(v) : formatValue(format, format === 'term' ? (tool.terms?.[v] ?? v) : v, opts);
  return (
    <Result title={t.resultOf(tool.name)} hidden={hidden}>
      <div className="tk-stats">
        {o.headline ? <Stat big tone="brand" label={o.headline.label} value={pick(values, o.headline.path) == null && o.headline.format !== 'isoDateOrNone' ? nullHeadline(o.headline, values, fv, t.notMeaningful) : fv(o.headline.format, pick(values, o.headline.path))} /> : null}
        {o.headline?.format === 'pct' && typeof pick(values, o.headline.path) === 'number' && pick(values, o.headline.path) >= 0 && pick(values, o.headline.path) <= 100
          ? <div className="tk-stat-meter"><Meter value={pick(values, o.headline.path)} max={100} /></div> : null}
        {(o.stats || []).filter((s) => pick(values, s.path) != null).map((s) => <Stat key={String(s.path)} label={s.label} value={fv(s.format, pick(values, s.path))} />)}
      </div>
      {o.lines && Array.isArray(values[o.lines]) ? (
        <ul className="tk-engine-lines">
          {values[o.lines].filter((l) => l.amount).map((l) => (
            <li key={l.label}><span>{l.label}</span><strong>{formatValue('money', l.amount, opts)}</strong></li>
          ))}
        </ul>
      ) : null}
      {o.visual ? <CodeVisual value={pick(values, o.visual.path)} label={o.visual.label} file={o.visual.file} /> : null}
      {o.bars ? <BarChart rows={pick(values, o.bars.path) || []} label={o.bars.label} format={o.bars.format} opts={opts} /> : null}
      {o.table ? (
        <div className="tk-engine-table-wrap" tabIndex={0} role="region" aria-label={o.table.label || tool.name}>
          <table className="tk-engine-table">
            <thead><tr>{o.table.columns.map((c) => <th key={c.path} scope="col">{c.label}</th>)}</tr></thead>
            <tbody>
              {(pick(values, o.table.path) || []).map((row, i) => (
                <tr key={i}>{o.table.columns.map((c) => <td key={c.path}>{c.format ? fv(c.format, row[c.path]) : row[c.path]}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {result.warnings.map((w) => <Notice key={w} tone="warn">{t.msg(w) || w}</Notice>)}
      {tool.simulation ? <p className="tk-engine-simulation" role="note">{t.simulation}</p> : null}
      {result.assumptions.length ? (
        <ul className="tk-engine-assumptions">{result.assumptions.map((a) => <li key={a}>{t.asm(a)}</li>)}</ul>
      ) : null}
    </Result>
  );
}

// A fresh 256-bit seed for a random tool (families/random), from the
// browser's cryptographic generator; it never leaves the page.
const newSeed = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');


// `def` is the tool definition, already in the language of the page, and
// `l10n` the strings of that language (null on English pages), both passed by
// the server page: the browser never loads the registry or the language packs.
export default function EngineTool({ slug, lang, def, l10n = null, initial = null }) {
  const tool = def;
  const t = useMemo(() => strings(lang && lang !== 'en' ? l10n : null), [lang, l10n]);
  const pagePath = lang && lang !== 'en' ? `/${lang}/toolkit/${tool.slug}/` : '/en/toolkit/' + slug + '/';
  const { box, touch, complete } = useToolAnalytics(slug, { lang: t.lang || 'en', path: pagePath });
  const [state, setState] = useState(() => staticState(tool, lang));
  const rendered = useRef(state);
  const [settled, setSettled] = useState(() => !browserDefaults(tool));
  const [zones, setZones] = useState([]);
  const [places, setPlaces] = useState(null);
  const [placesError, setPlacesError] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const lastError = useRef('');
  const more = useRef(null);

  // Dynamic defaults (today, now, the reader's zone) are the browser's own,
  // so they are set after mount and the server never renders a stale date.
  useEffect(() => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const nowTime = `${pad(now.getHours())}:00`;
    const nowExact = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    let localZone = 'UTC';
    try { localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { /* keep UTC */ }
    // A city or country in the address fills the form (prefill.js); the page
    // and its canonical stay the same.
    const params = new URLSearchParams(window.location.search);
    const defaults = resolveDefaults(tool, { today, nowTime, nowExact, localZone, seed: tool.random ? newSeed() : undefined });
    // The global currency rule (lib/tools-engine/currencies.js): the link,
    // then the reader's explicit choice, then the one currency of a product
    // (tool.productCurrency), then the market of a localized page,
    // then (pages with no market only) the browser region, then the default.
    const money = tool.inputs.find((f) => f.picker === 'currency');
    if (money && !params.has(money.name)) {
      const L = lang && lang !== 'en' ? languageOf(lang) : null;
      defaults[money.name] = initialCurrency({
        stored: storedCurrency(window.localStorage),
        product: tool.productCurrency || null,
        marketCurrency: L && L.market ? L.currency : null,
        detected: detectCurrency(navigator.languages || [navigator.language]),
        fallback: defaults[money.name],
        allowed: money.options.map((o) => o.value),
      });
    }
    const next = toState(tool, { ...defaults, ...prefillFromQuery(tool, params).values });
    // Same as the server render (the usual case): keep it. Otherwise (a saved
    // currency, a link that fills the form) replace it and remount the inputs.
    if (!rendered.current || JSON.stringify(rendered.current) !== JSON.stringify(next)) {
      setState(next);
      if (rendered.current) setFormKey((k) => k + 1);
    }
    setSettled(true);
    if (tool.inputs.some((f) => f.type === 'zone')) setZones(zoneList());
    if (tool.needsPlaces) {
      loadPlaces().then((idx) => {
        setPlaces(idx);
        const fromLink = prefillFromQuery(tool, params, { places: idx }).values;
        if (Object.keys(fromLink).length) { setState((s) => ({ ...s, ...toState(tool, { ...defaults, ...fromLink }) })); setFormKey((k) => k + 1); }
      }, () => setPlacesError(true));
    }
  }, [tool, lang]);

  // The engine function: the core ones are bundled, a family's arrive in its
  // own chunk. Until then the result is the one the server rendered, as long
  // as the form still holds the state that result was computed for.
  const [fn, setFn] = useState(() => engineNow(tool));
  const [engineError, setEngineError] = useState(false);
  useEffect(() => {
    if (fn) return undefined;
    let live = true;
    // A chunk that cannot load (offline, a stale deploy) says so instead of leaving the tool blank.
    loadEngine(tool).then((f) => { if (live) setFn(() => f); }, () => { if (live) setEngineError(true); });
    return () => { live = false; };
  }, [tool, fn]);

  const computed = useMemo(() => {
    if (!fn) return state === rendered.current ? initial : null;
    return resultFor(fn, tool, state, places);
  }, [fn, tool, state, places, initial]);
  // While the engine chunk is still on its way and the form no longer holds
  // the server-rendered state (today's date, the reader's currency), the last
  // result keeps its room, hidden (.tk-calculating), so the page below it does
  // not jump and no figure for the stand-in values is shown. Never
  // for a random tool: its server result comes from a fixed stand-in seed (a
  // password anyone could compute), so it is never shown. If the chunk fails
  // to load, the stale result goes away instead of staying.
  const lastShown = useRef(initial);
  if (computed) lastShown.current = computed;
  const calculating = !computed && !fn && !engineError && !tool.random;
  const result = computed || (calculating ? lastShown.current : null);

  useEffect(() => {
    if (!result || calculating) return;
    if (result.ok) {
      lastError.current = '';
      const placeField = [...tool.inputs].reverse().find((f) => f.type === 'place');
      const cityField = placeField ? null : tool.inputs.find((f) => f.type === 'select' && f.name === 'city');
      const dest = placeField ? appDestinationFor(state[placeField.name]) : cityField ? appDestinationForOption(cityField, state.city) : null;
      window.dispatchEvent(new CustomEvent(TOOL_DESTINATION_EVENT, { detail: { destination: dest ? dest.name : null } }));
      complete(JSON.stringify(result.values).slice(0, 200));
    } else if (lastError.current !== result.errorCode + result.field) {
      lastError.current = result.errorCode + result.field;
      pushEvent(TOOL_ERROR, { tool_id: slug, tool_type: 'livdar-tool', surface: 'toolkit', page_path: pagePath, error_code: result.errorCode, tool_field: String(result.field).split('.')[0] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, calculating]);

  const set = (name) => (v) => { touch(name); setState((s) => applyPresets(tool, s, name, v)); };
  const errorFor = (name) => (result && !result.ok && result.field === name ? t.msg(result.errorCode) || t.checkValue : undefined);
  const ctx = { zones, places, placesError, t };
  // `showWhen: { field, in: [...] }` shows an input only while another input
  // holds one of the listed values (the Wi-Fi fields of the QR code tool); a
  // list of them must all hold, and `{ any: [...] }` holds when one of its
  // alternatives does (see isShown in form-state.js).
  const shown = (f) => isShown(f, state);
  const basic = tool.inputs.filter((f) => !f.advanced && shown(f));
  const advanced = tool.inputs.filter((f) => f.advanced && shown(f));
  const render = (f) => (f.type === 'list'
    ? <ListInput key={f.name} field={f} rows={state[f.name] || []} onChange={set(f.name)} errorField={result && !result.ok ? result.field : ''} t={t} />
    : <Input key={f.name} field={f} value={state[f.name]} onChange={set(f.name)} error={errorFor(f.name)} ctx={ctx} />);
  const listError = result && !result.ok && String(result.field).includes('.') ? t.msg(result.errorCode) : '';
  const errorField = result && !result.ok ? tool.inputs.find((f) => f.name === result.field) : null;
  const otherError = result && !result.ok && !errorField && !listError ? t.msg(result.errorCode) || t.checkValues : '';
  // An error on an input that this mode hides is named in a notice, and one in
  // the closed "More options" opens it: an error is never out of sight.
  const hiddenError = errorField && !shown(errorField) ? errorField : null;
  const advancedError = Boolean(errorField && errorField.advanced && shown(errorField));
  // The result for the browser's own form is not known yet (today's date or a
  // saved currency before the engine chunk arrived, a random tool before its
  // seed is set): the server's result keeps its place, hidden, so the page
  // below the tool does not jump.
  const holding = (tool.random && !settled) || (!result && !fn && !engineError);
  const shownResult = holding ? (result || initial) : result;
  useEffect(() => { if (advancedError && more.current) more.current.open = true; }, [advancedError]);

  return (
    <div className={calculating ? 'tk-tool tk-engine tk-calculating' : 'tk-tool tk-engine'} ref={box} data-clarity-mask={tool.privateInput ? 'true' : undefined} aria-busy={settled && !calculating ? undefined : 'true'} style={settled ? undefined : { visibility: 'hidden' }}>
      <div className="tk-inputs">
        <div className="tk-grid-2" key={formKey}>{basic.map(render)}</div>
        {advanced.length ? (
          <details className="tk-more" ref={more}>
            <summary>{t.moreOptions}</summary>
            <div className="tk-inputs tk-more-body">{advanced.map(render)}</div>
          </details>
        ) : null}
      </div>
      {tool.random ? (
        <div className="tk-actions">
          <button type="button" className="tk-btn" onClick={() => { touch('seed'); setState((s) => ({ ...s, seed: newSeed() })); }}>{t.again}</button>
        </div>
      ) : null}
      {shownResult && shownResult.ok ? <ResultView tool={tool} result={shownResult} t={t} hidden={holding} /> : null}
      {shownResult && shownResult.ok && tool.output.headline?.format === 'money' && shownResult.input.currency ? (
        <CurrencyCompare amount={pick(shownResult.values, tool.output.headline.path)} from={shownResult.input.currency} lang={t.lang || 'en'} hidden={holding} />
      ) : null}
      {engineError && !result ? <Notice tone="bad">{t.msg('engine_unavailable')}</Notice> : null}
      {listError || otherError ? <Notice tone="bad">{listError || otherError}</Notice> : null}
      {hiddenError ? <Notice tone="bad"><strong>{hiddenError.label}</strong> {t.msg(result.errorCode) || t.checkValue}</Notice> : null}
      {tool.needsPlaces && !places && !placesError ? (
        // The result waits for the place index: its room is kept so the page does not move.
        <div className={result ? undefined : 'tk-result-pending'}><p className="tk-hint" aria-live="polite">{t.loadingPlaces}</p></div>
      ) : null}
    </div>
  );
}
