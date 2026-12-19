import assert from 'node:assert/strict';

// Each case runs the tool and checks that the answer carries the engine's own figure.
export default function checks({ run, has, n }) {
  // asphalt
  let v = run('asphalt-calculator', { unit: 'us', areaMode: 'dims', length: 40, width: 12, thickness: 3, density: 145, wastePct: 5 });
  has('asphalt-calculator', 0, `${n(v.volume.n)} yd³`, `${n(v.weight.n)} US tons`, `${n(v.tonnes)} tonnes`);
  const th = (x) => v.thicknesses.find((r) => r.thickness.n === x).usTons;
  has('asphalt-calculator', 1, `${n(th(2))} US tons at 2 in`, `${n(th(4))} US tons at 4 in`);
  v = run('asphalt-calculator', { unit: 'us', areaMode: 'area', area: 1000, thickness: 2, density: 145, wastePct: 5, price: 3.5, priceBasis: 'ft2' });
  has('asphalt-calculator', 3, `costs ${n(v.cost)}`);

  // board feet
  v = run('board-foot-calculator', {});
  has('board-foot-calculator', 0, `is ${n(v.rows[0].bfEach)} board feet`, `make ${n(v.bf.n)} board feet`);
  has('board-foot-calculator', 1, `only ${v.dressedBf} board feet`, `against ${n(v.bf.n)}`);
  v = run('board-foot-calculator', { unit: 'metric', sizes: 'actual', pieces: [{ label: 'r1', thickness: 47, width: 150, length: 3, qty: 12 }], wastePct: 0, price: 450, priceBasis: 'm3' });
  has('board-foot-calculator', 2, `${n(v.m3, 4)} m³`, `${n(v.bf.n)} board feet`);
  v = run('board-foot-calculator', { unit: 'us', sizes: 'actual', pieces: [{ label: 'r1', thickness: 1, width: 6, length: 8, qty: 6 }, { label: 'r2', thickness: 2, width: 8, length: 6, qty: 2 }], wastePct: 20, price: 9, priceBasis: 'bf' });
  has('board-foot-calculator', 3, `boards of ${n(v.bf.n)} board feet`, `buying ${n(v.withWaste.n)} board feet`);

  // deck
  v = run('deck-calculator', {});
  has('deck-calculator', 0, `has ${v.rows} rows of ${v.perRow} board`, `${v.boards} boards with`);
  has('deck-calculator', 1, `takes ${v.joists} joists of ${v.joistLength.n} ft`, `12 in centres ${run('deck-calculator', { joistSpacing: 12 }).joists}.`);
  has('deck-calculator', 2, `about ${n(v.screws)} screws`);
  v = run('deck-calculator', { unit: 'us', length: 20, width: 14, boardWidth: 5.5, gap: 0.25, boardLength: '12ft', joistSpacing: 16, wastePct: 10, price: 2.5, priceBasis: 'ft' });
  const off = (b) => v.lengths.find((r) => r.board === b).offcut;
  assert.equal(off('10ft'), 0, 'deck 10 ft offcut');
  has('deck-calculator', 3, `12 ft boards leave ${off('12ft')}%`, `16 ft boards ${off('16ft')}%`);

  // drywall
  v = run('drywall-calculator', {});
  has('drywall-calculator', 0, `${n(v.area.n)} ft² of board`, `${v.sheets} sheets of 4 x 8 ft`, `${run('drywall-calculator', { sheet: '4x12' }).sheets} sheets of 4 x 12 ft`);
  has('drywall-calculator', 1, `about ${v.compound.n} gal`, `${v.buckets} pails`, `${n(v.tape.n)} ft of tape`);
  has('drywall-calculator', 3, `takes ${run('drywall-calculator', { ceiling: false }).sheets} sheets`);

  // fence
  v = run('fence-calculator', {});
  has('fence-calculator', 0, `${v.sections} sections and ${v.posts} posts`);
  has('fence-calculator', 1, `${n(v.run.n)} ft of fence takes ${run('fence-calculator', { wastePct: 0 }).pickets} pickets`, `or ${v.pickets} with`);
  has('fence-calculator', 2, `about ${n(v.perPost80)} bags`, `${v.bags80} bags for ${v.posts} posts`);

  // paint
  v = run('paint-calculator', { unit: 'm', length: 4, width: 3.5, height: 2.5, doors: 1, windows: 1, coats: 2 });
  has('paint-calculator', 0, `${v.wallsM2} m² of wall`, `about ${v.litres} litres`, `${v.cans25} tins`);
  const us = run('paint-calculator', { unit: 'ft', length: 12, width: 12, height: 8, doors: 1, windows: 2, coats: 2 });
  has('paint-calculator', 1, `about ${us.gallons} gallons`, `${us.gallonCans} gallon cans`);
  has('paint-calculator', 2, `takes ${run('paint-calculator', { coverage: 8 }).litres} litres`);
  has('paint-calculator', 3, `is ${run('paint-calculator', { coats: 1 }).litres} litres`);

  // pavers
  v = run('paver-calculator', {});
  has('paver-calculator', 0, `about ${v.perArea} pavers per ft²`, `${v.pavers} pavers with`);
  has('paver-calculator', 1, `${v.base.n} yd³, about ${v.baseWeight.n} US tons`, `${v.sand.n} yd³, about ${v.sandWeight.n} US tons`);
  has('paver-calculator', 2, `takes ${run('paver-calculator', { wastePct: 15 }).pavers} pavers instead of ${v.pavers}`);

  // pool
  v = run('pool-volume-calculator', {});
  has('pool-volume-calculator', 0, `averages ${v.avgDepth.n} ft`, `${n(v.ft3)} ft³`, `${n(v.volume.n)} US gallons`, `${n(v.litres)} litres`);
  const layer = (x) => v.layers.find((r) => r.layer.n === x).usGal;
  has('pool-volume-calculator', 2, `about ${n(layer(1))} US gallons`, `6 in about ${n(layer(6))}`);
  const round = run('pool-volume-calculator', { unit: 'us', shape: 'round', length: 24, width: 24, shallow: 4, deep: 4 });
  has('pool-volume-calculator', 1, `about ${n(round.volume.n)} US gallons`, `${n(round.litres)} litres`);
  const kid = run('pool-volume-calculator', { unit: 'metric', shape: 'kidney', length: 9, width: 4.5, shallow: 1.1, deep: 1.9 });
  has('pool-volume-calculator', 3, `about ${n(kid.m3)} m³`);

  // roof pitch
  v = run('roof-pitch-calculator', {});
  has('roof-pitch-calculator', 0, `${v.pitch} pitch`, `${v.angle}°`, `${v.slope}%`, `${n(v.factor, 3)}.`);
  has('roof-pitch-calculator', 2, `${v.toWall.n} ft from the ridge`, `${v.rafter.n} ft (${v.rafterAlt.n} m)`);
  const a30 = run('roof-pitch-calculator', { mode: 'angle', angle: 30 });
  const a35 = run('roof-pitch-calculator', { unit: 'metric', mode: 'angle', angle: 35, roof: 'gable', span: 8, overhang: 0.5, ridge: 4.5 });
  has('roof-pitch-calculator', 1, `a ${a30.pitch} pitch`, `an ${a35.pitch} pitch with a slope of ${a35.slope}%`);

  // siding
  v = run('siding-calculator', {});
  has('siding-calculator', 0, `leave ${n(v.net.n)} ft²`, `${v.order.n} squares`);
  has('siding-calculator', 1, `add ${v.gableArea.n} ft²`);
  has('siding-calculator', 2, `${n(v.linear.n)} ft of siding`, `${v.pieces} boards 12 ft`, `takes ${run('siding-calculator', { exposure: 'in5' }).pieces} boards`);

  // sod
  v = run('sod-calculator', {});
  has('sod-calculator', 0, `is ${v.area.n} ft²`, `order ${v.order.n} ft²`, `${v.rolls} rolls`);
  has('sod-calculator', 1, `takes ${v.pallets} pallets`, `whole pallets, ${v.fullPallets} here`);
  const eu = run('sod-calculator', { unit: 'metric', areaMode: 'area', area: 50, roll: 'eu1', rollArea: 1, palletArea: 50, wastePct: 5, price: 4, priceBasis: 'roll' });
  has('sod-calculator', 2, `${eu.order.n} m² to order`, `${eu.rolls} rolls`);
  has('sod-calculator', 3, `takes ${run('sod-calculator', { wastePct: 10 }).rolls} rolls instead of ${v.rolls}`);

  // square footage
  v = run('square-footage-calculator', {});
  has('square-footage-calculator', 0, `is ${v.rows[0].ft2} ft²`, `${v.ft2} ft², or ${v.m2} m²`);
  const l = run('square-footage-calculator', { unit: 'm', areas: [{ label: 'r1', shape: 'rect', a: 6, b: 4 }, { label: 'r2', shape: 'rect', a: 3, b: 2.5 }, { label: 'r3', shape: 'cut', a: 1, b: 0.8 }] });
  has('square-footage-calculator', 1, `${l.m2} m², or ${n(l.ft2)} ft²`);
  const c = run('square-footage-calculator', { areas: [{ label: 'r1', shape: 'circle', a: 10 }] });
  const t = run('square-footage-calculator', { areas: [{ label: 'r1', shape: 'tri', a: 10, b: 6 }] });
  has('square-footage-calculator', 2, `${c.ft2} ft²`, `is ${t.ft2} ft²`);

  // tiles
  v = run('tile-calculator', {});
  has('tile-calculator', 0, `is ${v.area} m²`, `${v.exact} tiles`, `buy ${v.tiles} with`);
  has('tile-calculator', 1, `takes ${run('tile-calculator', { wastePct: 15 }).tiles} tiles instead of ${v.tiles}`);
  const ti = run('tile-calculator', { system: 'imperial', length: 10, width: 8, tileL: 12, tileW: 12, wastePct: 10, jointMm: 3, perBox: 10, boxPrice: 24.99 });
  has('tile-calculator', 2, `takes ${ti.tiles} tiles`, `${ti.boxes} boxes`, `cost ${n(ti.cost)}`);

  // wallpaper
  v = run('wallpaper-calculator', {});
  has('wallpaper-calculator', 0, `${v.strips} strips`, `${v.stripLengthM} m`, `gives ${v.stripsPerRoll} strips: ${v.rolls} rolls, or ${v.rollsSpare} with`);
  const plain = run('wallpaper-calculator', { height: 2.7 });
  const rep = run('wallpaper-calculator', { height: 2.7, repeatCm: 64 });
  has('wallpaper-calculator', 1, `${rep.stripLengthM} m`, `gives ${rep.stripsPerRoll} strips instead of ${plain.stripsPerRoll}`, `${rep.rolls} rolls instead of ${plain.rolls}`);
  has('wallpaper-calculator', 2, `takes ${run('wallpaper-calculator', { unit: 'ft', length: 12, width: 14, height: 8, doors: 1, windows: 2, roll: 'us', repeatCm: 53 }).rolls} US double`);

  // bra
  v = run('bra-size-calculator', {});
  has('bra-size-calculator', 0, `${v.diffCm} cm apart`, `EU ${v.eu}`, `${v.uk} in the UK`);
  assert.equal(v.uk, v.us);
  has('bra-size-calculator', 1, `EU ${v.eu} is ${v.fr} in France and ${v.it} in Italy`);
  has('bra-size-calculator', 2, `EU ${v.eu} are ${v.sisters[0].eu} and ${v.sisters[1].eu}`);

  // hat
  v = run('hat-size-calculator', {});
  has('hat-size-calculator', 0, `(${v.inches} in)`, `US ${v.us}.`);
  const h59 = run('hat-size-calculator', { head: 59 });
  has('hat-size-calculator', 1, `US ${v.us} and a UK ${v.uk}`, `US ${h59.us} and a UK ${h59.uk}`);
  has('hat-size-calculator', 3, `from ${v.table[0].cm} to ${v.table[v.table.length - 1].cm} cm`);

  // ring
  v = run('ring-size-converter', {});
  has('ring-size-converter', 0, `about ${v.diameter} mm`, `about ${v.circumference} mm`, `${v.uk} in the UK`, `${v.eu} in the EU`, `${v.it} in Italy`, `${v.jp} in Japan`);
  const d = run('ring-size-converter', { system: 'diameter', size: '17.3' });
  has('ring-size-converter', 1, `US ${d.us}`, `UK ${d.uk} and`, `EU ${d.eu}`);

  // shoes
  v = run('shoe-size-converter', {});
  has('shoe-size-converter', 0, `UK ${v.uk}`, `US men ${v.usM}`, `US women ${v.usW}`, `about ${v.footCm} cm`);
  const f = run('shoe-size-converter', { system: 'footCm', size: 24.5 });
  has('shoe-size-converter', 2, `EU ${f.eu}`, `UK ${f.uk}`, `US men ${f.usM}`, `US women ${f.usW}.`);

  // discount
  v = run('discount-calculator', {});
  has('discount-calculator', 0, `= ${v.final}`, `saving of ${v.saved}`);
  const s = run('discount-calculator', { extraPct: 20 });
  has('discount-calculator', 1, `leaves ${s.afterFirst}`, `leaves ${s.final}`, `${s.effectivePct}%`);

  // percentage
  v = run('percentage-calculator', {});
  has('percentage-calculator', 0, `is ${v.pctOf}.`, `which is ${v.plus}`);
  const up = run('percentage-calculator', { mode: 'change', a: 80, b: 100 });
  const down = run('percentage-calculator', { mode: 'change', a: 100, b: 80 });
  assert.ok(down.change < 0);
  has('percentage-calculator', 1, `rise of ${up.change}%`, `fall of ${-down.change}%`);
  has('percentage-calculator', 2, `is ${run('percentage-calculator', { mode: 'whatPct', a: 12, b: 80 }).isWhat}%`);
  const rise = run('percentage-calculator', { mode: 'add', a: 50, b: 100 }).plus;
  has('percentage-calculator', 3, `is ${rise}`, `minus 50% is ${run('percentage-calculator', { mode: 'subtract', a: 50, b: rise }).minus}`);
}
