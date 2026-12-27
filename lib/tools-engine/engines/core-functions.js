// The engine functions of lib/tools-engine/engines and the converters: the
// shared core every tool page may need, kept apart from the family engines so
// the browser loads a family's engines only on that family's pages
// (lib/tools-engine/engine-client.js). The server, the tests and the quality
// gate use the full registry in ./index.js.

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

export const CORE_ENGINE_FUNCTIONS = {
  GEO: { airportInfo: plan2.airportInfo, placeDistance: geo.placeDistance, nearestAirports: geo.nearestAirports, sunTimes: sun.sunTimes, flightEmissions: geo.flightEmissions, prayerTimes: b13.prayerTimes, goldenHour: b13.goldenHour },
  DURATION: { walkingDuration: geo.walkingDuration, drivingTime: money2.drivingTime, hikingTime: sun.hikingTime, dayPlan: plan.dayPlan, roadTripPlan: plan2.roadTripPlan },
  TIME: { dstChanges: b15.dstChanges, convertTime: time.convertTime, arrivalTime: time.arrivalTime, workHours: time.workHours, leaveBy: plan.leaveBy, layover: plan.layover, journeyTime: plan2.journeyTime },
  CALENDAR: { dateDifference: time.dateDifference, businessDays: time.businessDays, dateAdd: time.dateAdd, daysAbroad: plan.daysAbroad, paymentPlan: plan.paymentPlan, overlapCheck: plan2.overlapCheck },
  COMPENSATION: { payConversion: money.payConversion, payRaise: money.payRaise, overtimePay: money.overtimePay, freelanceRate: money2.freelanceRate, vesting: money2.vesting, bonusProration: money2.bonusProration, leaveAccrual: money2.leaveAccrual, retirementRunway: money2.retirementRunway, fireTarget: money2.fireTarget, inflation: plan.inflation, jobOffers: plan.jobOffers, contractorVsEmployee: plan.contractorVsEmployee, meetingCost: b16.meetingCost },
  HOUSING: { rentIncrease: money.rentIncrease, moveInCash: money.moveInCash, mortgage: money2.mortgage, rentalYield: money2.rentalYield, movingVolume: plan.movingVolume, rentVsBuy: plan.rentVsBuy, incomeSplit: plan2.incomeSplit },
  MOBILITY_COST: { fuelEconomy: money.fuelEconomy, evVsFuel: money.evVsFuel, fuelRange: money.fuelRange, carpool: money.carpool, mileage: money.mileage, carCostPerKm: money2.carCostPerKm, carRental: money2.carRental, parkingCost: money2.parkingCost, evCharging: money2.evCharging, evRange: money2.evRange, taxiFare: money2.taxiFare, bikeSavings: plan2.bikeSavings, commuteTimeValue: b16.commuteTimeValue, evTripCost: b16.evTripCost },
  BUDGET: { lineBudget: money.lineBudget, tipSplit: money.tipSplit, perDiem: money.perDiem, electricityCost: money.electricityCost, hotelCost: money2.hotelCost, powerBank: money2.powerBank, bagSize: money2.bagSize, presetBudget: plan.presetBudget, roadTripBudget: plan.roadTripBudget, savingsGoal: plan.savingsGoal, budgetPace: plan.budgetPace, heatingCost: plan.heatingCost, petCrate: plan.petCrate, packWeight: plan.packWeight, dataUsage: plan.dataUsage, vatRefund: plan2.vatRefund, expenseReport: plan2.expenseReport },
  COMPARE: { pointsValue: money.pointsValue, weightedAverage: money.weightedAverage, breakEven: money.breakEven, compareQuotes: money.compareQuotes, passBreakEven: money2.passBreakEven, fxMarkup: money2.fxMarkup, transferCompare: money2.transferCompare, generalizedCost: plan.generalizedCost, stayCompare: plan.stayCompare, refundableBreakEven: plan.refundableBreakEven, decisionMatrix: plan.decisionMatrix },
  RULES_CITED: { flightCompensation: plan2.flightCompensation, passportValidity: plan2.passportValidity, dutyFree: plan2.dutyFree, cashDeclaration: plan2.cashDeclaration, baggageClaim: plan2.baggageClaim },
  COUNTRY_FACTS: { drivingSide: country.drivingSide, travelAdapter: country.travelAdapter },
  WEATHER_INDEX: { feelsLike: weather.feelsLike, dewPoint: b11.dewPoint },
  UNITS: { ...convertFunctions(CONVERT_SPECS), cmFeet: b11.cmFeet, inchesMm: b11.inchesMm, feetInchesPair: b11.feetInchesPair, metresYards: b11.metresYards, gramsPounds: b11.gramsPounds, kmhKnots: b11.kmhKnots, knotsMph: b11.knotsMph, kgStone: b11.kgStone, mlOunces: b11.mlOunces, ouncesCups: b11.ouncesCups, tbspMl: b11.tbspMl, feetMiles: b11.feetMiles, feetYards: b11.feetYards, inchesMetres: b11.inchesMetres, metresMiles: b11.metresMiles, hectaresSquareMetres: b11.hectaresSquareMetres, milesYards: b11.milesYards, litresQuarts: b11.litresQuarts, timeUnits: b11.timeUnits, litresOunces: b11.litresOunces, poundsOunces: b11.poundsOunces, gallonsPounds: b16.gallonsPounds, mgMcg: b17.mgMcg, floorArea: area.floorArea, temperatureConvert: units.temperatureConvert, distanceConvert: units.distanceConvert, lengthConvert: units.lengthConvert, massConvert: units.massConvert, volumeConvert: units.volumeConvert, speedConvert: units.speedConvert, pressureConvert: units.pressureConvert },
  EVERYDAY: { percentage: everyday.percentage, weekNumber: everyday.weekNumber, japaneseEra: everyday.japaneseEra, age: everyday.age, loanSchedule: everyday.loanSchedule, compoundInterest: everyday.compoundInterest, salesTax: everyday.salesTax, moonPhase: everyday.moonPhase, circle: everyday.circle, cylinder: everyday.cylinder, romanNumerals: everyday.romanNumerals, fractions: everyday.fractions, numberBase: everyday.numberBase, discount: everyday.discount, shoeSize: everyday.shoeSize, proratedRent: everyday.proratedRent, sleepCycles: everyday.sleepCycles, braSize: everyday.braSize, roi: everyday.roi, debtPayoff: everyday.debtPayoff, timeCalc: everyday.timeCalc, clock24: everyday.clock24, runPace: everyday.runPace, homeAffordability: everyday.homeAffordability, unitPrice: b11.unitPrice, simpleInterest: b11.simpleInterest, marginMarkup: b11.marginMarkup, tiles: b11.tiles, speedDistanceTime: b11.speedDistanceTime, yearLength: b11.yearLength, gradePoints: b11.gradePoints, aprApy: b11.aprApy, ringSize: b12.ringSize, cookingConvert: b12.cookingConvert, hijriDate: b12.hijriDate, lunarCalendar: b12.lunarCalendar, chineseZodiac: b12.chineseZodiac, netWorth: b12.netWorth, paintNeeded: b12.paintNeeded, wallpaperRolls: b12.wallpaperRolls, hatSize: b12.hatSize, rmd: b12.rmd, retirementAge: b12.retirementAge, petAge: b12.petAge, holidayEntitlement: b13.holidayEntitlement, decimalHours: b13.decimalHours, partTimeSalary: b13.partTimeSalary, stepsToMiles: b13.stepsToMiles, gloveSize: b13.gloveSize, creditCardInterest: b13.creditCardInterest , kidsClothingSize: b14.kidsClothingSize, emergencyFund: b14.emergencyFund, floorArea: b15.floorArea, languageHours: b16.languageHours, internationalGrade: b17.internationalGrade, schoolYear: b17.schoolYear, tesouroDireto: b17.tesouroDireto, poupanca: b17.poupanca, latePaymentInterest: b18.latePaymentInterest, stampDuty: b18.stampDuty, takeHomePay: b18.takeHomePay },
  CHECKLIST_GEN: { emergencyCard: plan2.emergencyCard, checklist: plan2.checklist },
};
