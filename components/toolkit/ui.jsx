'use client';

// Reusable form and result pieces for LIVDAR Tools.
//
// Inputs are native elements with visible labels, 16px text (smaller makes
// iOS zoom on focus) and 46px tap targets. An error is tied to its field with
// aria-describedby and announced; results sit in an aria-live region so a
// screen reader hears the new answer when an input changes. Everything
// recalculates as the reader types: there is no submit button to miss.

import { useEffect, useId, useRef } from 'react';
import { pushEvent, EVENTS } from '../../lib/analytics.js';
import { wideValue, longestRun } from '../../lib/toolkit/stat-width.js';

// `className` adds to the cell's own class (a list row's whole-row cells, EngineTool).
export function Field({ label, hint, error, children, id: given, className }) {
  const auto = useId();
  const id = given || auto;
  const hintId = hint ? id + '-hint' : undefined;
  const errId = error ? id + '-err' : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={'tk-field' + (className ? ' ' + className : '') + (error ? ' has-error' : '')}>
      <label htmlFor={id}>{label}</label>
      {typeof children === 'function' ? children({ id, describedBy, invalid: Boolean(error) }) : children}
      {hint ? <small id={hintId} className="tk-hint">{hint}</small> : null}
      {error ? <small id={errId} className="tk-error" role="alert">{error}</small> : null}
    </div>
  );
}

// `range` ({ min, max, step }) adds a slider under the box for a field with a
// sensible span: the box stays the input of record (typed values outside the
// span are kept), the slider is a quicker way to the same value. `decimal` is
// the page's decimal mark, used for the values the slider writes.
const rangeText = (n, step, decimal) => {
  const places = String(step).includes('.') ? String(step).split('.')[1].length : 0;
  const t = String(Number(n.toFixed(places)));
  return decimal === ',' ? t.replace('.', ',') : t;
};

export function NumberInput({ label, value, onChange, error, hint, suffix, min, max, step = 'any', name, inputMode = 'decimal', range, decimal = '.', className }) {
  const n = typeof value === 'number' ? value : Number(String(value ?? '').trim().replace(/\s/g, '').replace(/^(-?\d+),(\d+)$/, '$1.$2'));
  const at = range ? Math.min(range.max, Math.max(range.min, Number.isFinite(n) ? n : range.min)) : 0;
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {({ id, describedBy, invalid }) => (
        <>
        <div className="tk-input-wrap">
          <input
            id={id}
            name={name}
            type="text"
            inputMode={inputMode}
            autoComplete="off"
            value={value}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            data-min={min}
            data-max={max}
            data-step={step}
            onChange={(e) => onChange(e.target.value)}
          />
          {suffix ? <span className="tk-suffix" aria-hidden="true">{suffix}</span> : null}
        </div>
        {range ? (
          <input
            className="tk-range"
            type="range"
            min={range.min}
            max={range.max}
            step={range.step}
            value={at}
            aria-label={label}
            aria-valuetext={suffix ? `${value} ${suffix}` : String(value)}
            style={{ '--tk-range-pct': `${((at - range.min) / (range.max - range.min)) * 100}%` }}
            onChange={(e) => onChange(rangeText(Number(e.target.value), range.step, decimal))}
          />
        ) : null}
        </>
      )}
    </Field>
  );
}

export function TextInput({ label, value, onChange, error, hint, name, type = 'text', maxLength = 60, placeholder }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ id, describedBy, invalid }) => (
        <input id={id} name={name} type={type} value={value} maxLength={maxLength} placeholder={placeholder} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}

export function DateInput({ label, value, onChange, error, hint, name, min, max, type = 'date', className }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {({ id, describedBy, invalid }) => (
        <input id={id} name={name} type={type} value={value} min={min} max={max} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}

// The option chosen is drawn over the select (tk-select-text) and wraps onto a
// second line where the select is too narrow for it, as on a phone: a select
// cannot wrap its own text and cuts it. The select stays the control (focus,
// keyboard, the phone's own list of options); the drawn text is hidden from
// screen readers, which read the select.
export function Select({ label, value, onChange, options, hint, error, name, className }) {
  const chosen = options.find((o) => String(o.value) === String(value)) || options[0];
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {({ id, describedBy }) => (
        <div className="tk-select">
          <select id={id} name={name} value={value} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)}>
            {options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <span className="tk-select-text" aria-hidden="true">{chosen ? chosen.label : ''}</span>
        </div>
      )}
    </Field>
  );
}

// A row of mutually exclusive choices, as radio buttons styled as a segmented control.
export function Segmented({ label, value, onChange, options, name, className }) {
  const auto = useId();
  return (
    <fieldset className={className ? `tk-segmented ${className}` : 'tk-segmented'}>
      <legend>{label}</legend>
      <div className="tk-segments">
        {options.map((o) => (
          <label key={o.value} className={value === o.value ? 'is-on' : undefined}>
            <input type="radio" name={name || auto} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Check({ label, checked, onChange, name }) {
  return (
    <label className="tk-check">
      <input type="checkbox" name={name} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

// `blank`: the value was computed for a stand-in, not for the reader (StandIn).
export function Stat({ label, value, sub, tone, big, blank = false }) {
  return (
    <div className={'tk-stat' + (tone ? ' tk-' + tone : '') + (wideValue(value) ? (big ? ' tk-stat-big tk-stat-long' : ' tk-stat-wide') : big ? ' tk-stat-big' : '')}>
      <span className="tk-stat-label">{label}</span>
      <strong className="tk-stat-value" style={longestRun(value) > 8 ? { '--tk-run': longestRun(value) } : undefined}>{blank ? <StandIn text={value} /> : value}</strong>
      {sub ? <span className="tk-stat-sub">{sub}</span> : null}
    </div>
  );
}

const clamp01 = (x) => (Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0);

// A horizontal progress bar with an optional label and value. The bar is
// decorative; the label and value carry the information as text.
export function Meter({ value, max, label, valueText, tone, color }) {
  const pct = max > 0 ? clamp01(value / max) * 100 : 0;
  return (
    <div className={'tk-meter' + (tone ? ' tk-' + tone : '')}>
      {label || valueText ? (
        <div className="tk-meter-head"><span>{label}</span>{valueText ? <strong>{valueText}</strong> : null}</div>
      ) : null}
      <div className="tk-meter-track" aria-hidden="true"><span style={{ width: pct + '%', background: color }} /></div>
    </div>
  );
}

// A ring gauge with the key figure in its centre. `label` is the text
// alternative of the whole gauge.
export function Ring({ value, max, size = 128, stroke = 13, tone, label, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const part = max > 0 ? clamp01(value / max) : 0;
  return (
    <div className={'tk-ring' + (tone ? ' tk-' + tone : '')} style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
        <circle cx={size / 2} cy={size / 2} r={r} className="tk-ring-track" strokeWidth={stroke} fill="none" />
        {part > 0 ? <circle cx={size / 2} cy={size / 2} r={r} className="tk-ring-value" strokeWidth={stroke} fill="none" strokeDasharray={`${c * part} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} /> : null}
      </svg>
      <div className="tk-ring-center" aria-hidden="true">{children}</div>
    </div>
  );
}

// The small round button that removes a row; its name says which row.
export function RemoveButton({ onClick, label, disabled }) {
  return (
    <button type="button" className="tk-x" onClick={onClick} aria-label={label} disabled={disabled}>
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
    </button>
  );
}

// The "add a row" button under a list.
export function AddButton({ onClick, disabled, children }) {
  return (
    <button type="button" className="tk-add" onClick={onClick} disabled={disabled}>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
      {children}
    </button>
  );
}

// `hidden` keeps a result's place without showing it (EngineTool, while the
// result for the browser's own defaults is being computed).
// A value computed for a stand-in date, time or zone (STAND_IN in
// lib/tools-engine/form-state.js) while the tool box waits, hidden, for the
// browser's own: CSS draws it from the attribute (app/toolkit.css), so it keeps
// its exact room and nothing moves when the real value replaces it, but it is
// not page text that a crawler without JavaScript would read as the answer.
export function StandIn({ text }) {
  return <span className="tk-standin" data-v={text} />;
}

export function Result({ children, title = 'Result', hidden = false }) {
  return (
    <section className="tk-result" aria-live="polite" aria-label={title} aria-hidden={hidden ? 'true' : undefined} style={hidden ? { visibility: 'hidden' } : undefined}>
      {children}
    </section>
  );
}

export function Notice({ tone = 'info', children }) {
  // An error is announced to screen readers as soon as it appears; other notices politely.
  return <p className={'tk-notice tk-' + tone} role={tone === 'bad' ? 'alert' : 'status'}>{children}</p>;
}

// Measurement, shared by every tool, with the same three events the Atlas
// tools push: tool_view when the tool is on screen, tool_start on the first
// input the reader makes, tool_complete when a result exists after that. No
// event carries what the reader typed.
// A localized engine page passes its language and path; tool_id stays the
// English slug so the funnel groups every language version of a tool.
export function useToolAnalytics(slug, { lang = 'en', path } = {}) {
  const box = useRef(null);
  const viewed = useRef(false);
  const started = useRef(false);
  const completed = useRef(null);
  const dims = { tool_id: slug, tool_type: 'livdar-tool', surface: 'toolkit', page_language: lang, language: lang, page_path: path || '/en/toolkit/' + slug + '/' };

  const view = () => {
    if (viewed.current) return;
    viewed.current = true;
    pushEvent(EVENTS.toolView, dims);
  };

  // Seen means 30% of the tool or 240 px of it on screen, whichever is less:
  // a tool taller than the phone screen never reaches 30% visible.
  useEffect(() => {
    if (!box.current || typeof IntersectionObserver !== 'function') return undefined;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const need = Math.min(240, e.boundingClientRect.height * 0.3);
        if (e.isIntersecting && e.intersectionRect.height >= need) {
          view();
          io.disconnect();
        }
      }
    }, { threshold: [0, 0.05, 0.1, 0.2, 0.3] });
    io.observe(box.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // An input change means the tool was seen, so tool_view always precedes
  // tool_start in the funnel.
  const touch = (field) => {
    if (started.current) return;
    view();
    started.current = true;
    pushEvent(EVENTS.toolStart, { ...dims, tool_field: field });
  };

  // Called whenever a valid result is on screen. Fires once per distinct
  // result signature, and only after the reader has touched an input, so a
  // default state rendered on load is never counted as a completion.
  const complete = (signature, extra) => {
    if (!started.current || completed.current === signature) return;
    completed.current = signature;
    pushEvent(EVENTS.toolComplete, { ...dims, ...(extra || {}) });
  };

  return { box, touch, complete };
}

// Local persistence for tools that keep a list (ticks, stays, a trip). This
// browser only; the helpers and the validators of restored state live in
// lib/toolkit/storage.js so they are unit tested.
export { loadLocal, saveLocal, clearLocal } from '../../lib/toolkit/storage.js';

// The visible note beside every tool that keeps the reader's input in this
// browser, with the button that removes it.
export function SavedLocally({ onClear, label = 'Clear saved data' }) {
  return (
    <div className="tk-actions tk-saved">
      <p className="tk-hint">Saved only in this browser. Your entries are not sent anywhere.</p>
      <button type="button" className="tk-link-btn" onClick={onClear}>{label}</button>
    </div>
  );
}
