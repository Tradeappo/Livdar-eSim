// Commute cost and time over a year.
//
// One option is a way of getting to work: a car, public transport, a bike or
// walking. The calculator compares two options side by side, which is the
// question people actually have when they choose where to live: the cheaper
// flat with the longer commute, or the dearer one close to work.
//
//   commuting days per year = days per week x working weeks per year
//   car cost per day  = round trip km x L/100 km / 100 x fuel price + parking + tolls
//   transit cost      = a monthly pass x 12, or a fare per journey x 2 x days
//   time per year     = one-way minutes x 2 x days
//   value of time     = hours per year x the reader's own hourly value (optional)
//
// Car running costs other than fuel (wear, insurance, depreciation) are not
// guessed: the reader can add a cost per km if they know theirs.

export const DEFAULT_WEEKS = 46;

export function commuteOption(o) {
  const days = o.daysPerWeek * o.weeksPerYear;
  const roundKm = o.oneWayKm * 2;
  let perDay = 0;
  let fixedYear = 0;
  if (o.mode === 'car') {
    perDay = (roundKm * (o.consumption || 0)) / 100 * (o.fuelPrice || 0) + (o.parkingPerDay || 0) + (o.tollsPerDay || 0) + roundKm * (o.otherPerKm || 0);
  } else if (o.mode === 'transit') {
    if (o.passPerMonth > 0) fixedYear = o.passPerMonth * 12;
    else perDay = (o.farePerTrip || 0) * 2;
  } else if (o.mode === 'bike') {
    fixedYear = o.bikePerYear || 0;
  }
  const yearCost = perDay * days + fixedYear;
  const hours = (o.oneWayMinutes * 2 * days) / 60;
  const timeValue = o.hourlyValue > 0 ? hours * o.hourlyValue : 0;
  return {
    days,
    yearKm: roundKm * days,
    yearCost,
    monthCost: yearCost / 12,
    perTrip: days > 0 ? yearCost / (days * 2) : 0,
    hours,
    workdaysEquivalent: hours / 8,
    timeValue,
    totalWithTime: yearCost + timeValue,
  };
}

export function compare(a, b) {
  const A = commuteOption(a);
  const B = commuteOption(b);
  return {
    a: A,
    b: B,
    costDifference: B.yearCost - A.yearCost,
    hoursDifference: B.hours - A.hours,
    totalDifference: B.totalWithTime - A.totalWithTime,
  };
}
