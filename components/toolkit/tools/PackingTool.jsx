'use client';

import { useEffect, useMemo, useState } from 'react';
import { packingList, countItems } from '../../../lib/toolkit/calc/packing.js';
import { readNumber } from '../../../lib/toolkit/validate.js';
import { NumberInput, Segmented, Check, Result, Meter, Notice, SavedLocally, useToolAnalytics, loadLocal, saveLocal, clearLocal } from '../ui.jsx';
import { restoreTicks, STORAGE_KEYS } from '../../../lib/toolkit/storage.js';

const CLIMATE = [{ value: 'hot', label: 'Hot' }, { value: 'mild', label: 'Mild' }, { value: 'cold', label: 'Cold' }, { value: 'mixed', label: 'Changeable' }];
const TYPE = [{ value: 'city', label: 'City' }, { value: 'beach', label: 'Beach' }, { value: 'business', label: 'Business' }, { value: 'outdoor', label: 'Outdoor' }, { value: 'ski', label: 'Ski' }];

export default function PackingTool() {
  const { box, touch, complete } = useToolAnalytics('packing-list-generator');
  const [days, setDays] = useState('7');
  const [climate, setClimate] = useState('mild');
  const [type, setType] = useState('city');
  const [flags, setFlags] = useState({ laundry: false, international: true, carryOnOnly: false, children: false, rain: false });
  const [ticked, setTicked] = useState({});

  useEffect(() => { setTicked(restoreTicks(loadLocal(STORAGE_KEYS.packingTicks, null)) || {}); }, []);

  const d = readNumber(days, { label: 'Trip length', min: 1, max: 60, integer: true });
  const groups = useMemo(() => (d.error ? null : packingList({ days: d.value, climate, type, ...flags })), [d.value, d.error, climate, type, flags]);

  useEffect(() => {
    if (groups) complete([d.value, climate, type, JSON.stringify(flags)].join('|'), { trip_type: type, climate });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups]);

  const flag = (k) => (v) => { touch(k); setFlags((f) => ({ ...f, [k]: v })); };
  const toggle = (name) => { touch('tick'); setTicked((t) => { const n = { ...t, [name]: !t[name] }; saveLocal(STORAGE_KEYS.packingTicks, n); return n; }); };
  const clearSaved = () => { clearLocal(STORAGE_KEYS.packingTicks); setTicked({}); };
  const all = groups ? groups.flatMap((g) => g.items) : [];
  const done = all.filter((i) => ticked[i.name]).length;

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <NumberInput label="Trip length" value={days} onChange={(v) => { touch('days'); setDays(v); }} error={d.error} suffix="days" inputMode="numeric" name="days" />
        <Segmented label="Weather" value={climate} onChange={(v) => { touch('climate'); setClimate(v); }} options={CLIMATE} name="climate" />
        <Segmented label="Kind of trip" value={type} onChange={(v) => { touch('type'); setType(v); }} options={TYPE} name="type" />
        <div className="tk-checks">
          <Check label="Travelling abroad" checked={flags.international} onChange={flag('international')} name="international" />
          <Check label="Laundry available" checked={flags.laundry} onChange={flag('laundry')} name="laundry" />
          <Check label="Cabin bag only" checked={flags.carryOnOnly} onChange={flag('carryOnOnly')} name="carry-on" />
          <Check label="With children" checked={flags.children} onChange={flag('children')} name="children" />
          <Check label="Rain expected" checked={flags.rain} onChange={flag('rain')} name="rain" />
        </div>
      </div>
      <Result title="Packing list">
        {!groups ? <Notice tone="warn">Enter a trip length between 1 and 60 days.</Notice> : (
          <>
            <div className="tk-progress-card">
              <div><strong>{done} of {all.length} packed</strong><span>{all.length} items, {countItems(groups)} pieces in all</span></div>
              <Meter value={done} max={all.length} tone={done === all.length && all.length ? 'ok' : 'brand'} />
            </div>
            <div className="tk-groups">
              {groups.map((g) => {
                const n = g.items.filter((it) => ticked[it.name]).length;
                return (
                  <fieldset className="tk-pack" key={g.group}>
                    <legend>{g.group} <span>{n}/{g.items.length}</span></legend>
                    <ul>
                      {g.items.map((it) => (
                        <li key={it.name}>
                          <label className={ticked[it.name] ? 'is-done' : undefined}>
                            <input type="checkbox" checked={Boolean(ticked[it.name])} onChange={() => toggle(it.name)} />
                            <span><strong>{it.qty > 1 ? `${it.qty} x ` : ''}{it.name}</strong> <small>{it.reason}</small></span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </fieldset>
                );
              })}
            </div>
            <div className="tk-actions"><button type="button" className="tk-btn tk-btn-ghost" onClick={() => window.print()}>Print the list</button></div>
            <SavedLocally onClear={clearSaved} label="Clear ticks" />
          </>
        )}
      </Result>
    </div>
  );
}
