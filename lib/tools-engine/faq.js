// Questions and answers shown on an engine tool page, in a visible
// "Questions" fold, and given to search engines as FAQPage data.
//
// Server side only: the page renders them, the client bundle never loads this
// file. Every answer restates something the tool page already establishes (its
// method, limits, sources or a worked example) in the words a reader would
// search with; nothing here is a figure the tool cannot back. A tool without
// an entry shows no Questions fold and no FAQPage node.
//
// English entries are keyed by the English slug. A localized page shows only
// the questions of its own language (FAQ_L10N[lang][enSlug]); it never falls
// back to English.

import { FAQ_L10N } from './faq-l10n.js';

export { FAQ_L10N };

export const ENGINE_FAQ = {
  'nearest-airport-finder': [
    { q: 'Is the nearest airport always the best one to fly from?', a: 'No. The tool ranks airports by straight-line distance only. Road and rail links to the airport, the routes it serves and the ticket prices often matter more, so compare two or three of the closest airports before you book.' },
    { q: 'Does it find airports in a neighbouring country?', a: 'Yes. Every airport in the list is checked, whatever its country, so for a city near a border the closest airport can be across the border.' },
    { q: 'Which airports are included?', a: 'Airports from the OurAirports dataset that have scheduled service, an IATA code and a large or medium size: 3,244 airports. Small airfields, heliports and military bases are left out.' },
    { q: 'Is my location sent anywhere?', a: 'No. If you choose to use your location, it is used in this browser only, to measure the distances, and it is not sent anywhere.' },
  ],
  'baggage-size-calculator': [
    { q: 'How do I measure the linear size of a bag?', a: 'Measure the length, the width and the height with the wheels and handles included, then add the three numbers. A bag of 55 x 40 x 20 cm has a linear size of 115 cm.' },
    { q: 'Is 158 cm the limit on every airline?', a: 'No. 158 cm (62 inches) linear is a common cap for checked bags, but each airline sets its own, and it can depend on the fare and the route. Enter your airline’s figure in the tool.' },
    { q: 'Why can a cabin bag fail the box check when its total size is small?', a: 'The box check compares side by side: the bag’s longest side with the box’s longest side, then the middle sides, then the shortest. A bag can be small in total and still too long on one side to fit the sizer.' },
    { q: 'Does the calculator check weight?', a: 'No. It checks size only. Weight limits for cabin and checked bags are set by the airline and are not part of this calculator.' },
  ],
  'feels-like-temperature-calculator': [
    { q: 'What is the difference between the heat index and the temperature?', a: 'The temperature is what a thermometer reads in the shade. The heat index adds the effect of humidity, which slows the cooling of sweat, so humid air feels hotter: 32 °C at 60% humidity feels like about 37 °C.' },
    { q: 'When does wind chill apply?', a: 'The NWS wind chill formula is defined for air at or below 10 °C (50 °F) and wind of at least 4.8 km/h (3 mph). Outside that range the tool does not apply it, and in mild air it feels about like the air temperature.' },
    { q: 'What does the dew point tell me?', a: 'The dew point is the temperature at which the air would be saturated. It shows how much moisture the air holds whatever the temperature: from about 21 °C (70 °F) most people find the air oppressive.' },
    { q: 'Is this a weather forecast?', a: 'No. The tool applies published formulas to the temperature, humidity and wind you enter, for example from a forecast for your destination. It does not fetch weather data and it is not a health or safety assessment.' },
  ],
  'square-feet-to-square-meters': [
    { q: 'How many square feet are in a square metre?', a: 'One square metre is about 10.764 square feet, because a foot is exactly 0.3048 m and a square foot is exactly 0.09290304 m². A 100 m² flat is 1,076.39 sq ft.' },
    { q: 'What is a tsubo or a pyeong?', a: 'Both are the traditional floor area unit of Japan and Korea: the square of one ken, about 3.3058 m². Listings in Japan and Korea often still give the size in tsubo or pyeong next to square metres.' },
    { q: 'How is the price per square metre worked out?', a: 'It divides the rent or price you enter by the floor area in square metres; the same for square feet and tsubo. It uses only your figure and does not show a market price.' },
  ],
  'taxi-fare-calculator': [
    { q: 'How is a taxi fare calculated?', a: 'A meter adds the flag fall, a price per kilometre and, in slow traffic, a price per minute. A night or airport surcharge is added as a percentage, and the fare is never below the minimum fare. The tool applies those steps to the tariff you enter.' },
    { q: 'Where do I find the local taxi tariff?', a: 'It is usually shown inside the taxi or published by the city or its taxi authority. The tool does not know local tariffs, so enter the figures that apply where you travel.' },
    { q: 'Why can the real fare differ from the estimate?', a: 'Real meters switch between charging by distance and charging by time as the speed changes, and the route driven can be longer than planned. Fixed airport fares and ride hailing apps price a trip differently, so treat the result as an estimate.' },
    { q: 'Is the tip included in the fare?', a: 'Only when you enter a tip percentage under More options. The tip is worked out on the fare after the surcharge and the minimum fare, and it is shown on its own line next to the total.' },
  ],
  'travel-adapter-checker': [
    { q: 'Does a travel adapter change the voltage?', a: 'No. An adapter only changes the shape of the plug. Check the input range printed on your charger: most phone and laptop chargers accept 100 to 240 V, while a device rated for one voltage only needs a converter where the mains voltage differs.' },
    { q: 'Where does a Europlug fit?', a: 'A Europlug (type C) fits type C, E, F, H, J, K, L and N sockets, so it works in most of continental Europe. It does not fit the type G sockets of the UK, Ireland and Malta, or the type A and B sockets of the US and Japan.' },
    { q: 'Where do the plug types and voltages come from?', a: 'From the current Wikidata statements on plug type and mains voltage for each country. Hotels may have other sockets, and for a few countries a second, older voltage is listed while it is checked against the national standard.' },
  ],
  'when-to-leave-for-the-airport-calculator': [
    { q: 'How early should I get to the airport?', a: 'Airlines commonly advise about 2 hours before an international flight and 1 to 1.5 hours before a short domestic one. Your airline’s check-in and bag drop deadlines come first, so enter the time they give.' },
    { q: 'How is the time to leave worked out?', a: 'The tool takes the departure time and subtracts the time you want at the airport, the journey there and a buffer for traffic and parking, all on the local clock. With 120, 45 and 20 minutes, a 10:00 flight means leaving at 06:55.' },
    { q: 'Does it check live traffic or timetables?', a: 'No. The journey time and the buffer are the figures you enter. Use a map or a timetable for the journey, and allow a larger buffer at rush hour or when you park far from the terminal.' },
  ],
  'flight-distance-calculator': [
    { q: 'How far is a flight from New York JFK to London Heathrow?', a: 'About 5,540 km, or 3,442 miles, as the great-circle distance between the two airports. The route actually flown is longer, because aircraft follow airways and avoid restricted airspace.' },
    { q: 'What is a great-circle distance?', a: 'It is the shortest path between two points over the surface of the Earth. The tool works it out with the Haversine formula on a sphere with the mean Earth radius of 6371.0088 km.' },
    { q: 'How is the time in the air estimated?', a: 'The distance is divided by an average speed, 800 km/h by default, and a fixed 30 minutes is added for taxi, climb and approach. For New York to London that gives about 7 hours 25 minutes; winds, stops and the aircraft type are ignored.' },
    { q: 'Can I measure from a city instead of an airport?', a: 'Yes. Cities with at least 150,000 people are in the list, measured from their GeoNames city centre; airports use their OurAirports coordinates.' },
  ],
  'flight-arrival-time-calculator': [
    { q: 'How do I work out the local arrival time of a flight?', a: 'Convert the departure time to UTC, add the flight duration, then convert the result to the time zone of the arrival airport. The tool does all three steps, with daylight saving time applied for that date in both places.' },
    { q: 'Why can I land before I took off?', a: 'Flying west, the clock at the destination can be behind the clock at the start by more than the flight takes, so the local arrival time is earlier than the local departure time. Flying east, a short flight can land the next day.' },
    { q: 'Does the tool look up my flight number?', a: 'No. The flight duration is the one you enter; nothing is looked up for a flight number. Use the duration on your booking or in the airline schedule.' },
  ],
  'days-between-dates-calculator': [
    { q: 'How many days are there between two dates?', a: 'Subtract the start date from the end date. From 1 March to 31 March is 30 days; counting both the first and the last day, as for a trip or a stay, it is 31.' },
    { q: 'Should I count the start and the end date?', a: 'It depends on what you count. A difference between dates leaves one of them out; a stay, a trip or a rental usually counts both. Tick Count the end date too to add the last day.' },
    { q: 'Does daylight saving time change the count?', a: 'No. The tool counts calendar days, not hours, so a change of the clocks or a time zone never adds or removes a day.' },
  ],
  'business-days-calculator': [
    { q: 'How many business days are in a month?', a: 'Count the weekdays and remove the public holidays that fall on them. January 2027 has 21 weekdays; where 1 January is a public holiday, 20 business days remain.' },
    { q: 'Are public holidays removed automatically?', a: 'No. Public holidays differ by country and region, so you add the dates that apply. A holiday that falls on a weekend day is counted once, as a weekend day.' },
    { q: 'Can the weekend be Friday and Saturday?', a: 'Yes. You choose the weekend: most countries rest on Saturday and Sunday, while several in the Middle East rest on Friday and Saturday. The start and the end date are both included in the count.' },
  ],
  'tip-calculator': [
    { q: 'How do I calculate a tip?', a: 'Multiply the bill by the tip percentage and divide by 100. A 15% tip on a bill of 80 is 12, so the total is 92; split between four people, each pays 23.' },
    { q: 'How much should I tip abroad?', a: 'It depends on the country and the place: customs differ widely, and in many countries service is already included in the bill. Check the bill and local custom, then enter the percentage that applies; the tool does not assume one.' },
    { q: 'What does rounding up do?', a: 'It rounds each person’s share up to a whole unit of the currency, so nobody pays in coins. The extra collected goes to the tip, and the tool shows the total actually collected.' },
  ],
  'walking-time-calculator': [
    { q: 'How long does it take to walk 5 km?', a: 'About an hour at 5 km/h, a common steady pace for adults on flat ground. At that pace one kilometre takes 12 minutes and one mile about 19 minutes.' },
    { q: 'What walking pace should I use?', a: '5 km/h is the default and a common steady pace on flat ground. Enter your own pace under More options if you walk faster or slower, or for a walk with children or luggage.' },
    { q: 'Why does a map show a longer time?', a: 'The tool divides a distance by a pace and adds nothing for hills, crossings, stops or crowds. A map measures the distance along streets and may allow for some of these, so use its distance for a route between two addresses.' },
  ],
  'fuel-range-calculator': [
    { q: 'How far can I drive on a tank?', a: 'Divide the usable fuel by the consumption. With 35 litres usable at 6.5 L/100 km, the range is about 538 km; the tool keeps the reserve you set out of the fuel it counts.' },
    { q: 'How do I convert mpg to litres per 100 km?', a: 'Divide 235.21 by US miles per gallon: 30 mpg is about 7.84 L/100 km. The tool converts km/L, US mpg and UK mpg for you, with a US gallon of 3.785411784 litres and a UK gallon of 4.54609 litres.' },
    { q: 'Why is my real range shorter?', a: 'Consumption rises with speed, cold, hills and load, so the figure on the road is often higher than the one you enter. Keep a reserve and refuel before it runs out.' },
  ],
  'driving-side-by-country': [
    { q: 'Which countries drive on the left?', a: 'In the Wikidata snapshot the tool uses, 79 of the 249 countries and territories drive on the left, among them the United Kingdom, Ireland, Japan, India, Australia, South Africa and Indonesia. About a third of the world’s population drives on the left.' },
    { q: 'Where is the steering wheel in a left driving country?', a: 'Usually on the right, the side nearest the middle of the road. A rental car in a country that drives on the left will normally have the steering wheel on the right.' },
    { q: 'Does the tool cover rules for foreign drivers?', a: 'No. It gives the side of the road only. Licence, permit and rental rules for foreign drivers are set by each country and rental company; check them before you drive.' },
  ],
  'power-bank-wh-calculator': [
    { q: 'How many watt hours is a 20,000 mAh power bank?', a: 'About 74 Wh at the usual cell voltage of 3.7 V: 20,000 mAh times 3.7 V divided by 1,000. That is under the 100 Wh limit for cabin baggage in the IATA guidance for passengers.' },
    { q: 'Can I take a power bank on a plane?', a: 'In cabin baggage, yes, up to 100 Wh under the IATA guidance, and between 100 and 160 Wh with the airline’s approval. Above 160 Wh it is not allowed, and spare batteries never go in checked bags.' },
    { q: 'Which figure counts if the bank prints its Wh rating?', a: 'The printed watt hour rating counts. Use the tool when only mAh and volts are printed, and check your airline, which can be stricter, for example on the number of spares.' },
  ],
  'rent-increase-calculator': [
    { q: 'How do I calculate a rent increase?', a: 'Multiply the rent by one plus the percentage divided by 100. A 4% increase on 1,200 a month is 48 more a month, or 576 more a year.' },
    { q: 'What percentage is my rent increase?', a: 'Divide the new rent by the current rent, subtract one and multiply by 100. A new rent of 1,260 on 1,200 is a 5% increase; choose the new rent mode to enter it directly.' },
    { q: 'Does the tool say whether an increase is legal?', a: 'No. Whether an increase is allowed, and by how much, depends on your lease and the local rent law. The tool does the arithmetic only.' },
  ],
  'ev-vs-petrol-cost-calculator': [
    { q: 'Is an electric car cheaper to run than a petrol car?', a: 'Per trip it depends on the electricity tariff and the pump price you enter. With the defaults, 300 km cost about 17.00 in electricity at 0.30 per kWh and about 34.13 in petrol at 1.75 per litre, before any other cost.' },
    { q: 'Why does the tool add a charging loss?', a: 'Some energy is lost while charging, so the grid supplies more than the battery receives. The default allowance is 10%, which you can change under More options.' },
    { q: 'What costs are left out?', a: 'Only energy and fuel are compared. Purchase price, insurance, maintenance, tolls and parking are not included, and home and public charging can differ several times over.' },
  ],
  'time-zone-converter': [
    { q: 'Does the converter allow for daylight saving time?', a: 'Yes. The offsets come from the IANA Time Zone Database for the exact date you enter, so the same two places can be a different number of hours apart in different months: 9:00 in New York is 23:00 in Tokyo on 15 January 2027 and 22:00 on 15 March 2027.' },
    { q: 'What happens when the clocks go back and a time happens twice?', a: 'The tool says the time is repeated and uses the first one; you can choose the second under More options. In New York, 01:30 on 7 November 2027 happens twice, and it is 14:30 or 15:30 in Tokyo.' },
    { q: 'What if the time I enter does not exist?', a: 'When the clocks go forward, one hour is skipped, and the tool says so instead of guessing. In New York, 02:30 on 14 March 2027 does not exist, so pick a time an hour later.' },
    { q: 'Can I convert a date in the past or the future?', a: 'Yes, with two limits. Time zone rules change by law, so the result follows the database version in your browser, and dates before 1970 may use historical offsets that differ from today.' },
  ],
  'work-hours-calculator': [
    { q: 'How do I work out hours worked with an unpaid break?', a: 'Take the time from start to finish and subtract the unpaid break. From 9:00 to 17:30 with a 30 minute break is 8 hours a shift, or 40 hours over 5 shifts a week.' },
    { q: 'How does it count a night shift that ends after midnight?', a: 'If the end time is earlier than the start time, the shift is taken to end the next day, so 22:00 to 06:00 is 8 hours before breaks. A shift across a daylight saving change is one hour longer or shorter than shown.' },
    { q: 'How do I turn hours and minutes into decimal hours?', a: 'Divide the minutes by 60, the form most timesheets use. A shift from 9:00 to 17:15 with a 30 minute break is 7 h 45 min, or 7.75 decimal hours.' },
    { q: 'Are breaks paid?', a: 'Which breaks are paid is set by your contract or local law. The tool subtracts the break you enter as unpaid, so enter only the unpaid part.' },
  ],
  'salary-converter': [
    { q: 'How do I convert an hourly wage to an annual salary?', a: 'Multiply the hourly rate by the hours per week and by the paid weeks per year. With 40 hours and 52 paid weeks that is 2,080 hours, so 25 an hour is 52,000 a year.' },
    { q: 'How is the monthly pay worked out?', a: 'A month is a twelfth of the year, so months of different length all get the same pay: 52,000 a year is 4,333.33 a month and 1,000 a week.' },
    { q: 'Should I count my paid holidays?', a: 'Yes. Paid holidays count as paid weeks, so keep 52 if your holidays are paid. With 48 paid weeks instead, 25 an hour for 40 hours a week is 48,000 a year.' },
    { q: 'Is the result before or after tax?', a: 'Before. The tool converts gross pay only: tax and social contributions are not deducted, and overtime, bonuses and allowances are not included.' },
  ],
  'pay-raise-calculator': [
    { q: 'How do I calculate a percentage raise?', a: 'Multiply the current pay by one plus the raise divided by 100. A 5% raise on 45,000 gives 47,250, which is 2,250 more.' },
    { q: 'What percentage raise is a new offer?', a: 'Divide the difference by the current pay and multiply by 100. An offer of 49,500 against 45,000 is 4,500 more, a 10% raise; choose New amount to enter the offer directly.' },
    { q: 'Does the result show my take-home pay?', a: 'No. The amounts are gross, and how much of a raise reaches your take-home pay depends on tax.' },
  ],
  'overtime-calculator': [
    { q: 'How is overtime pay calculated?', a: 'Multiply the hourly rate by the overtime hours and by the overtime multiplier. At 20 an hour with a multiplier of 1.5, 5 extra hours pay 150, and with 40 regular hours the total is 950.' },
    { q: 'What overtime multiplier should I enter?', a: 'The one in your contract or local law, which also sets the hours from which overtime counts. The tool uses 1.5 only as a common example and does not apply any country’s rule.' },
    { q: 'What is my hourly rate for overtime?', a: 'The hourly rate times the multiplier: 20 an hour at a multiplier of 1.5 is 30 for each overtime hour, and at a multiplier of 2 it is 40.' },
    { q: 'Is overtime pay shown before tax?', a: 'Yes. Regular pay, overtime pay and the total are all gross amounts, before tax is taken off.' },
  ],
  'move-in-cost-calculator': [
    { q: 'How much cash do I need to move into a rental?', a: 'Add the deposit, any rent paid in advance and the agency or other fees. With a rent of 1,200, a two month deposit and one month in advance, that is 3,600 before fees.' },
    { q: 'Is the deposit counted as money spent?', a: 'No. The deposit is shown apart because it is refundable under your lease; only advance rent and fees are spent. In the example above, 2,400 is the refundable deposit and 1,200 is spent.' },
    { q: 'Is there a legal limit on deposits and fees?', a: 'Legal caps on deposits and fees differ by country, and the tool does not apply any. Enter what your landlord actually asks for.' },
  ],
  'carpool-cost-calculator': [
    { q: 'How do I split fuel costs in a carpool?', a: 'Work out the fuel as the distance times the L/100 km divided by 100 times the price, add tolls and parking, and divide by the people sharing. For 120 km at 6.5 L/100 km and 1.75 a litre, fuel is 13.65, or 4.55 each for three people.' },
    { q: 'Are tolls and parking shared as well?', a: 'Yes. Tolls and parking, under More options, are added to the trip total before it is split. With 9 in tolls and 6 in parking, the same 120 km trip comes to 28.65, or 9.55 each for three people.' },
    { q: 'How much does each person save by sharing?', a: 'The saving compares each person driving the same trip alone in a similar car, paying the same tolls and parking. For the 120 km example without tolls, each of three people saves 9.10.' },
    { q: 'Does the cost include wear and insurance?', a: 'No. Only fuel, tolls and parking are counted: wear, insurance and depreciation are left out, and some carpools add a per km amount for them.' },
  ],
  'electricity-cost-calculator': [
    { q: 'How do I calculate an electricity bill from kWh?', a: 'Multiply the kWh used by the price per kWh, then add the daily standing charge times the days in the period. 250 kWh at 0.28 is 70.00; with a standing charge of 0.40 a day for 30 days the bill is 82.00.' },
    { q: 'What is the all-in price per kWh?', a: 'It is the whole bill, standing charge included, divided by the kWh used. For 82.00 on 250 kWh that is 0.328 per kWh, against a tariff of 0.28.' },
    { q: 'Are taxes and levies included?', a: 'Only if your tariff price includes them. The tool adds nothing to the price per kWh and the standing charge you enter.' },
  ],
  'study-abroad-budget-calculator': [
    { q: 'How much will studying abroad cost me?', a: 'The tool does not fill in tuition, rent or a price level for a city or a university, so enter your own figures. With 600 rent and 400 for food and living a month for 10 months and 500 of travel, the budget is 11,550 with a 10% reserve, or 1,155 a month.' },
    { q: 'How are grants and scholarships counted?', a: 'Grants reduce the total, and the reserve is a percentage of the costs before grants. In the same example a grant of 2,000 brings the budget to 9,550, while the reserve stays at 1,050.' },
    { q: 'Does the budget include visa fees or proof of funds?', a: 'No. Visa fees and proof of funds rules are not modelled, so check them with the authority that issues your visa.' },
  ],
  'points-value-calculator': [
    { q: 'How do I work out what my points or miles are worth?', a: 'Subtract the taxes and fees you still pay on the award from the cash price, then divide by the points used. A 450 ticket that needs 30,000 points and 80 in fees gives 1.23 cents a point, or about 1.23 per 100 points.' },
    { q: 'Why are the award fees subtracted?', a: 'You pay them in cash either way, so the points only save the cash price minus the fees: 370 in the example above. If the fees are higher than the cash price, the tool warns that paying with points costs you more.' },
    { q: 'Does the tool know what my programme’s points are worth?', a: 'No. No programme’s prices or valuations are looked up. The cash price must be for the same flight and fare as the award, so the value is that of this one redemption.' },
  ],
  'cruise-drink-package-calculator': [
    { q: 'Is a cruise drink package worth it?', a: 'It pays off when the drinks you would buy each day cost more than its daily price. At 70 a day for 7 days against 5 drinks a day at 12, the package costs 490 and paying per drink 420, so the package costs 70 more.' },
    { q: 'How many drinks a day do I need to break even?', a: 'Divide the package price per day by the average price per drink. A package at 70 a day breaks even at 7 drinks a day when drinks cost 10, and at 5.83 when they cost 12.' },
    { q: 'Are service charges and cruise line rules included?', a: 'No. The prices are the ones you enter, and no cruise line’s prices, service charges or rules are filled in. Many lines require every adult in a cabin to buy the package.' },
  ],
  'gpa-calculator': [
    { q: 'How do I calculate a weighted GPA?', a: 'Multiply each grade by its credits, add the results and divide by the total credits. Grades of 3.7, 3.3 and 4.0 with 6, 4 and 5 credits give (22.2 + 13.2 + 20) / 15 = 3.693.' },
    { q: 'Which grading scale does the calculator use?', a: 'Your own. The grades are weighted by credits as you enter them, so grades on a 4.0 scale, as in the example, give an average on the 4.0 scale.' },
    { q: 'Can it convert my grades to another country’s scale?', a: 'No. The tool makes no conversion between national grading systems, and no such conversion is official.' },
    { q: 'Do courses with more credits count more?', a: 'Yes, in proportion to their credits. The three example grades average 3.667 with equal credits and 3.693 with 6, 4 and 5 credits, because the 3.7 course carries the most.' },
  ],
};


// Questions for a tool page: English by English slug, or the localized list
// of that language, never a fallback to English.
export function faqFor(enSlug, lang = 'en') {
  if (!lang || lang === 'en') return ENGINE_FAQ[enSlug] || [];
  return FAQ_L10N[lang]?.[enSlug] || [];
}

const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;

// Rules a question list has to meet before it is shown: at least three
// distinct questions, each ending in a question mark, each answer a full
// reply (15 words or more). An empty list is allowed (no fold, no schema).
export function faqProblems(list) {
  const out = [];
  if (!list.length) return out;
  if (list.length < 3) out.push('fewer than 3 questions');
  const seen = new Set();
  for (const { q, a } of list) {
    if (!/\?$/.test(q || '') && !/？$/.test(q || '')) out.push(`not a question: ${q}`);
    if (seen.has(q)) out.push(`duplicate: ${q}`);
    seen.add(q);
    if (words(a) < 15 && String(a || '').length < 40) out.push(`short answer: ${q}`);
  }
  return out;
}
