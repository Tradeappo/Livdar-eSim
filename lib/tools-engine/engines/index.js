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
import * as plan from './plan.js';
import * as plan2 from './plan2.js';
import * as country from './country.js';
import * as units from './units.js';
import * as weather from './weather.js';
import * as area from './area.js';
import * as everyday from './everyday.js';
import * as b11 from './batch11.js';
import * as b12 from './batch12.js';
import * as b13 from './batch13.js';
import * as b14 from './batch14.js';
import * as b15 from './batch15.js';
import * as b16 from './batch16.js';
import * as b17 from './batch17.js';
import * as b18 from './batch18.js';
import { convertFunctions } from '../families/convert.js';
import { CONVERT_SPECS } from '../families/convert-specs/index.js';
import { FAMILY_ENGINES } from '../families/engines.js';

// status: IMPLEMENTED (engine code and tests in lib/tools-engine),
// EXISTING (implemented before this engine, reused where it is),
// BLOCKED (needs a verified source or rule set that does not exist here).
export const ENGINE_GROUPS = {
  GEO: { status: 'IMPLEMENTED', scope: 'Great-circle distance, bearing, nearest airports; sunrise, sunset and daylight (lib/tools-engine/engines/sun.js); prayer times and golden hour (lib/tools-engine/engines/batch13.js)', module: 'lib/tools-engine/engines/geo.js', also: ['lib/atlas/geo.js'], sources: ['ourairports', 'geonames'] },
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
  RULES_CITED: { status: 'IMPLEMENTED', scope: 'A small set of travel rules taken from one cited official text each: EU261/UK261 compensation amounts, Schengen passport validity, EU duty-free allowances, cash declaration thresholds, Montreal Convention baggage deadlines. Tools using them are riskClass regulated and stay HOLD until a domain review.', module: 'lib/tools-engine/engines/plan2.js', sources: ['eu261', 'schengenCode', 'euAllowances', 'cashRules', 'montreal1999'] },
  CHECKLIST_GEN: { status: 'IMPLEMENTED', scope: 'Declarative checklists filtered by the reader\'s answers, and cards built from the reader\'s own entries (kept in the page)', module: 'lib/tools-engine/engines/plan2.js', sources: [] },
  RULES: { status: 'BLOCKED', scope: 'Visa, tax, social security and statutory entitlement rules', module: null, blocker: 'No verified, dated, jurisdiction-scoped rule set is ingested (lib/atlas/sources/registry.js: visa-rules-verified, tax-rules-verified and work-rules-verified are not built). Schengen 90/180 is the one rule implemented, from the European Commission text.', sources: ['visa-rules-verified', 'tax-rules-verified', 'work-rules-verified'] },
  COUNTRY_FACTS: { status: 'IMPLEMENTED', scope: 'Driving side, plug types and mains voltage per country (Wikidata snapshot, CC0); tools stay HOLD until DATA_REVIEW is cleared', module: 'lib/tools-engine/engines/country.js', also: ['lib/tools-engine/data/countries.js'], sources: ['wikidata'] },
  EVERYDAY: { status: 'IMPLEMENTED', scope: 'Everyday arithmetic and calendars: percentages, ISO and US week numbers, Japanese era years, exact age, loan amortization, compound interest, sales tax and VAT, Moon phases (Meeus), discounts, shoe sizes, prorated rent, sleep cycles, unit prices, simple interest, margin and markup, tiles, speed and travel time, year length, German grade points, APR and APY, ring and hat sizes, kitchen measures, Hijri and lunar calendars, the Chinese zodiac, paint and wallpaper, net worth, US RMDs, statutory retirement ages, pet ages, and generic geometry and number conversions', module: 'lib/tools-engine/engines/everyday.js', sources: [] },
  UNITS: { status: 'IMPLEMENTED', scope: 'Metric and US or imperial conversions: temperature, distance, length and height, weight, volume, speed and tyre pressure, with exact factors', module: 'lib/tools-engine/engines/units.js', sources: ['nistUnits'] },
  WEATHER_INDEX: { status: 'IMPLEMENTED', scope: 'Feels-like temperature: NWS heat index, NWS wind chill and the Magnus dew point and relative humidity, from conditions the reader enters (no forecast)', module: 'lib/tools-engine/engines/weather.js', sources: ['nwsHeatIndex', 'nwsWindChill'] },
  LIVE: { status: 'BLOCKED', scope: 'Live prices, schedules and availability', module: null, blocker: 'Needs a contracted provider; no simulated schedules or prices are allowed.', sources: [] },
};

// Every function a tool definition can name, by engine group.
export const ENGINE_FUNCTIONS = {
  GEO: { airportInfo: plan2.airportInfo, placeDistance: geo.placeDistance, nearestAirports: geo.nearestAirports, sunTimes: sun.sunTimes, flightEmissions: geo.flightEmissions, prayerTimes: b13.prayerTimes, goldenHour: b13.goldenHour },
  DURATION: { walkingDuration: geo.walkingDuration, drivingTime: money2.drivingTime, hikingTime: sun.hikingTime, dayPlan: plan.dayPlan, roadTripPlan: plan2.roadTripPlan },
  TIME: { dstChanges: b15.dstChanges, convertTime: time.convertTime, arrivalTime: time.arrivalTime, workHours: time.workHours, leaveBy: plan.leaveBy, layover: plan.layover, journeyTime: plan2.journeyTime },
  CALENDAR: { dateDifference: time.dateDifference, businessDays: time.businessDays, dateAdd: time.dateAdd, daysAbroad: plan.daysAbroad, paymentPlan: plan.paymentPlan, overlapCheck: plan2.overlapCheck },
  COMPENSATION: { payConversion: money.payConversion, payRaise: money.payRaise, overtimePay: money.overtimePay, freelanceRate: money2.freelanceRate, vesting: money2.vesting, bonusProration: money2.bonusProration, leaveAccrual: money2.leaveAccrual, retirementRunway: money2.retirementRunway, fireTarget: money2.fireTarget, inflation: plan.inflation, jobOffers: plan.jobOffers, contractorVsEmployee: plan.contractorVsEmployee, meetingCost: b16.meetingCost },
  HOUSING: { rentIncrease: money.rentIncrease, moveInCash: money.moveInCash, mortgage: money2.mortgage, rentalYield: money2.rentalYield, movingVolume: plan.movingVolume, rentVsBuy: plan.rentVsBuy, incomeSplit: plan2.incomeSplit },
  MOBILITY_COST: { fuelEconomy: money.fuelEconomy, evVsFuel: money.evVsFuel, fuelRange: money.fuelRange, carpool: money.carpool, mileage: money.mileage, carCostPerKm: money2.carCostPerKm, carRental: money2.carRental, parkingCost: money2.parkingCost, evCharging: money2.evCharging, evRange: money2.evRange, taxiFare: money2.taxiFare, bikeSavings: plan2.bikeSavings, commuteTimeValue: b16.commuteTimeValue, evTripCost: b16.evTripCost },
  BUDGET: { lineBudget: money.lineBudget, tipSplit: money.tipSplit, perDiem: money.perDiem, electricityCost: money.electricityCost, hotelCost: money2.hotelCost, powerBank: money2.powerBank, bagSize: money2.bagSize, presetBudget: plan.presetBudget, savingsGoal: plan.savingsGoal, budgetPace: plan.budgetPace, heatingCost: plan.heatingCost, petCrate: plan.petCrate, packWeight: plan.packWeight, dataUsage: plan.dataUsage, vatRefund: plan2.vatRefund, expenseReport: plan2.expenseReport },
  COMPARE: { pointsValue: money.pointsValue, weightedAverage: money.weightedAverage, breakEven: money.breakEven, compareQuotes: money.compareQuotes, passBreakEven: money2.passBreakEven, fxMarkup: money2.fxMarkup, transferCompare: money2.transferCompare, generalizedCost: plan.generalizedCost, stayCompare: plan.stayCompare, refundableBreakEven: plan.refundableBreakEven, decisionMatrix: plan.decisionMatrix },
  RULES_CITED: { flightCompensation: plan2.flightCompensation, passportValidity: plan2.passportValidity, dutyFree: plan2.dutyFree, cashDeclaration: plan2.cashDeclaration, baggageClaim: plan2.baggageClaim },
  COUNTRY_FACTS: { drivingSide: country.drivingSide, travelAdapter: country.travelAdapter },
  WEATHER_INDEX: { feelsLike: weather.feelsLike, dewPoint: b11.dewPoint },
  UNITS: { ...convertFunctions(CONVERT_SPECS), cmFeet: b11.cmFeet, inchesMm: b11.inchesMm, feetInchesPair: b11.feetInchesPair, metresYards: b11.metresYards, gramsPounds: b11.gramsPounds, kmhKnots: b11.kmhKnots, knotsMph: b11.knotsMph, kgStone: b11.kgStone, mlOunces: b11.mlOunces, ouncesCups: b11.ouncesCups, tbspMl: b11.tbspMl, feetMiles: b11.feetMiles, feetYards: b11.feetYards, inchesMetres: b11.inchesMetres, metresMiles: b11.metresMiles, hectaresSquareMetres: b11.hectaresSquareMetres, milesYards: b11.milesYards, litresQuarts: b11.litresQuarts, timeUnits: b11.timeUnits, litresOunces: b11.litresOunces, poundsOunces: b11.poundsOunces, gallonsPounds: b16.gallonsPounds, mgMcg: b17.mgMcg, floorArea: area.floorArea, temperatureConvert: units.temperatureConvert, distanceConvert: units.distanceConvert, lengthConvert: units.lengthConvert, massConvert: units.massConvert, volumeConvert: units.volumeConvert, speedConvert: units.speedConvert, pressureConvert: units.pressureConvert },
  EVERYDAY: { percentage: everyday.percentage, weekNumber: everyday.weekNumber, japaneseEra: everyday.japaneseEra, age: everyday.age, loanSchedule: everyday.loanSchedule, compoundInterest: everyday.compoundInterest, salesTax: everyday.salesTax, moonPhase: everyday.moonPhase, circle: everyday.circle, cylinder: everyday.cylinder, romanNumerals: everyday.romanNumerals, fractions: everyday.fractions, numberBase: everyday.numberBase, discount: everyday.discount, shoeSize: everyday.shoeSize, proratedRent: everyday.proratedRent, sleepCycles: everyday.sleepCycles, braSize: everyday.braSize, roi: everyday.roi, debtPayoff: everyday.debtPayoff, timeCalc: everyday.timeCalc, clock24: everyday.clock24, runPace: everyday.runPace, homeAffordability: everyday.homeAffordability, unitPrice: b11.unitPrice, simpleInterest: b11.simpleInterest, marginMarkup: b11.marginMarkup, tiles: b11.tiles, speedDistanceTime: b11.speedDistanceTime, yearLength: b11.yearLength, gradePoints: b11.gradePoints, aprApy: b11.aprApy, ringSize: b12.ringSize, cookingConvert: b12.cookingConvert, hijriDate: b12.hijriDate, lunarCalendar: b12.lunarCalendar, chineseZodiac: b12.chineseZodiac, netWorth: b12.netWorth, paintNeeded: b12.paintNeeded, wallpaperRolls: b12.wallpaperRolls, hatSize: b12.hatSize, rmd: b12.rmd, retirementAge: b12.retirementAge, petAge: b12.petAge, holidayEntitlement: b13.holidayEntitlement, decimalHours: b13.decimalHours, partTimeSalary: b13.partTimeSalary, stepsToMiles: b13.stepsToMiles, gloveSize: b13.gloveSize, creditCardInterest: b13.creditCardInterest , kidsClothingSize: b14.kidsClothingSize, emergencyFund: b14.emergencyFund, floorArea: b15.floorArea, languageHours: b16.languageHours, internationalGrade: b17.internationalGrade, schoolYear: b17.schoolYear, tesouroDireto: b17.tesouroDireto, poupanca: b17.poupanca, latePaymentInterest: b18.latePaymentInterest, stampDuty: b18.stampDuty, takeHomePay: b18.takeHomePay },
  CHECKLIST_GEN: { emergencyCard: plan2.emergencyCard, checklist: plan2.checklist },
};

// Family engine functions join their group; a name may not shadow an existing one.
for (const [group, fns] of Object.entries(FAMILY_ENGINES)) {
  ENGINE_FUNCTIONS[group] = ENGINE_FUNCTIONS[group] || {};
  for (const name of Object.keys(fns)) if (ENGINE_FUNCTIONS[group][name]) throw new Error(`family engine function ${group}.${name} already exists`);
  Object.assign(ENGINE_FUNCTIONS[group], fns);
}

export function engineFunction(engineId, fn) {
  const f = ENGINE_FUNCTIONS[engineId]?.[fn];
  if (!f) throw new Error(`no engine function ${engineId}.${fn}`);
  return f;
}
