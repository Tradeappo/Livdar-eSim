'use client';

import { useEffect, useMemo, useState } from 'react';
import { compare, DEFAULT_WEEKS } from '../../../lib/toolkit/calc/commute.js';
import { readNumber } from '../../../lib/toolkit/validate.js';
import { formatMoney, formatNumber } from '../../../lib/toolkit/money.js';
import CurrencyPicker, { useInitialCurrency } from '../CurrencyPicker.jsx';
import { NumberInput, Select, Segmented, Result, Stat, Notice, useToolAnalytics } from '../ui.jsx';

const MODES = [{ value: 'car', label: 'Car' }, { value: 'transit', label: 'Transit' }, { value: 'bike', label: 'Bike' }, { value: 'walk', label: 'Walk' }];
const MODE_NAME = { car: 'Car', transit: 'Public transport', bike: 'Bike', walk: 'Walk' };
const startA = { mode: 'transit', km: '6', minutes: '25', consumption: '6.5', fuelPrice: '1.80', parking: '0', tolls: '0', otherPerKm: '0', pass: '86', fare: '', bikeYear: '0' };
const startB = { mode: 'car', km: '28', minutes: '40', consumption: '6.5', fuelPrice: '1.80', parking: '4', tolls: '0', otherPerKm: '0', pass: '', fare: '', bikeYear: '0' };

function readOption(o) {
  const n = (v, label, opts) => readNumber(v, { label, min: 0, max: 100000, ...opts });
  const r = {
    km: n(o.km, 'Distance'), minutes: n(o.minutes, 'Time', { max: 600 }),
    consumption: n(o.consumption, 'Consumption', { required: o.mode === 'car', max: 50 }), fuelPrice: n(o.fuelPrice, 'Fuel price', { required: o.mode === 'car', max: 100 }),
    parking: n(o.parking, 'Parking', { required: false }), tolls: n(o.tolls, 'Tolls', { required: false }), otherPerKm: n(o.otherPerKm, 'Running cost', { required: false, max: 100 }),
    pass: n(o.pass, 'Monthly pass', { required: false }), fare: n(o.fare, 'Fare', { required: false }), bikeYear: n(o.bikeYear, 'Bike cost', { required: false }),
  };
  const relevant = o.mode === 'car' ? ['km', 'minutes', 'consumption', 'fuelPrice', 'parking', 'tolls', 'otherPerKm'] : o.mode === 'transit' ? ['km', 'minutes', 'pass', 'fare'] : o.mode === 'bike' ? ['km', 'minutes', 'bikeYear'] : ['km', 'minutes'];
  let error = relevant.some((k) => r[k].error);
  if (o.mode === 'transit' && !r.pass.value && !r.fare.value && !error) error = 'pass';
  return { r, error };
}

function OptionFields({ title, tag, o, set, parsed, currency }) {
  const f = (k) => (v) => set(k, v);
  const cur = currency;
  return (
    <fieldset className={'tk-card tk-option tk-option-' + tag}>
      <legend><span className="tk-option-tag" aria-hidden="true">{tag.toUpperCase()}</span>{title}</legend>
      <Segmented label="How you travel" value={o.mode} onChange={f('mode')} options={MODES} />
      <div className="tk-grid-2 tk-keep-2">
        <NumberInput label="Distance one way" value={o.km} onChange={f('km')} error={parsed.r.km.error} suffix="km" />
        <NumberInput label="Time one way" value={o.minutes} onChange={f('minutes')} error={parsed.r.minutes.error} suffix="min" inputMode="numeric" />
        {o.mode === 'car' ? (
          <>
            <NumberInput label="Consumption" value={o.consumption} onChange={f('consumption')} error={parsed.r.consumption.error} suffix="L/100" />
            <NumberInput label="Fuel per litre" value={o.fuelPrice} onChange={f('fuelPrice')} error={parsed.r.fuelPrice.error} suffix={cur} />
            <NumberInput label="Parking per day" value={o.parking} onChange={f('parking')} error={parsed.r.parking.error} suffix={cur} />
            <NumberInput label="Tolls per day" value={o.tolls} onChange={f('tolls')} error={parsed.r.tolls.error} suffix={cur} />
          </>
        ) : null}
        {o.mode === 'transit' ? (
          <>
            <NumberInput label="Monthly pass" value={o.pass} onChange={f('pass')} error={parsed.r.pass.error} suffix={cur} hint="Or leave empty." />
            <NumberInput label="Fare per trip" value={o.fare} onChange={f('fare')} error={parsed.r.fare.error || (parsed.error === 'pass' ? 'Enter a monthly pass or a fare.' : undefined)} suffix={cur} />
          </>
        ) : null}
        {o.mode === 'bike' ? <NumberInput label="Bike costs per year" value={o.bikeYear} onChange={f('bikeYear')} error={parsed.r.bikeYear.error} suffix={cur} /> : null}
      </div>
      {o.mode === 'car' ? <NumberInput label="Other cost per km (optional)" value={o.otherPerKm} onChange={f('otherPerKm')} error={parsed.r.otherPerKm.error} suffix={cur} hint="Wear, insurance, depreciation, if you know yours." /> : null}
    </fieldset>
  );
}

const toInput = (o, p, common) => ({
  mode: o.mode, oneWayKm: p.r.km.value, oneWayMinutes: p.r.minutes.value, daysPerWeek: common.days, weeksPerYear: common.weeks, hourlyValue: common.hourly || 0,
  consumption: p.r.consumption.value || 0, fuelPrice: p.r.fuelPrice.value || 0, parkingPerDay: p.r.parking.value || 0, tollsPerDay: p.r.tolls.value || 0, otherPerKm: p.r.otherPerKm.value || 0,
  passPerMonth: p.r.pass.value || 0, farePerTrip: p.r.fare.value || 0, bikePerYear: p.r.bikeYear.value || 0,
});

// One metric, A and B as two bars on the same scale.
function CompareRow({ label, a, b, fa, fb }) {
  const max = Math.max(Math.abs(a), Math.abs(b), 1e-9);
  return (
    <div className="tk-cmp-row">
      <span className="tk-cmp-label">{label}</span>
      <div className="tk-cmp-bars">
        <div className="tk-cmp-bar tk-cmp-a"><span style={{ width: (Math.abs(a) / max) * 100 + '%' }} /><em>{fa(a)}</em></div>
        <div className="tk-cmp-bar tk-cmp-b"><span style={{ width: (Math.abs(b) / max) * 100 + '%' }} /><em>{fb ? fb(b) : fa(b)}</em></div>
      </div>
    </div>
  );
}

export default function CommuteTool() {
  const { box, touch, complete } = useToolAnalytics('commute-cost-calculator');
  const [a, setA] = useState(startA);
  const [b, setB] = useState(startB);
  const [days, setDays] = useState('5');
  const [weeks, setWeeks] = useState(String(DEFAULT_WEEKS));
  const [hourly, setHourly] = useState('');
  const [currency, setCurrency] = useState('EUR');
  useInitialCurrency(setCurrency);

  const pa = readOption(a);
  const pb = readOption(b);
  const d = readNumber(days, { label: 'Days per week', min: 0.5, max: 7 });
  const w = readNumber(weeks, { label: 'Weeks per year', min: 1, max: 52, integer: true });
  const h = readNumber(hourly, { label: 'Value of an hour', min: 0, max: 100000, required: false });
  const bad = pa.error || pb.error || d.error || w.error || h.error;

  const result = useMemo(() => {
    if (bad) return null;
    const common = { days: d.value, weeks: w.value, hourly: h.value };
    return compare(toInput(a, pa, common), toInput(b, pb, common));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bad, JSON.stringify(a), JSON.stringify(b), d.value, w.value, h.value]);

  useEffect(() => {
    if (result) complete(JSON.stringify([a, b, days, weeks, hourly]), { mode_a: a.mode, mode_b: b.mode });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const money = (n) => formatMoney(n, currency, { decimals: 0 });
  const setter = (fn, label) => (k, v) => { touch(label + '-' + k); fn((o) => ({ ...o, [k]: v })); };
  const hours = (n) => `${formatNumber(n)} h`;

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <div className="tk-grid-2 tk-compare">
          <OptionFields title="Option A" tag="a" o={a} set={setter(setA, 'a')} parsed={pa} currency={currency} />
          <OptionFields title="Option B" tag="b" o={b} set={setter(setB, 'b')} parsed={pb} currency={currency} />
        </div>
        <div className="tk-grid-2 tk-keep-2">
          <NumberInput label="Commuting days per week" value={days} onChange={(v) => { touch('days'); setDays(v); }} error={d.error} name="days" />
          <NumberInput label="Working weeks per year" value={weeks} onChange={(v) => { touch('weeks'); setWeeks(v); }} error={w.error} hint="52 minus leave and holidays." inputMode="numeric" name="weeks" />
        </div>
        <details className="tk-more tk-options">
          <summary>Currency and value of your time</summary>
          <div className="tk-grid-2">
            <CurrencyPicker label="Currency" value={currency} onChange={(v) => { touch('currency'); setCurrency(v); }} lang={'en'} pageCurrency="EUR" />
            <NumberInput label="What an hour of your time is worth (optional)" value={hourly} onChange={(v) => { touch('hourly'); setHourly(v); }} error={h.error} suffix={currency} name="hourly" />
          </div>
        </details>
      </div>
      <Result title="Commute comparison">
        {!result ? <Notice tone="warn">Check the values marked above.</Notice> : (
          <>
            <div className="tk-stats">
              <Stat big label="B compared with A" value={`${result.costDifference >= 0 ? '+' : ''}${money(result.costDifference)}`} sub="per year" tone="brand" />
              <Stat label="Time, B compared with A" value={`${result.hoursDifference >= 0 ? '+' : ''}${formatNumber(result.hoursDifference)} h`} sub="per year" />
            </div>
            <div className="tk-cmp">
              <p className="tk-legend" aria-hidden="true"><span><i className="tk-leg-a" />A: {MODE_NAME[a.mode]}</span><span><i className="tk-leg-b" />B: {MODE_NAME[b.mode]}</span></p>
              <CompareRow label="Cost per year" a={result.a.yearCost} b={result.b.yearCost} fa={money} />
              <CompareRow label="Cost per month" a={result.a.monthCost} b={result.b.monthCost} fa={money} />
              <CompareRow label="Hours per year" a={result.a.hours} b={result.b.hours} fa={hours} />
              {h.value ? <CompareRow label="Cost plus value of time" a={result.a.totalWithTime} b={result.b.totalWithTime} fa={money} /> : null}
            </div>
            <details className="tk-more">
              <summary>All figures</summary>
              <div className="tk-table">
                <table>
                  <caption>Per year, over {formatNumber(result.a.days)} commuting days</caption>
                  <thead><tr><th scope="col"></th><th scope="col">Option A</th><th scope="col">Option B</th></tr></thead>
                  <tbody>
                    <tr><th scope="row">Cost per year</th><td>{money(result.a.yearCost)}</td><td>{money(result.b.yearCost)}</td></tr>
                    <tr><th scope="row">Cost per month</th><td>{money(result.a.monthCost)}</td><td>{money(result.b.monthCost)}</td></tr>
                    <tr><th scope="row">Hours per year</th><td>{formatNumber(result.a.hours)}</td><td>{formatNumber(result.b.hours)}</td></tr>
                    <tr><th scope="row">In 8-hour working days</th><td>{formatNumber(result.a.workdaysEquivalent, 1)}</td><td>{formatNumber(result.b.workdaysEquivalent, 1)}</td></tr>
                    <tr><th scope="row">Distance per year</th><td>{formatNumber(result.a.yearKm)} km</td><td>{formatNumber(result.b.yearKm)} km</td></tr>
                    {h.value ? <tr><th scope="row">Cost plus value of time</th><td>{money(result.a.totalWithTime)}</td><td>{money(result.b.totalWithTime)}</td></tr> : null}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </Result>
    </div>
  );
}
