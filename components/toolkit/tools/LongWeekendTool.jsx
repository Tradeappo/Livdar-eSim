'use client';

import { useEffect, useMemo, useState } from 'react';
import holidays from '../../../lib/toolkit/data/holidays.json';
import { planYear } from '../../../lib/toolkit/calc/long-weekends.js';
import { formatDate, addDays, diffDays, weekday } from '../../../lib/toolkit/dates.js';
import { readNumber } from '../../../lib/toolkit/validate.js';
import { Select, NumberInput, Result, Stat, Notice, useToolAnalytics } from '../ui.jsx';

const COUNTRY_OPTIONS = Object.entries(holidays.countries).map(([code, c]) => ({ value: code, label: c.name }));
// Only the years the source actually covers for that calendar: a year with no
// holidays in the data would otherwise read as a year with no public holidays.
const yearsFor = (code) => holidays.years.filter((y) => ((holidays.countries[code] || {}).years || {})[y]?.length).map(String);
const DAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// The days of one break as coloured squares: holiday, leave or weekend.
function DayStrip({ b }) {
  const hol = new Set(b.holidays.map((h) => h.date));
  const leave = new Set(b.leaveDays);
  const days = [];
  for (let k = 0; k <= diffDays(b.start, b.end); k += 1) {
    const d = addDays(b.start, k);
    days.push({ d, kind: hol.has(d) ? 'hol' : leave.has(d) ? 'leave' : 'off' });
  }
  return (
    <ol className="tk-days" aria-hidden="true">
      {days.map((x) => <li key={x.d} className={'tk-day tk-day-' + x.kind}><span>{DAY_LETTER[weekday(x.d)]}</span></li>)}
    </ol>
  );
}

function BreakCard({ b }) {
  return (
    <li className="tk-break">
      <div className="tk-break-top">
        <strong>{formatDate(b.start, { withYear: false })} to {formatDate(b.end, { withYear: false })}</strong>
        <span className="tk-pill">{b.length} days off</span>
      </div>
      <DayStrip b={b} />
      <small>
        {b.leave ? `${b.leave} leave day${b.leave === 1 ? '' : 's'}: ${b.leaveDays.map((d) => formatDate(d, { withYear: false })).join(', ')}` : 'No leave needed'}
        {b.holidays.length ? ` · ${b.holidays.map((h) => h.name).join(', ')}` : ''}
      </small>
    </li>
  );
}

function Legend() {
  return (
    <p className="tk-legend" aria-hidden="true">
      <span><i className="tk-day-hol" />Public holiday</span>
      <span><i className="tk-day-leave" />Your leave</span>
      <span><i className="tk-day-off" />Weekend</span>
    </p>
  );
}

export default function LongWeekendTool() {
  const { box, touch, complete } = useToolAnalytics('long-weekend-planner');
  const [country, setCountry] = useState('DE');
  const [year, setYear] = useState(String(holidays.years[holidays.years.length - 1]));
  const [budget, setBudget] = useState('10');
  const [perBreak, setPerBreak] = useState('4');

  const b = readNumber(budget, { label: 'Leave days', min: 0, max: 60, integer: true });
  const p = readNumber(perBreak, { label: 'Leave per break', min: 0, max: 10, integer: true });
  const cal = holidays.countries[country];
  const years = yearsFor(country);
  const yearOptions = years.map((y) => ({ value: y, label: y }));

  const result = useMemo(() => {
    if (!cal || b.error || p.error || !years.includes(year)) return null;
    const y = Number(year);
    const list = [...(cal.years[y - 1] || []), ...(cal.years[y] || []), ...(cal.years[y + 1] || [])];
    return planYear({ holidays: list, year: y, leaveBudget: b.value, maxLeavePerBreak: p.value });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cal, year, b.value, b.error, p.value, p.error]);

  useEffect(() => {
    if (result) complete([country, year, b.value, p.value].join('|'), { country, year });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const source = cal ? holidays.sources[cal.source] : null;

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs tk-grid-2">
        <Select label="Country" value={country} onChange={(v) => { touch('country'); setCountry(v); const ys = yearsFor(v); if (!ys.includes(year)) setYear(ys[ys.length - 1]); }} options={COUNTRY_OPTIONS} name="country" />
        <Select label="Year" value={year} onChange={(v) => { touch('year'); setYear(v); }} options={yearOptions} name="year" />
        <NumberInput label="Leave days to use" value={budget} onChange={(v) => { touch('budget'); setBudget(v); }} error={b.error} suffix="days" inputMode="numeric" name="budget" />
        <NumberInput label="Max per break" value={perBreak} onChange={(v) => { touch('per-break'); setPerBreak(v); }} error={p.error} suffix="days" inputMode="numeric" name="per-break" />
      </div>
      <Result title="Long weekend plan">
        {!result ? <Notice tone="warn">Check the values marked above.</Notice> : (
          <>
            <div className="tk-stats">
              <Stat big label="Days off" value={String(result.plan.daysOff)} sub={`for ${result.plan.leaveUsed} of ${result.plan.leaveBudget} leave days`} tone="brand" />
              <Stat label="Free long weekends" value={String(result.free.length)} sub="no leave needed" />
              <Stat label="Holidays on workdays" value={`${result.workdayHolidayCount} of ${result.holidayCount}`} />
            </div>
            <Legend />
            {result.plan.breaks.length ? (
              <>
                <h3>Best use of your leave in {year}</h3>
                <ol className="tk-breaks">{result.plan.breaks.map((x) => <BreakCard key={x.start + x.end} b={x} />)}</ol>
              </>
            ) : <Notice>No bridge days fit the leave you set. Try more leave per break.</Notice>}
            <h3>Long weekends with no leave in {year}</h3>
            {result.free.length ? <ul className="tk-breaks">{result.free.map((x) => <BreakCard key={x.start + x.end} b={x} />)}</ul> : <Notice>None: no nationwide holiday in {year} falls next to a weekend.</Notice>}
            {result.bridges.length > result.plan.breaks.length ? (
              <details className="tk-more">
                <summary>All {result.bridges.length} bridge options</summary>
                <ul className="tk-breaks">{result.bridges.map((x) => <BreakCard key={x.start + x.end} b={x} />)}</ul>
              </details>
            ) : null}
            {source ? <p className="tk-explain">{source.notice ? 'Contains information from the OpenHolidays data set, which is made available here under the Open Database License (ODbL).' : `Holidays: ${source.name} (${source.licence}).`}{cal.regionalDaysExcluded ? ' Regional holidays are not included.' : ''}</p> : null}
          </>
        )}
      </Result>
    </div>
  );
}
