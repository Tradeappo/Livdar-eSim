'use client';

import { useEffect, useMemo, useState } from 'react';
import { assess, staysInWindow, LIMIT, MAX_TRIPS } from '../../../lib/toolkit/calc/schengen.js';
import { formatDate, todayIso } from '../../../lib/toolkit/dates.js';
import { DateInput, Result, Stat, Notice, SavedLocally, useToolAnalytics, loadLocal, saveLocal, clearLocal } from '../ui.jsx';
import { restoreSchengen, STORAGE_KEYS } from '../../../lib/toolkit/storage.js';

const EMPTY = { entry: '', exit: '' };

export default function SchengenTool() {
  const { box, touch, complete } = useToolAnalytics('schengen-calculator');
  const [trips, setTrips] = useState([{ ...EMPTY }]);
  const [ref, setRef] = useState('');

  // The reader's own today, set after hydration so the server-rendered HTML
  // never carries a date that is wrong by the time it is read.
  useEffect(() => {
    setRef(todayIso());
    // Restored stays are validated; anything malformed means a fresh start.
    const saved = restoreSchengen(loadLocal(STORAGE_KEYS.schengen, null));
    if (saved) setTrips(saved);
  }, []);

  const filled = trips.filter((t) => t.entry || t.exit);
  const result = useMemo(() => (ref ? assess(filled, ref) : null), [filled, ref]);
  const table = useMemo(() => (result && result.ok ? staysInWindow(filled, ref) : []), [result, filled, ref]);

  useEffect(() => {
    if (result && result.ok && filled.length) {
      saveLocal(STORAGE_KEYS.schengen, { trips: filled });
      complete(JSON.stringify([filled, ref]), { result_state: result.overstays.length ? 'overstay' : 'ok' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const update = (i, field, value) => {
    touch(field);
    setTrips((all) => all.map((t, k) => (k === i ? { ...t, [field]: value } : t)));
  };
  const add = () => { touch('add'); setTrips((all) => (all.length >= MAX_TRIPS ? all : [...all, { ...EMPTY }])); };
  const remove = (i) => { touch('remove'); setTrips((all) => (all.length === 1 ? [{ ...EMPTY }] : all.filter((_, k) => k !== i))); };
  const clearSaved = () => { clearLocal(STORAGE_KEYS.schengen); setTrips([{ ...EMPTY }]); };
  const errorFor = (i, field) => result && !result.ok ? (result.errors.find((e) => e.index === i && e.field === field) || {}).message : undefined;

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <DateInput label="Date to check (today, or the day you plan to enter)" value={ref} onChange={(v) => { touch('reference'); setRef(v); }} error={errorFor(-1, 'reference')} name="reference" />
        <fieldset className="tk-list">
          <legend>Your stays in the Schengen area</legend>
          {trips.map((t, i) => (
            <div className="tk-row" key={i}>
              <DateInput label={`Stay ${i + 1}: entry`} value={t.entry} onChange={(v) => update(i, 'entry', v)} error={errorFor(i, 'entry')} name={`entry-${i}`} />
              <DateInput label={`Stay ${i + 1}: exit`} value={t.exit} min={t.entry || undefined} onChange={(v) => update(i, 'exit', v)} error={errorFor(i, 'exit')} name={`exit-${i}`} />
              <button type="button" className="tk-icon-btn" onClick={() => remove(i)} aria-label={`Remove stay ${i + 1}`}>Remove</button>
            </div>
          ))}
          <button type="button" className="tk-btn tk-btn-ghost" onClick={add} disabled={trips.length >= MAX_TRIPS}>Add another stay</button>
        </fieldset>
        <SavedLocally onClear={clearSaved} label="Clear saved stays" />
      </div>

      <Result title="Schengen result">
        {!result ? null : !result.ok ? (
          <Notice tone="warn">Check the dates marked above.</Notice>
        ) : (
          <>
            <div className="tk-stats">
              <Stat label={`Days used in the 180 days to ${formatDate(ref)}`} value={`${result.usedOnRef} of ${LIMIT}`} tone={result.usedOnRef > LIMIT ? 'bad' : undefined} />
              <Stat label="Days left on that date" value={String(result.remainingOnRef)} />
              <Stat
                label={result.inAreaOnRef ? 'You are counted as in the area that day' : 'If you enter that day, you can stay'}
                value={result.inAreaOnRef ? 'In area' : `${result.maxStayFromRef} days`}
                sub={result.lastPermittedDay ? `last day ${formatDate(result.lastPermittedDay)}` : result.nextEntryDay ? `next possible entry ${formatDate(result.nextEntryDay)}` : undefined}
              />
            </div>
            <p className="tk-explain">The 180-day period for {formatDate(ref)} runs from {formatDate(result.window.from)} to {formatDate(result.window.to)}. Entry and exit days are both counted.</p>
            {result.overstays.length ? (
              <Notice tone="bad">One or more of your stays went over 90 days in a 180-day period, first on {formatDate(result.firstOverstay)} ({result.overstays.length} day{result.overstays.length === 1 ? '' : 's'} over the limit). Check your dates; if they are right, seek advice before your next trip.</Notice>
            ) : filled.length ? (
              <Notice tone="ok">No day of the stays you entered went over 90 days in any 180-day period.</Notice>
            ) : (
              <Notice>Add your stays to see the days used. With no stays entered, a full 90 days are available.</Notice>
            )}
            {table.length ? (
              <div className="tk-table">
                <table>
                  <caption>Your stays and the days counted in this period</caption>
                  <thead><tr><th scope="col">Entry</th><th scope="col">Exit</th><th scope="col">Length</th><th scope="col">Counted</th></tr></thead>
                  <tbody>
                    {table.map((s, i) => (
                      <tr key={i}><td>{formatDate(s.entry)}</td><td>{formatDate(s.exit)}</td><td>{s.length}</td><td>{s.counted}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {result.totalDays ? <p className="tk-explain">{result.usedOnRef > 0 ? `All your recorded days leave the 180-day period on ${formatDate(result.nextFullReset)}, when a full 90 days are available again.` : 'None of the days you entered fall in this 180-day period, so all 90 days are available.'}</p> : null}
          </>
        )}
      </Result>
    </div>
  );
}
