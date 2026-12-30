'use client';

import { useEffect, useMemo, useState } from 'react';
import fuel from '../../../lib/toolkit/data/fuel-prices.json';
import { tripCost, L_PER_US_GAL, L_PER_UK_GAL } from '../../../lib/toolkit/calc/fuel.js';
import { readNumber } from '../../../lib/toolkit/validate.js';
import { formatMoney, formatNumber } from '../../../lib/toolkit/money.js';
import CurrencyPicker from '../CurrencyPicker.jsx';
import { formatDate } from '../../../lib/toolkit/dates.js';
import { NumberInput, Select, Segmented, Check, Result, Stat, Notice, useToolAnalytics } from '../ui.jsx';

// English strings: the published page. Other languages come from the server
// page (fuelClientL10n) with the same keys.
const EN = {
  fuel: 'Fuel', fuels: { petrol95: 'Petrol', diesel: 'Diesel', lpg: 'LPG', electric: 'Electric' },
  distance: 'Distance one way', consumption: 'Consumption', priceIn: 'Average price in', ownPrice: 'My own price',
  pricePerKwh: 'Price per kWh', pricePerGallon: 'Price per gallon', pricePerLitre: 'Price per litre', people: 'People sharing', extras: 'Tolls and parking', round: 'Round trip',
  unitsAndCurrency: 'Units and currency', units: 'Units', metric: 'km, litres', imperial: 'miles, gallons', gallon: 'Gallon', usGallon: 'US gallon', ukGallon: 'Imperial (UK) gallon', currency: 'Currency',
  hint: (d) => `Average prices: European Commission Weekly Oil Bulletin, week of ${d}. © European Union, CC BY 4.0; converted to EUR per litre.`,
  resultTitle: 'Fuel cost', check: 'Check the values marked above.', total: 'Total', roundTrip: ', round trip', perPersonLine: 'per person',
  fuelWord: 'fuel', electricityWord: 'electricity', tollsWord: 'tolls and parking', perPerson: 'Per person', fuelUsed: 'Fuel used', energyUsed: 'Energy used', per100km: 'Per 100 km', per100mi: 'Per 100 miles',
  explain: (country, kind, d) => `Price: ${country} national average for ${kind === 'diesel' ? 'diesel' : kind === 'lpg' ? 'LPG' : 'Euro-super 95'} including taxes, week of ${d}, from the European Commission Weekly Oil Bulletin (© European Union, CC BY 4.0), converted from EUR per 1,000 litres to EUR per litre. Not a live pump price.`,
  noPrice: (kind) => `The bulletin has no ${kind.toUpperCase()} price for this country. Enter your own.`,
};

// readNumber writes English messages; a localized page rewrites them.
function localError(err, label, t) {
  if (!err || !t.err) return err;
  const rest = err.slice(label.length);
  const fill = (k, n) => t.err[k].replace('{label}', label).replace('{n}', n ?? '');
  if (rest === ' is required.') return fill('required');
  if (rest === ' must be a number.') return fill('number');
  if (rest === ' must be a whole number.') return fill('whole');
  const m = rest.match(/^ must be at (least|most) (.+)\.$/);
  if (m) return fill(m[1] === 'least' ? 'min' : 'max', m[2]);
  return err;
}

// `l10n` is the language of a localized page (fuelClientL10n), passed by the
// server page: the browser never loads the other languages.
const fillIn = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
export default function FuelTool({ lang = 'en', l10n = null }) {
  const pack = lang !== 'en' ? l10n : null;
  const t = pack ? { ...pack.tool, hint: (dd) => fillIn(pack.tool.hint, { dd }), explain: (country, kind, dd) => fillIn(pack.tool.explain[kind] || pack.tool.explain.petrol95, { country, dd }), noPrice: (kind) => pack.tool.noPrice[kind] } : EN;
  const locale = pack ? pack.locale : 'en-GB';
  // Decimal comma in the boxes for languages that write it; readNumber reads the page's own separators.
  const dec = (s) => (pack && new Intl.NumberFormat(locale).format(1.5).includes(',') ? String(s).replace('.', ',') : String(s));
  const regionName = useMemo(() => { try { return new Intl.DisplayNames([locale], { type: 'region' }); } catch { return null; } }, [locale]);
  const countryName = (code) => (pack && regionName ? regionName.of(code) : fuel.countries[code].name);
  const COUNTRY_OPTIONS = [{ value: '', label: t.ownPrice }, ...Object.keys(fuel.countries).map((code) => ({ value: code, label: countryName(code) })).sort((a, b) => (pack ? a.label.localeCompare(b.label, locale) : 0))];
  const FUELS = ['petrol95', 'diesel', 'lpg', 'electric'].map((value) => ({ value, label: t.fuels[value] }));
  const startCountry = pack ? pack.defaults.country : '';
  const startPrice = startCountry && fuel.countries[startCountry]?.petrol95 ? dec(fuel.countries[startCountry].petrol95.toFixed(3)) : dec(pack?.defaults.price || '1.80');

  const { box, touch, complete } = useToolAnalytics('road-trip-fuel-cost-calculator', pack ? { lang, path: `/${lang}/toolkit/${pack.slug}/` } : {});
  const [units, setUnits] = useState(pack?.defaults.units || 'metric');
  const [distance, setDistance] = useState('500');
  const [consumption, setConsumption] = useState(dec(pack?.defaults.consumption || '6.5'));
  const [mpgKind, setMpgKind] = useState('mpg-us');
  const [kind, setKind] = useState('petrol95');
  const [country, setCountry] = useState(startCountry);
  const [price, setPrice] = useState(startPrice);
  const [currency, setCurrency] = useState(pack ? pack.defaults.currency : 'EUR');
  const [people, setPeople] = useState('1');
  const [extras, setExtras] = useState('0');
  const [round, setRound] = useState(false);

  const electric = kind === 'electric';
  const imperial = units === 'imperial';
  // km per litre, the unit used in Brazil (offered where the pack names it).
  const kmpl = units === 'kmpl' && !electric;

  // Prefill from the Oil Bulletin when a country is chosen. The bulletin is in
  // EUR per litre, so prefilling switches the currency to EUR and the price
  // unit to litres; the reader can still overwrite the figure.
  const applyCountry = (code, k = kind) => {
    setCountry(code);
    if (!code || k === 'electric') return;
    const v = fuel.countries[code] && fuel.countries[code][k];
    if (v) {
      setCurrency('EUR');
      setPrice(dec(imperial ? (v * (mpgKind === 'mpg-uk' ? L_PER_UK_GAL : L_PER_US_GAL)).toFixed(2) : v.toFixed(3)));
    }
  };

  // ?country=DE opens the tool on that country's bulletin price (same page,
  // same canonical); an unknown code is ignored.
  useEffect(() => {
    const code = (new URLSearchParams(window.location.search).get('country') || '').toUpperCase();
    if (fuel.countries[code]) applyCountry(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rd = (raw, o) => { const r = readNumber(raw, { ...o, lang }); return pack ? { ...r, error: localError(r.error, o.label, t) } : r; };
  const dist = rd(distance, { label: pack ? t.distance : 'Distance', min: 0, max: 100000 });
  const cons = rd(consumption, { label: pack ? t.consumption : 'Consumption', min: 0.1, max: electric ? 100 : imperial ? 200 : kmpl ? 100 : 50 });
  const pr = rd(price, { label: pack ? t.pricePerLitre : 'Price', min: 0, max: 1000 });
  const ppl = rd(people, { label: pack ? t.people : 'People', min: 1, max: 60, integer: true });
  const ex = rd(extras, { label: t.extras, min: 0, max: 100000, required: false });

  const consumptionUnit = electric ? (imperial ? 'kwh100mi' : 'kwh100km') : imperial ? mpgKind : kmpl ? 'kmpl' : 'l100km';
  const priceUnit = electric ? 'per-l' : imperial ? (mpgKind === 'mpg-uk' ? 'per-uk-gal' : 'per-us-gal') : 'per-l';

  const result = useMemo(() => {
    if (dist.error || cons.error || pr.error || ppl.error || ex.error) return null;
    return tripCost({ distance: dist.value, distanceUnit: imperial ? 'mi' : 'km', consumption: cons.value, consumptionUnit, price: pr.value, priceUnit, roundTrip: round, people: ppl.value, extras: ex.value || 0 });
  }, [dist.value, cons.value, pr.value, ppl.value, ex.value, imperial, consumptionUnit, priceUnit, round, dist.error, cons.error, pr.error, ppl.error, ex.error]);

  useEffect(() => {
    if (result) complete([distance, consumption, price, people, extras, round, units, kind].join('|'), { fuel_type: kind, units });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const money = (n) => formatMoney(n, currency, pack ? { locale } : undefined);
  const num = (v, d) => (pack ? formatNumber(v, d, locale) : formatNumber(v, d));
  const day = pack ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(fuel.asOf + 'T00:00:00Z')) : formatDate(fuel.asOf);
  const quantityUnit = electric ? 'kWh' : imperial ? (mpgKind === 'mpg-uk' ? 'UK gal' : 'US gal') : 'L';
  const quantity = result ? (electric ? result.quantity : imperial ? result.quantity / (mpgKind === 'mpg-uk' ? L_PER_UK_GAL : L_PER_US_GAL) : result.quantity) : 0;
  const bulletin = country && !electric ? fuel.countries[country] : null;
  const fuelShare = result && result.total > 0 ? (result.fuelCost / result.total) * 100 : 100;

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <Segmented label={t.fuel} value={kind} onChange={(v) => { touch('fuel'); setKind(v); if (country) applyCountry(country, v); }} options={FUELS} name="fuel" />
        <div className="tk-grid-2">
          <NumberInput label={t.distance} value={distance} onChange={(v) => { touch('distance'); setDistance(v); }} error={dist.error} suffix={imperial ? 'mi' : 'km'} name="distance" />
          <NumberInput label={t.consumption} value={consumption} onChange={(v) => { touch('consumption'); setConsumption(v); }} error={cons.error} suffix={electric ? (imperial ? 'kWh/100 mi' : 'kWh/100 km') : imperial ? 'mpg' : kmpl ? 'km/l' : 'L/100 km'} name="consumption" />
          {!electric ? (
            <Select label={t.priceIn} value={country} onChange={(v) => { touch('country'); applyCountry(v); }} options={COUNTRY_OPTIONS} name="country" />
          ) : null}
          <NumberInput label={electric ? t.pricePerKwh : imperial ? t.pricePerGallon : t.pricePerLitre} value={price} onChange={(v) => { touch('price'); setPrice(v); setCountry(''); }} error={pr.error} suffix={currency} name="price" />
          <NumberInput label={t.people} value={people} onChange={(v) => { touch('people'); setPeople(v); }} error={ppl.error} inputMode="numeric" name="people" />
          <NumberInput label={t.extras} value={extras} onChange={(v) => { touch('extras'); setExtras(v); }} error={ex.error} suffix={currency} name="extras" />
        </div>
        <Check label={t.round} checked={round} onChange={(v) => { touch('round'); setRound(v); }} name="round" />
        <details className="tk-more tk-options">
          <summary>{t.unitsAndCurrency}</summary>
          <div className="tk-grid-2">
            <Segmented label={t.units} value={units} onChange={(v) => { touch('units'); setUnits(v); setCountry(''); }} options={[{ value: 'metric', label: t.metric }, ...(t.kmpl ? [{ value: 'kmpl', label: t.kmpl }] : []), { value: 'imperial', label: t.imperial }]} name="units" />
            {imperial && !electric ? (
              <Select label={t.gallon} value={mpgKind} onChange={(v) => { touch('gallon'); setMpgKind(v); setCountry(''); }} options={[{ value: 'mpg-us', label: t.usGallon }, { value: 'mpg-uk', label: t.ukGallon }]} name="gallon" />
            ) : null}
            <CurrencyPicker label={t.currency} value={currency} onChange={(v) => { touch('currency'); setCurrency(v); }} lang={lang} pageCurrency={pack ? pack.defaults.currency : 'EUR'} />
          </div>
        </details>
        {!electric ? <p className="tk-hint">{t.hint(day)}</p> : null}
      </div>
      <Result title={t.resultTitle}>
        {!result ? <Notice tone="warn">{t.check}</Notice> : (
          <>
            <div className="tk-total-card">
              <span>{t.total}{round ? t.roundTrip : ''}</span>
              <strong>{money(result.total)}</strong>
              {ppl.value > 1 ? <em>{money(result.perPerson)} {t.perPersonLine}</em> : null}
              {result.extras ? (
                <>
                  <div className="tk-split-bar" aria-hidden="true"><span style={{ width: fuelShare + '%' }} /><span style={{ width: 100 - fuelShare + '%' }} /></div>
                  <small>{money(result.fuelCost)} {electric ? t.electricityWord : t.fuelWord} + {money(result.extras)} {t.tollsWord}</small>
                </>
              ) : null}
            </div>
            <div className="tk-stats">
              <Stat label={t.perPerson} value={money(result.perPerson)} />
              <Stat label={electric ? t.energyUsed : t.fuelUsed} value={`${num(quantity, 1)} ${quantityUnit}`} sub={`${num(imperial ? result.km / 1.609344 : result.km)} ${imperial ? 'mi' : 'km'}`} />
              <Stat label={imperial ? t.per100mi : t.per100km} value={money(imperial ? result.per100km * 1.609344 : result.per100km)} />
            </div>
            {bulletin ? <p className="tk-explain">{t.explain(countryName(country), kind, day)}</p> : null}
            {country && !electric && !(fuel.countries[country] || {})[kind] ? <Notice tone="warn">{t.noPrice(kind)}</Notice> : null}
          </>
        )}
      </Result>
    </div>
  );
}
