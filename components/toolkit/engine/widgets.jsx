'use client';

// A tool's own control, drawn below its fields (tool.widgets: [{ kind,
// labels }]). A control reads the form state and writes ordinary field values
// with onFields, so the engine, the result and a shared link stay the same as
// when the reader types. Labels come from the tool entry, so a translated page
// can give them in its language.
import { Check } from '../ui.jsx';
import { chmodBits, chmodToggle } from '../../../lib/tools-engine/widget-logic.js';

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

export const ENGINE_WIDGETS = { chmodGrid: ChmodGrid };
