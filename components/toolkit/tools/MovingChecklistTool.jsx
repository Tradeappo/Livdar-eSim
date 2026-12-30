'use client';

import { useEffect, useMemo, useState } from 'react';
import { movingChecklist } from '../../../lib/toolkit/calc/moving-checklist.js';
import { formatDate, todayIso, addDays, isIsoDate } from '../../../lib/toolkit/dates.js';
import { DateInput, Segmented, Check, Result, Meter, Notice, SavedLocally, StandIn, useToolAnalytics, loadLocal, saveLocal, clearLocal } from '../ui.jsx';
import { restoreTicks, STORAGE_KEYS } from '../../../lib/toolkit/storage.js';

const LABEL = { overdue: 'Overdue', today: 'Today', upcoming: 'Upcoming', 'done-window': 'Past' };

const STAND_IN_TODAY = '2026-01-01';

export default function MovingChecklistTool() {
  const { box, touch, complete } = useToolAnalytics('moving-checklist-generator');
  // The server and the first render use a stand-in day 70 days before the move,
  // which gives the same list as the reader's own day, so the checklist keeps its
  // place (hidden until the browser's date replaces it) and the page does not jump.
  const [today, setToday] = useState(STAND_IN_TODAY);
  const [moveDate, setMoveDate] = useState(() => addDays(STAND_IN_TODAY, 70));
  const [settled, setSettled] = useState(false);
  const [opts, setOpts] = useState({ international: false, from: 'rent', method: 'movers', children: false, pets: false, car: false });
  const [ticked, setTicked] = useState({});

  useEffect(() => {
    const t = todayIso();
    setToday(t);
    setMoveDate(addDays(t, 70));
    setTicked(restoreTicks(loadLocal(STORAGE_KEYS.movingTicks, null)) || {});
    setSettled(true);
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
  // The stand-in list has the reader's counts and statuses but not their dates:
  // until the browser's date arrives those are drawn, not page text (StandIn).
  const day = (iso) => (settled ? formatDate(iso) : <StandIn text={formatDate(iso)} />);
  const done = result && result.ok ? result.tasks.filter((t) => ticked[t.text]).length : 0;

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <DateInput label="Moving day" value={settled ? moveDate : ''} onChange={(v) => { touch('move-date'); setMoveDate(v); }} error={moveDate && !isIsoDate(moveDate) ? 'Enter a valid date.' : undefined} name="move-date" />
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
      <Result title="Moving checklist" hidden={!settled}>
        {!result ? null : !result.ok ? <Notice tone="warn">{result.error}</Notice> : (
          <>
            <div className="tk-countdown">
              <div className="tk-countdown-num">
                <strong>{result.daysLeft >= 0 ? result.daysLeft : 'Moved'}</strong>
                <span>{result.daysLeft >= 0 ? (result.daysLeft === 1 ? 'day to go' : 'days to go') : day(moveDate)}</span>
              </div>
              <div className="tk-countdown-side">
                <Meter label="Tasks done" valueText={`${done} of ${result.tasks.length}`} value={done} max={result.tasks.length} tone={done === result.tasks.length ? 'ok' : 'brand'} />
                <p className={'tk-overdue' + (result.overdue ? ' is-bad' : '')}>{result.overdue ? `${result.overdue} overdue` : 'Nothing overdue'} · {day(moveDate)}</p>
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
                          <span><strong>{t.text}</strong> <small className={'tk-due tk-' + t.status}>{LABEL[t.status]}: {day(t.due)}</small></span>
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
