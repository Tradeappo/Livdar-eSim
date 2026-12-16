// Engine registry: the fourteen engine groups of the research contract
// (09_CALCULATION_ENGINES), what implements each one in this repository, and
// the functions a tool definition may name.
//
// Groups are not a limit. A function belongs to a group when it shares the
// group's data contract; a new contract (a routing graph, a tax rule set)
// means a new group, not a stretched old one.

import * as geo from './geo.js';
import * as time from './time.js';
import * as money from './money.js';
import * as money2 from './money2.js';
import * as sun from './sun.js';

// status: IMPLEMENTED (engine code and tests in lib/tools-engine),
// EXISTING (implemented before this engine, reused where it is),
// BLOCKED (needs a verified source or rule set that does not exist here).
export const ENGINE_GROUPS = {
  GEO: { status: 'IMPLEMENTED', scope: 'Great-circle distance, bearing, nearest airports; sunrise, sunset and daylight (lib/tools-engine/engines/sun.js)', module: 'lib/tools-engine/engines/geo.js', also: ['lib/atlas/geo.js'], sources: ['ourairports', 'geonames'] },
  DURATION: { status: 'IMPLEMENTED', scope: 'Illustrative air time and walking time from a distance and a speed', module: 'lib/tools-engine/engines/geo.js', sources: [] },
  TIME: { status: 'IMPLEMENTED', scope: 'Time zone conversion with DST, arrival local time, work hours', module: 'lib/tools-engine/engines/time.js', also: ['lib/toolkit/calc/time-zones.js'], sources: ['iana-tz'] },
  CALENDAR: { status: 'IMPLEMENTED', scope: 'Date difference, business days; Schengen and long weekends exist in the Toolkit', module: 'lib/tools-engine/engines/time.js', also: ['lib/toolkit/calc/schengen.js', 'lib/toolkit/calc/long-weekends.js'], sources: [] },
  COMPENSATION: { status: 'IMPLEMENTED', scope: 'Gross pay conversion, raise, overtime (no tax)', module: 'lib/tools-engine/engines/money.js', also: ['lib/atlas/tools/salary.js'], sources: [] },
  HOUSING: { status: 'IMPLEMENTED', scope: 'Rent increase, move-in cash; rent split and rent affordability exist', module: 'lib/tools-engine/engines/money.js', also: ['lib/toolkit/calc/rent-split.js', 'lib/atlas/tools/rent-affordability.js'], sources: [] },
  MOBILITY_COST: { status: 'IMPLEMENTED', scope: 'Fuel economy units, EV against fuel, range, carpool, mileage; fuel and commute exist', module: 'lib/tools-engine/engines/money.js', also: ['lib/toolkit/calc/fuel.js', 'lib/toolkit/calc/commute.js'], sources: [] },
  BUDGET: { status: 'IMPLEMENTED', scope: 'Line-item budgets with reserve, tip split, per diem, electricity; travel and moving budgets exist in the Atlas', module: 'lib/tools-engine/engines/money.js', also: ['lib/atlas/tools/moving-cost.js', 'lib/atlas/tools/relocation-budget.js', 'lib/toolkit/calc/expense-split.js'], sources: [] },
  COMPARE: { status: 'IMPLEMENTED', scope: 'Points value, weighted average, package break-even, user quote comparison; cost of living comparison exists in the Atlas', module: 'lib/tools-engine/engines/money.js', also: ['lib/atlas/tools/cost-of-living.js', 'lib/atlas/tools/country-comparison.js'], sources: [] },
  CLIMATE: { status: 'EXISTING', scope: 'Climate normals by month', module: 'lib/toolkit/calc/weather-finder.js', also: ['lib/atlas/climate.js'], sources: ['climate-normals-verified'] },
  CHECKLIST: { status: 'EXISTING', scope: 'Packing and moving checklists', module: 'lib/toolkit/calc/packing.js', also: ['lib/toolkit/calc/moving-checklist.js'], sources: [] },
  MATCH: { status: 'EXISTING', scope: 'Destination and stay matchers on verified attributes', module: 'lib/atlas/tools/matcher.js', also: ['lib/atlas/tools/stay-matcher.js'], sources: ['cost-of-living-verified', 'climate-normals-verified'] },
  RULES: { status: 'BLOCKED', scope: 'Visa, tax, social security and statutory entitlement rules', module: null, blocker: 'No verified, dated, jurisdiction-scoped rule set is ingested (lib/atlas/sources/registry.js: visa-rules-verified, tax-rules-verified and work-rules-verified are not built). Schengen 90/180 is the one rule implemented, from the European Commission text.', sources: ['visa-rules-verified', 'tax-rules-verified', 'work-rules-verified'] },
  LIVE: { status: 'BLOCKED', scope: 'Live prices, schedules and availability', module: null, blocker: 'Needs a contracted provider; no simulated schedules or prices are allowed.', sources: [] },
};

// Every function a tool definition can name, by engine group.
export const ENGINE_FUNCTIONS = {
  GEO: { placeDistance: geo.placeDistance, nearestAirports: geo.nearestAirports, sunTimes: sun.sunTimes },
  DURATION: { walkingDuration: geo.walkingDuration, drivingTime: money2.drivingTime, hikingTime: sun.hikingTime },
  TIME: { convertTime: time.convertTime, arrivalTime: time.arrivalTime, workHours: time.workHours },
  CALENDAR: { dateDifference: time.dateDifference, businessDays: time.businessDays, dateAdd: time.dateAdd },
  COMPENSATION: { payConversion: money.payConversion, payRaise: money.payRaise, overtimePay: money.overtimePay, freelanceRate: money2.freelanceRate, vesting: money2.vesting, bonusProration: money2.bonusProration, leaveAccrual: money2.leaveAccrual, retirementRunway: money2.retirementRunway, fireTarget: money2.fireTarget },
  HOUSING: { rentIncrease: money.rentIncrease, moveInCash: money.moveInCash, mortgage: money2.mortgage, rentalYield: money2.rentalYield },
  MOBILITY_COST: { fuelEconomy: money.fuelEconomy, evVsFuel: money.evVsFuel, fuelRange: money.fuelRange, carpool: money.carpool, mileage: money.mileage, carCostPerKm: money2.carCostPerKm, carRental: money2.carRental, parkingCost: money2.parkingCost, evCharging: money2.evCharging, evRange: money2.evRange, taxiFare: money2.taxiFare },
  BUDGET: { lineBudget: money.lineBudget, tipSplit: money.tipSplit, perDiem: money.perDiem, electricityCost: money.electricityCost, hotelCost: money2.hotelCost, powerBank: money2.powerBank, bagSize: money2.bagSize },
  COMPARE: { pointsValue: money.pointsValue, weightedAverage: money.weightedAverage, breakEven: money.breakEven, compareQuotes: money.compareQuotes, passBreakEven: money2.passBreakEven, fxMarkup: money2.fxMarkup, transferCompare: money2.transferCompare },
};

export function engineFunction(engineId, fn) {
  const f = ENGINE_FUNCTIONS[engineId]?.[fn];
  if (!f) throw new Error(`no engine function ${engineId}.${fn}`);
  return f;
}
