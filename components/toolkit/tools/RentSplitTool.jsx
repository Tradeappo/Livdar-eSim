'use client';

import { useEffect, useMemo, useState } from 'react';
import { splitRent } from '../../../lib/toolkit/calc/rent-split.js';
import { readNumber, clampText } from '../../../lib/toolkit/validate.js';
import { formatMoney, toMinor, fromMinor, CURRENCIES } from '../../../lib/toolkit/money.js';
import { NumberInput, TextInput, Select, Segmented, Result, Stat, Notice, useToolAnalytics } from '../ui.jsx';

const ROOM = (n) => ({ name: `Room ${n}`, area: '', people: '1', extra: '' });

export default function RentSplitTool() {
  const { box, touch, complete } = useToolAnalytics('rent-split-calculator');
  const [rent, setRent] = useState('1800');
  const [currency, setCurrency] = useState('EUR');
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
      <div className="tk-inputs tk-grid-2">
        <NumberInput label="Monthly rent" value={rent} onChange={(v) => { touch('rent'); setRent(v); }} error={r.error} suffix={currency} name="rent" />
        <Select label="Currency" value={currency} onChange={(v) => { touch('currency'); setCurrency(v); }} options={CURRENCIES.map(([c, n]) => ({ value: c, label: `${c}, ${n}` }))} name="currency" />
        <Segmented label="Split method" value={method} onChange={(v) => { touch('method'); setMethod(v); }} options={[{ value: 'area', label: 'By room size' }, { value: 'equal', label: 'Equally' }]} name="method" />
        {method === 'area' ? (
          <>
            <NumberInput label="Total floor area of the home (optional)" value={total} onChange={(v) => { touch('total'); setTotal(v); }} error={t.error} hint="With it, shared space is measured. Without it, set its share below." suffix="m2 or ft2" name="total" />
            {!t.value ? <NumberInput label="Share of rent for shared space" value={shared} onChange={(v) => { touch('shared'); setShared(v); }} error={s.error} suffix="%" name="shared" /> : null}
          </>
        ) : null}
      </div>
      <fieldset className="tk-list">
        <legend>Bedrooms</legend>
        {rooms.map((x, i) => (
          <div className="tk-card" key={i}>
            <div className="tk-grid-4">
              <TextInput label="Name" value={x.name} onChange={(v) => setRoom(i, 'name', v)} maxLength={30} name={`room-${i}`} />
              {method === 'area' ? <NumberInput label="Area" value={x.area} onChange={(v) => setRoom(i, 'area', v)} error={parsed[i].area.error} suffix="m2 / ft2" name={`area-${i}`} /> : null}
              <NumberInput label="People in it" value={x.people} onChange={(v) => setRoom(i, 'people', v)} error={parsed[i].people.error} inputMode="numeric" name={`people-${i}`} />
              <NumberInput label="Monthly extra (bathroom, balcony)" value={x.extra} onChange={(v) => setRoom(i, 'extra', v)} error={parsed[i].extra.error} suffix={currency} name={`extra-${i}`} />
            </div>
            <button type="button" className="tk-icon-btn" onClick={() => { touch('remove'); setRooms((all) => (all.length <= 1 ? all : all.filter((_, j) => j !== i))); }} disabled={rooms.length <= 1} aria-label={`Remove ${x.name || 'room'}`}>Remove room</button>
          </div>
        ))}
        <button type="button" className="tk-btn tk-btn-ghost" onClick={() => { touch('add'); setRooms((all) => (all.length >= 10 ? all : [...all, ROOM(all.length + 1)])); }} disabled={rooms.length >= 10}>Add a bedroom</button>
      </fieldset>
      <Result title="Rent shares">
        {!result ? <Notice tone="warn">Check the values marked above.</Notice> : !result.ok ? <Notice tone="warn">{result.error}</Notice> : (
          <>
            <div className="tk-table">
              <table>
                <caption>Monthly rent by room</caption>
                <thead><tr><th scope="col">Room</th><th scope="col">People</th><th scope="col">Room pays</th><th scope="col">Each person</th></tr></thead>
                <tbody>{result.rooms.map((x, i) => <tr key={i}><td>{x.name}</td><td>{x.people}</td><td>{money(x.total)}</td><td>{x.perPerson.length > 1 && x.perPerson[0] !== x.perPerson[x.perPerson.length - 1] ? x.perPerson.map(money).join(' / ') : money(x.perPerson[0])}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="tk-stats"><Stat label="Total" value={money(result.sum)} sub="always equals the rent" tone="ok" /></div>
            {result.note ? <p className="tk-explain">{result.note}</p> : null}
          </>
        )}
      </Result>
    </div>
  );
}
