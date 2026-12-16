'use client';

import { useEffect, useMemo, useState } from 'react';
import { splitTrip, MAX_PEOPLE, MAX_EXPENSES } from '../../../lib/toolkit/calc/expense-split.js';
import { readNumber, clampText } from '../../../lib/toolkit/validate.js';
import { formatMoney, toMinor, fromMinor, CURRENCIES } from '../../../lib/toolkit/money.js';
import { Select, TextInput, NumberInput, Result, Stat, Notice, RemoveButton, AddButton, SavedLocally, useToolAnalytics, loadLocal, saveLocal, clearLocal } from '../ui.jsx';
import { restoreExpenseSplit, STORAGE_KEYS } from '../../../lib/toolkit/storage.js';

const START = {
  currency: 'EUR',
  people: ['Person 1', 'Person 2', 'Person 3'],
  expenses: [{ label: 'Accommodation', payer: 0, amount: '', shares: [0, 1, 2] }],
};
const initial = (n) => (n.trim()[0] || '?').toUpperCase();

export default function ExpenseSplitTool() {
  const { box, touch, complete } = useToolAnalytics('trip-expense-splitter');
  const [state, setState] = useState(START);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Restored trips are validated; anything malformed means a fresh start.
    const saved = restoreExpenseSplit(loadLocal(STORAGE_KEYS.expenseSplit, null));
    if (saved) setState(saved);
    setLoaded(true);
  }, []);
  // The untouched default is never written, so "Start a new trip" leaves nothing stored.
  useEffect(() => { if (loaded && state !== START) saveLocal(STORAGE_KEYS.expenseSplit, state); }, [state, loaded]);

  const { currency, people, expenses } = state;
  const amounts = expenses.map((e) => readNumber(e.amount, { label: 'Amount', min: 0.01, max: 10000000 }));
  const valid = expenses.map((e, i) => (!amounts[i].error && e.shares.length ? { payer: e.payer, amount: toMinor(amounts[i].value, currency), shares: e.shares } : null)).filter(Boolean);
  const names = people.map((p, i) => clampText(p, 30) || `Person ${i + 1}`);

  const result = useMemo(() => (valid.length ? splitTrip(names, valid) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(valid), JSON.stringify(names)]);

  useEffect(() => {
    if (result) complete(JSON.stringify(valid), { people_count: people.length, expense_count: valid.length });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const patch = (fn, field) => { touch(field); setState((s) => fn(structuredClone(s))); };
  const addPerson = () => patch((s) => { if (s.people.length < MAX_PEOPLE) { s.people.push(`Person ${s.people.length + 1}`); s.expenses.forEach((e) => e.shares.push(s.people.length - 1)); } return s; }, 'add-person');
  const removePerson = (i) => patch((s) => {
    if (s.people.length <= 2) return s;
    s.people.splice(i, 1);
    s.expenses = s.expenses.map((e) => ({ ...e, payer: e.payer === i ? 0 : e.payer > i ? e.payer - 1 : e.payer, shares: e.shares.filter((x) => x !== i).map((x) => (x > i ? x - 1 : x)) }));
    return s;
  }, 'remove-person');
  const addExpense = () => patch((s) => { if (s.expenses.length < MAX_EXPENSES) s.expenses.push({ label: '', payer: 0, amount: '', shares: s.people.map((_, k) => k) }); return s; }, 'add-expense');
  const removeExpense = (i) => patch((s) => { s.expenses.splice(i, 1); if (!s.expenses.length) s.expenses.push({ label: '', payer: 0, amount: '', shares: s.people.map((_, k) => k) }); return s; }, 'remove-expense');
  const toggleShare = (ei, pi) => patch((s) => { const sh = s.expenses[ei].shares; s.expenses[ei].shares = sh.includes(pi) ? sh.filter((x) => x !== pi) : [...sh, pi].sort((a, b) => a - b); return s; }, 'share');
  const money = (minor) => formatMoney(fromMinor(minor, currency), currency);
  const maxAbs = result ? Math.max(1, ...result.balances.map((b) => Math.abs(b.balance))) : 1;

  return (
    <div className="tk-tool" ref={box}>
      <div className="tk-inputs">
        <fieldset className="tk-list">
          <legend>People</legend>
          <div className="tk-people">
            {people.map((p, i) => (
              <div className="tk-person" key={i}>
                <span className="tk-avatar" aria-hidden="true">{initial(names[i])}</span>
                <TextInput label={<span className="tk-visually-hidden">{`Name ${i + 1}`}</span>} value={p} onChange={(v) => patch((s) => { s.people[i] = v; return s; }, 'name')} maxLength={30} name={`person-${i}`} />
                <RemoveButton onClick={() => removePerson(i)} disabled={people.length <= 2} label={`Remove ${names[i]}`} />
              </div>
            ))}
          </div>
          <AddButton onClick={addPerson} disabled={people.length >= MAX_PEOPLE}>Add a person</AddButton>
        </fieldset>
        <fieldset className="tk-list">
          <legend>Expenses</legend>
          {expenses.map((e, i) => (
            <div className="tk-card" key={i}>
              <div className="tk-card-top">
                <TextInput label={`Expense ${i + 1}`} value={e.label} onChange={(v) => patch((s) => { s.expenses[i].label = v; return s; }, 'label')} placeholder="Dinner, fuel, tickets" name={`label-${i}`} />
                <RemoveButton onClick={() => removeExpense(i)} label={`Remove expense ${i + 1}`} />
              </div>
              <div className="tk-grid-2 tk-keep-2">
                <NumberInput label="Amount" value={e.amount} onChange={(v) => patch((s) => { s.expenses[i].amount = v; return s; }, 'amount')} error={e.amount === '' ? undefined : amounts[i].error} suffix={currency} name={`amount-${i}`} />
                <Select label="Paid by" value={String(e.payer)} onChange={(v) => patch((s) => { s.expenses[i].payer = Number(v); return s; }, 'payer')} options={names.map((n, k) => ({ value: String(k), label: n }))} name={`payer-${i}`} />
              </div>
              <fieldset className="tk-shares">
                <legend>Shared by</legend>
                <div className="tk-chips">
                  {names.map((n, k) => (
                    <label key={k} className={'tk-chip-check' + (e.shares.includes(k) ? ' is-on' : '')}>
                      <input type="checkbox" checked={e.shares.includes(k)} onChange={() => toggleShare(i, k)} />
                      <span>{n}</span>
                    </label>
                  ))}
                </div>
                {!e.shares.length ? <small className="tk-error" role="alert">Tick at least one person.</small> : null}
              </fieldset>
            </div>
          ))}
          <AddButton onClick={addExpense} disabled={expenses.length >= MAX_EXPENSES}>Add an expense</AddButton>
        </fieldset>
        <Select label="Currency" value={currency} onChange={(v) => patch((s) => { s.currency = v; return s; }, 'currency')} options={CURRENCIES.map(([c, n]) => ({ value: c, label: `${c}, ${n}` }))} name="currency" />
      </div>
      <Result title="Who owes whom">
        {!result ? <Notice>Enter an amount to see who owes whom.</Notice> : (
          <>
            <div className="tk-stats">
              <Stat big label="Trip total" value={money(result.total)} tone="brand" />
              <Stat label="Payments to settle" value={String(result.transfers.length)} />
            </div>
            {result.transfers.length ? (
              <ol className="tk-transfers">
                {result.transfers.map((t, k) => (
                  <li key={k}>
                    <span className="tk-avatar" aria-hidden="true">{initial(names[t.from])}</span>
                    <span className="tk-transfer-text"><strong>{names[t.from]}</strong> pays <strong>{names[t.to]}</strong></span>
                    <strong className="tk-transfer-amount">{money(t.amount)}</strong>
                  </li>
                ))}
              </ol>
            ) : <Notice tone="ok">Everyone is even. No payments needed.</Notice>}
            <div className="tk-balances">
              <h3>Balances</h3>
              {result.balances.map((b, k) => {
                const w = (Math.abs(b.balance) / maxAbs) * 50;
                return (
                  <div className="tk-balance" key={k}>
                    <span className="tk-balance-name">{b.name}</span>
                    <span className="tk-balance-track" aria-hidden="true">
                      <span className={b.balance < 0 ? 'neg' : 'pos'} style={b.balance < 0 ? { right: '50%', width: w + '%' } : { left: '50%', width: w + '%' }} />
                    </span>
                    <span className={'tk-balance-val ' + (b.balance < 0 ? 'neg' : b.balance > 0 ? 'pos' : '')}>{b.balance > 0 ? '+' : ''}{money(b.balance)}</span>
                  </div>
                );
              })}
            </div>
            <details className="tk-more">
              <summary>Paid and shares per person</summary>
              <div className="tk-table">
                <table>
                  <caption>Balances</caption>
                  <thead><tr><th scope="col">Person</th><th scope="col">Paid</th><th scope="col">Share</th><th scope="col">Balance</th></tr></thead>
                  <tbody>{result.balances.map((b, k) => <tr key={k}><td>{b.name}</td><td>{money(b.paid)}</td><td>{money(b.owed)}</td><td className={b.balance < 0 ? 'neg' : b.balance > 0 ? 'pos' : undefined}>{money(b.balance)}</td></tr>)}</tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </Result>
      <SavedLocally onClear={() => { clearLocal(STORAGE_KEYS.expenseSplit); setState(START); }} label="Start a new trip" />
    </div>
  );
}
