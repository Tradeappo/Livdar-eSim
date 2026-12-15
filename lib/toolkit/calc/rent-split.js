// Fair rent split between flatmates.
//
// Three methods, all in integer minor units so the shares always add up to the
// rent exactly:
//
//   equal      every person pays the same.
//   area       the rent is priced per square metre of the whole home. Each
//              room pays for its own floor area; the shared area (the home's
//              total minus the bedrooms) is split equally between people.
//              When the total area is not known, the reader states what share
//              of the rent belongs to shared space instead.
//   Extras     a fixed monthly premium for a feature only one room has (a
//              private bathroom, a balcony). It comes out of the rent before
//              the split and is added back to that room, so the total is
//              unchanged and everyone else pays a little less.
//
// A room can hold more than one person (a couple); they split that room's
// share equally between them.

import { allocate } from '../money.js';

export function splitRent({ rent, method = 'area', rooms, totalArea = null, sharedPercent = 40 }) {
  if (!Number.isInteger(rent) || rent <= 0) return { ok: false, error: 'Enter the monthly rent.' };
  if (!Array.isArray(rooms) || rooms.length < 1) return { ok: false, error: 'Add at least one room.' };
  const people = rooms.reduce((n, r) => n + (r.people || 0), 0);
  if (people < 1) return { ok: false, error: 'Each room needs at least one person.' };
  if (rooms.some((r) => !Number.isInteger(r.people) || r.people < 1)) return { ok: false, error: 'Each room needs at least one person.' };

  const extras = rooms.map((r) => Math.max(0, Number.isInteger(r.extra) ? r.extra : 0));
  const extrasTotal = extras.reduce((a, b) => a + b, 0);
  if (extrasTotal >= rent) return { ok: false, error: 'The extras add up to more than the rent.' };
  const base = rent - extrasTotal;

  let roomShares;
  let note = null;
  if (method === 'equal') {
    // Per person, then per room.
    const perPerson = allocate(base, new Array(people).fill(1));
    roomShares = [];
    let k = 0;
    for (const r of rooms) {
      let s = 0;
      for (let j = 0; j < r.people; j += 1) s += perPerson[k++];
      roomShares.push(s);
    }
  } else {
    if (rooms.some((r) => !(r.area > 0))) return { ok: false, error: 'Enter the floor area of every room.' };
    const bedroomArea = rooms.reduce((a, r) => a + r.area, 0);
    let sharedFraction;
    if (totalArea && totalArea > 0) {
      if (totalArea < bedroomArea) return { ok: false, error: 'The total area is smaller than the rooms added together.' };
      sharedFraction = (totalArea - bedroomArea) / totalArea;
      note = `Shared space is ${Math.round(sharedFraction * 100)}% of the home by area.`;
    } else {
      const pct = Number(sharedPercent);
      if (!(pct >= 0 && pct <= 90)) return { ok: false, error: 'The shared space share must be between 0 and 90 percent.' };
      sharedFraction = pct / 100;
      note = `Shared space is counted as ${pct}% of the rent, as you set it.`;
    }
    const [sharedPart, privatePart] = allocate(base, [sharedFraction, 1 - sharedFraction].map((x) => (x <= 0 ? 0 : x)));
    const sharedByPerson = allocate(sharedPart || 0, new Array(people).fill(1));
    const privateByRoom = allocate(privatePart || 0, rooms.map((r) => r.area));
    roomShares = [];
    let k = 0;
    rooms.forEach((r, i) => {
      let s = privateByRoom[i];
      for (let j = 0; j < r.people; j += 1) s += sharedByPerson[k++];
      roomShares.push(s);
    });
  }

  const result = rooms.map((r, i) => {
    const total = roomShares[i] + extras[i];
    const perPerson = allocate(total, new Array(r.people).fill(1));
    return { name: r.name, people: r.people, area: r.area || null, extra: extras[i], total, perPerson };
  });
  const sum = result.reduce((a, r) => a + r.total, 0);
  return { ok: true, rooms: result, sum, note };
}
