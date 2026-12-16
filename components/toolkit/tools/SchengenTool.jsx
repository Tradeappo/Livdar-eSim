'use client';

import { useEffect, useMemo, useState } from 'react';
import { assess, staysInWindow, LIMIT, MAX_TRIPS, WINDOW } from '../../../lib/toolkit/calc/schengen.js';
import { formatDate, todayIso, diffDays } from '../../../lib/toolkit/dates.js';
import { DateInput, Result, Stat, Notice, Ring, RemoveButton, AddButton, SavedLocally, useToolAnalytics, loadLocal, saveLocal, clearLocal } from '../ui.jsx';
import { restoreSchengen, STORAGE_KEYS } from '../../../lib/toolkit/storage.js';

const EMPTY = { entry: '', exit: '' };

// The 180-day period as a bar, with the counted part of each stay on it.
function Timeline({ from, to, stays }) {
  const segs = stays.filter((s) => s.counted > 0).map((s) => {
    const start = s.entry < from ? from : s.entry;
    return { left: (diffDays(from, start) / WINDOW) * 100, width: (s.counted / WINDOW) * 100 };
  });
  return (
    <div className="tk-timeline">
      <div className="tk-timeline-track" aria-hidden="true">
        {segs.map((s, i) => <span key={i} style={{ left: s.left + '%', width: Math.max(s.width, 0.8) + '%' }} />)}
      </div>
      <div className="tk-timeline-scale"><span>{formatDate(from, { withYear: false })}</span><span>180 days</span><span>{formatDate(to, { withYear: false })}</span></div>
    </div>
  );
}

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

  const over = result && result.ok && result.usedOnRef > LIMIT;
  const tone = !result || !result.ok ? undefined : over ? 'bad' : result.usedOnRef >= 75 ? 'warn' : 'brand';

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <fieldset className="tk-list">
          <legend>Your trips in the Schengen area</legend>
          {trips.map((t, i) => (
            <div className="tk-trip" key={i}>
              <span className="tk-trip-n" aria-hidden="true">{i + 1}</span>
              <DateInput label={<><span className="tk-visually-hidden">Trip {i + 1} </span>Entry</>} value={t.entry} onChange={(v) => update(i, 'entry', v)} error={errorFor(i, 'entry')} name={`entry-${i}`} />
              <DateInput label={<><span className="tk-visually-hidden">Trip {i + 1} </span>Exit</>} value={t.exit} min={t.entry || undefined} onChange={(v) => update(i, 'exit', v)} error={errorFor(i, 'exit')} name={`exit-${i}`} />
              <RemoveButton onClick={() => remove(i)} label={`Remove stay ${i + 1}`} />
            </div>
          ))}
          <AddButton onClick={add} disabled={trips.length >= MAX_TRIPS}>Add a trip</AddButton>
        </fieldset>
        <DateInput label="Check date" hint="Today, or the day you plan to enter." value={ref} onChange={(v) => { touch('reference'); setRef(v); }} error={errorFor(-1, 'reference')} name="reference" />
      </div>

      <Result title="Schengen result">
        {!result ? null : !result.ok ? (
          <Notice tone="warn">Check the dates marked above.</Notice>
        ) : (
          <>
            <div className="tk-headline">
              <Ring value={Math.min(result.usedOnRef, LIMIT)} max={LIMIT} tone={tone} label={`${result.usedOnRef} of ${LIMIT} days used, ${result.remainingOnRef} left`}>
                <strong>{result.remainingOnRef}</strong>
                <span>days left</span>
              </Ring>
              <div className="tk-stats tk-stats-col">
                <Stat label="Days used" value={`${result.usedOnRef} of ${LIMIT}`} sub={`in the 180 days to ${formatDate(ref, { withYear: false })}`} tone={over ? 'bad' : undefined} />
                <Stat
                  label={result.inAreaOnRef ? 'On that date' : 'Enter that day, stay'}
                  value={result.inAreaOnRef ? 'In the area' : `${result.maxStayFromRef} days`}
                  sub={result.lastPermittedDay ? `until ${formatDate(result.lastPermittedDay)}` : result.nextEntryDay ? `next entry ${formatDate(result.nextEntryDay)}` : undefined}
                  tone={!result.inAreaOnRef && result.maxStayFromRef === 0 ? 'bad' : 'ok'}
                />
              </div>
            </div>
            <Timeline from={result.window.from} to={result.window.to} stays={table} />
            {result.overstays.length ? (
              <Notice tone="bad">One or more of your stays went over 90 days in a 180-day period, first on {formatDate(result.firstOverstay)} ({result.overstays.length} day{result.overstays.length === 1 ? '' : 's'} over the limit). Check your dates; if they are right, seek advice before your next trip.</Notice>
            ) : filled.length ? (
              <Notice tone="ok">No day of the stays you entered went over 90 days in any 180-day period.</Notice>
            ) : (
              <Notice>Add your trips to see the days used. With no trips entered, a full 90 days are available.</Notice>
            )}
            {result.totalDays ? <p className="tk-explain">{result.usedOnRef > 0 ? `A full 90 days are available again on ${formatDate(result.nextFullReset)}.` : 'None of your days fall in this 180-day period.'} Entry and exit days both count.</p> : null}
            {table.length ? (
              <details className="tk-more">
                <summary>Days counted per trip</summary>
                <div className="tk-table">
                  <table>
                    <caption>The 180 days from {formatDate(result.window.from)} to {formatDate(result.window.to)}</caption>
                    <thead><tr><th scope="col">Entry</th><th scope="col">Exit</th><th scope="col">Length</th><th scope="col">Counted</th></tr></thead>
                    <tbody>
                      {table.map((s, i) => (
                        <tr key={i}><td>{formatDate(s.entry)}</td><td>{formatDate(s.exit)}</td><td>{s.length}</td><td>{s.counted}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            ) : null}
          </>
        )}
      </Result>
      <SavedLocally onClear={clearSaved} label="Clear saved stays" />
    </div>
  );
}
