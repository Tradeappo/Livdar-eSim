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
import { toState, staticState, browserDefaults, waitsForBrowser, isShown } from '../../../lib/tools-engine/form-state.js';
import { afterLoneField, isLongText, rowSpans, takesWholeRow } from '../../../lib/tools-engine/form-layout.js';
import { placeIndex, searchPlaces, placeLabel, placeQuery } from '../../../lib/tools-engine/places.js';
import { withAirportNames } from '../../../lib/tools-engine/airport-names.js';
import { formatValue, pick, nullHeadline, MESSAGES } from '../../../lib/tools-engine/format.js';
import { chartModel, VB } from '../../../lib/tools-engine/chart.js';
import { pushEvent } from '../../../lib/analytics.js';
import { appDestinationFor, appDestinationForOption } from '../../../lib/tools-engine/destinations.js';
import { prefillFromQuery } from '../../../lib/tools-engine/prefill.js';
import { assumptionIn, messageIn, fill } from '../../../lib/tools-engine/i18n/browser.js';
import { resultTextIn } from '../../../lib/tools-engine/i18n/result-text.js';
import { numberFormatOf, readAsText } from '../../../lib/tools-engine/core.js';

// Tells the page's LIVDAR button which app destination this result is about.
export const TOOL_DESTINATION_EVENT = 'livdar:tool-destination';
import CurrencyPicker from '../CurrencyPicker.jsx';
import CurrencyCompare from '../CurrencyCompare.jsx';
import { storedCurrency, detectCurrency, initialCurrency, currencyLabel } from '../../../lib/tools-engine/currencies.js';
import { languageOf } from '../../../lib/tools-engine/i18n/locales.js';
import { NumberInput, DateInput, Select, Segmented, Check, Field, Result, Stat, StandIn, Meter, Notice, RemoveButton, AddButton, useToolAnalytics } from '../ui.jsx';
import { applyPresets } from '../../../lib/tools-engine/presets.js';
import { labelInState } from '../../../lib/tools-engine/mode-labels.js';
import { ENGINE_WIDGETS } from './widgets.jsx';
import { figureModel } from '../../../lib/tools-engine/figure.js';
import { toneSchedule, TONE_HZ, TONE_RAMP, TONE_DELAY_MS } from '../../../lib/tools-engine/tones.js';
import { toolkitPublic } from '../../../lib/toolkit/public-base.js';

const TOOL_ERROR = 'tool_error';

// Interface words. English is the default and matches the published pages; a
// localized page (lang) reads lib/tools-engine/i18n/ui.js.
const EN = {
  noGeo: 'Location is not available in this browser.', yourLocation: 'Your location', geoDenied: 'Location was not shared. Type a place instead.', city: 'City',
  locating: 'Finding you…', useLocation: 'Use my location', checkValue: 'Check this value.', checkValues: 'Check the values above.', addRow: 'Add a row',
  removeRow: (n) => `Remove row ${n}`, moreOptions: 'More options', again: 'Generate again', loading: 'Loading the calculator…', loadingPlaces: 'Loading airports and cities…', resultOf: (n) => `${n} result`,
  keypad: 'Calculator keypad', keyClear: 'Clear all', keyBack: 'Delete the last character',
  notMeaningful: 'Not meaningful', readAs: (n) => `Read as ${n}`,
  simulation: 'A mathematical simulation from your inputs, not financial, tax or legal advice. Binding figures come from your bank, lender or tax authority.',
};
function strings(l10n) {
  if (!l10n) return { ...EN, lang: undefined, msg: (c) => MESSAGES[c], asm: (a) => a };
  const u = l10n.ui;
  return { ...EN, ...u, removeRow: (n) => `${u.removeRow} ${n}`, resultOf: (n) => fill(u.resultOf, n), readAs: u.readAs ? (n) => fill(u.readAs, n) : EN.readAs, lang: l10n.lang, msg: (c) => messageIn(l10n, c, MESSAGES[c]), asm: (a) => assumptionIn(l10n, a), txt: (v) => resultTextIn(l10n.assumptions, l10n.lang, v) };
}

// The place file is fetched once per page, only by tools that need it; a
// tool that lists the page's language in `placeNames` also fetches the
// airport names in that language (public/toolkit/data/airport-names-<lang>.json).
const placesPromises = {};
const getJson = (file) => fetch(toolkitPublic(file)).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));
function loadPlaces(namesLang = null) {
  const key = namesLang || '';
  if (!placesPromises[key]) {
    placesPromises[key] = Promise.all([getJson('data/places.json'), namesLang ? getJson(`data/airport-names-${namesLang}.json`) : null])
      .then(([compact, names]) => withAirportNames(placeIndex(compact), names?.names))
      .catch((e) => { delete placesPromises[key]; throw e; });
  }
  return placesPromises[key];
}

function zoneList() {
  try {
    return Intl.supportedValuesOf('timeZone');
  } catch {
    return ['UTC'];
  }
}


function PlaceInput({ field, value, onChange, error, places, placesError, t, className }) {
  const [q, setQ] = useState(value ? placeLabel(value) : '');
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  // While the field has no focus, the place it holds is drawn over it (.tk-place-text) and wraps, as
  // the option chosen of a select does: "GRU · São Paulo/Guarulhos-Governor André Franco Montoro
  // International Airport (BR)" does not fit one line. While the reader types, the field shows its text.
  const [focused, setFocused] = useState(false);
  const drawn = !focused && q !== '';
  // The option the keyboard is on: the first match until the reader moves, as in the currency picker.
  const [active, setActive] = useState(0);
  const kinds = field.kinds ? { kinds: field.kinds } : undefined;
  const list = useMemo(() => (places && open && q.trim().length >= 2 ? searchPlaces(places, q, kinds) : []), [places, q, open]);
  // Text that is not the place chosen and that finds nothing: the field says so, and the place it
  // held is let go, so the result of the old place does not stay on screen as if it were the answer.
  const noMatch = useMemo(() => placeQuery(places, q, value, { kinds: field.kinds, keep: t.yourLocation }).noMatch, [places, q, value]);
  const release = (text) => { if (placeQuery(places, text, value, { kinds: field.kinds, keep: t.yourLocation }).release) onChange(null); };
  const listId = 'pl-' + field.name;
  const optionId = (i) => listId + '-' + i;
  const current = list.length ? Math.min(active, list.length - 1) : -1;

  const choose = (p) => {
    onChange(p);
    setQ(placeLabel(p));
    setOpen(false);
  };
  // Arrow keys move through the matches, Enter takes the highlighted one and Escape closes the list,
  // so a place can be chosen without a mouse (WAI-ARIA combobox with a listbox popup).
  const onKey = (e) => {
    if (e.nativeEvent && e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, Math.max(list.length - 1, 0))); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && current >= 0) { e.preventDefault(); choose(list[current]); }
    else if (e.key === 'Escape' && list.length) { e.preventDefault(); setOpen(false); }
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
    <Field label={field.label} error={(noMatch ? t.msg('no_place_found') : '') || error || geoError || (placesError ? t.msg('data_unavailable') : '')} className={className}>
      {({ id, describedBy, invalid }) => (
        <div className="tk-place">
          <div className={drawn ? 'tk-place-field is-drawn' : 'tk-place-field'}>
            <input
              id={id}
              type="text"
              role="combobox"
              aria-expanded={list.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={current >= 0 ? optionId(current) : undefined}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              autoComplete="off"
              placeholder={field.placeholder}
              value={q}
              onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); release(e.target.value); }}
              onFocus={(e) => { e.target.select(); setOpen(true); setFocused(true); }}
              onKeyDown={onKey}
              onBlur={() => { setFocused(false); setTimeout(() => setOpen(false), 150); }}
            />
            {drawn ? <span className="tk-place-text" aria-hidden="true">{q}</span> : null}
          </div>
          {list.length ? (
            <ul className="tk-place-list" id={listId} role="listbox">
              {list.map((p, i) => (
                <li
                  key={p.kind + (p.iata || p.id)}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === current}
                  className={i === current ? 'is-active' : undefined}
                  onMouseDown={(e) => { e.preventDefault(); choose(p); }}
                  onMouseEnter={() => setActive(i)}
                >
                  <span className="tk-place-kind">{p.kind === 'airport' ? p.iata : t.city}</span>
                  <span>{p.kind === 'airport' ? `${p.name}${p.municipality ? ', ' + p.municipality : ''}` : `${p.name}${p.region ? ', ' + p.region : ''}`} <small>{p.country}</small></span>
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

function ZoneInput({ field, value, onChange, error, zones, lang, className }) {
  const local = lang && lang !== 'en' && zones.length > 0;
  const label = (z) => {
    const id = z.replace(/_/g, ' ');
    const name = local ? zoneName(z, lang) : '';
    return name ? `${name} (${id})` : id;
  };
  const options = (zones.includes(value) ? zones : [value, ...zones]).map((z) => ({ value: z, label: label(z) }));
  return <Select label={field.label} value={value} onChange={onChange} options={options} error={error} name={field.name} className={className} />;
}

// A typed number whose reading a person could get wrong (a thousands
// separator was taken out: "55,000" on an English page) says under its field
// what was understood, "Read as 55000", in the field's own hint line.
function numberHint(t, raw, hint) {
  const read = readAsText(raw, t.numberFormat);
  const said = read ? t.readAs(read) : '';
  return [hint, said].filter(Boolean).join(' ') || undefined;
}

// The class of a list cell that takes the whole row of its card (rowSpans in
// form-layout.js: a date and time cell always, a select, text or date cell on a
// phone, and a cell left alone before one of them).
const SPAN_CLASS = { all: 'tk-span', phone: 'tk-span-sm', wide: 'tk-span-lg' };

function ListInput({ field, rows, onChange, errorField, t, afterLone = false }) {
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
  const spans = rowSpans(field.item);
  return (
    <fieldset className={`tk-list${field.wide ? ' tk-list-wide' : ''}${afterLone ? ' tk-after-lone' : ''}`}>
      <legend>{field.label}</legend>
      {rows.map((row, idx) => (
        <div className="tk-card tk-engine-row" key={idx}>
          <div className="tk-grid-2 tk-keep-2">
            {field.item.map((i, k) => {
              const err = errorField === `${field.name}.${idx}.${i.name}` ? 'x' : '';
              const label = `${i.label}`;
              const cls = SPAN_CLASS[spans[k]];
              if (i.type === 'select') return <Select key={i.name} className={cls} label={label} value={row[i.name]} options={i.options} onChange={(v) => set(idx, i.name, v)} />;
              if (i.type === 'date') return <DateInput key={i.name} className={cls} label={label} value={row[i.name]} onChange={(v) => set(idx, i.name, v)} error={err && t.msg('invalid_date')} />;
              // A text or date-time cell is its own input type, as the same field is
              // outside a list, so a phone opens the keyboard it needs (letters for a
              // name or a note, the date and time picker for a booking).
              if (i.type === 'text') {
                return (
                  <Field key={i.name} className={cls} label={label} error={err && t.checkValue}>
                    {({ id, describedBy, invalid }) => <input id={id} className="tk-dt" type="text" autoComplete="off" maxLength={i.maxLength || 80} placeholder={i.placeholder} value={row[i.name] || ''} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => set(idx, i.name, e.target.value)} />}
                  </Field>
                );
              }
              if (i.type === 'datetime-local' || i.type === 'time') {
                return (
                  <Field key={i.name} className={cls} label={label} error={err && t.msg(i.type === 'time' ? 'invalid_time' : 'invalid_datetime')}>
                    {({ id, describedBy, invalid }) => <input id={id} className="tk-dt" type={i.type} value={row[i.name] || ''} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => set(idx, i.name, e.target.value)} />}
                  </Field>
                );
              }
              return <NumberInput key={i.name} className={cls} label={label} value={row[i.name]} onChange={(v) => set(idx, i.name, v)} suffix={i.suffix} hint={numberHint(t, row[i.name], i.hint)} error={err && t.checkValue} inputMode={i.type === 'integer' ? 'numeric' : 'decimal'} />;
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

// `wide`: the field takes the whole row of the form (takesWholeRow in
// form-layout.js); `afterLone`: the field before it is alone in its row and is
// widened too (app/toolkit.css).
function Input({ field, value, onChange, error, ctx, wide = false, afterLone = false }) {
  const t = ctx.t;
  const common = { label: field.label, error, name: field.name };
  const rowClass = [wide && 'tk-wide', afterLone && 'tk-after-lone'].filter(Boolean).join(' ') || undefined;
  switch (field.type) {
    case 'number':
    case 'integer':
      return <NumberInput {...common} value={value} onChange={onChange} suffix={field.suffix} hint={numberHint(t, value, field.hint)} inputMode={field.type === 'integer' ? 'numeric' : 'decimal'} range={sliderRange(field)} decimal={decimalOf(t.lang)} />;
    case 'date':
      return <DateInput {...common} value={value || ''} onChange={onChange} />;
    case 'datetime-local':
    case 'time':
      return (
        <Field label={field.label} error={error} className={rowClass}>
          {({ id, describedBy, invalid }) => <input id={id} className="tk-dt" type={field.type} value={value || ''} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />}
        </Field>
      );
    case 'text':
      if (field.keypad) return <KeypadText field={field} value={value} onChange={onChange} error={error} t={t} />;
      // Long content (isLongText in form-layout.js) wraps in a text area of
      // several lines. Its value has no line break, as a one-line field's: a
      // line break typed or pasted becomes a space, so the engine reads the
      // same text. Enter still confirms a word being composed (IME).
      if (isLongText(field)) {
        return (
          <Field label={field.label} error={error} className={rowClass}>
            {({ id, describedBy, invalid }) => <textarea id={id} className="tk-dt tk-text-long" rows={field.maxLength >= 2000 ? 4 : 3} autoComplete="off" maxLength={field.maxLength} placeholder={field.placeholder} value={value || ''} aria-invalid={invalid || undefined} aria-describedby={describedBy} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.preventDefault(); }} onChange={(e) => onChange(e.target.value.replace(/\r\n|\r|\n/g, ' '))} />}
          </Field>
        );
      }
      return (
        <Field label={field.label} error={error} className={rowClass}>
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
      if (segmentedSelect(field)) return <Segmented label={field.label} value={String(value)} options={field.options.map((o) => ({ ...o, value: String(o.value) }))} onChange={(v) => onChange(field.options.find((o) => String(o.value) === v)?.value ?? v)} name={field.name} className={rowClass} />;
      return <Select {...common} value={value} options={field.options} onChange={onChange} className={rowClass} />;
    case 'boolean':
      return <Check label={field.label} checked={!!value} onChange={onChange} name={field.name} />;
    case 'zone':
      return <ZoneInput field={field} value={value} onChange={onChange} error={error} zones={ctx.zones} lang={t.lang} className={rowClass} />;
    case 'place':
      return <PlaceInput field={field} value={value} onChange={onChange} error={error} places={ctx.places} placesError={ctx.placesError} t={t} className={rowClass} />;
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

// A line, area, step or scatter chart of rows the engine computed (output.chart;
// the model, its spec and its text alternative are in lib/tools-engine/chart.js).
// Plain SVG stretched to a box of fixed proportions, so the page never moves;
// the tick labels are HTML at the page's own size, readable at any width. The
// SVG states the first and last values and the marks; the table or the stats
// carry every figure.
function ChartView({ chart, values, fv, lang }) {
  const m = chartModel(chart, values, fv, lang);
  if (!m) return null;
  const stroke = { fill: 'none', vectorEffect: 'non-scaling-stroke' };
  return (
    <figure className="tk-engine-chart">
      <figcaption>{m.label ?? chart.label}</figcaption>
      <div className="tk-engine-chart-body">
        <div className="tk-engine-chart-y" aria-hidden="true">{[...m.yTicks].reverse().map((t) => <span key={t.v}>{t.text}</span>)}</div>
        <div className="tk-engine-chart-plot">
          <svg viewBox={`0 0 ${VB} ${VB}`} preserveAspectRatio="none" role="img" aria-label={m.aria} focusable="false">
            {m.yTicks.map((t) => <path key={t.v} d={`M0 ${t.y}H${VB}`} stroke={t.zero ? '#c3cad5' : '#e8ebee'} strokeWidth={t.zero ? 1.5 : 1} style={stroke} />)}
            {m.lines.map((l) => (l.area ? <path key={'a' + l.path} d={l.area} fill={l.color} fillOpacity="0.1" stroke="none" /> : null))}
            {(m.fills || []).map((a) => <path key={a.path} d={a.d} fill={a.color} fillOpacity={a.opacity} stroke="none" />)}
            {m.marks.map((k) => <path key={'m' + k.path} d={k.d} stroke="#536174" strokeWidth="1.5" strokeDasharray="6 4" style={stroke} />)}
            {m.fit ? <path d={m.fit.d} stroke="#536174" strokeWidth="1.5" strokeDasharray="6 4" style={stroke} /> : null}
            {m.lines.map((l) => (l.d ? <path key={'l' + l.path} d={l.d} stroke={l.color} strokeWidth="2" strokeDasharray={l.dash || undefined} strokeLinejoin="round" strokeLinecap={l.dash === '2 4' ? 'round' : 'butt'} style={stroke} /> : null))}
            {/* Points last, the first series' on top where two series meet. */}
            {[...m.lines].reverse().map((l) => (l.dots ? <g key={'d' + l.path}><path d={l.dots} stroke="#ffffff" strokeWidth="12" strokeLinecap="round" style={stroke} /><path d={l.dots} stroke={l.color} strokeWidth="8" strokeLinecap="round" style={stroke} /></g> : null))}
            {(m.points || []).map((k) => <g key={'p' + k.path}><path d={k.d} stroke="#ffffff" strokeWidth="14" strokeLinecap="round" style={stroke} /><path d={k.d} stroke="#536174" strokeWidth="9" strokeLinecap="round" style={stroke} /></g>)}
          </svg>
          {m.marks.map((k) => {
            const cls = `tk-engine-chart-mark is-${k.axis === 'x' ? `${k.side} is-${k.v}` : `y is-${k.side}`}`;
            if (k.axis !== 'x') return <span key={'t' + k.path} className={cls} aria-hidden="true" style={{ top: `${k.top}%` }}>{k.text}</span>;
            const at = { [k.v === 'bottom' ? 'bottom' : 'top']: `${k.row * 1.4}em` };
            if (k.side !== 'end' && k.side !== 'start') return <span key={'t' + k.path} className={cls} aria-hidden="true" style={{ left: `${k.left}%`, ...at }}>{k.text}</span>;
            // A name that may not fit beside its line: next to the line where the
            // plot is wide enough, slid along it to stay inside where it is not
            // (the gap before or after it gives way first).
            const gap = <span className="tk-engine-chart-markgap" style={{ flexBasis: `calc(${k.side === 'end' ? k.left : Math.round((100 - k.left) * 10) / 10}% + 3px)` }} />;
            return (
              <span key={'t' + k.path} className={`tk-engine-chart-markrow is-${k.side}`} aria-hidden="true" style={at}>
                {k.side === 'end' ? gap : null}<span className={cls}>{k.text}</span>{k.side === 'start' ? gap : null}
              </span>
            );
          })}
          {/* A point's name beside its dot. */}
          {(m.points || []).map((k) => <span key={'q' + k.path} className="tk-engine-chart-mark" aria-hidden="true" style={{ left: `${k.left}%`, top: `${k.top}%`, margin: 0, transform: `translate(${k.h === 'left' ? 'calc(-100% - 7px)' : '7px'}, ${k.v === 'above' ? 'calc(-100% - 5px)' : '5px'})` }}>{k.text}</span>)}
        </div>
        <div className="tk-engine-chart-x" aria-hidden="true">
          {m.xTicks.map((t) => <span key={t.v} className={[t.minor ? 'is-minor' : '', t.edge ? `is-${t.edge}` : ''].join(' ').trim() || undefined} style={{ left: `${t.left}%` }}>{t.text}</span>)}
        </div>
        <span className="tk-engine-chart-xname" aria-hidden="true">{chart.x.label}</span>
      </div>
      {m.legend.length > 1 ? (
        <p className="tk-legend tk-engine-chart-legend">
          {m.legend.map((s) => (
            <span key={s.path}>
              <svg width="18" height="8" viewBox="0 0 18 8" aria-hidden="true" focusable="false">{s.opacity ? <rect x="1" width="16" height="8" rx="2" fill={s.color} fillOpacity={s.opacity} /> : <path d="M1 4H17" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dash || undefined} strokeLinecap={s.dash === '2 4' ? 'round' : 'butt'} fill="none" />}</svg>
              {s.label}
            </span>
          ))}
        </p>
      ) : null}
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

// A result table. A column marked `hideEmpty` is left out when no row has a
// value in it, and so is a whole table marked `hideEmpty` that has no rows; a
// column with `labelPath` takes its heading from the values (formatted with
// `labelFormat`), so a grid can name the rates it shows.
const tableRows = (table, values) => pick(values, table.path) || [];
const tableShown = (table, values) => !table.hideEmpty || tableRows(table, values).length > 0;
function ResultTable({ table, values, fv, label, show = (text) => text }) {
  const rows = tableRows(table, values);
  const columns = table.columns.filter((c) => !c.hideEmpty || rows.some((r) => r?.[c.path] != null));
  const head = (c) => (c.labelPath && pick(values, c.labelPath) != null ? fv(c.labelFormat || 'text', pick(values, c.labelPath)) : c.label);
  return (
    <div className="tk-engine-table-wrap" tabIndex={0} role="region" aria-label={label}>
      <table className="tk-engine-table">
        <caption className="tk-visually-hidden">{label}</caption>
        <thead><tr>{columns.map((c) => <th key={c.path} scope="col">{c.labelPath ? show(head(c)) : head(c)}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>{columns.map((c) => <td key={c.path}>{show(c.format ? fv(c.format, row[c.path]) : row[c.path])}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// A labelled drawing that is not a chart (output.figure: a solved triangle, a
// truss, a hole pattern, a box plot; the model, its spec and its text
// alternative are in lib/tools-engine/figure.js). Plain SVG in a box of fixed
// proportions, so the page never moves; the labels are HTML at the page's own
// size, placed by the model. The SVG has role img and a label with the key
// numbers; the stats and the table carry every figure. A wide figure (spec
// wide: true, too big to draw at its least scale) keeps its own size in px,
// in a box of its own that scrolls sideways, reached by keyboard like a wide
// table, and opens on the point the model names.
function FigureView({ figure, values, fv, lang }) {
  const m = figureModel(figure, pick(values, figure.path || 'figure'), fv, lang);
  const scroller = useRef(null);
  const focus = m && m.wide ? m.focus : null;
  const width = m ? m.w : 0;
  useEffect(() => {
    const el = scroller.current;
    if (el && focus != null) el.scrollLeft = Math.max(0, (focus / 100) * el.scrollWidth - el.clientWidth / 2);
  }, [focus, width]);
  if (!m) return null;
  const box = (
    <div className={m.wide ? 'tk-engine-figure-box is-wide' : 'tk-engine-figure-box'} style={m.wide ? { aspectRatio: `${m.w} / ${m.h}`, width: `${m.w}px` } : { aspectRatio: `${m.w} / ${m.h}` }}>
      <svg viewBox={`0 0 ${m.w} ${m.h}`} role="img" aria-label={m.aria} focusable="false">
        {m.shapes.map((s, i) => (
          <path key={i} d={s.d} fill={s.fill} fillOpacity={s.opacity} stroke={s.stroke} strokeWidth={s.width || undefined}
            strokeDasharray={s.dash} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {m.labels.map((l, i) => (
        <span key={i} aria-hidden="true" className={`tk-engine-figure-label is-${l.dir}${l.style ? ` is-${l.style}` : ''}`}
          style={{ left: `${l.left}%`, top: `${l.top}%`, ...(l.dir === 'c' ? { '--dx': l.dx, '--dy': l.dy } : { '--gap': l.gap }) }}>{l.text}</span>
      ))}
    </div>
  );
  return (
    <figure className={m.wide ? 'tk-engine-figure is-wide' : 'tk-engine-figure'}>
      <figcaption>{m.caption}{m.note ? <span className="tk-engine-figure-note">{m.note}</span> : null}</figcaption>
      {m.wide ? <div ref={scroller} className="tk-engine-figure-scroll" tabIndex={0} role="region" aria-label={m.caption}>{box}</div> : box}
    </figure>
  );
}

// A sound the result can play (output.tones, lib/tools-engine/tones.js): one
// button with its words on it, Play and then Stop, made with the Web Audio API
// when pressed (never by itself, nothing loaded) and stopped on a new result.
// The press shows Stop at once; the audio is set up TONE_DELAY_MS later, after
// that paint. A browser without the Web Audio API gets no button.
function TonePlayer({ spec, data }) {
  const [playing, setPlaying] = useState(false);
  const [canPlay, setCanPlay] = useState(true);
  const ctx = useRef(null);
  const timer = useRef(0);
  const stop = () => {
    clearTimeout(timer.current);
    timer.current = 0;
    const c = ctx.current;
    ctx.current = null;
    if (c && c.close) c.close().catch(() => {});
    setPlaying(false);
  };
  useEffect(() => stop, [data]);
  useEffect(() => { setCanPlay(Boolean(window.AudioContext || window.webkitAudioContext)); }, []);
  const { tones, total } = toneSchedule(data);
  if (!tones.length || !canPlay) return null;
  const start = () => {
    timer.current = 0;
    const AC = window.AudioContext || window.webkitAudioContext;
    const c = new AC();
    ctx.current = c;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.frequency.value = TONE_HZ;
    gain.gain.value = 0;
    osc.connect(gain);
    gain.connect(c.destination);
    const t0 = c.currentTime + 0.05;
    for (const [a, b] of tones) {
      const r = Math.min(TONE_RAMP, (b - a) / 3);
      gain.gain.setValueAtTime(0, t0 + a);
      gain.gain.linearRampToValueAtTime(0.25, t0 + a + r);
      gain.gain.setValueAtTime(0.25, t0 + b - r);
      gain.gain.linearRampToValueAtTime(0, t0 + b);
    }
    osc.onended = () => { if (ctx.current === c) stop(); };
    osc.start(t0);
    osc.stop(t0 + total + 0.05);
  };
  const play = () => {
    setPlaying(true);
    timer.current = setTimeout(start, TONE_DELAY_MS);
  };
  return <button type="button" className="tk-btn tk-btn-ghost" onClick={playing ? stop : play}>{playing ? spec.stop : spec.label}</button>;
}

// A colour picker in the result (output.picker: { input, path, label }): the
// browser's own colour control, with its label, showing the colour of the
// result (path, a #RRGGBB value) and writing the colour picked into the input
// it names, as typing there would, so the page works out the new result.
function ColourPicker({ spec, value, onPick }) {
  const id = `tk-pick-${spec.input}`;
  const hex = /^#[0-9a-f]{6}$/i.test(String(value)) ? String(value).toLowerCase() : '#000000';
  return (
    <Field label={spec.label} id={id}>
      <input id={id} type="color" value={hex} onChange={(e) => onPick(e.target.value.toUpperCase())} />
    </Field>
  );
}

// `onInput(name)` sets an input as the form does (output.picker writes one).
function ResultView({ tool, result, t, hidden = false, blank = false, onInput = null }) {
  const values = result.values;
  const show = (text) => (blank ? <StandIn text={text} /> : text);
  const o = outputFor(tool.output, result.input);
  // A result in a currency of its own (output.currencyPath: the past prices
  // of the inflation calculator are in the currency of the index's country).
  const opts = { currency: (o.currencyPath && pick(values, o.currencyPath)) || result.input.currency || 'EUR', locale: t.lang };
  // 'term' values are keys the tool names in its own words (tool.terms).
  // A 'text' result of a memory page is translated by its template (i18n/result-text.js).
  const fv = (format, v) => (format === 'text' && tool.resultText && t.txt && v != null) ? t.txt(v) : formatValue(format, format === 'term' ? (tool.terms?.[v] ?? v) : v, opts);
  return (
    <Result title={t.resultOf(tool.name)} hidden={hidden}>
      <div className="tk-stats">
        {o.headline ? <Stat big tone="brand" blank={blank} label={o.headline.label} value={pick(values, o.headline.path) == null && o.headline.format !== 'isoDateOrNone' ? nullHeadline(o.headline, values, fv, t.notMeaningful) : fv(o.headline.format, pick(values, o.headline.path))} /> : null}
        {o.headline?.format === 'pct' && typeof pick(values, o.headline.path) === 'number' && pick(values, o.headline.path) >= 0 && pick(values, o.headline.path) <= 100
          ? <div className="tk-stat-meter"><Meter value={blank ? 0 : pick(values, o.headline.path)} max={100} /></div> : null}
        {(o.stats || []).filter((s) => pick(values, s.path) != null).map((s) => <Stat key={String(s.path)} blank={blank} label={s.label} value={fv(s.format, pick(values, s.path))} />)}
      </div>
      {o.lines && Array.isArray(values[o.lines]) ? (
        <ul className="tk-engine-lines">
          {values[o.lines].filter((l) => l.amount).map((l) => (
            <li key={l.label}><span>{l.label}</span><strong>{show(formatValue('money', l.amount, opts))}</strong></li>
          ))}
        </ul>
      ) : null}
      {o.visual ? <CodeVisual value={pick(values, o.visual.path)} label={o.visual.label} file={o.visual.file} /> : null}
      {o.chart ? <ChartView chart={o.chart} values={values} fv={fv} lang={t.lang} /> : null}
      {o.bars ? <BarChart rows={pick(values, o.bars.path) || []} label={o.bars.label} format={o.bars.format} opts={opts} /> : null}
      {o.figure ? <FigureView figure={o.figure} values={values} fv={fv} lang={t.lang} /> : null}
      {o.picker && onInput ? <ColourPicker spec={o.picker} value={pick(values, o.picker.path)} onPick={onInput(o.picker.input)} /> : null}
      {o.tones ? <TonePlayer spec={o.tones} data={pick(values, o.tones.path)} /> : null}
      {o.table && tableShown(o.table, values) ? <ResultTable table={o.table} values={values} fv={fv} show={show} label={o.table.label || tool.name} /> : null}
      {(o.tables || []).filter((tb) => tableShown(tb, values)).map((tb) => (
        <figure key={tb.path} className="tk-engine-bars">
          <figcaption>{tb.label}</figcaption>
          <ResultTable table={tb} values={values} fv={fv} show={show} label={tb.label} />
        </figure>
      ))}
      {result.warnings.map((w) => <Notice key={w} tone="warn">{show(t.msg(w) || w)}</Notice>)}
      {tool.simulation ? <p className="tk-engine-simulation" role="note">{t.simulation}</p> : null}
      {result.assumptions.length ? (
        <ul className="tk-engine-assumptions">{result.assumptions.map((a) => <li key={a}>{show(t.asm(a))}</li>)}</ul>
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
  // Typed numbers are read in the page's language: an English page (no
  // `lang`: the published English pages and the embeds, both in English) reads
  // "55,000" as 55000, a German one "1,5" as 1.5. The browser's own language
  // does not decide (runWith in lib/tools-engine/run-core.js).
  const numberLang = lang || 'en';
  const t = useMemo(() => ({ ...strings(lang && lang !== 'en' ? l10n : null), numberFormat: numberFormatOf(numberLang) }), [lang, l10n, numberLang]);
  const pagePath = lang && lang !== 'en' ? `/${lang}/toolkit/${tool.slug}/` : '/en/toolkit/' + slug + '/';
  const { box, touch, complete } = useToolAnalytics(slug, { lang: t.lang || 'en', path: pagePath });
  const [state, setState] = useState(() => staticState(tool, lang));
  const rendered = useRef(state);
  const [settled, setSettled] = useState(() => !waitsForBrowser(tool, state));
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
    // When only inputs off the form in both states differ (the valuation month
    // of a savings bond projected from today), the reader sees no change and the
    // server's result still holds: it stays on screen while a family's chunk
    // loads, and the inputs stay mounted.
    const prev = rendered.current;
    if (!prev || JSON.stringify(prev) !== JSON.stringify(next)) {
      const offFormOnly = prev && tool.inputs.every((f) => JSON.stringify(prev[f.name]) === JSON.stringify(next[f.name]) || (!f.hidden && !isShown(f, prev) && !isShown(f, next)));
      setState(next);
      if (offFormOnly) rendered.current = next;
      else if (prev) setFormKey((k) => k + 1);
    }
    setSettled(true);
    if (tool.inputs.some((f) => f.type === 'zone')) setZones(zoneList());
    if (tool.needsPlaces) {
      loadPlaces(lang && tool.placeNames?.includes(lang) ? lang : null).then((idx) => {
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

  const result = useMemo(() => {
    if (!fn) return state === rendered.current ? initial : null;
    return resultFor(fn, tool, state, places, numberLang);
  }, [fn, tool, state, places, initial, numberLang]);

  useEffect(() => {
    if (!result) return;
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
  }, [result]);

  const set = (name) => (v) => { touch(name); setState((s) => applyPresets(tool, s, name, v, { numberFormat: t.numberFormat })); };
  // A tool's own control (widgets.jsx) writes several fields at once.
  const setFields = (kind) => (patch) => { touch(kind); setState((s) => ({ ...s, ...patch })); };
  const errorFor = (name) => (result && !result.ok && result.field === name ? t.msg(result.errorCode) || t.checkValue : undefined);
  const ctx = { zones, places, placesError, t };
  // `showWhen: { field, in: [...] }` shows an input only while another input
  // holds one of the listed values (the Wi-Fi fields of the QR code tool); a
  // list of them must all hold, and `{ any: [...] }` holds when one of its
  // alternatives does (see isShown in form-state.js).
  const shown = (f) => isShown(f, state);
  // A label that follows a mode (`modeLabels`, lib/tools-engine/mode-labels.js) takes the words of the mode chosen.
  // A unit that names the currency writes it as the result does in the page's language (￥/kWh in Japanese).
  const basic = tool.inputs.filter((f) => !f.advanced && shown(f)).map((f) => labelInState(f, state, t.lang));
  const advanced = tool.inputs.filter((f) => f.advanced && shown(f)).map((f) => labelInState(f, state, t.lang));
  // A list, a time zone or a select with a long option takes both columns of
  // the form; the field left alone in the row before it takes the whole row too
  // (form-layout.js). Counted on the fields shown in this state; the whole-row
  // field is marked and the CSS widens the field before it.
  const afterLone = afterLoneField(basic);
  const render = (f) => (f.type === 'list'
    ? <ListInput key={f.name} field={f} rows={state[f.name] || []} onChange={set(f.name)} errorField={result && !result.ok ? result.field : ''} t={t} afterLone={afterLone.has(f.name)} />
    : <Input key={f.name} field={f} value={state[f.name]} onChange={set(f.name)} error={errorFor(f.name)} ctx={ctx} wide={!f.advanced && takesWholeRow(f)} afterLone={afterLone.has(f.name)} />);
  const errorField = result && !result.ok ? tool.inputs.find((f) => f.name === result.field) : null;
  // An error on a whole list (a booking that ends before it starts) has no
  // cell to show it, so the notice names it, as it does for a cell's error.
  const wholeListError = errorField && errorField.type === 'list' && shown(errorField) ? t.msg(result.errorCode) || t.checkValues : '';
  const listError = result && !result.ok && String(result.field).includes('.') ? t.msg(result.errorCode) : wholeListError;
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
  // A result computed for the stand-in date, time or zone (staticState) is
  // never page text: the server's render, the first one in the browser, and the
  // server's result while a family's chunk is still on its way.
  const blank = !settled || (holding && browserDefaults(tool));
  useEffect(() => { if (advancedError && more.current) more.current.open = true; }, [advancedError]);

  return (
    <div className="tk-tool tk-engine" ref={box} aria-busy={settled ? undefined : 'true'} style={settled ? undefined : { visibility: 'hidden' }}>
      <div className="tk-inputs">
        <div className="tk-grid-2" key={formKey}>{basic.map(render)}</div>
        {(tool.widgets || []).map((w) => {
          const Widget = ENGINE_WIDGETS[w.kind];
          return Widget ? <Widget key={w.kind} widget={w} state={state} onFields={setFields(w.kind)} lang={t.lang || 'en'} /> : null;
        })}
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
      {shownResult && shownResult.ok ? <ResultView tool={tool} result={shownResult} t={t} hidden={holding} blank={blank} onInput={set} /> : null}
      {shownResult && shownResult.ok && tool.output.headline?.format === 'money' && shownResult.input.currency ? (
        <CurrencyCompare amount={pick(shownResult.values, tool.output.headline.path)} from={shownResult.input.currency} lang={t.lang || 'en'} hidden={holding} blank={blank} />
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
