'use client';

import { useEffect, useMemo, useState } from 'react';
import { splitRent } from '../../../lib/toolkit/calc/rent-split.js';
import { readNumber, clampText } from '../../../lib/toolkit/validate.js';
import { formatMoney, toMinor, fromMinor } from '../../../lib/toolkit/money.js';
import CurrencyPicker, { useInitialCurrency } from '../CurrencyPicker.jsx';
import { NumberInput, TextInput, Select, Segmented, Result, Stat, Notice, RemoveButton, AddButton, useToolAnalytics } from '../ui.jsx';

const ROOM = (n) => ({ name: `Room ${n}`, area: '', people: '1', extra: '' });
const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#ef4444', '#64748b', '#84cc16'];

export default function RentSplitTool() {
  const { box, touch, complete } = useToolAnalytics('rent-split-calculator');
  const [rent, setRent] = useState('1800');
  const [currency, setCurrency] = useState('EUR');
  useInitialCurrency(setCurrency);
  const [method, setMethod] = useState('area');
  const [total, setTotal] = useState('');
  const [shared, setShared] = useState('40');
  const [rooms, setRooms] = useState([{ ...ROOM(1), area: '14' }, { ...ROOM(2), area: '11' }, { ...ROOM(3), area: '9' }]);

  const r = readNumber(rent, { label: 'Rent', min: 1, max: 10000000 });
  const t = readNumber(total, { label: 'Total area', min: 1, max: 100000, required: false });
  const s = readNumber(shared, { label: 'Shared space', min: 0, max: 90 });
  const parsed = rooms.map((x) => ({
    name: clampText(x.name, 30) || 'Room',
    area: readNumber(x.area, { label: 'Area', min: 0.5, max: 10000, required: method === 'area' }),
    people: readNumber(x.people, { label: 'People', min: 1, max: 6, integer: true }),
    extra: readNumber(x.extra, { label: 'Extra', min: 0, max: 1000000, required: false }),
  }));
  const fieldError = r.error || t.error || (method === 'area' && !t.value && s.error) || parsed.some((p) => p.people.error || p.extra.error || (method === 'area' && p.area.error));

  const result = useMemo(() => {
    if (fieldError) return null;
    return splitRent({
      rent: toMinor(r.value, currency),
      method,
      totalArea: method === 'area' ? t.value : null,
      sharedPercent: s.value,
      rooms: parsed.map((p) => ({ name: p.name, area: p.area.value || 0, people: p.people.value, extra: p.extra.value ? toMinor(p.extra.value, currency) : 0 })),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldError, r.value, currency, method, t.value, s.value, JSON.stringify(rooms)]);

  useEffect(() => {
    if (result && result.ok) complete([rent, currency, method, total, shared, JSON.stringify(rooms)].join('|'), { method, rooms: rooms.length });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const setRoom = (i, k, v) => { touch(k); setRooms((all) => all.map((x, j) => (j === i ? { ...x, [k]: v } : x))); };
  const money = (minor) => formatMoney(fromMinor(minor, currency), currency);

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <div className="tk-grid-2 tk-keep-2">
          <NumberInput label="Monthly rent" value={rent} onChange={(v) => { touch('rent'); setRent(v); }} error={r.error} suffix={currency} name="rent" />
          <CurrencyPicker label="Currency" value={currency} onChange={(v) => { touch('currency'); setCurrency(v); }} lang={'en'} pageCurrency="EUR" />
        </div>
        <Segmented label="Split" value={method} onChange={(v) => { touch('method'); setMethod(v); }} options={[{ value: 'area', label: 'By room size' }, { value: 'equal', label: 'Equally' }]} name="method" />
        {method === 'area' ? (
          <div className="tk-grid-2">
            <NumberInput label="Whole home area (optional)" value={total} onChange={(v) => { touch('total'); setTotal(v); }} error={t.error} hint="With it, shared space is measured." suffix="m2 / ft2" name="total" />
            {!t.value ? <NumberInput label="Shared space share" value={shared} onChange={(v) => { touch('shared'); setShared(v); }} error={s.error} hint="Part of the rent for kitchen, living room." suffix="%" name="shared" /> : null}
          </div>
        ) : null}
        <fieldset className="tk-list">
          <legend>Bedrooms</legend>
          {rooms.map((x, i) => (
            <div className="tk-card" key={i}>
              <div className="tk-card-top">
                <span className="tk-dot" style={{ background: COLORS[i % COLORS.length] }} aria-hidden="true" />
                <TextInput label="Name" value={x.name} onChange={(v) => setRoom(i, 'name', v)} maxLength={30} name={`room-${i}`} />
                <RemoveButton onClick={() => { touch('remove'); setRooms((all) => (all.length <= 1 ? all : all.filter((_, j) => j !== i))); }} disabled={rooms.length <= 1} label={`Remove ${x.name || 'room'}`} />
              </div>
              <div className="tk-grid-3 tk-room-grid">
                {method === 'area' ? <NumberInput label="Area" value={x.area} onChange={(v) => setRoom(i, 'area', v)} error={parsed[i].area.error} suffix="m2 / ft2" name={`area-${i}`} /> : null}
                <NumberInput label="People" value={x.people} onChange={(v) => setRoom(i, 'people', v)} error={parsed[i].people.error} inputMode="numeric" name={`people-${i}`} />
                <NumberInput label="Extra / month" value={x.extra} onChange={(v) => setRoom(i, 'extra', v)} error={parsed[i].extra.error} hint="Own bathroom, balcony." suffix={currency} name={`extra-${i}`} />
              </div>
            </div>
          ))}
          <AddButton onClick={() => { touch('add'); setRooms((all) => (all.length >= 10 ? all : [...all, ROOM(all.length + 1)])); }} disabled={rooms.length >= 10}>Add a bedroom</AddButton>
        </fieldset>
      </div>
      <Result title="Rent shares">
        {!result ? <Notice tone="warn">Check the values marked above.</Notice> : !result.ok ? <Notice tone="warn">{result.error}</Notice> : (
          <>
            <div className="tk-stack-bar" aria-hidden="true">
              {result.rooms.map((x, i) => <span key={i} style={{ width: (result.sum ? (x.total / result.sum) * 100 : 0) + '%', background: COLORS[i % COLORS.length] }} />)}
            </div>
            <ul className="tk-rooms">
              {result.rooms.map((x, i) => (
                <li key={i}>
                  <span className="tk-dot" style={{ background: COLORS[i % COLORS.length] }} aria-hidden="true" />
                  <span className="tk-room-name"><strong>{x.name}</strong><small>{x.people} {x.people === 1 ? 'person' : 'people'}{x.people > 1 ? `, each ${x.perPerson.length > 1 && x.perPerson[0] !== x.perPerson[x.perPerson.length - 1] ? x.perPerson.map(money).join(' / ') : money(x.perPerson[0])}` : ''}</small></span>
                  <strong className="tk-room-amount">{money(x.total)}</strong>
                </li>
              ))}
            </ul>
            <div className="tk-stats"><Stat label="Total" value={money(result.sum)} sub="always equals the rent" tone="ok" /></div>
            {result.note ? <p className="tk-explain">{result.note}</p> : null}
          </>
        )}
      </Result>
    </div>
  );
}
