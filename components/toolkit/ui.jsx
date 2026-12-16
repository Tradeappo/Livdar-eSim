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

export function Field({ label, hint, error, children, id: given }) {
  const auto = useId();
  const id = given || auto;
  const hintId = hint ? id + '-hint' : undefined;
  const errId = error ? id + '-err' : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={'tk-field' + (error ? ' has-error' : '')}>
      <label htmlFor={id}>{label}</label>
      {typeof children === 'function' ? children({ id, describedBy, invalid: Boolean(error) }) : children}
      {hint ? <small id={hintId} className="tk-hint">{hint}</small> : null}
      {error ? <small id={errId} className="tk-error" role="alert">{error}</small> : null}
    </div>
  );
}

export function NumberInput({ label, value, onChange, error, hint, suffix, min, max, step = 'any', name, inputMode = 'decimal' }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ id, describedBy, invalid }) => (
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

export function DateInput({ label, value, onChange, error, hint, name, min, max }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ id, describedBy, invalid }) => (
        <input id={id} name={name} type="date" value={value} min={min} max={max} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}

export function Select({ label, value, onChange, options, hint, error, name }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ id, describedBy }) => (
        <select id={id} name={name} value={value} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
    </Field>
  );
}

// A row of mutually exclusive choices, as radio buttons styled as a segmented control.
export function Segmented({ label, value, onChange, options, name }) {
  const auto = useId();
  return (
    <fieldset className="tk-segmented">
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

export function Stat({ label, value, sub, tone }) {
  return (
    <div className={'tk-stat' + (tone ? ' tk-' + tone : '')}>
      <span className="tk-stat-label">{label}</span>
      <strong className="tk-stat-value">{value}</strong>
      {sub ? <span className="tk-stat-sub">{sub}</span> : null}
    </div>
  );
}

export function Result({ children, title = 'Result' }) {
  return (
    <section className="tk-result" aria-live="polite" aria-label={title}>
      {children}
    </section>
  );
}

export function Notice({ tone = 'info', children }) {
  return <p className={'tk-notice tk-' + tone}>{children}</p>;
}

// Measurement, shared by every tool, with the same three events the Atlas
// tools push: tool_view when the tool is on screen, tool_start on the first
// input the reader makes, tool_complete when a result exists after that. No
// event carries what the reader typed.
export function useToolAnalytics(slug) {
  const box = useRef(null);
  const viewed = useRef(false);
  const started = useRef(false);
  const completed = useRef(null);
  const dims = { tool_id: slug, tool_type: 'livdar-tool', surface: 'toolkit', page_language: 'en', language: 'en', page_path: '/en/toolkit/' + slug + '/' };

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
      <button type="button" className="tk-btn tk-btn-ghost" onClick={onClear}>{label}</button>
    </div>
  );
}
