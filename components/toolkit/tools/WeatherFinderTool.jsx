'use client';

import { useEffect, useMemo, useState } from 'react';
import climate from '../../../lib/toolkit/data/climate.json';
import advice from '../../../lib/toolkit/data/travel-advice.json';
import { findDestinations, applyTravelAdvice, MONTHS, CONTINENTS, toFahrenheit } from '../../../lib/toolkit/calc/weather-finder.js';
import { readNumber } from '../../../lib/toolkit/validate.js';
import { formatNumber } from '../../../lib/toolkit/money.js';
import { formatDate } from '../../../lib/toolkit/dates.js';
import { Select, NumberInput, Segmented, Result, Stat, Meter, Notice, useToolAnalytics } from '../ui.jsx';

const MONTH_OPTIONS = MONTHS.map((m, i) => ({ value: String(i), label: m }));
const SHOWN = 8;
const REGION_OPTIONS = [{ value: 'all', label: 'Anywhere' }, ...Object.entries(CONTINENTS).map(([value, label]) => ({ value, label }))];
const toC = (f) => (f - 32) * 5 / 9;
// Countries under severe official travel advice are never suggested.
const SAFE = applyTravelAdvice(climate.cities, advice);
// Badge colour by monthly mean (degrees C): cool blue to warm red.
const tempClass = (c) => (c < 5 ? 'cold' : c < 15 ? 'cool' : c < 24 ? 'mild' : c < 30 ? 'warm' : 'hot');

export default function WeatherFinderTool() {
  const { box, touch, complete } = useToolAnalytics('where-to-go-by-weather');
  const [month, setMonth] = useState('0');
  const [unit, setUnit] = useState('c');
  const [min, setMin] = useState('22');
  const [max, setMax] = useState('30');
  const [rain, setRain] = useState('80');
  const [region, setRegion] = useState('all');

  const lo = readNumber(min, { label: 'Lowest', min: unit === 'c' ? -30 : -22, max: unit === 'c' ? 45 : 113 });
  const hi = readNumber(max, { label: 'Highest', min: unit === 'c' ? -30 : -22, max: unit === 'c' ? 45 : 113 });
  const r = readNumber(rain, { label: 'Rain', min: 0, max: 1000, required: false });
  const rangeError = !lo.error && !hi.error && lo.value > hi.value ? 'The lowest temperature is above the highest.' : null;

  const result = useMemo(() => {
    if (lo.error || hi.error || r.error || rangeError) return null;
    const cMin = unit === 'c' ? lo.value : toC(lo.value);
    const cMax = unit === 'c' ? hi.value : toC(hi.value);
    return findDestinations(SAFE.cities, { month: Number(month), min: cMin, max: cMax, maxRain: r.value === null ? Infinity : r.value, continent: region, limit: 20 });
  }, [month, unit, lo.value, hi.value, r.value, region, lo.error, hi.error, r.error, rangeError]);

  useEffect(() => {
    if (result && result.ok) complete([month, unit, lo.value, hi.value, r.value, region].join('|'), { month: MONTHS[Number(month)], region });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const deg = (c) => (unit === 'c' ? `${formatNumber(c, 1)} C` : `${formatNumber(toFahrenheit(c), 0)} F`);
  const switchUnit = (u) => {
    touch('unit');
    if (u === unit) return;
    const conv = (v) => { const n = Number(v); if (!Number.isFinite(n)) return v; return String(Math.round(u === 'f' ? toFahrenheit(n) : toC(n))); };
    setMin(conv(min)); setMax(conv(max)); setUnit(u);
  };
  const rainScale = result && result.results.length ? Math.max(50, ...result.results.map((x) => x.p)) : 100;

  const cityItem = (x, i) => (
    <li key={x.city.id}>
      <span className="tk-rank" aria-hidden="true">{i + 1}</span>
      <div className="tk-city-main">
        <p className="tk-city-name"><strong>{x.city.name}</strong> <span>{x.city.countryName}</span></p>
        <div className="tk-city-bars">
          <Meter label="Rain" valueText={`${x.p} mm`} value={x.p} max={rainScale} color="#38bdf8" />
          <Meter label="Match" valueText={`${x.score}%`} value={x.score} max={100} tone={x.score >= 100 ? 'ok' : 'brand'} />
        </div>
        {x.city.advice ? <small className="tk-advice">The UK FCDO advises against travel to parts of {x.city.countryName}. <a href={x.city.advice.uk} rel="noopener" target="_blank">Read the official advice</a> before you go.</small> : null}
      </div>
      <span className={'tk-temp tk-temp-' + tempClass(x.t)}>{deg(x.t)}</span>
    </li>
  );

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs tk-grid-2">
        <Select label="Month" value={month} onChange={(v) => { touch('month'); setMonth(v); }} options={MONTH_OPTIONS} name="month" />
        <Select label="Region" value={region} onChange={(v) => { touch('region'); setRegion(v); }} options={REGION_OPTIONS} name="region" />
        <NumberInput label="Lowest average" value={min} onChange={(v) => { touch('min'); setMin(v); }} error={lo.error || rangeError} suffix={unit === 'c' ? 'C' : 'F'} name="min" />
        <NumberInput label="Highest average" value={max} onChange={(v) => { touch('max'); setMax(v); }} error={hi.error} suffix={unit === 'c' ? 'C' : 'F'} name="max" />
        <NumberInput label="Most rain" value={rain} onChange={(v) => { touch('rain'); setRain(v); }} error={r.error} suffix="mm" hint="Empty for any amount." name="rain" />
        <Segmented label="Unit" value={unit} onChange={switchUnit} options={[{ value: 'c', label: 'Celsius' }, { value: 'f', label: 'Fahrenheit' }]} name="unit" />
      </div>
      <Result title="Destinations">
        {!result ? <Notice tone="warn">Check the values marked above.</Notice> : (
          <>
            <div className="tk-stats">
              <Stat big label={`Full matches in ${MONTHS[Number(month)]}`} value={String(result.perfect)} sub={`of ${result.considered} cities considered`} tone="brand" />
            </div>
            <ol className="tk-cities">
              {result.results.slice(0, SHOWN).map(cityItem)}
            </ol>
            {result.results.length > SHOWN ? (
              <details className="tk-more tk-cities-more">
                <summary>Show {result.results.length - SHOWN} more</summary>
                <ol className="tk-cities" start={SHOWN + 1}>
                  {result.results.slice(SHOWN).map((x, i) => cityItem(x, i + SHOWN))}
                </ol>
              </details>
            ) : null}
            {climate.stations ? <p className="tk-explain">For {climate.stations.count} of the {climate.cities.length} cities, temperature and rain come from a weather station within 25 km: averages for 1991 to 2020 that LIVDAR worked out from the daily records in NOAA&apos;s Global Historical Climatology Network, at least ten years for every month. The other cities use the model data described next.</p> : null}
            <p className="tk-explain">{climate.stations ? 'Model data: monthly' : 'Monthly'} means for 2001 to 2020. A mean is not a daytime high. The data was obtained from the National Aeronautics and Space Administration (NASA) Langley Research Center&apos;s Prediction Of Worldwide Energy Resources (POWER) project funded through the NASA Earth Science Division; climatology 2001 to 2020, accessed 25 Sep 2026.</p>
            <p className="tk-explain">Left out: {SAFE.excludedCities} cities in {SAFE.excludedCountries} countries where the US Department of State advises Level 3 (Reconsider travel) or Level 4 (Do not travel), or the UK FCDO advises against all or all but essential travel to the whole country. Advice as of {formatDate(advice.asOf)}; it changes, so check the current advice of your own government before you book.</p>
          </>
        )}
      </Result>
    </div>
  );
}
