// Floor area: square metres, square feet and the tsubo (pyeong in Korea),
// with the price or rent per unit of area when the reader enters one.
//
// 1 ft = 0.3048 m exactly (NIST SP 811), so 1 ft² = 0.09290304 m². The tsubo
// and the pyeong are the area of a square of one ken (6 shaku of 10/33 m,
// i.e. 20/11 m), so 1 tsubo = 400/121 m², about 3.3058 m². Land: 1 ha =
// 10,000 m²; 1 acre = 4,046.8564224 m² exactly (international acre, NIST).

import { EngineInputError } from '../core.js';

export const AREA = { m2: ['m²', 1], ft2: ['ft²', 0.09290304], tsubo: ['tsubo', 400 / 121], ha: ['ha', 10000], acre: ['acre', 4046.8564224] };
const r = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;

export function floorArea({ area, unit, price }) {
  if (!AREA[unit]) throw new EngineInputError('unknown_unit', 'unit');
  if (price < 0) throw new EngineInputError('negative_value', 'price');
  const m2 = area * AREA[unit][1];
  const ft2 = m2 / AREA.ft2[1];
  const tsubo = m2 / AREA.tsubo[1];
  const values = {
    m2: { n: r(m2), u: 'm²' }, ft2: { n: r(ft2), u: 'ft²' }, tsubo: { n: r(tsubo), u: 'tsubo' },
    ha: { n: r(m2 / AREA.ha[1], 4), u: 'ha' }, acre: { n: r(m2 / AREA.acre[1], 4), u: 'acre' },
    // Headline: square feet for metric input, square metres otherwise; land units show the other land unit.
    headline: unit === 'm2' ? { n: r(ft2), u: 'ft²' } : unit === 'ha' ? { n: r(m2 / AREA.acre[1], 4), u: 'acre' } : unit === 'acre' ? { n: r(m2 / AREA.ha[1], 4), u: 'ha' } : { n: r(m2), u: 'm²' },
    perM2: price > 0 ? r(price / m2) : null,
    perFt2: price > 0 ? r(price / ft2, 4) : null,
    perTsubo: price > 0 ? r(price / tsubo) : null,
  };
  return { values };
}
