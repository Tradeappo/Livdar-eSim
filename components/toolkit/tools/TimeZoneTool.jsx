'use client';

import { useEffect, useMemo, useState } from 'react';
import { overlap, parseHm, formatHm, formatOffset, nextTransition, isTimeZone } from '../../../lib/toolkit/calc/time-zones.js';
import { formatDate, todayIso, isIsoDate } from '../../../lib/toolkit/dates.js';
import { DateInput, TextInput, Select, Result, Stat, Notice, useToolAnalytics } from '../ui.jsx';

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
        <DateInput label="Date" value={date} onChange={(v) => { touch('date'); setDate(v); }} hint="Daylight saving time is applied for this date." name="date" />
        <fieldset className="tk-list">
          <legend>People or offices (the first one is the reference)</legend>
          {people.map((p, i) => (
            <div className="tk-row tk-row-tz" key={i}>
              <TextInput label={`Name ${i + 1}`} value={p.label} onChange={(v) => set(i, 'label', v)} placeholder="Team or city" name={`label-${i}`} />
              <Select label="Time zone" value={p.tz} onChange={(v) => set(i, 'tz', v)} options={zones} name={`tz-${i}`} />
              <TextInput label="Starts" value={p.start} onChange={(v) => set(i, 'start', v)} error={parseHm(p.start) === null ? 'Use HH:MM, for example 09:00.' : undefined} name={`start-${i}`} maxLength={5} />
              <TextInput label="Ends" value={p.end} onChange={(v) => set(i, 'end', v)} error={parseHm(p.end) === null ? 'Use HH:MM, for example 17:30.' : undefined} name={`end-${i}`} maxLength={5} />
              <button type="button" className="tk-icon-btn" onClick={() => remove(i)} disabled={people.length <= 2} aria-label={`Remove ${p.label || 'row ' + (i + 1)}`}>Remove</button>
            </div>
          ))}
          <button type="button" className="tk-btn tk-btn-ghost" onClick={add} disabled={people.length >= 8}>Add a person or office</button>
        </fieldset>
      </div>
      <Result title="Shared working hours">
        {!result ? <Notice tone="warn">Check the times marked above.</Notice> : !result.ok ? <Notice tone="warn">{result.error}</Notice> : (
          <>
            <div className="tk-stats">
              <Stat label={`Shared working time on ${formatDate(date)}`} value={result.minutes ? `${Math.floor(result.minutes / 60)} h ${String(result.minutes % 60).padStart(2, '0')} min` : 'None'} tone={result.minutes ? undefined : 'bad'} />
              <Stat label="Time zones" value={String(new Set(parsed.map((p) => p.tz)).size)} sub={result.offsets.map((o) => `${o.label} ${formatOffset(o.offset)}`).join(' · ')} />
            </div>
            {result.slots.length ? (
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
