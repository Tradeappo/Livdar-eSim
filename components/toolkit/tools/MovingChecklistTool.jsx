'use client';

import { useEffect, useMemo, useState } from 'react';
import { movingChecklist } from '../../../lib/toolkit/calc/moving-checklist.js';
import { formatDate, todayIso, addDays, isIsoDate } from '../../../lib/toolkit/dates.js';
import { DateInput, Segmented, Check, Result, Meter, Notice, SavedLocally, useToolAnalytics, loadLocal, saveLocal, clearLocal } from '../ui.jsx';
import { restoreTicks, STORAGE_KEYS } from '../../../lib/toolkit/storage.js';

const LABEL = { overdue: 'Overdue', today: 'Today', upcoming: 'Upcoming', 'done-window': 'Past' };

export default function MovingChecklistTool() {
  const { box, touch, complete } = useToolAnalytics('moving-checklist-generator');
  const [today, setToday] = useState('');
  const [moveDate, setMoveDate] = useState('');
  const [opts, setOpts] = useState({ international: false, from: 'rent', method: 'movers', children: false, pets: false, car: false });
  const [ticked, setTicked] = useState({});

  useEffect(() => {
    const t = todayIso();
    setToday(t);
    setMoveDate(addDays(t, 70));
    setTicked(restoreTicks(loadLocal(STORAGE_KEYS.movingTicks, null)) || {});
  }, []);

  const result = useMemo(() => (today ? movingChecklist({ moveDate, today, ...opts }) : null), [moveDate, today, opts]);
  useEffect(() => {
    if (result && result.ok) complete(JSON.stringify([moveDate, opts]), { international: opts.international });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const set = (k) => (v) => { touch(k); setOpts((o) => ({ ...o, [k]: v })); };
  const tick = (key) => { touch('tick'); setTicked((t) => { const n = { ...t, [key]: !t[key] }; saveLocal(STORAGE_KEYS.movingTicks, n); return n; }); };
  const clearSaved = () => { clearLocal(STORAGE_KEYS.movingTicks); setTicked({}); };
  const phases = result && result.ok ? [...new Set(result.tasks.map((t) => t.phase))] : [];
  const done = result && result.ok ? result.tasks.filter((t) => ticked[t.text]).length : 0;

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <DateInput label="Moving day" value={moveDate} onChange={(v) => { touch('move-date'); setMoveDate(v); }} error={moveDate && !isIsoDate(moveDate) ? 'Enter a valid date.' : undefined} name="move-date" />
        <div className="tk-grid-2">
          <Segmented label="Where to" value={opts.international ? 'abroad' : 'home'} onChange={(v) => set('international')(v === 'abroad')} options={[{ value: 'home', label: 'Same country' }, { value: 'abroad', label: 'Abroad' }]} name="where" />
          <Segmented label="How you move" value={opts.method} onChange={set('method')} options={[{ value: 'movers', label: 'Movers' }, { value: 'self', label: 'Myself' }]} name="method" />
        </div>
        <Segmented label="Your current home" value={opts.from} onChange={set('from')} options={[{ value: 'rent', label: 'Renting' }, { value: 'own', label: 'Selling' }, { value: 'other', label: 'Other' }]} name="from" />
        <div className="tk-checks">
          <Check label="Children are moving" checked={opts.children} onChange={set('children')} name="children" />
          <Check label="Pets are moving" checked={opts.pets} onChange={set('pets')} name="pets" />
          <Check label="I have a car" checked={opts.car} onChange={set('car')} name="car" />
        </div>
      </div>
      <Result title="Moving checklist">
        {!result ? null : !result.ok ? <Notice tone="warn">{result.error}</Notice> : (
          <>
            <div className="tk-countdown">
              <div className="tk-countdown-num">
                <strong>{result.daysLeft >= 0 ? result.daysLeft : 'Moved'}</strong>
                <span>{result.daysLeft >= 0 ? (result.daysLeft === 1 ? 'day to go' : 'days to go') : formatDate(moveDate)}</span>
              </div>
              <div className="tk-countdown-side">
                <Meter label="Tasks done" valueText={`${done} of ${result.tasks.length}`} value={done} max={result.tasks.length} tone={done === result.tasks.length ? 'ok' : 'brand'} />
                <p className={'tk-overdue' + (result.overdue ? ' is-bad' : '')}>{result.overdue ? `${result.overdue} overdue` : 'Nothing overdue'} · {formatDate(moveDate)}</p>
              </div>
            </div>
            <div className="tk-groups">
              {phases.map((ph) => (
                <fieldset className="tk-pack tk-phase" key={ph}>
                  <legend>{ph}</legend>
                  <ul>
                    {result.tasks.filter((t) => t.phase === ph).map((t) => (
                      <li key={t.text}>
                        <label className={ticked[t.text] ? 'is-done' : undefined}>
                          <input type="checkbox" checked={Boolean(ticked[t.text])} onChange={() => tick(t.text)} />
                          <span><strong>{t.text}</strong> <small className={'tk-due tk-' + t.status}>{LABEL[t.status]}: {formatDate(t.due)}</small></span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </fieldset>
              ))}
            </div>
            <div className="tk-actions"><button type="button" className="tk-btn tk-btn-ghost" onClick={() => window.print()}>Print the checklist</button></div>
            <SavedLocally onClear={clearSaved} label="Clear ticks" />
          </>
        )}
      </Result>
    </div>
  );
}
