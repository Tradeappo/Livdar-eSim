// Typical running watts and additional starting watts of household appliances,
// from EWEB (Eugene Water & Electric Board), Generator Sizing Considerations,
// read 27 December 2026 (sources.js ewebGenerator). Each entry is [id, running
// watts, additional starting watts]; the generator tool's starting watts are
// the total, running + additional. Typical figures only: the plate on an
// appliance is more exact.
export const J3H_APPLIANCES = [
  ['led15', 15, 0], ['bulb60', 60, 0], ['bulb75', 75, 0],
  ['microwave625', 625, 0], ['microwave1000', 1000, 0], ['toasterOven', 1200, 0], ['toaster', 850, 0],
  ['fridge', 700, 2200], ['coffee', 1000, 0], ['tv', 400, 0], ['radio', 100, 0],
  ['phone', 20, 0], ['laptop', 60, 0], ['computer', 800, 0],
  ['sump13', 800, 1300], ['sump12', 1050, 2200], ['well13', 1000, 2000],
  ['waterHeater', 4500, 0], ['spaceHeater', 1500, 0], ['furnaceFan', 700, 1400], ['windowAc', 3250, 3950],
];
