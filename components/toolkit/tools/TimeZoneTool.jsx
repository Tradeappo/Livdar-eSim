'use client';

import { useEffect, useMemo, useState } from 'react';
import { overlap, parseHm, formatHm, formatOffset, nextTransition, isTimeZone } from '../../../lib/toolkit/calc/time-zones.js';
import { formatDate, todayIso, isIsoDate } from '../../../lib/toolkit/dates.js';
import { DateInput, TextInput, Select, Result, Stat, Notice, RemoveButton, AddButton, useToolAnalytics } from '../ui.jsx';

// Common zones first; the full IANA list follows when the browser exposes it.
const COMMON = ['Europe/London', 'Europe/Berlin', 'Europe/Bucharest', 'Europe/Lisbon', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Sao_Paulo', 'America/Mexico_City', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney', 'Pacific/Auckland', 'Africa/Johannesburg', 'UTC'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DEFAULT = [
  { label: 'London', tz: 'Europe/London', start: '09:00', end: '17:00' },
  { label: 'New York', tz: 'America/New_York', start: '09:00', end: '17:00' },
];

function zoneOptions() {
  let all = [];
  try {
    if (typeof Intl.supportedValuesOf === 'function') all = Intl.supportedValuesOf('timeZone');
  } catch { /* older browser */ }
  const rest = all.filter((z) => !COMMON.includes(z));
  return [...COMMON, ...rest].map((z) => ({ value: z, label: z.replace(/_/g, ' ') }));
}

// Minutes of a local day as [start, end] pieces on a 0 to 1440 axis; a range
// that crosses midnight becomes two pieces.
const pieces = (s, e) => (e > s ? [[s, e]] : [[s, 1440], [0, e]]);
const pct = (m) => (m / 1440) * 100;

function DayBars({ people, result }) {
  return (
    <div className="tk-daybars">
      {people.map((p, j) => {
        const shared = result.slots.flatMap((s) => (s.local[j] ? pieces(s.local[j].start.minutes, s.local[j].end.minutes) : []));
        return (
          <div className="tk-daybar" key={j}>
            <div className="tk-daybar-label"><strong>{p.label}</strong><span>{formatHm(p.start)} to {formatHm(p.end === 0 ? 1440 : p.end)}</span></div>
            <div className="tk-daybar-track" aria-hidden="true">
              {pieces(p.start, p.end === 0 ? 1440 : p.end).map(([a, b], k) => <span key={'w' + k} className="tk-daybar-work" style={{ left: pct(a) + '%', width: pct(b - a) + '%' }} />)}
              {shared.map(([a, b], k) => <span key={'s' + k} className="tk-daybar-shared" style={{ left: pct(a) + '%', width: pct(b - a) + '%' }} />)}
            </div>
          </div>
        );
      })}
      <div className="tk-daybar-scale" aria-hidden="true"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
      <p className="tk-legend" aria-hidden="true"><span><i className="tk-leg-work" />Working hours</span><span><i className="tk-leg-shared" />Shared</span></p>
    </div>
  );
}

export default function TimeZoneTool() {
  const { box, touch, complete } = useToolAnalytics('time-zone-overlap-calculator');
  const [people, setPeople] = useState(DEFAULT);
  const [date, setDate] = useState('');
  const [zones, setZones] = useState(() => COMMON.map((z) => ({ value: z, label: z.replace(/_/g, ' ') })));

  useEffect(() => {
    setDate(todayIso());
    setZones(zoneOptions());
  }, []);

  const parsed = people.map((p) => ({ label: p.label.trim() || p.tz, tz: p.tz, start: parseHm(p.start), end: parseHm(p.end) }));
  const timeError = parsed.some((p) => p.start === null || p.end === null);
  const result = useMemo(() => {
    if (!isIsoDate(date) || timeError || parsed.some((p) => !isTimeZone(p.tz))) return null;
    return overlap(parsed.map((p) => ({ ...p, start: p.start, end: p.end === 0 ? 1440 : p.end })), date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(parsed), date, timeError]);

  const changes = useMemo(() => {
    if (!isIsoDate(date)) return [];
    const from = Date.parse(date + 'T12:00:00Z');
    return [...new Set(parsed.map((p) => p.tz))].map((tz) => ({ tz, t: nextTransition(tz, from, 60) })).filter((x) => x.t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(parsed.map((p) => p.tz)), date]);

  useEffect(() => {
    if (result && result.ok) complete(JSON.stringify([parsed, date]), { people_count: parsed.length, overlap_hours: Math.round(result.minutes / 30) / 2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const set = (i, field, value) => { touch(field); setPeople((all) => all.map((p, k) => (k === i ? { ...p, [field]: value } : p))); };
  const add = () => { touch('add'); setPeople((all) => (all.length >= 8 ? all : [...all, { label: '', tz: 'Asia/Singapore', start: '09:00', end: '17:00' }])); };
  const remove = (i) => { touch('remove'); setPeople((all) => (all.length <= 2 ? all : all.filter((_, k) => k !== i))); };

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <fieldset className="tk-list">
          <legend>People or offices</legend>
          {people.map((p, i) => (
            <div className="tk-card tk-tz" key={i}>
              <div className="tk-card-top">
                <TextInput label={i === 0 ? 'Name (reference)' : `Name ${i + 1}`} value={p.label} onChange={(v) => set(i, 'label', v)} placeholder="Team or city" name={`label-${i}`} />
                <RemoveButton onClick={() => remove(i)} disabled={people.length <= 2} label={`Remove ${p.label || 'row ' + (i + 1)}`} />
              </div>
              <Select label="Time zone" value={p.tz} onChange={(v) => set(i, 'tz', v)} options={zones} name={`tz-${i}`} />
              <div className="tk-grid-2 tk-keep-2">
                <TextInput label="Starts" value={p.start} onChange={(v) => set(i, 'start', v)} error={parseHm(p.start) === null ? 'Use HH:MM, for example 09:00.' : undefined} name={`start-${i}`} maxLength={5} />
                <TextInput label="Ends" value={p.end} onChange={(v) => set(i, 'end', v)} error={parseHm(p.end) === null ? 'Use HH:MM, for example 17:30.' : undefined} name={`end-${i}`} maxLength={5} />
              </div>
            </div>
          ))}
          <AddButton onClick={add} disabled={people.length >= 8}>Add a person or office</AddButton>
        </fieldset>
        <DateInput label="Date" value={date} onChange={(v) => { touch('date'); setDate(v); }} hint="Daylight saving time is applied for this date." name="date" />
      </div>
      <Result title="Shared working hours">
        {!result ? <Notice tone="warn">Check the times marked above.</Notice> : !result.ok ? <Notice tone="warn">{result.error}</Notice> : (
          <>
            <div className="tk-stats">
              <Stat big label={`Shared on ${formatDate(date, { withYear: false })}`} value={result.minutes ? `${Math.floor(result.minutes / 60)} h ${String(result.minutes % 60).padStart(2, '0')} min` : 'None'} tone={result.minutes ? 'brand' : 'bad'} />
              <Stat label="Time zones" value={String(new Set(parsed.map((p) => p.tz)).size)} sub={result.offsets.map((o) => `${o.label} ${formatOffset(o.offset)}`).join(' · ')} />
            </div>
            <DayBars people={parsed.map((p) => ({ ...p }))} result={result} />
            {result.slots.length ? (
              <details className="tk-more">
                <summary>Shared hours in each local time</summary>
                <div className="tk-table">
                  <table>
                    <caption>The shared hours in each local time</caption>
                    <thead><tr><th scope="col">Who</th><th scope="col">From</th><th scope="col">To</th></tr></thead>
                    <tbody>
                      {result.slots.flatMap((s, si) => s.local.map((l) => (
                        <tr key={si + l.label}><td>{l.label}</td><td>{WEEKDAYS[l.start.weekday]} {formatHm(l.start.minutes)}</td><td>{WEEKDAYS[l.end.weekday]} {formatHm(l.end.minutes)}</td></tr>
                      )))}
                    </tbody>
                  </table>
                </div>
              </details>
            ) : <Notice tone="bad">These working days do not overlap on this date. Moving one start or end time, or a rotating meeting time, is the usual fix.</Notice>}
            {result.weekendFor.length ? <Notice tone="warn">The shared time falls on a Saturday or Sunday for: {result.weekendFor.join(', ')}.</Notice> : null}
            {changes.length ? (
              <ul className="tk-notes">
                {changes.map((c) => <li key={c.tz}>{c.tz.replace(/_/g, ' ')} changes from {formatOffset(c.t.from)} to {formatOffset(c.t.to)} on {formatDate(c.t.date)}. Check the overlap again after that date.</li>)}
              </ul>
            ) : null}
          </>
        )}
      </Result>
    </div>
  );
}
