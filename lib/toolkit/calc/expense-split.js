// Group trip expense splitter: who owes whom.
//
// Every expense has a payer, an amount and the people it was shared by. Each
// sharer owes an equal part of it (in integer minor units, the remainder going
// one unit at a time to the first sharers so the parts add up exactly). A
// person's balance is what they paid minus what they owe. Balances always sum
// to zero.
//
// Settling: the largest debtor pays the largest creditor as much as one of
// them needs, and repeats. This never needs more than (people - 1) transfers.
// Finding the absolute minimum number of transfers is a hard problem in
// general; for a group trip the greedy answer is what every person can check
// by hand, which matters more.

import { allocate } from '../money.js';

export const MAX_PEOPLE = 20;
export const MAX_EXPENSES = 200;

export function balances(people, expenses) {
  const n = people.length;
  const paid = new Array(n).fill(0);
  const owed = new Array(n).fill(0);
  for (const e of expenses) {
    const sharers = (e.shares || []).filter((i) => Number.isInteger(i) && i >= 0 && i < n);
    if (!Number.isInteger(e.amount) || e.amount <= 0 || !sharers.length || !Number.isInteger(e.payer) || e.payer < 0 || e.payer >= n) continue;
    paid[e.payer] += e.amount;
    const parts = allocate(e.amount, sharers.map(() => 1));
    sharers.forEach((i, k) => { owed[i] += parts[k]; });
  }
  return people.map((name, i) => ({ name, paid: paid[i], owed: owed[i], balance: paid[i] - owed[i] }));
}

export function settle(bal) {
  const debtors = bal.map((b, i) => ({ i, amt: -b.balance })).filter((x) => x.amt > 0).sort((a, b) => b.amt - a.amt || a.i - b.i);
  const creditors = bal.map((b, i) => ({ i, amt: b.balance })).filter((x) => x.amt > 0).sort((a, b) => b.amt - a.amt || a.i - b.i);
  const transfers = [];
  let d = 0;
  let c = 0;
  while (d < debtors.length && c < creditors.length) {
    const x = Math.min(debtors[d].amt, creditors[c].amt);
    if (x > 0) transfers.push({ from: debtors[d].i, to: creditors[c].i, amount: x });
    debtors[d].amt -= x;
    creditors[c].amt -= x;
    if (debtors[d].amt === 0) d += 1;
    if (creditors[c].amt === 0) c += 1;
  }
  return transfers;
}

export function splitTrip(people, expenses) {
  const bal = balances(people, expenses);
  const total = bal.reduce((s, b) => s + b.paid, 0);
  return { balances: bal, transfers: settle(bal), total };
}
