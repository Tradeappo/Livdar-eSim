'use client';

import { useEffect, useMemo, useState } from 'react';
import fuel from '../../../lib/toolkit/data/fuel-prices.json';
import { tripCost, L_PER_US_GAL, L_PER_UK_GAL } from '../../../lib/toolkit/calc/fuel.js';
import { readNumber } from '../../../lib/toolkit/validate.js';
import { formatMoney, formatNumber, CURRENCIES } from '../../../lib/toolkit/money.js';
import { formatDate } from '../../../lib/toolkit/dates.js';
import { NumberInput, Select, Segmented, Check, Result, Stat, Notice, useToolAnalytics } from '../ui.jsx';

const COUNTRY_OPTIONS = [{ value: '', label: 'My own price' }, ...Object.entries(fuel.countries).map(([code, c]) => ({ value: code, label: c.name }))];
const FUELS = [{ value: 'petrol95', label: 'Petrol' }, { value: 'diesel', label: 'Diesel' }, { value: 'lpg', label: 'LPG' }, { value: 'electric', label: 'Electric' }];

export default function FuelTool() {
  const { box, touch, complete } = useToolAnalytics('road-trip-fuel-cost-calculator');
  const [units, setUnits] = useState('metric');
  const [distance, setDistance] = useState('500');
  const [consumption, setConsumption] = useState('6.5');
  const [mpgKind, setMpgKind] = useState('mpg-us');
  const [kind, setKind] = useState('petrol95');
  const [country, setCountry] = useState('');
  const [price, setPrice] = useState('1.80');
  const [currency, setCurrency] = useState('EUR');
  const [people, setPeople] = useState('1');
  const [extras, setExtras] = useState('0');
  const [round, setRound] = useState(false);

  const electric = kind === 'electric';
  const imperial = units === 'imperial';

  // Prefill from the Oil Bulletin when a country is chosen. The bulletin is in
  // EUR per litre, so prefilling switches the currency to EUR and the price
  // unit to litres; the reader can still overwrite the figure.
  const applyCountry = (code, k = kind) => {
    setCountry(code);
    if (!code || k === 'electric') return;
    const v = fuel.countries[code] && fuel.countries[code][k];
    if (v) {
      setCurrency('EUR');
      setPrice(imperial ? (v * (mpgKind === 'mpg-uk' ? L_PER_UK_GAL : L_PER_US_GAL)).toFixed(2) : v.toFixed(3));
    }
  };

  const dist = readNumber(distance, { label: 'Distance', min: 0, max: 100000 });
  const cons = readNumber(consumption, { label: 'Consumption', min: 0.1, max: electric ? 100 : imperial ? 200 : 50 });
  const pr = readNumber(price, { label: 'Price', min: 0, max: 1000 });
  const ppl = readNumber(people, { label: 'People', min: 1, max: 60, integer: true });
  const ex = readNumber(extras, { label: 'Tolls and parking', min: 0, max: 100000, required: false });

  const consumptionUnit = electric ? (imperial ? 'kwh100mi' : 'kwh100km') : imperial ? mpgKind : 'l100km';
  const priceUnit = electric ? 'per-l' : imperial ? (mpgKind === 'mpg-uk' ? 'per-uk-gal' : 'per-us-gal') : 'per-l';

  const result = useMemo(() => {
    if (dist.error || cons.error || pr.error || ppl.error || ex.error) return null;
    return tripCost({ distance: dist.value, distanceUnit: imperial ? 'mi' : 'km', consumption: cons.value, consumptionUnit, price: pr.value, priceUnit, roundTrip: round, people: ppl.value, extras: ex.value || 0 });
  }, [dist.value, cons.value, pr.value, ppl.value, ex.value, imperial, consumptionUnit, priceUnit, round, dist.error, cons.error, pr.error, ppl.error, ex.error]);

  useEffect(() => {
    if (result) complete([distance, consumption, price, people, extras, round, units, kind].join('|'), { fuel_type: kind, units });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const money = (n) => formatMoney(n, currency);
  const quantityUnit = electric ? 'kWh' : imperial ? (mpgKind === 'mpg-uk' ? 'UK gal' : 'US gal') : 'L';
  const quantity = result ? (electric ? result.quantity : imperial ? result.quantity / (mpgKind === 'mpg-uk' ? L_PER_UK_GAL : L_PER_US_GAL) : result.quantity) : 0;
  const bulletin = country && !electric ? fuel.countries[country] : null;
  const fuelShare = result && result.total > 0 ? (result.fuelCost / result.total) * 100 : 100;

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <Segmented label="Fuel" value={kind} onChange={(v) => { touch('fuel'); setKind(v); if (country) applyCountry(country, v); }} options={FUELS} name="fuel" />
        <div className="tk-grid-2">
          <NumberInput label="Distance one way" value={distance} onChange={(v) => { touch('distance'); setDistance(v); }} error={dist.error} suffix={imperial ? 'mi' : 'km'} name="distance" />
          <NumberInput label="Consumption" value={consumption} onChange={(v) => { touch('consumption'); setConsumption(v); }} error={cons.error} suffix={electric ? (imperial ? 'kWh/100 mi' : 'kWh/100 km') : imperial ? 'mpg' : 'L/100 km'} name="consumption" />
          {!electric ? (
            <Select label="Average price in" value={country} onChange={(v) => { touch('country'); applyCountry(v); }} options={COUNTRY_OPTIONS} name="country" />
          ) : null}
          <NumberInput label={electric ? 'Price per kWh' : imperial ? 'Price per gallon' : 'Price per litre'} value={price} onChange={(v) => { touch('price'); setPrice(v); setCountry(''); }} error={pr.error} suffix={currency} name="price" />
          <NumberInput label="People sharing" value={people} onChange={(v) => { touch('people'); setPeople(v); }} error={ppl.error} inputMode="numeric" name="people" />
          <NumberInput label="Tolls and parking" value={extras} onChange={(v) => { touch('extras'); setExtras(v); }} error={ex.error} suffix={currency} name="extras" />
        </div>
        <Check label="Round trip" checked={round} onChange={(v) => { touch('round'); setRound(v); }} name="round" />
        <details className="tk-more tk-options">
          <summary>Units and currency</summary>
          <div className="tk-grid-2">
            <Segmented label="Units" value={units} onChange={(v) => { touch('units'); setUnits(v); setCountry(''); }} options={[{ value: 'metric', label: 'km, litres' }, { value: 'imperial', label: 'miles, gallons' }]} name="units" />
            {imperial && !electric ? (
              <Select label="Gallon" value={mpgKind} onChange={(v) => { touch('gallon'); setMpgKind(v); setCountry(''); }} options={[{ value: 'mpg-us', label: 'US gallon' }, { value: 'mpg-uk', label: 'Imperial (UK) gallon' }]} name="gallon" />
            ) : null}
            <Select label="Currency" value={currency} onChange={(v) => { touch('currency'); setCurrency(v); }} options={CURRENCIES.map(([c, n]) => ({ value: c, label: `${c}, ${n}` }))} name="currency" />
          </div>
        </details>
        {!electric ? <p className="tk-hint">Average prices: European Commission Weekly Oil Bulletin, week of {formatDate(fuel.asOf)}. © European Union, CC BY 4.0; converted to EUR per litre.</p> : null}
      </div>
      <Result title="Fuel cost">
        {!result ? <Notice tone="warn">Check the values marked above.</Notice> : (
          <>
            <div className="tk-total-card">
              <span>Total{round ? ', round trip' : ''}</span>
              <strong>{money(result.total)}</strong>
              {ppl.value > 1 ? <em>{money(result.perPerson)} per person</em> : null}
              {result.extras ? (
                <>
                  <div className="tk-split-bar" aria-hidden="true"><span style={{ width: fuelShare + '%' }} /><span style={{ width: 100 - fuelShare + '%' }} /></div>
                  <small>{money(result.fuelCost)} {electric ? 'electricity' : 'fuel'} + {money(result.extras)} tolls and parking</small>
                </>
              ) : null}
            </div>
            <div className="tk-stats">
              <Stat label="Per person" value={money(result.perPerson)} />
              <Stat label={electric ? 'Energy used' : 'Fuel used'} value={`${formatNumber(quantity, 1)} ${quantityUnit}`} sub={`${formatNumber(imperial ? result.km / 1.609344 : result.km)} ${imperial ? 'mi' : 'km'}`} />
              <Stat label={imperial ? 'Per 100 miles' : 'Per 100 km'} value={money(imperial ? result.per100km * 1.609344 : result.per100km)} />
            </div>
            {bulletin ? <p className="tk-explain">Price: {bulletin.name} national average for {kind === 'diesel' ? 'diesel' : kind === 'lpg' ? 'LPG' : 'Euro-super 95'} including taxes, week of {formatDate(fuel.asOf)}, from the European Commission Weekly Oil Bulletin (© European Union, CC BY 4.0), converted from EUR per 1,000 litres to EUR per litre. Not a live pump price.</p> : null}
            {country && !electric && !(fuel.countries[country] || {})[kind] ? <Notice tone="warn">The bulletin has no {kind.toUpperCase()} price for this country. Enter your own.</Notice> : null}
          </>
        )}
      </Result>
    </div>
  );
}
