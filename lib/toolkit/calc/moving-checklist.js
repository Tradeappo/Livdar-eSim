// Moving checklist generator.
//
// A dated timeline built backwards from the moving day. Every task has a lead
// time in days before the move (negative for after it), and appears only when
// one of the reader's answers makes it relevant. Tasks whose date has already
// passed are kept and marked, because "do this now" is the most useful thing a
// checklist can say to someone moving in nine days.
//
// The international tasks name what to check, not what the rules are: visa,
// residence registration, tax and health insurance rules differ by country and
// by passport, and this list does not pretend to know the reader's.

import { isIsoDate, addDays, toDay } from '../dates.js';

const TASKS = [
  // lead days, phase, text, condition
  [84, 'Plan', 'Set a moving budget and decide between movers and a self move', () => true],
  [84, 'Paperwork', 'Check the visa or residence permit you need, and how long it takes', (o) => o.international],
  [84, 'Paperwork', 'Check passport validity for everyone moving (many countries require months left on arrival)', (o) => o.international],
  [70, 'Home', 'Give notice on your rental, following the notice period in your contract', (o) => o.from === 'rent'],
  [70, 'Home', 'Instruct an estate agent or set a date to sell', (o) => o.from === 'own'],
  [63, 'Plan', 'Get at least three moving quotes, with insurance cover stated', (o) => o.method === 'movers'],
  [63, 'Plan', 'Book a van or trailer and ask friends for the day', (o) => o.method === 'self'],
  [56, 'Home', 'Find and secure your new home (sign the lease or complete the purchase)', () => true],
  [56, 'Paperwork', 'Check how health insurance works in the new country and when cover starts', (o) => o.international],
  [56, 'Paperwork', 'Ask a tax adviser how the move affects your tax residence', (o) => o.international],
  [49, 'Family', 'Apply for school or childcare places in the new area', (o) => o.children],
  [49, 'Pets', 'Check pet entry rules (microchip, vaccinations, health certificate) and book a vet', (o) => o.pets && o.international],
  [42, 'Belongings', 'Declutter: sell, donate or recycle what you will not move', () => true],
  [42, 'Vehicle', 'Check whether you can bring, register or must sell your car', (o) => o.car && o.international],
  [35, 'Money', 'Open a bank account you can use in the new place, or a multi-currency account', (o) => o.international],
  [28, 'Utilities', 'Book disconnection of electricity, gas, water and internet at the old address', () => true],
  [28, 'Utilities', 'Book internet installation at the new address (lead times can be weeks)', () => true],
  [28, 'Paperwork', 'Book translations or certified copies of birth, marriage and degree certificates', (o) => o.international],
  [21, 'Belongings', 'Collect boxes, tape and labels; start packing rooms you use least', () => true],
  [21, 'Admin', 'Set up mail forwarding from your old address', () => true],
  [21, 'Pets', 'Arrange pet transport or a sitter for moving day', (o) => o.pets],
  [14, 'Admin', 'Tell your employer, bank, insurers, doctor and dentist your new address', () => true],
  [14, 'Admin', 'Request copies of medical and dental records', () => true],
  [14, 'Family', 'Request school records for each child', (o) => o.children],
  [10, 'Home', 'Book cleaning of the old home; check what the deposit return requires', (o) => o.from === 'rent'],
  [7, 'Belongings', 'Pack a first night box: documents, chargers, medicines, bedding, kettle', () => true],
  [7, 'Plan', 'Confirm the date, time and both addresses with the movers', (o) => o.method === 'movers'],
  [7, 'Paperwork', 'Keep passports, visas and originals in your hand luggage, not in the boxes', (o) => o.international],
  [3, 'Utilities', 'Defrost the freezer and use up food', () => true],
  [1, 'Home', 'Take dated meter readings and photos of the old home', () => true],
  [0, 'Moving day', 'Check every room, cupboard and the loft before leaving; hand over keys', () => true],
  [0, 'Moving day', 'Take meter readings and photos at the new home', () => true],
  [-3, 'After the move', 'Register your address with the local authority where this is required', () => true],
  [-7, 'After the move', 'Register with a doctor near your new home', () => true],
  [-7, 'After the move', 'Update your address on your driving licence and vehicle registration', (o) => o.car && !o.international],
  [-14, 'After the move', 'Exchange or register your driving licence if the new country requires it', (o) => o.car && o.international],
  [-14, 'After the move', 'Register with the tax office and get a local tax or social security number', (o) => o.international],
  [-14, 'After the move', 'Register your pet with a local vet', (o) => o.pets],
  [-30, 'After the move', 'Chase the deposit return on the old home', (o) => o.from === 'rent'],
];

export function movingChecklist({ moveDate, today, international = false, from = 'rent', method = 'movers', children = false, pets = false, car = false }) {
  if (!isIsoDate(moveDate)) return { ok: false, error: 'Enter your moving date.' };
  if (!isIsoDate(today)) return { ok: false, error: 'Today is not a valid date.' };
  const options = { international, from, method, children, pets, car };
  const daysLeft = toDay(moveDate) - toDay(today);
  const tasks = TASKS.filter(([, , , when]) => when(options)).map(([lead, phase, text]) => {
    const due = addDays(moveDate, -lead);
    const status = toDay(due) < toDay(today) ? (lead >= 0 ? 'overdue' : 'done-window') : toDay(due) === toDay(today) ? 'today' : 'upcoming';
    return { due, lead, phase, text, status };
  });
  tasks.sort((a, b) => a.due.localeCompare(b.due) || b.lead - a.lead);
  return {
    ok: true,
    daysLeft,
    tasks,
    overdue: daysLeft >= 0 ? tasks.filter((t) => t.status === 'overdue').length : 0,
  };
}
