// Country facts: driving side and travel adapter checks, from the Wikidata
// snapshot in lib/tools-engine/data/countries.js (CC0).
import { COUNTRIES, DATA_REVIEW } from '../data/countries.js';

const SIDE = { L: 'Left', R: 'Right' };

// Sockets a plug also fits, beyond its own letter. The Europlug (C) is made to
// fit the round-pin sockets E, F, H, J, K, L and N; an A plug fits a B socket;
// E and F plugs are mostly sold as the hybrid CEE 7/7, which fits both.
const ALSO_FITS = { A: ['B'], C: ['E', 'F', 'H', 'J', 'K', 'L', 'N'], E: ['F'], F: ['E'] };

export function country(iso) {
  const c = COUNTRIES[iso];
  if (!c) return null;
  return { iso, name: c[0], side: c[1], plugs: c[2] ? c[2].split('') : [], volts: c[3], review: DATA_REVIEW.includes(iso) };
}

export const COUNTRY_OPTIONS = Object.entries(COUNTRIES).map(([value, c]) => ({ value, label: c[0] })).sort((a, b) => a.label.localeCompare(b.label, 'en'));

const list = (a) => (a.length ? a.join(', ') : 'No data');
const voltsText = (v) => (v.length ? v.map((x) => `${x} V`).join(' or ') : 'No data');

export function drivingSide({ home, destination }) {
  const h = country(home), d = country(destination);
  const changes = h.side !== d.side;
  return {
    values: {
      sideText: `${SIDE[d.side]} side in ${d.name}`,
      destSide: SIDE[d.side], homeSide: SIDE[h.side],
      changeText: changes ? `Yes: from the ${h.side === 'L' ? 'left' : 'right'} to the ${d.side === 'L' ? 'left' : 'right'}` : 'No: the same side',
      changes,
      wheel: d.side === 'L' ? 'Usually on the right' : 'Usually on the left',
    },
    warnings: [],
  };
}

export function travelAdapter({ home, destination }) {
  const h = country(home), d = country(destination);
  if (!h.plugs.length || !d.plugs.length) {
    return { values: { verdict: 'No plug data for this country', plugsDest: list(d.plugs.map((p) => `Type ${p}`)), plugsHome: list(h.plugs.map((p) => `Type ${p}`)), voltsDest: voltsText(d.volts), voltage: 'Check the device label', rows: [] }, warnings: ['country_no_data'] };
  }
  const rows = h.plugs.map((p) => {
    const fits = d.plugs.filter((s) => s === p || (ALSO_FITS[p] || []).includes(s));
    return { plug: `Type ${p}`, fits: fits.length ? fits.map((s) => `Type ${s}`).join(', ') : 'None', status: fits.length ? 'Fits' : 'Adapter needed' };
  });
  const anyFits = rows.some((r) => r.status === 'Fits');
  const allFit = rows.every((r) => r.status === 'Fits');
  const low = (v) => v.length && v.every((x) => x <= 130);
  const high = (v) => v.length && v.every((x) => x >= 200);
  let voltage = 'Similar';
  if (!h.volts.length || !d.volts.length) voltage = 'Check the device label';
  else if ((low(h.volts) && !low(d.volts)) || (high(h.volts) && !high(d.volts))) voltage = 'Different';
  return {
    values: {
      verdict: allFit ? 'No adapter needed' : anyFits ? 'Some of your plugs fit' : 'You need an adapter',
      plugsDest: list(d.plugs.map((p) => `Type ${p}`)), plugsHome: list(h.plugs.map((p) => `Type ${p}`)),
      voltsDest: voltsText(d.volts), voltsHome: voltsText(h.volts), voltage, rows,
    },
    warnings: [...(voltage === 'Different' ? ['voltage_differs'] : []), ...(d.review || h.review ? ['country_data_review'] : [])],
  };
}
