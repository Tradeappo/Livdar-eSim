'use client';

// A tool's own control, drawn below its fields (tool.widgets: [{ kind,
// labels }]). A control reads the form state and writes ordinary field values
// with onFields, so the engine, the result and a shared link stay the same as
// when the reader types. Labels come from the tool entry, so a translated page
// can give them in its language.
import { useRef, useState } from 'react';
import { Check, Select } from '../ui.jsx';
import { chmodBits, chmodToggle, tapAdd, tapFields, presetRow } from '../../../lib/tools-engine/widget-logic.js';

// ---- Chmod: the 3 x 3 grid of read, write and execute, and the special bits.
function ChmodGrid({ widget, state, onFields }) {
  const L = widget.labels;
  const d = chmodBits(state) || [0, 0, 0, 0];
  const flip = (i, bit) => (on) => onFields(chmodToggle(state, i, bit, on));
  const who = [['owner', 1], ['group', 2], ['others', 3]];
  const what = [['read', 4], ['write', 2], ['execute', 1]];
  return (
    <fieldset className="tk-list">
      <legend>{L.title}</legend>
      <div className="tk-grid-2">
        {who.map(([w, i]) => (
          <fieldset key={w} className="tk-segmented">
            <legend>{L[w]}</legend>
            {what.map(([p, bit]) => <Check key={p} name={`${w}-${p}`} label={L[p]} checked={(d[i] & bit) !== 0} onChange={flip(i, bit)} />)}
          </fieldset>
        ))}
        <fieldset className="tk-segmented">
          <legend>{L.special}</legend>
          {[['setuid', 4], ['setgid', 2], ['sticky', 1]].map(([p, bit]) => <Check key={p} name={p} label={L[p]} checked={(d[0] & bit) !== 0} onChange={flip(0, bit)} />)}
        </fieldset>
      </div>
    </fieldset>
  );
}

// ---- Tap tempo: a button to tap on each beat, and a reset. Buttons take the
// Enter and Space keys; the status line keeps its place, so nothing moves.
function TapTempo({ widget, state, onFields, lang }) {
  const L = widget.labels;
  const taps = useRef([]);
  const [info, setInfo] = useState(null);
  const tap = () => {
    taps.current = tapAdd(taps.current, performance.now());
    const r = tapFields(taps.current, state.mode === 'delay' ? 'delay' : 'count');
    setInfo({ n: taps.current.length, bpm: r ? r.bpm : null });
    if (r) onFields(r.fields);
  };
  const reset = () => { taps.current = []; setInfo(null); };
  const nf = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
  return (
    <fieldset className="tk-list">
      <legend>{L.title}</legend>
      <div className="tk-actions">
        <button type="button" className="tk-btn" onClick={tap}>{L.tap}</button>
        <button type="button" className="tk-btn tk-btn-ghost" onClick={reset}>{L.reset}</button>
      </div>
      <p className="tk-hint">{L.hint}</p>
      <p className="tk-hint" aria-live="polite">{info ? `${L.taps}: ${info.n}${info.bpm ? `. ${L.tempo}: ${nf.format(info.bpm)} BPM` : ''}` : '\u00a0'}</p>
    </fieldset>
  );
}

// ---- Typical appliance: pick one from the cited list and add it as a row of
// the list field (widget.field), with its running and starting watts.
function PresetPicker({ widget, state, onFields }) {
  const L = widget.labels;
  const [choice, setChoice] = useState(widget.presets[0].value);
  const rows = state[widget.field] || [];
  const full = widget.maxItems !== undefined && rows.length >= widget.maxItems;
  const add = () => {
    const p = widget.presets.find((x) => x.value === choice);
    if (p && !full) onFields({ [widget.field]: [...rows, presetRow(p, L[p.value])] });
  };
  return (
    <fieldset className="tk-list">
      <legend>{L.title}</legend>
      <Select name={`${widget.field}-preset`} label={L.choose} value={choice} onChange={setChoice} options={widget.presets.map((p) => ({ value: p.value, label: L[p.value] }))} hint={L.hint} />
      <div className="tk-actions">
        <button type="button" className="tk-btn tk-btn-ghost" onClick={add} disabled={full}>{L.add}</button>
      </div>
    </fieldset>
  );
}

export const ENGINE_WIDGETS = { chmodGrid: ChmodGrid, tapTempo: TapTempo, presetPicker: PresetPicker };
