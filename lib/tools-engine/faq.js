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
import { TOOL_FAQ } from './faq-tools.js';
import { TOOL_FAQ_L10N } from './faq-tools-l10n.js';

export { FAQ_L10N };

export const ENGINE_FAQ = {
  'eu-roaming-data-calculator': [
    { q: 'How much data can I use in the EU with an unlimited plan?', a: 'At least twice the plan price without VAT, divided by €1 per GB from 1 January 2027. A plan of €25 a month with 20% VAT costs €20.83 without it, so 41.7 GB a month must be included in other EU countries. Your operator can allow more, never less.' },
    { q: 'What does data cost after the roaming limit?', a: 'At most €1 per GB plus VAT in 2027, which is €1.20 with 20% VAT. In 2026 the cap was €1.10 without VAT. The operator must tell you when you reach the limit, so you can stop or carry on.' },
    { q: 'Can I use all the data of my plan abroad?', a: 'Yes, when a GB costs you €1 or more without VAT. Only cheaper plans can have a lower limit. A contract of 100 GB for €12 a month in Italy, with 22% VAT, is one of these: the operator may stop at 19.7 GB.' },
    { q: 'Do the EU rules cover the United Kingdom and Switzerland?', a: 'No. They cover the EU, Iceland, Liechtenstein and Norway, and since 2026 Moldova and Ukraine. For the United Kingdom, Switzerland, Turkey or the Western Balkans look at the price list of your operator before you go.' },
  ],
  'iban-checker': [
    { q: 'How do I know if an IBAN is valid?', a: 'Check three things: the length fixed for the country, the pattern of letters and digits, and the check digits. Move the first four characters to the end, read letters as numbers from A = 10 to Z = 35, and divide by 97: the remainder must be 1.' },
    { q: 'Does a valid IBAN mean the account exists?', a: 'No. It means that the number is well formed. Only a bank can say whether the account is open and whose it is, so use the payee name check of your bank and call the person on a number you already know if the IBAN has changed.' },
    { q: 'Do the United States and Canada use IBANs?', a: 'No. Neither does Australia. For a transfer to these countries the bank asks for an account number and a routing, transit or branch number instead, and usually for the BIC of the bank.' },
    { q: 'Is it safe to type my IBAN here?', a: 'The check runs in your browser: the IBAN is not sent, stored or put in the address of the page. An IBAN alone lets people pay you, but share it with care, as it is still personal data.' },
  ],
  'international-phone-number-converter': [
    { q: 'Do I drop the first zero when I call from abroad?', a: 'In most countries, yes: 020 7946 0958 in London becomes +44 2079460958. Italy keeps it, so the Rome number 06 6982 1234 becomes +39 0669821234. Hungary drops 06 and Russia drops 8.' },
    { q: 'What does the plus sign in a phone number mean?', a: 'It stands for the exit code of the country you are calling from. On a mobile you can type the plus itself. On a landline replace it with that code: 011 in the United States, 00 in most of Europe.' },
    { q: 'How do I write a number for WhatsApp?', a: 'Save it with the plus sign and the country code, such as +442079460958. The chat link uses the same digits without the plus: https://wa.me/442079460958. It opens a chat only if the number has an account.' },
    { q: 'Why is my number shown as too short?', a: 'The area code is probably missing. Numbers in a shop window or on a card are often written for local callers, so 7946 0958 needs the 20 of London before it works from another country.' },
  ],
  'purchasing-power-parity-calculator': [
    { q: 'What is purchasing power parity?', a: 'It compares what money buys instead of what it exchanges for. The PPP factor of a country is the local money needed to buy what one dollar buys in the United States. For Spain it is 0.607856, so a little over 60 cents of a euro do there what a dollar does at home.' },
    { q: 'Why is the result different from the exchange rate?', a: 'An exchange rate follows trade and finance, while prices for rent, food and services stay local. $60,000 is worth more in euro at the bank than the €36,471 that buys the same in Spain, because everyday prices there are lower.' },
    { q: 'Should I accept the salary this tool shows?', a: 'Use it as a starting point. It is a national average, before you look at the city, rent and tax. Compare offers after tax and check the rent where you would live, since a capital can be much dearer than the country.' },
    { q: 'Which prices are behind the figures?', a: 'The household spending factors of the World Bank for 2025, which cover food, rent, transport, services and other everyday prices. In countries where prices rise fast, such as Turkey or Egypt, a 2025 factor is soon too low.' },
  ],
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
  'celsius-to-fahrenheit': [
    { q: 'How do I convert Celsius to Fahrenheit?', a: 'Multiply the Celsius figure by 9/5 and add 32: 20 °C is 68 °F and 30 °C is 86 °F. For a quick estimate, double the Celsius figure and add 30, which stays close between 0 and 30 °C.' },
    { q: 'How do I convert Fahrenheit to Celsius?', a: 'Subtract 32, then multiply by 5/9: 86 °F is 30 °C and 95 °F is 35 °C. The tool converts both ways and also shows kelvin, where K = °C + 273.15, so 20 °C is 293.15 K.' },
    { q: 'What is 37 °C in Fahrenheit?', a: '37 °C is 98.6 °F and 38 °C is 100.4 °F. One degree Celsius is 9/5, or 1.8, degrees Fahrenheit, so each step of 1 °C adds 1.8 °F.' },
    { q: 'At what temperature are Celsius and Fahrenheit the same?', a: 'At minus 40: minus 40 °C is minus 40 °F, the one point where the two scales meet. Nothing goes below 0 K, which is minus 273.15 °C or minus 459.67 °F.' },
  ],
  'kg-to-lbs': [
    { q: 'How do I convert kg to lbs?', a: 'A pound is exactly 0.45359237 kg, so divide the kilograms by 0.45359237, or multiply by about 2.2046. 23 kg, a common checked bag allowance, is 50.71 lb, and 70 kg is 154.32 lb.' },
    { q: 'How many pounds is 1 kg?', a: 'One kilogram is about 2.2046 pounds, or 35.27 ounces, because a pound is exactly 0.45359237 kg and a pound has 16 ounces.' },
    { q: 'How do I convert pounds to kg?', a: 'Multiply the pounds by 0.45359237: 50 lb is 22.68 kg. So a 23 kg and a 50 lb baggage allowance are not the same limit; airlines set and round their own, so check your booking.' },
    { q: 'How many pounds are in a stone?', a: 'A stone is 14 lb, or 6.35 kg, so 11 stone is 154 lb or 69.85 kg. The tool also shows any weight in stone and pounds: 70 kg is 11 st 0.3 lb.' },
  ],
  'km-to-miles': [
    { q: 'How do I convert km to miles?', a: 'A mile is exactly 1.609344 km, so divide the kilometres by 1.609344, or multiply by about 0.6214: 100 km is 62.14 miles. It is a straight conversion and does not turn a map distance into a road distance.' },
    { q: 'How many miles is 5 km or 10 km?', a: '5 km is 3.11 miles and 10 km is 6.21 miles. One kilometre is 0.6214 miles, so multiply any distance in kilometres by that figure for a close result.' },
    { q: 'How do I convert miles to km?', a: 'Multiply the miles by 1.609344: 1 mile is 1.61 km and 26.2 miles is 42.16 km. The result also shows the distance in metres, feet and yards.' },
    { q: 'What is the difference between a mile and a nautical mile?', a: 'A nautical mile, used at sea and in the air, is exactly 1.852 km, longer than the 1.609344 km of a mile. So 100 km is 62.14 miles but 54 nautical miles.' },
  ],
  'cm-to-inches': [
    { q: 'How do I convert cm to inches?', a: 'An inch is exactly 2.54 cm, so divide the centimetres by 2.54: a 55 cm cabin bag is 21.65 in long, and 1 cm is 0.3937 in.' },
    { q: 'How many cm is an inch?', a: 'Exactly 2.54 cm, by the international definition of the yard and pound of 1959. To turn inches into centimetres, multiply by 2.54: 12 in, one foot, is 30.48 cm.' },
    { q: 'How tall is 175 cm in feet and inches?', a: '175 cm is 5 ft 8.9 in and 180 cm is 5 ft 10.9 in: the tool gives whole feet, then the remaining inches to one decimal. A foot is exactly 0.3048 m, so 6 ft is 1.83 m.' },
    { q: 'Can I convert clothing or shoe sizes with it?', a: 'No. Clothing and shoe sizes are not lengths, and brands size differently, so the tool converts lengths only: a bag, a room, a piece of furniture or a height.' },
  ],
  'grams-to-ounces': [
    { q: 'How do I convert grams to ounces?', a: 'An avoirdupois ounce is exactly 28.349523125 g, so divide the grams by 28.3495: 100 g is 3.53 oz and a 250 g pack of butter is 8.82 oz.' },
    { q: 'How many grams are in an ounce?', a: 'One ounce is 28.35 g, rounded from exactly 28.349523125 g. Multiply ounces by 28.3495 to get grams: 4 oz is 113.4 g and an 8 oz steak is 226.8 g.' },
    { q: 'How many ounces are in a pound?', a: 'Sixteen. A pound of 16 oz is exactly 453.59237 g, shown as 453.59 g, and a kilogram is 35.27 oz.' },
    { q: 'Is a fluid ounce or a troy ounce the same as an ounce?', a: 'No. A fluid ounce measures volume, not weight: 1 US fl oz of water weighs about 29.6 g, and other liquids differ. Gold, silver and other precious metals are weighed in troy ounces of 31.1035 g, not in the ounces used here.' },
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
    { q: 'Is an electric car cheaper to run than a petrol car?', a: 'Per trip it depends on the electricity tariff and the pump price you enter. Over 300 km, an electric car using 17 kWh per 100 km costs 17.00 at 0.30 per kWh with a 10% charging loss, while a petrol car using 6.5 L per 100 km costs 34.13 at 1.75 per litre, 17.13 more, before any other cost.' },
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
    { q: 'Is the deposit counted as money spent?', a: 'No. The deposit is shown apart because it is refundable under your lease; only advance rent and fees are spent. With a rent of 1,200, a two month deposit and one month in advance, 2,400 is the refundable deposit and 1,200 is spent.' },
    { q: 'Is there a legal limit on deposits and fees?', a: 'Legal caps on deposits and fees differ by country, and the tool does not apply any. Enter what your landlord actually asks for.' },
  ],
  'carpool-cost-calculator': [
    { q: 'How do I split fuel costs in a carpool?', a: 'Work out the fuel as the distance times the L/100 km divided by 100 times the price, add tolls and parking, and divide by the people sharing. For 120 km at 6.5 L/100 km and 1.75 a litre, fuel is 13.65, or 4.55 each for three people.' },
    { q: 'Are tolls and parking shared as well?', a: 'Yes. Tolls and parking, under More options, are added to the trip total before it is split. With 9 in tolls and 6 in parking, a 120 km trip at 6.5 L/100 km and 1.75 a litre comes to 28.65, or 9.55 each for three people.' },
    { q: 'How much does each person save by sharing?', a: 'The saving compares each person driving the same trip alone in a similar car, paying the same tolls and parking. For 120 km at 6.5 L/100 km and 1.75 a litre, with no tolls or parking, each of three people saves 9.10.' },
    { q: 'Does the cost include wear and insurance?', a: 'No. Only fuel, tolls and parking are counted: wear, insurance and depreciation are left out, and some carpools add a per km amount for them.' },
  ],
  'electricity-cost-calculator': [
    { q: 'How do I calculate an electricity bill from kWh?', a: 'Multiply the kWh used by the price per kWh, then add the daily standing charge times the days in the period. 250 kWh at 0.28 is 70.00; with a standing charge of 0.40 a day for 30 days the bill is 82.00.' },
    { q: 'What is the all-in price per kWh?', a: 'It is the whole bill, standing charge included, divided by the kWh used. With 250 kWh at 0.28 and a standing charge of 0.40 a day for 30 days, the bill of 82.00 comes to 0.328 per kWh, well above the tariff.' },
    { q: 'Are taxes and levies included?', a: 'Only if your tariff price includes them. The tool adds nothing to the price per kWh and the standing charge you enter.' },
  ],
  'study-abroad-budget-calculator': [
    { q: 'How much will studying abroad cost me?', a: 'The tool does not fill in tuition, rent or a price level for a city or a university, so enter your own figures. With 600 rent and 400 for food and living a month for 10 months and 500 of travel, the budget is 11,550 with a 10% reserve, or 1,155 a month.' },
    { q: 'How are grants and scholarships counted?', a: 'Grants reduce the total, and the reserve is a percentage of the costs before grants. With 600 rent and 400 for food and living a month for 10 months and 500 of travel, a grant of 2,000 brings the budget to 9,550, while the 10% reserve stays at 1,050.' },
    { q: 'Does the budget include visa fees or proof of funds?', a: 'No. Visa fees and proof of funds rules are not modelled, so check them with the authority that issues your visa.' },
  ],
  'points-value-calculator': [
    { q: 'How do I work out what my points or miles are worth?', a: 'Subtract the taxes and fees you still pay on the award from the cash price, then divide by the points used. A 450 ticket that needs 30,000 points and 80 in fees gives 1.23 cents a point, or about 1.23 per 100 points.' },
    { q: 'Why are the award fees subtracted?', a: 'You pay them in cash either way, so the points only save the cash price minus the fees: 370 on a 450 ticket with 80 in fees. If the fees are higher than the cash price, the tool warns that paying with points costs you more.' },
    { q: 'Does the tool know what my programme’s points are worth?', a: 'No. No programme’s prices or valuations are looked up. The cash price must be for the same flight and fare as the award, so the value is that of this one redemption.' },
  ],
  'cruise-drink-package-calculator': [
    { q: 'Is a cruise drink package worth it?', a: 'It pays off when the drinks you would buy each day cost more than its daily price. At 70 a day for 7 days against 5 drinks a day at 12, the package costs 490 and paying per drink 420, so the package costs 70 more.' },
    { q: 'How many drinks a day do I need to break even?', a: 'Divide the package price per day by the average price per drink. A package at 70 a day breaks even at 7 drinks a day when drinks cost 10, and at 5.83 when they cost 12.' },
    { q: 'Are service charges and cruise line rules included?', a: 'No. The prices are the ones you enter, and no cruise line’s prices, service charges or rules are filled in. Many lines require every adult in a cabin to buy the package.' },
  ],
  'gpa-calculator': [
    { q: 'How do I calculate a weighted GPA?', a: 'Multiply each grade by its credits, add the results and divide by the total credits. Grades of 3.7, 3.3 and 4.0 with 6, 4 and 5 credits give (22.2 + 13.2 + 20) / 15 = 3.693.' },
    { q: 'Which grading scale does the calculator use?', a: 'Your own, with grade points. The grades are weighted by credits as you enter them, so grades of 3.7, 3.3 and 4.0 on a 4.0 scale with 6, 4 and 5 credits give 3.693, on the same 4.0 scale. With letter grades, A+ and A count 4.0, A- 3.7, B+ 3.3 and so on down to D- 0.7 and F 0; schools differ, so check yours.' },
    { q: 'Can it convert my grades to another country’s scale?', a: 'No. The tool makes no conversion between national grading systems, and no such conversion is official.' },
    { q: 'Do courses with more credits count more?', a: 'Yes, in proportion to their credits. Grades of 3.7, 3.3 and 4.0 average 3.667 with equal credits and 3.693 with 6, 4 and 5 credits, because the 3.7 course carries the most.' },
  ],
  'age-calculator': [
    { q: 'How do I calculate my exact age in years, months and days?', a: 'Count the whole years since your date of birth, then the whole months since your last birthday, then the days left over. Someone born on 15 June 1990 is 36 years, 6 months and 2 days old on 17 December 2026.' },
    { q: 'How many days old am I?', a: 'The tool counts every calendar day between your date of birth and the date you pick. Born on 15 June 1990, you are 13,334 days old on 17 December 2026, which is 1,904 whole weeks or 438 whole months.' },
    { q: 'When does someone born on 29 February have a birthday in a common year?', a: 'On 28 February. A day of the month that does not exist counts as the last day of that month, so someone born on 29 February 2000 turns 27 on 28 February 2027, and their next 29 February birthday is in 2028.' },
    { q: 'Does the calculator give my Korean age?', a: 'No. It gives the international age used in law; the traditional Korean age counts differently, with the year of birth as 1. Your date of birth stays in your browser and is not sent or stored.' },
  ],
  'annuity-calculator': [
    { q: 'How much will a lump sum pay me each month?', a: 'The tool spreads the balance and the return it earns over the payout years, so the balance reaches 0 with the last payout. 500,000 earning 5% a year pays an estimated 2,890.69 a month for 25 years, paid at the end of each month: 867,207.28 in all, of which 367,207.28 is the return earned during the payout.' },
    { q: 'Does it matter if the payout comes at the start or the end of the month?', a: 'A little. The return per period is (1 + annual return)^(1 / 12) - 1, about 0.4074% a month at 5%. Paid at the start, each payout leaves the balance one period earlier, so the payment is divided by (1 + that rate): the same 500,000 over 25 years then pays 2,878.96 a month.' },
    { q: 'Can the annuity payout rise each year with inflation?', a: 'Yes. Enter a yearly payout increase under More options and the first payout is set lower so the money still lasts. 300,000 at 4%, paid at the start of each month over 20 years and raised 2% a year, starts at 1,520.85 a month and reaches 2,215.59 in the last year.' },
    { q: 'Is this the same as buying an annuity from an insurer?', a: 'No. It models paying out a sum you hold at a steady return, with no tax, fees or insurance product rules. An insurer’s annuity pays what its contract says, which can depend on your age and life expectancy and include guarantees and charges, so compare its quote with this estimate.' },
  ],
  'asphalt-calculator': [
    { q: 'How many tons of asphalt do I need for a driveway?', a: 'Multiply the length, the width and the compacted thickness, add the extra for edges and waste, then multiply by the density. A 40 x 12 ft driveway 3 in thick, with the default 5% extra, takes 4.67 yd³: about 9.14 US tons, or 8.29 tonnes, at 145 lb/ft³.' },
    { q: 'How thick should an asphalt driveway be?', a: 'The tool does not set a thickness: the thickness a driveway needs for its traffic, the gravel base and the drainage are for a paving contractor. It shows the weight at several thicknesses: the same 40 x 12 ft driveway takes 6.09 US tons at 2 in and 12.18 US tons at 4 in.' },
    { q: 'What density of asphalt does the calculator use?', a: 'By default 145 lb/ft³, about 2.32 t/m³, a typical figure for compacted hot mix asphalt. Mixes, aggregates and compaction differ, so enter the density on your supplier’s mix sheet under More options when you have it.' },
    { q: 'Can I enter a price per square foot instead of per ton?', a: 'Yes. A price per ton or tonne applies to the weight, while a price per square foot or square metre applies to the paved area, without the extra. A 1,000 ft² overlay 2 in thick quoted at 3.50 a ft² costs 3,500.' },
  ],
  'board-foot-calculator': [
    { q: 'How do I calculate board feet?', a: 'Multiply the thickness in inches by the width in inches and the length in feet, then divide by 12. One 2 x 4 that is 8 ft long is 5.33 board feet; ten of them and four 2 x 6 boards 12 ft long make 101.33 board feet.' },
    { q: 'Why does a 2 x 4 not measure 2 by 4 inches?', a: 'Softwood lumber is named and priced on its nominal size, and dressing makes it smaller: a 2 x 4 measures about 1.5 x 3.5 in. The same fourteen boards hold only 68 board feet of real wood at dressed sizes, against 101.33 on the nominal sizes.' },
    { q: 'How many board feet are in a cubic metre?', a: 'About 424, because one board foot is 144 in³, or 0.00236 m³. In metric units, twelve 47 x 150 mm joists 3 m long are 0.2538 m³, or 107.55 board feet.' },
    { q: 'How much extra lumber should I buy for defects?', a: 'The extra is a rule of thumb for knots, splits and offcuts, not a measured figure: the default is 0, and 15 to 30% is common for hardwood. For oak boards of 40 board feet, 20% extra means buying 48 board feet.' },
  ],
  'bonus-proration-calculator': [
    { q: 'How do I calculate a prorated bonus?', a: 'Multiply the full bonus by the days you were employed in the bonus period and divide by the days in the period. Starting on 1 April 2026 in a calendar year bonus period, 275 of 365 days count, so a 10,000 bonus becomes 7,534.25.' },
    { q: 'Are the first and the last day counted?', a: 'Yes. The days run from the later of the two starts to the earlier of the two ends, both included. Leaving on 30 June 2026 after starting on 1 January, 181 of 365 days count, 49.6% of the period, so 10,000 becomes 4,958.90.' },
    { q: 'Does every bonus plan prorate by day?', a: 'No. Your bonus plan decides whether proration is by day, by month or not at all, and whether leavers qualify; the tool prorates by day.' },
  ],
  'bra-size-calculator': [
    { q: 'How do I calculate my bra size?', a: 'Measure snugly under the bust and loosely around the fullest part of the bust. The EU band is the underbust in cm rounded to the nearest 5, and the cup comes from the difference: 73 cm and 89 cm, 16 cm apart, make an EU 75C, or 34C in the UK and US.' },
    { q: 'How do I convert an EU bra size to UK and US sizes?', a: 'The tool follows the labels brands print next to the EU size: UK and US band = EU band x 0.4 + 4, France, Spain and Belgium = EU + 15, and Italy 1 = EU 70. So EU 75C is 90C in France and 2C in Italy. Cup letters after D differ between systems.' },
    { q: 'What is a sister bra size?', a: 'Sister sizes go one band down and one cup up, or the reverse, and hold about the same volume. The sister sizes of an EU 75C are 70D and 80B; try them too, as brands and styles fit differently.' },
    { q: 'Why does a US fitting guide give me a different band size?', a: 'Some US fitting guides measure the band in inches without adding to it, which gives a band one or two sizes smaller than the label conversion used here. Treat the result as a starting point, not a fitting.' },
  ],
  'cd-calculator': [
    { q: 'How much interest will a 12 month CD earn?', a: 'The value at maturity is the deposit x (1 + APY)^(months / 12). 10,000 at 4.5% APY for 12 months is worth an estimated 10,450 at maturity, or 450 of interest. Tax on the interest is not applied, and the interest is assumed to stay in the CD.' },
    { q: 'What is the difference between APY and the interest rate on a CD?', a: 'The APY includes compounding: APY = (1 + APR / n)^n - 1, with n the compounding periods a year. An interest rate of 4.5% compounded daily is an APY of about 4.6%, so 10,000 grows to 10,460.25 in 12 months, against 10,450 at an APY of 4.5%.' },
    { q: 'How much does it cost to withdraw from a CD early?', a: 'The penalty is simple interest on the whole deposit at the CD’s interest rate for the penalty months you enter. Taking 10,000 at 4.5% APY out after 6 months with a penalty of 3 months of interest, it has earned 222.52, the penalty is 110.05 and you get back 10,112.47.' },
    { q: 'Can an early withdrawal penalty eat into my deposit?', a: 'Yes, when the penalty is larger than the interest earned so far. 25,000 at an interest rate (APR) of 4% compounded monthly, broken after 2 months with a penalty of 6 months of interest, has earned 166.94 against a penalty of 500, so 333.06 of the deposit is lost. Each bank sets its own penalty: check your CD terms.' },
  ],
  'chinese-zodiac-calculator': [
    { q: 'What is my Chinese zodiac sign if I was born in January or February?', a: 'It depends on the date of the Lunar New Year, which falls between 21 January and 20 February. Someone born on 20 January 1990 was born before the Lunar New Year of 27 January 1990, so they are a Snake of the 1989 lunar year, Earth element, not a Horse.' },
    { q: 'Which animal is 2026 in the Chinese zodiac?', a: '2026 is the year of the Fire Horse. It starts with the Lunar New Year on 17 February 2026, so a birth in 2026 before that date belongs to the Wood Snake of 2025.' },
    { q: 'How are the animal and the element worked out?', a: 'From the lunar year: the animal is the lunar year minus 4, modulo 12, counted from the Rat, and the element is the lunar year minus 4, modulo 10, counted from Wood, two years each. Someone born on 1 March 2000 is a Metal Dragon, yang.' },
    { q: 'Why do some sites give a different sign for early February?', a: 'Some almanacs start the sign on Lichun, about 4 February, instead of the Lunar New Year, so the two can differ for births in late January and early February. This tool uses the Lunar New Year, and the result is for fun and culture, with no forecast implied.' },
  ],
  'closing-cost-calculator': [
    { q: 'How much are closing costs on a 400,000 house?', a: 'A 400,000 home with 20% down and a 320,000 loan at 7%, with a 1% origination fee, 600 for the appraisal, 450 for the inspection, 0.5% title insurance, 1,500 of recording and other fees, 15 days of prepaid interest, property tax of 4,800 and insurance of 1,800 a year with 3 months of each into escrow, and no credits, comes to 10,320.55 of closing costs, 2.58% of the price, and 90,320.55 of cash to close. These lines are illustrative, not quotes: use the figures on your Loan Estimate.' },
    { q: 'How is prepaid interest calculated at closing?', a: 'It is the loan x the rate x the days from closing to the end of the month / 365. For a 320,000 loan at 7% and 15 days, that is 920.55. Some lenders count interest on a 360 day year instead.' },
    { q: 'Do seller credits lower the cash to close?', a: 'Yes, up to the closing costs. In the tool’s example of a 300,000 home with 5% down and a 3,000 seller credit, closing costs are 11,065.07 and the cash to close is 23,065.07: the 15,000 down payment plus the costs, minus the credit.' },
    { q: 'Are transfer taxes included in the closing costs?', a: 'No. No state or local tax tables are applied, so transfer or stamp taxes, HOA charges and points are not listed. Add them under recording and other fees to see them in the total.' },
  ],
  'compound-interest-calculator': [
    { q: 'How much will 10,000 grow to with 200 a month at 5%?', a: 'An estimated 47,526.55 after 10 years, compounded monthly, of which 34,000 is money paid in and 13,526.55 is interest. Each month the balance earns the monthly rate and the contribution is added at the end of the month.' },
    { q: 'How long does it take to double money at 5% interest?', a: 'The tool works it out as ln 2 / ln(1 + APY). At 5% compounded monthly the APY is 5.116%, so a balance doubles in about 13.9 years; at 5% compounded yearly it takes about 14.2 years.' },
    { q: 'Does daily compounding earn much more than monthly?', a: 'A little. With 10,000 plus 200 a month at 5% for 10 years, yearly compounding gives 47,161.58, monthly 47,526.55 and daily 47,559.87. The tool turns each into an equivalent monthly rate, so the monthly contributions are treated the same way.' },
    { q: 'Does the result include tax and inflation?', a: 'No. It is a simulation at a constant rate with no tax, fees or inflation, not a promised return or financial advice. Real returns vary from year to year.' },
  ],
  'credit-card-interest-calculator': [
    { q: 'How much interest will I pay on a 5,000 credit card balance?', a: 'At 22% APR the first month costs about 92.48 in interest. Paying 200 a month, the tool estimates the balance is cleared in 34 months with 1,773.28 of interest, or 6,773.28 paid in all, if nothing new is charged to the card.' },
    { q: 'How much faster is a card paid off with a bigger payment?', a: 'Paying 300 a month instead of 200 clears the same 5,000 at 22% APR in 21 months instead of 34, with 1,033.30 of interest instead of 1,773.28.' },
    { q: 'Why does a small payment never clear the balance?', a: 'If the payment is below the interest charged in a month, the balance grows instead of falling. On 5,000 at 22% APR the first month’s interest is 92.48, so the tool says that a payment of 92 never clears the card.' },
    { q: 'How is credit card interest calculated each month?', a: 'Interest accrues daily at the APR / 365 and is charged monthly, so the monthly rate is (1 + APR / 365)^(365 / 12) - 1: about 1.85% a month at 22% APR. New purchases, fees, promotional rates and the average daily balance method can make your statement differ.' },
  ],
  'date-calculator': [
    { q: 'What date is 90 days after 1 February 2027?', a: 'Sunday 2 May 2027. Adding days counts calendar days, and the arithmetic runs in UTC, so a daylight saving change cannot shift the date. Choose Subtract to count back instead.' },
    { q: 'What is 31 January plus one month?', a: 'The last day of February. Adding months keeps the day of the month, and when that day does not exist it falls on the last day of the month: one month after 31 January 2027 is 28 February 2027.' },
    { q: 'How do I add business days to a date?', a: 'Choose Business days: each weekday counts one and Saturdays and Sundays are skipped. 10 business days after Friday 29 January 2027 is Friday 12 February 2027. Public holidays are not skipped, so allow for any that fall on a weekday.' },
    { q: 'Does the result match a notice period in my contract?', a: 'Not always. A contract or law may count notice periods differently, for example from the day after notice is given, so check the wording that applies to you before you rely on the date.' },
  ],
  'daylight-saving-time-dates': [
    { q: 'When do the clocks change in the US in 2027?', a: 'In New York the clocks go forward one hour on 14 March 2027, from 02:00 to 03:00, and go back on 7 November 2027, from 02:00 to 01:00. Pick the zone of your city, since places with the same offset can follow different rules.' },
    { q: 'When do the clocks change in the UK in 2027?', a: 'In London the clocks go forward on 28 March 2027 at 01:00, to 02:00, and go back on 31 October 2027 at 02:00, to 01:00. The offset moves from UTC+00:00 to UTC+01:00 and back.' },
    { q: 'Do the clocks change in Japan?', a: 'No. Tokyo keeps the same offset, UTC+09:00, all year in the five years the tool checks, so no change is listed. Most of Asia and Africa does not change its clocks.' },
    { q: 'Can the dates of the time change move?', a: 'Yes. Governments change these rules, sometimes at short notice. The tool reads the IANA Time Zone Database in your browser, so update the browser before relying on a date far ahead.' },
  ],
  'debt-payoff-calculator': [
    { q: 'How long will it take to pay off 5,000 at 150 a month?', a: 'At 22% APR, about 4 years and 4 months, with an estimated 2,798.05 of interest and 7,798.05 paid in all. Each month the balance is charged APR / 12 in interest and the rest of the payment reduces the debt.' },
    { q: 'How much interest do I save by paying extra each month?', a: 'Enter the extra amount and the same debt is run again at the higher payment. Adding 50 a month to 150 on 5,000 at 22% APR cuts the time to 2 years and 10 months and saves 1,048.17 of interest.' },
    { q: 'What is the lowest monthly payment that pays off a debt?', a: 'The payment has to be more than the first month’s interest, the balance x APR / 12. For 5,000 at 22% that interest is 91.67, so a payment at or below it never pays the debt off, and the tool says so.' },
    { q: 'Does the calculator include new spending or a falling minimum payment?', a: 'No. The rate stays the same and no new spending is added; card fees, promotional rates and a minimum payment that falls as the balance falls are not included. It is a simulation on the rate you enter, not debt advice.' },
  ],
  'deck-calculator': [
    { q: 'How many deck boards do I need for a 16 x 12 deck?', a: 'Divide the width across the boards by the board width plus the gap to get the rows, then count the boards per row. With 5.5 in boards, 1/8 in gaps and 16 ft lengths, a 16 x 12 ft deck has 26 rows of 1 board: 29 boards with the default 10% extra for cuts and defects.' },
    { q: 'How many joists does a deck need?', a: 'The deck length divided by the joist spacing, rounded up, plus one, each as long as the deck width. At 16 in centres a 16 ft deck takes 13 joists of 12 ft, and at 12 in centres 17. Joist sizes and spans follow span tables and the local building code.' },
    { q: 'How many screws do I need for decking?', a: 'The tool uses the common convention of two screws per board at every joist: rows x joists x 2. For the 16 x 12 ft deck with joists at 16 in centres, that is about 676 screws. Composite boards often need hidden fasteners instead.' },
    { q: 'Which deck board length wastes the least?', a: 'A length that divides the deck evenly leaves the least offcut, and the table compares the stock lengths. For a 20 x 14 ft deck, 10 ft boards leave no offcut, while 12 ft boards leave 16.7% of each row and 16 ft boards 37.5%.' },
  ],
  'dew-point-calculator': [
    { q: 'How do I calculate the dew point from temperature and humidity?', a: 'The tool uses the Magnus formula with the constants of Alduchov and Eskridge (1996). At 25 °C and 60% relative humidity the dew point is 16.7 °C, which the tool rates as slightly sticky.' },
    { q: 'What dew point feels muggy?', a: 'On the dew point scale used by US forecasters, under 10 °C (50 °F) the air feels dry, from about 16 °C (60 °F) it starts to feel sticky, and above 21 °C (70 °F) it feels muggy to most people. At 32 °C and 75% humidity the dew point is 27 °C, which the tool rates as oppressive.' },
    { q: 'How do I find the relative humidity from the dew point?', a: 'Choose Temperature and dew point and enter both. At 85 °F with a dew point of 70 °F the relative humidity is 60.9%, from the same Magnus formula worked the other way round.' },
    { q: 'How accurate is the dew point calculator?', a: 'The Magnus formula is accurate to about 0.1 °C between minus 40 °C and 50 °C; outside that range it is an estimate, and over ice the frost point is slightly different. The comfort bands are a guide, not a health threshold.' },
  ],
  'discount-calculator': [
    { q: 'How do I calculate 30% off a price?', a: 'Multiply the price by one minus the discount divided by 100. 30% off 80 is 80 x 0.7 = 56, a saving of 24, and the table shows the price at other common discounts.' },
    { q: 'Do two discounts add up, such as 30% off and an extra 20% off?', a: 'No. The extra discount applies to the sale price: 30% off 80 leaves 56, and an extra 20% off that leaves 44.8, a total discount of 44%, not 50%.' },
    { q: 'Is sales tax or VAT included in the discounted price?', a: 'The tool neither adds nor removes tax. In most of Europe shelf prices include VAT, while in the US and Canada tax is added at the till; use the sales tax calculator for that step.' },
    { q: 'Why can the price at the till differ by a cent?', a: 'Some shops round each line, or apply a discount before a coupon in another order, so the price you pay can differ by a cent from the result here.' },
  ],
  'dog-age-calculator': [
    { q: 'How old is my dog in human years?', a: 'For a medium size dog the tool follows the AVMA rule of thumb: 15 human years for the first year, 9 more for the second, then 5 a year. A 5 year old dog is about 39 in human years, and a 10 year old dog about 64.' },
    { q: 'Is one dog year equal to seven human years?', a: 'Not on the rules the tool uses. The old times 7 rule makes a 5 year old dog 35, the AVMA rule of thumb 39, and the epigenetic clock of Wang et al. (Cell Systems, 2020), 16 x ln(dog age) + 31, about 57.' },
    { q: 'Does the size of the dog change the result?', a: 'It changes the life stage, not the human years: no veterinary body publishes human years by size, so the tool keeps the AVMA rule for a medium dog. A dog is a senior in the last 25% of its expected lifespan (AAHA), taken as the median lifespan of UK breeds of its size: from 9.5 years for a small breed, 9.4 for a medium and 8.9 for a large one. A 9 year old large dog is a senior, a small one is not yet.' },
    { q: 'Can I work out a cat’s age in human years too?', a: 'Yes. Choose Cat: the tool follows International Cat Care, with 15 human years at one, 24 at two and 4 more a year after. A 3 year old cat is about 28, and a 6 month old kitten about 10.' },
  ],
  'driving-time-calculator': [
    { q: 'How long does it take to drive 500 km?', a: 'At an average of 85 km/h, 500 km take 5 h 53 min of driving. With a 15 minute break every two hours that is 2 breaks, so the trip takes 6 h 23 min in all.' },
    { q: 'How many breaks does the calculator add?', a: 'One fewer than the number of driving blocks of the length you choose, 2 hours by default. A drive shorter than one block has none: 150 km at 85 km/h take 1 h 46 min with no break.' },
    { q: 'What average speed should I enter?', a: 'Your average over the whole drive, with towns, traffic and fuel stops counted, which on long trips is well below the speed limit. The tool does not know the route, so take the road distance from a route planner.' },
    { q: 'Does the calculator check driving time rules for professional drivers?', a: 'No. Professional drivers follow legal driving time rules, which this tool does not check, and it does not know live traffic. It divides the distance by the average speed and adds the breaks you set.' },
  ],
  'drywall-calculator': [
    { q: 'How many sheets of drywall do I need for a 12 x 12 room?', a: 'Add the walls, less the doors and windows, and the ceiling, add 10% for offcuts and divide by the sheet area. A 12 x 12 ft room with an 8 ft ceiling, one door and two windows has 478 ft² of board: 17 sheets of 4 x 8 ft, or 11 sheets of 4 x 12 ft.' },
    { q: 'How much joint compound and tape do I need for drywall?', a: 'The defaults are USG’s published coverage: about 10 gal of its ready mixed all purpose compound and about 370 ft of tape per 1,000 ft² of board. For a 12 x 12 ft room with an 8 ft ceiling, one door and two windows, that is about 4.8 gal of compound, 2 pails of 4.5 gal, and 177 ft of tape.' },
    { q: 'How many drywall screws do I need per sheet?', a: 'The default is a rule of thumb of about 1 screw per ft² of board, 32 to a 4 x 8 sheet, or 11 per m² in metric. The real count depends on the layout and the stud or joist spacing, so you can change the rate under More options.' },
    { q: 'Does the drywall calculator handle sloped ceilings?', a: 'No. Rooms are treated as boxes: sloped ceilings, bulkheads, stairwells and alcoves are not modelled, and corner bead and primer are extra. Untick the ceiling to board the walls only: a 12 x 12 ft room with 8 ft walls, one door and two windows then takes 12 sheets.' },
  ],
  'ev-range-calculator': [
    { q: 'How far can my electric car go on its current charge?', a: 'Take the energy above your reserve and divide it by the consumption. A 60 kWh battery at 80% with a 10% reserve leaves 42 kWh; at 17 kWh per 100 km that is about 247 km, or 154 miles.' },
    { q: 'How does the reserve change the range?', a: 'The reserve is kept out of the energy the tool counts. A 60 kWh battery charged to 100% with no reserve gives about 353 km at 17 kWh per 100 km.' },
    { q: 'Why is my real range lower than the estimate?', a: 'Motorway speeds, cold weather, heating and climbs raise consumption, so use your car’s own trip average. At 22 kWh per 100 km, the 42 kWh that a 60 kWh battery at 80% keeps above a 10% reserve last about 191 km.' },
  ],
  'fence-calculator': [
    { q: 'How many fence posts do I need for 100 feet?', a: 'Take the gates out of the length, divide by the post spacing and round up for the sections; posts are the sections plus one, plus one per gate, for a straight line. A 100 ft fence with one 4 ft gate at 8 ft spacing has 12 sections and 14 posts.' },
    { q: 'How many pickets do I need for a fence?', a: 'Pickets = (fence length without the gates + gap) / (picket width + gap), rounded up, then the extra. With 3.5 in pickets and 2.5 in gaps, 96 ft of fence takes 193 pickets, or 203 with the default 5% extra. Gates are left out, as they are usually bought or built whole.' },
    { q: 'How many bags of concrete do I need per fence post?', a: 'The tool fills the whole hole, π / 4 x diameter² x depth, without subtracting the post. A hole 10 in across and 30 in deep takes about 2.27 bags of 80 lb at a typical yield of 0.60 ft³ a bag: 32 bags for 14 posts. Yields differ, so check the bag.' },
    { q: 'How do I count posts for an L shaped fence?', a: 'Every corner and every end of a separate run needs its own post. Enter each straight side separately and add the results, or add one post per corner to the result for the whole length.' },
  ],
  'fire-calculator': [
    { q: 'How do I calculate my FIRE number?', a: 'Divide your yearly spending by the withdrawal rate. At the often quoted 4%, that is 25 times a year’s spending: 30,000 a year gives a FIRE number of 750,000.' },
    { q: 'How many years until I reach financial independence?', a: 'Each year the tool grows your savings by the return after inflation and adds what you save, until the target is reached. With 50,000 saved, 20,000 added a year and a 4% return after inflation, 750,000 is reached in about 21 years; saving 30,000 a year, in about 17.' },
    { q: 'Is the 4% withdrawal rate guaranteed?', a: 'No. It comes from historical US market studies and is a rule of thumb, not a guarantee, and taxes and fees are not included. A lower rate needs a larger target: at 3.5%, 30,000 a year of spending needs 857,142.86.' },
  ],
  'german-grade-points-converter': [
    { q: 'What grade is 11 points in the German Oberstufe?', a: '11 points are a grade 2, or 2.0 as a decimal. In the KMK table 15 to 13 points are 1+ to 1-, 12 to 10 are 2+ to 2-, 9 to 7 are 3+ to 3-, 6 to 4 are 4+ to 4-, 3 to 1 are 5+ to 5- and 0 points is a 6.' },
    { q: 'Is 4 points a pass?', a: 'No. 4 points are a 4-, or 4.3 as a decimal, and under 5 points a course counts as a deficit. 5 points, a 4, count as passed. How many deficits are allowed is set by each state.' },
    { q: 'How is the Abitur average calculated from the points?', a: 'The average is 5 2/3 minus the total points divided by 180, cut (not rounded) to one decimal, for a total of 300 to 900. 600 points give 2.3, 822 points give 1.1, and 823 points or more give 1.0.' },
    { q: 'Can it convert my German grade to another country’s system?', a: 'No. Converting a German grade into another country’s grade, for example with the modified Bavarian formula, is done by the receiving university. Passing the Abitur also needs more than a total: each Land sets minimum points per block and limits on deficits.' },
  ],
  'hat-size-calculator': [
    { q: 'How do I find my hat size?', a: 'Measure around your head about 1 cm above the eyebrows and ears. The metric size is the circumference in cm, and the US fitted size is the circumference in inches divided by pi, to the nearest 1/8: a 57 cm (22.44 in) head is a US 7 1/8.' },
    { q: 'What is the difference between US and UK hat sizes?', a: 'The tool takes the UK size as the US size less 1/8. A 57 cm head is a US 7 1/8 and a UK 7, and a 59 cm head a US 7 3/8 and a UK 7 1/4.' },
    { q: 'What hat size is a medium?', a: 'The tool groups letter sizes about 2 cm a size: S 55 to 56 cm, M 57 to 58, L 59 to 60 and XL 61 to 62. Letter sizes vary by maker, so check the brand chart for caps and beanies.' },
    { q: 'What if I am between two hat sizes?', a: 'Take the larger one, and measure twice with a soft tape, snug but not tight. The table shows the sizes around yours: from 55 to 59 cm for a 57 cm head.' },
  ],
  'hijri-date-converter': [
    { q: 'What is 18 December 2026 in the Hijri calendar?', a: 'On the Umm al-Qura calendar of Saudi Arabia it is 9 Rajab 1448. On the tabular civil calendar, which you can choose under More options, it is 8 Rajab 1448, so check which calendar a date you are given uses.' },
    { q: 'When does Ramadan 1448 start?', a: 'On the Umm al-Qura calendar, Ramadan 1448 starts on Monday 8 February 2027 and has 29 days, and 1 Shawwal 1448 is 9 March 2027. The dates announced in each country depend on its Moon sighting and can differ by a day or two.' },
    { q: 'Why do Hijri dates move earlier every year?', a: 'The Hijri calendar has 12 lunar months of 29 or 30 days, about 354 days a year, so its dates move about 11 days earlier each Gregorian year. The table lists the first day and the length of each month of the same Hijri year.' },
    { q: 'Which Hijri calendars and years does the converter support?', a: 'The Umm al-Qura calendar and the tabular civil calendar, as built into your browser through Unicode CLDR and ICU, for the years 1318 to 1500 AH (1900 to 2077). Religious dates follow the Moon sighting in each country and can differ from both.' },
  ],
  'home-affordability-calculator': [
    { q: 'How much house can I afford on 90,000 a year?', a: 'With 400 a month of other debts, 40,000 down, a 6.5% rate over 30 years and 1.5% a year for property tax and insurance, the tool estimates a price of about 310,781 with a 270,781 mortgage, for a housing payment of 2,100 a month. This is a simulation, not a loan offer.' },
    { q: 'What is the 28/36 rule for a mortgage?', a: 'It is a US lender guideline: the housing payment (mortgage, property tax and insurance) stays under 28% of gross monthly income and all debts under 36%. On 90,000 a year with 400 of other debts, 28% allows 2,100 a month and 36% allows 2,300 after the debts, so the lower figure, 2,100, is the budget.' },
    { q: 'How much does the mortgage rate change what I can afford?', a: 'The table repeats the calculation 1 point either side of the rate. With 90,000 a year, 400 a month of other debts and 40,000 down, the price is about 335,905 at 5.5%, 310,781 at 6.5% and 288,722 at 7.5%.' },
    { q: 'Do lenders in Europe use the same limits?', a: 'Not always: the 28% and 36% limits are a US guideline, and in Europe many lenders cap all repayments at about a third of net income. You can change both limits under More options: on 60,000 with 50,000 down, a 35% limit, 3.5% over 25 years and 0.5% for tax and insurance, the tool gives about 368,864.' },
  ],
  'inflation-calculator': [
    { q: 'How much will 1,000 cost in 10 years with 3% inflation?', a: 'About 1,343.92, because prices grow by (1 + rate) each year: the factor after 10 years at 3% is 1.3439, so prices are up by 34.4%. This assumes the same rate every year.' },
    { q: 'What is 1,000 in 10 years worth in today’s money?', a: 'Divide by the same factor: at 3% a year, 1,000 in 10 years is worth about 744.09 today. Choose What a future amount is worth today under Show to read the result this way.' },
    { q: 'Can I enter deflation?', a: 'Yes. The rate can go as low as 20% below zero. With prices falling 2% a year, 1,000 costs about 817.07 after 10 years.' },
    { q: 'Can I use the inflation calculator for past years?', a: 'Yes. Choose Past prices under Calculate with, then a price index and the two years: the tool uses the yearly average index the statistics office publishes. By the US CPI-U, what cost 1,000 dollars in 1990 cost 2,463.22 dollars in 2025, as prices rose 146.3%.' },
  ],
  'itinerary-overlap-checker': [
    { q: 'How do I check whether two bookings overlap?', a: 'Two bookings clash when the second starts before the first ends. A stay that ends at 11:00 on 13 May 2027 and a tour that starts at 10:30 that day overlap by 30 minutes, and the tool lists the pair.' },
    { q: 'Is it a clash if one booking starts when the other ends?', a: 'No. A booking that starts at exactly the time the previous one ends is not counted as an overlap, and no gap is shown between them either.' },
    { q: 'How are the gaps between bookings shown?', a: 'The tool sorts the bookings by start and measures the time from one end to the next start. A tour that ends at 13:00 on 13 May 2027 and a stay that starts at 15:00 that day leave a gap of 2 hours (120 minutes) between them.' },
    { q: 'What if my bookings are in different time zones?', a: 'Enter all times on the same clock, or convert them first with the time zone converter. The tool compares the times as you enter them and does not know where each booking is.' },
  ],
  'job-offer-comparison': [
    { q: 'How do I compare two job offers in different cities?', a: 'Add up everything each offer pays in a year, base salary, bonus and the yearly value of equity and benefits, then divide by the cost index of its city. An offer of 82,000 base, 5,000 bonus, 6,000 equity and 2,000 benefits pays 95,000 against 80,000 for one of 70,000 base, 7,000 bonus and 3,000 benefits, but at a cost index of 125 against 100 it is worth 76,000, which is 4,000 less.' },
    { q: 'How does a cost of living index adjust a salary?', a: 'Adjusted = yearly x 100 / cost index, so an index of 100 leaves the figure as it is and a higher index lowers it. You enter the index for each city, and a higher salary in a dearer city can be worth less.' },
    { q: 'Is the relocation package counted?', a: 'Only in the first year. An offer of 82,000 base, 5,000 bonus, 6,000 equity and 2,000 benefits with an 8,000 relocation package lifts its first year to 103,000, while the yearly figure used for the comparison stays at 95,000.' },
    { q: 'Are job offers compared before or after tax?', a: 'Before tax. Tax and social contributions can differ a lot between countries, and the equity value is your own estimate.' },
  ],
  'leave-accrual-calculator': [
    { q: 'How many days of leave have I earned?', a: 'The yearly allowance divided by 12 for every month worked. With 25 days a year and 6 months worked, you have earned 12.5 days, about 2.08 a month; after 5 days taken, 7.5 days are left.' },
    { q: 'Are carried over days added to my leave balance?', a: 'Yes. The balance is the days earned plus any days carried over minus the days already taken, so with 25 days a year, 6 months worked and 5 days taken, 3 days carried over make 10.5 days left.' },
    { q: 'Does the tool apply the statutory minimum leave?', a: 'No. Statutory minimums and how leave accrues differ by country and contract, so the tool uses the allowance you enter.' },
  ],
  'loan-calculator': [
    { q: 'What is the monthly payment on a 25,000 loan at 7% over 5 years?', a: 'About 495.03 a month, from payment = amount x r / (1 - (1 + r)^-n), with r the yearly rate / 12 and n the months. Over 60 payments that is 4,701.80 of interest and 29,701.80 repaid in all.' },
    { q: 'How much does an extra 100 a month save on a loan?', a: 'On the same 25,000 at 7% over 5 years, an extra 100 a month pays the loan off 11 months sooner and saves 939.00 of interest, because the extra repays principal straight away.' },
    { q: 'Is the interest rate the same as the APR?', a: 'No. The tool uses the interest rate you enter, fixed, with monthly payments. The APR a lender quotes includes fees, so it is higher than the interest rate; fees, insurance and variable rates are not included here.' },
    { q: 'How is a 0% loan repaid?', a: 'In equal parts: the payment is the amount divided by the number of months. 25,000 over 5 years at 0% is 416.67 a month with no interest.' },
  ],
  'margin-calculator': [
    { q: 'How do I calculate a selling price from a margin?', a: 'Divide the cost by (1 - margin). For a 40% margin on a cost of 60, sell at 60 / (1 - 0.40) = 100, a profit of 40.' },
    { q: 'What is the difference between margin and markup?', a: 'Margin is profit as a share of the selling price; markup is profit as a share of the cost. A profit of 40 on a price of 100 is a 40% margin but a 66.67% markup, and adding a 40% markup to a cost of 60 gives 84, only a 28.57% margin.' },
    { q: 'What margin do I make if I buy at 25 and sell at 39.90?', a: 'A profit of 14.90, a margin of 37.34% of the price and a markup of 59.6% on the cost. Choose The selling price under I know to enter a price directly.' },
    { q: 'Should the selling price include VAT?', a: 'No. Prices here exclude VAT or sales tax: add it after the margin, or remove it from a shelf price first with the VAT calculator. Shipping, payment fees, returns and overheads are not deducted unless you include them in the cost.' },
  ],
  'military-time-converter': [
    { q: 'How do I convert 24 hour time to 12 hour time?', a: 'From 13:00 on, subtract 12 and add PM: 17:30 is 5:30 PM. Times from 01:00 to 11:59 keep their number and take AM, and 12:00 to 12:59 are PM.' },
    { q: 'Is midnight 12 AM or 12 PM?', a: 'Midnight, 00:00, is 12:00 AM and noon, 12:00, is 12:00 PM. The first hour after midnight runs from 12:00 to 12:59 AM, so 00:45 is 12:45 AM.' },
    { q: 'How do you write military time?', a: 'Military time drops the colon and keeps the leading zero: 07:05 is 0705, 17:30 is 1730 and 23:59 is 2359. 1730 is said "seventeen thirty".' },
    { q: 'Does the converter change time zones?', a: 'No. It converts times on the same clock only, in the same time zone. To find the time in another zone, use the time zone converter.' },
  ],
  'mortgage-calculator': [
    { q: 'What is the monthly payment on a 240,000 mortgage at 4% over 25 years?', a: 'About 1,266.81 a month, for example for a 300,000 home with 60,000 down. Over the 25 years that is 140,042.53 of interest and 380,042.53 repaid in all, at a fixed rate for the whole term.' },
    { q: 'What is the difference between equal and decreasing mortgage payments?', a: 'With equal payments every month costs the same. With decreasing payments each month repays loan / n plus the interest on what is still owed, so the same 240,000 at 4% starts at 1,600 and ends at 802.67, and the total interest falls from 140,042.53 to 120,400.' },
    { q: 'What is the initial repayment rate on a mortgage?', a: 'It is a year of payments as a share of the loan, less the interest rate: the figure lenders in Germany quote as the anfänglicher Tilgungssatz. For 1,266.81 a month on 240,000 at 4%, it is 2.33%.' },
    { q: 'Does the mortgage payment include property tax and insurance?', a: 'No. The payment covers interest and repayment at a fixed rate for the whole term; variable rates, fees, insurance and property taxes are not included, and lenders decide what you can borrow.' },
  ],
  'net-worth-calculator': [
    { q: 'How do I calculate my net worth?', a: 'Add up everything you own and subtract everything you owe. 477,000 of assets, including a 350,000 home, against 257,000 of debts, including a 240,000 mortgage, is a net worth of 220,000.' },
    { q: 'What counts as liquid assets?', a: 'Cash and investments: what you could use within days. 15,000 in the bank and 40,000 invested make 55,000 of liquid assets, while a home, a pension or a car is not counted as liquid.' },
    { q: 'How is the debt to asset ratio worked out?', a: 'Total debts divided by total assets. 257,000 of debts against 477,000 of assets is 53.9%; a renter with 29,500 of debts and 31,000 of assets is at 95.2%.' },
    { q: 'What value should I use for my home and pension?', a: 'Use realistic market values: what the home or the car would sell for today, after selling costs. Pension values may be taxed when paid out, and the tool does not deduct taxes.' },
  ],
  'pace-calculator': [
    { q: 'How do I calculate my running pace per kilometre?', a: 'Divide your time by the distance. 10 km in 50 minutes is a pace of 5:00 per kilometre, 8:03 per mile, or 12 km/h.' },
    { q: 'What marathon time does my 10K time predict?', a: 'With Riegel’s formula, time x (new distance / old distance)^1.06, a 10K in 50:00 predicts a marathon in about 3:50:01, against 3:30:59 at the same pace. Predictions assume similar training, terrain and weather.' },
    { q: 'What pace do I need for a sub 4 hour marathon?', a: 'A marathon in 3:59:59 is a pace of 5:41 per kilometre or 9:09 per mile. Enter the marathon distance, 42.195 km or 26.2188 miles, and your target time to see the pace for any finish time.' },
    { q: 'How do I enter my time?', a: 'As h:mm:ss or mm:ss. A time with two parts, such as 50:00, is minutes and seconds, so write hours as 1:05:00: 10 km in 1:05:00 is a pace of 6:30 per kilometre.' },
  ],
  'paint-calculator': [
    { q: 'How much paint do I need for a room?', a: 'Paint = area to paint x coats / coverage. A 4 x 3.5 m room with 2.5 m walls, one door and one window has 34.1 m² of wall; two coats at 10 m² per litre take about 6.8 litres, or 3 tins of 2.5 litres.' },
    { q: 'How many gallons of paint do I need for a 12 x 12 room?', a: 'With 8 ft walls, one door, two windows and two coats at the typical 350 sq ft per US gallon, the walls take about 1.91 gallons, so 2 gallon cans. Choose to paint the ceiling too and its length x width is added to the area.' },
    { q: 'What paint coverage should I enter?', a: 'Leave it at 0 and the tool uses 10 m² per litre or 350 sq ft per US gallon a coat. Coverage printed on tins ranges from about 6 to 16 m² per litre, so enter yours: at 8 m² per litre the 4 x 3.5 m room takes 8.5 litres.' },
    { q: 'Do I need a primer or an extra coat?', a: 'New plaster, bare wood, textured or dark walls and big colour changes need a primer or an extra coat. Set the number of coats to match: the paint scales with it, so one coat on the 4 x 3.5 m room is 3.4 litres.' },
  ],
  'paver-calculator': [
    { q: 'How many pavers do I need for a 12 x 10 patio?', a: 'Divide the area with the extra by the paver size plus the joint on each side. A 12 x 10 ft patio of 4 x 8 in pavers with 1/8 in joints takes about 4.3 pavers per ft²: 568 pavers with the default 10% extra for cuts and breakage.' },
    { q: 'How much gravel and sand go under pavers?', a: 'Each layer is the area x its depth x (1 + extra %), the extra standing in for compaction. For the same patio a 4 in gravel base is 1.63 yd³, about 2.2 US tons of crushed stone, and a 1 in sand bed 0.41 yd³, about 0.53 US tons.' },
    { q: 'What waste factor should I use for herringbone pavers?', a: 'The 10% default covers cuts and breakage in a straight pattern; herringbone and curved edges often need 15%. It is a convention, not a measured figure: at 15% the 12 x 10 ft patio takes 593 pavers instead of 568.' },
    { q: 'Does the paver calculator include edging and joint sand?', a: 'No. Edging, geotextile and joint sand are not counted. Paver sizes are often nominal, so use the actual size printed on the pallet, and the base depth the paver maker’s guide gives for your soil and traffic.' },
  ],
  'percentage-calculator': [
    { q: 'How do I work out a percentage of a number?', a: 'Multiply the number by the percentage and divide by 100: 15% of 80 is 12. The tool also answers the other questions for the same two numbers, such as 80 plus 15%, which is 92.' },
    { q: 'How do I calculate percent change?', a: 'Subtract the old value from the new one, divide by the old value and multiply by 100. From 80 to 100 is a rise of 25%; from 100 to 80 it is a fall of 20%, shown as a negative change.' },
    { q: 'How do I find what percent one number is of another?', a: 'Divide the first number by the second and multiply by 100: 12 is 15% of 80. The answer is not defined when the second number is 0.' },
    { q: 'Why does a 50% rise followed by a 50% fall not get back to the start?', a: 'Percentages compound on the new value. 100 plus 50% is 150, and 150 minus 50% is 75, not 100.' },
  ],
  'pool-volume-calculator': [
    { q: 'How many gallons are in a 32 x 16 pool?', a: 'Multiply the water surface by the average depth, the mean of the shallow and deep ends. A 32 x 16 ft rectangular pool 3.5 to 8 ft deep averages 5.75 ft, so it holds 2,944 ft³: about 22,023 US gallons or 83,365 litres.' },
    { q: 'How do I work out the volume of a round pool?', a: 'The water surface of a round pool is π / 4 x diameter², so enter the diameter as the width. A 24 ft round above ground pool with 4 ft of water holds about 13,536 US gallons, or 51,241 litres.' },
    { q: 'How much water does it take to raise the pool level by an inch?', a: 'The table gives the water in one layer of 1, 3, 6 and 12 in, or 1, 5, 10 and 20 cm in metric. For the 32 x 16 ft pool, 1 in of water is about 319 US gallons and 6 in about 1,915.' },
    { q: 'Is the volume of a kidney shaped pool exact?', a: 'No. Its water surface is taken as 0.75 x length x widest width, an approximation: a 9 x 4.5 m kidney pool 1.1 to 1.9 m deep holds about 45.56 m³. A floor with a steep drop or a hopper holds less than an even slope, so split such a pool into parts.' },
  ],
  'prayer-times-calculator': [
    { q: 'Why do prayer times differ between calculation methods?', a: 'Methods differ in the angle of the sun below the horizon for Fajr and Isha. In London on 1 March 2027 the tool gives Fajr at 04:56 with the Muslim World League method (18 degrees) and at 05:16 with ISNA (15 degrees). A mosque or ministry timetable may also use other coordinates or a precaution; where they differ, the local timetable is the one to follow.' },
    { q: 'How does the Kemenag method work?', a: 'The Kemenag method of Indonesia uses 20 degrees for Fajr (Subuh) and 18 for Isha, adds a 2 minute precaution (ihtiyat) and rounds up. In Jakarta on 18 December 2026 it gives Subuh at 04:12 and Maghrib at 18:06.' },
    { q: 'When does the Ramadan timetable start?', a: 'The Ramadan table follows the Umm al-Qura calendar, where Ramadan 1448 begins on 8 February 2027 and has 29 days, with Imsak 10 minutes before Fajr each day. Countries that start the month on a local Moon sighting can begin or end it a day later.' },
    { q: 'What does the Hanafi option for Asr change?', a: 'By the standard convention Asr starts when a shadow equals the object’s length plus its shadow at noon; with the Hanafi option it must equal twice the length plus the noon shadow, so Asr is later. With the Muslim World League method, in Istanbul on 1 March 2027 the tool gives Asr at 16:24 as standard and 17:10 as Hanafi.' },
  ],
  'recurring-deposit-calculator': [
    { q: 'What is the maturity value of a 5,000 monthly recurring deposit?', a: '5,000 a month for 60 months at 7% a year, compounded quarterly, matures at an estimated 359,663.95: 300,000 deposited and 59,663.95 of interest.' },
    { q: 'Does monthly compounding give more than quarterly on a recurring deposit?', a: 'Slightly. 1,000 a month for 12 months at 6% matures at 12,395.23 with quarterly compounding, the usual convention for a recurring deposit, and at 12,397.24 with monthly compounding.' },
    { q: 'How is recurring deposit interest calculated?', a: 'Each deposit is made at the start of a month and grows until maturity as deposit x (1 + r / k)^(k x m / 12), with r the yearly rate, k the compounding periods a year and m the months left. The maturity value is the sum over every deposit.' },
    { q: 'Are tax and missed deposit penalties included?', a: 'No. No tax on the interest, no penalty for a missed deposit and no rule for closing early are applied. Each provider sets its own rate, compounding and rounding, so its figure can differ.' },
  ],
  'rent-vs-buy-calculator': [
    { q: 'Is it cheaper to rent or buy a home?', a: 'It depends on your figures and how long you stay. For a 300,000 home bought with 60,000 down on a 25 year mortgage at 4%, with buying costs of 5%, selling costs of 3%, upkeep of 1% and price growth of 2% a year, against a rent of 1,300 a month rising 3% a year and savings earning 3% a year, the net cost over 7 years is 64,281.57 for buying and 102,293.87 for renting, so buying is 38,012.30 cheaper.' },
    { q: 'How many years do I need to stay for buying to beat renting?', a: 'The shorter the stay, the more the buying and selling costs weigh. For a 300,000 home with 60,000 down on a 25 year mortgage at 4%, buying costs of 5%, selling costs of 3%, upkeep of 1% and price growth of 2% a year, against a rent of 1,300 a month rising 3% a year and savings earning 3% a year, renting is cheaper over 3 years by 1,887.79 and buying over 4 years by 6,922.73. Change the years you would stay to test your own plans.' },
    { q: 'What does the net cost of buying include?', a: 'The deposit, buying costs, mortgage payments and upkeep, minus what you keep when you sell: the value after price growth, less selling costs and the mortgage left. Renting counts the rent rising each year, minus what the deposit and buying costs would have earned invested.' },
    { q: 'Are taxes and insurance included in rent vs buy?', a: 'No. Taxes, tax reliefs, insurance and service charges are not included, and the price growth, rent increase and return on savings under More options are your own assumptions. It is not financial advice.' },
  ],
  'retirement-age-calculator': [
    { q: 'What is the full retirement age in the US?', a: 'Under the Social Security Amendments of 1983 it is 67 for anyone born in 1960 or later, and 66 and 2 to 10 months for those born 1955 to 1959. Someone born on 10 May 1962 reaches it on 10 May 2029.' },
    { q: 'When can I retire in Germany?', a: 'The Regelaltersgrenze under SGB VI section 235 rises from 65 to 67: 66 and 8 months for people born in 1962 and 67 from 1964. Someone born on 10 May 1962 reaches it on 10 January 2029, and the pension starts on the first day of the following month, 1 February 2029.' },
    { q: 'What is the retirement age in Poland?', a: 'Since 1 October 2017 it is 60 for women and 65 for men. A woman born on 1 September 1970 reaches it on 1 September 2030, and a man born that day on 1 September 2035.' },
    { q: 'Does the calculator cover early retirement?', a: 'Only as a date: it shows the earliest reduced pension, at 62 in the US and 63 in Germany. Early, disability and long career pensions have their own rules, and the ages are those in law at the end of 2026, which parliaments can change.' },
  ],
  'retirement-runway-calculator': [
    { q: 'How long will my retirement savings last?', a: 'As long as the balance covers the gap between your spending and your income. With 300,000 saved, 2,500 of monthly spending and 800 of pension, the draw is 1,700 a month, and at a 2% return after inflation the savings last 209 months, about 17.4 years.' },
    { q: 'How long will savings last with no investment return?', a: 'At 0% the months are simply the savings divided by the monthly draw: 300,000 drawn at 1,700 a month lasts 176 months, about 14.7 years.' },
    { q: 'Can my savings last forever?', a: 'If the return covers the withdrawals, the money does not run out: 300,000 earning 7% a year after inflation covers a draw of 1,700 a month, so the tool shows that it lasts indefinitely. Real markets vary, and the order of good and bad years matters.' },
    { q: 'Are taxes included in the retirement runway?', a: 'No. Taxes on withdrawals are not included, and the tool assumes a steady return and steady spending; it is not financial advice.' },
  ],
  'ring-size-converter': [
    { q: 'What is a US size 7 ring in UK and EU sizes?', a: 'A US 7 has an inner diameter of about 17.4 mm and a circumference of about 54.7 mm. That is N½ in the UK and Australia, 55 in the EU (ISO 8653), 15 in Italy and Spain and 14 in Japan.' },
    { q: 'How do I find my ring size from the diameter in mm?', a: 'Choose inner diameter in mm and type it, as every system measures the inside of the ring. A diameter of 17.3 mm is a US 6.75, a UK N and an EU 54; the EU size is the inner circumference in mm.' },
    { q: 'How are ring sizes converted between systems?', a: 'EU (ISO 8653) is the inner circumference in mm, and Italy, Spain and Switzerland take 40 off it. A US diameter is 11.63 mm plus 0.8255 mm per size; UK letters start at A = 37.8 mm circumference, 1.25 mm a letter (BS 6820); Japan (JIS) is 13 mm plus 1/3 mm per size from size 1.' },
    { q: 'Are ring size charts the same at every jeweller?', a: 'No. Charts from different jewellers differ by up to a quarter size, and fingers are larger when warm and in the evening. For wide bands over 6 mm, go a quarter to a half size up.' },
  ],
  'road-trip-planner': [
    { q: 'How many days do I need for a road trip?', a: 'Each day covers up to your daily driving hours times your average speed: at 80 km/h and 6 hours a day, about 480 km. Legs of 420, 310 and 560 km, 1,290 km in all, take 3 driving days and about 16.1 hours at the wheel.' },
    { q: 'What if one leg is longer than a day’s drive?', a: 'It carries over to the next day, so you need an overnight stop on the way. With the same settings, a single 900 km leg takes 2 days: 480 km on the first and 420 km on the second.' },
    { q: 'Does the planner include breaks and the road distance?', a: 'No. The distances are the ones you enter, so take them from a route planner, and breaks are not included in the driving time shown for each day.' },
  ],
  'roi-calculator': [
    { q: 'How do I calculate ROI?', a: 'Divide the gain by the amount invested and multiply by 100. 10,000 that grew to 15,000 is a gain of 5,000, a 50% ROI, or 1.5 times the money invested.' },
    { q: 'What is the annualized return on an investment?', a: 'The constant yearly rate that turns the amount invested into the value now: (value now / invested)^(1 / years) - 1. 10,000 that grew to 15,000 over 5 years is about 8.45% a year, which lets you compare investments held for different lengths of time.' },
    { q: 'Can ROI be negative?', a: 'Yes, when the value now is below the amount invested. 10,000 that fell to 8,000 over 2 years is a loss of 20%, or about 10.56% a year.' },
    { q: 'Does ROI include dividends, fees and taxes?', a: 'No. It compares one sum in with one sum out: deposits or withdrawals in between, dividends paid out, fees, taxes and inflation are not included. For regular savings, use the compound interest calculator.' },
  ],
  'roof-pitch-calculator': [
    { q: 'How do I calculate roof pitch?', a: 'Pitch = rise / run x 12, in inches of rise per 12 in of run. A roof that rises 6 in for every 12 in has a 6/12 pitch: an angle of 26.6°, a slope of 50% and a pitch factor of 1.118.' },
    { q: 'How do I convert a roof angle to a pitch?', a: 'Pitch = 12 x tan(angle), and the slope is the rise divided by the run. A 30° roof is a 6.93/12 pitch, and a 35° roof an 8.4/12 pitch with a slope of 70%.' },
    { q: 'How long are the rafters for a 24 ft wide roof?', a: 'On a gable each rafter runs half the span, and its length is (run + overhang) x pitch factor. At 6/12 on a 24 ft span a rafter is 13.42 ft from the ridge to the wall line, and 14.53 ft (4.43 m) with a 1 ft overhang. Cuts change the board, so buy the next standard length up.' },
    { q: 'What is the minimum roof pitch for shingles?', a: 'The tool does not set one: building codes and roofing products set minimum pitches, and many shingles need at least 2/12 to 4/12. Check the product sheet and the rules that apply to your home; to count shingles, use the roofing calculator.' },
  ],
  'sales-tax-vat-calculator': [
    { q: 'How do I add VAT to a price?', a: 'Multiply the net price by (1 + rate / 100). 100 plus 20% VAT is 120, of which 20 is tax; 50 plus a sales tax of 8.875% is 54.44.' },
    { q: 'How do I remove VAT from a price that includes it?', a: 'Divide by (1 + rate / 100); do not subtract the rate. 120 including 20% VAT is 100 net with 20 of tax, which is 16.67% of the gross price. 1,100 including 10% is 1,000 net.' },
    { q: 'Which VAT or sales tax rate should I use?', a: 'The one that applies to your sale: rates differ by country, region and product, and food, books and transport often have reduced rates. The tool uses the rate you enter; it is not tax advice or an official rate.' },
    { q: 'Why can my receipt differ by a cent?', a: 'The tool rounds the total once, while a receipt that rounds the tax on each line can end up a cent different.' },
  ],
  'shoe-size-converter': [
    { q: 'What is EU 42 in US and UK shoe sizes?', a: 'With the standard conversions the tool uses, EU 42 is UK 8, US men 9 and US women 10.5, for a foot of about 26.5 cm. Brands and countries differ by up to one size, so check the brand’s chart when one exists.' },
    { q: 'How are shoe sizes converted?', a: 'From the length of the shoe last, about 1.5 cm longer than the foot. EU = 1.5 x last length in cm; UK adult = 3 x last length in inches, less 25; US men = UK + 1 and US women = US men + 1.5. Results are rounded to the nearest half size.' },
    { q: 'How do I find my shoe size from my foot length?', a: 'Choose foot length in cm and enter it; Japan and Mondopoint (ISO 9407) use the foot length in cm itself. A 24.5 cm foot is about EU 39, UK 5.5, US men 6.5 and US women 8.' },
    { q: 'Does the shoe size converter work for children’s shoes?', a: 'No. It covers adult sizes only: children’s UK and US sizes count from a different starting point, so the adult conversions here do not apply to them.' },
  ],
  'siding-calculator': [
    { q: 'How many squares of siding do I need?', a: 'Add the walls and gables, take off the doors and windows, add the extra and divide the square feet by 100. Two 40 x 9 ft walls, two 30 x 9 ft walls and two 30 x 7.5 ft gables, less ten windows and two doors, leave 1,295 ft²: 14.25 squares with the default 10% extra.' },
    { q: 'How do I calculate the area of a gable for siding?', a: 'A gable is a triangle: base x height / 2, with the height measured from the eaves line to the peak. Two gables 30 ft wide and 7.5 ft high add 225 ft². The roof pitch calculator can work out the gable height.' },
    { q: 'How many boards of lap siding do I need?', a: 'Divide the area to order by the exposure, the visible face of one course, then by the board length. At a 7 in exposure the example house takes 2,442 ft of siding, or 204 boards 12 ft long; at a 5 in exposure it takes 285 boards.' },
    { q: 'Does the siding estimate include trim?', a: 'No. Corner posts, J channel, starter strip, soffit, fascia and house wrap are sold by the piece or the roll and are not included. Coverage per box and the exposure differ by product, so check the label of the siding you buy.' },
  ],
  'simple-interest-calculator': [
    { q: 'How do I calculate simple interest?', a: 'Multiply the principal by the yearly rate as a decimal and by the time in years. 10,000 at 5% a year for 3 years earns 10,000 x 0.05 x 3 = 1,500, for a total of 11,500.' },
    { q: 'What is the difference between simple and compound interest?', a: 'Simple interest is paid on the principal only, never on earlier interest. Compounded once a year, the same 10,000 at 5% for 3 years grows to 11,576.25, so compounding adds 76.25.' },
    { q: 'How do I work out simple interest for months?', a: 'Use the time in years as months / 12. 2,500 at 3.5% for 18 months, 1 year and 6 months, earns 131.25, a total of 2,631.25.' },
    { q: 'Do banks use simple interest?', a: 'Most savings accounts and loans compound, so use the compound interest or loan calculator for those. Where simple interest is used, banks may count days (actual/360 or actual/365), charge fees or tax the interest.' },
  ],
  'sip-calculator': [
    { q: 'How much will a SIP of 10,000 a month grow to in 10 years?', a: 'At an expected 12% a year, invested at the start of every month, the estimate is 2,323,390.76: 1,200,000 paid in and 1,123,390.76 of estimated gains. Real returns move up and down, so this is not a promised return.' },
    { q: 'How much does a 1% expense ratio cost on a SIP?', a: 'The tool takes a yearly cost off the return. On the same 10,000 a month for 10 years at 12%, a 1% yearly cost brings the value down to 2,189,872.88, a cost drag of 133,517.88.' },
    { q: 'What is a step-up SIP?', a: 'One where the monthly amount rises once a year, from the second year. Raising 10,000 a month by 10% every year at 12% for 10 years lifts the estimate to 3,374,326.26, with 23,579.48 a month in the last year.' },
    { q: 'Why do SIP calculators give different results?', a: 'They use different conventions. This one uses a monthly rate of the yearly return / 12, as most SIP calculators do; some use the effective monthly rate, which gives a slightly lower value. Investing 10,000 at the end of each month for 10 years at 12% a year also gives less: 2,300,386.89 instead of 2,323,390.76.' },
  ],
  'sleep-cycle-calculator': [
    { q: 'What time should I go to bed to wake up at 6:30?', a: 'The tool counts back whole sleep cycles of about 90 minutes plus about 15 minutes to fall asleep. To wake at 06:30 after five cycles (7.5 hours) it gives a bedtime of 22:45; six cycles mean 21:15 and four cycles 00:15.' },
    { q: 'If I go to bed at 11 pm, when should I wake up?', a: 'Going to bed at 23:00, the tool adds 15 minutes to fall asleep and whole cycles of 90 minutes: 06:45 after five cycles, 05:15 after four and 08:15 after six.' },
    { q: 'Can I change the length of a sleep cycle?', a: 'Yes. Cycles of 90 minutes and 15 minutes to fall asleep are averages, and both can be changed under More options. With 100 minute cycles, waking at 06:30 after five cycles means a bedtime of 21:55.' },
    { q: 'Is the sleep cycle calculator medical advice?', a: 'No. It adds or subtracts whole cycles of an average length from the time you enter, and cycle length varies from person to person and night to night. Across time zones, set the times in the zone where you sleep.' },
  ],
  'sod-calculator': [
    { q: 'How many rolls of sod do I need?', a: 'Multiply the lawn area by one plus the extra, then divide by the area of one roll and round up. A 30 x 20 ft lawn is 600 ft²; with the default 5% extra, order 630 ft², or 63 rolls of 2 x 5 ft (10 ft²).' },
    { q: 'How many pallets of sod do I need for my lawn?', a: 'Divide the area to order by the area on one pallet, about 450 ft² in the US and about 50 m² in the UK and Europe. The 30 x 20 ft lawn takes 1.4 pallets; a price per pallet is charged on whole pallets, 2 here.' },
    { q: 'How much turf do I need in square metres?', a: 'In the UK and Europe, where 1 m² rolls are common, 50 m² of lawn with 5% extra is 52.5 m² to order, or 53 rolls. Roll and pallet sizes differ between growers and grass types, so enter your grower’s own sizes when they differ.' },
    { q: 'How much extra sod should I order?', a: 'The 5% default covers cuts along edges and beds, and curved or narrow lawns often need 10%. It is a convention, not a measured figure: at 10% the 30 x 20 ft lawn takes 66 rolls instead of 63.' },
  ],
  'speed-distance-time-calculator': [
    { q: 'How long does it take to travel 450 km at 90 km/h?', a: 'Time is distance divided by speed: 450 / 90 = 5 hours. The table repeats the distance at other speeds, so the same 450 km take 3 h 45 min at 120 km/h and 90 hours at a walking pace of 5 km/h.' },
    { q: 'How do I calculate average speed?', a: 'Divide the distance by the time in hours, where the hours are hours plus minutes divided by 60. 300 miles in 4 h 30 min is 300 / 4.5, an average of 66.7 mph, or about 107.3 km/h.' },
    { q: 'How far will I travel at 120 km/h in 2 hours 15 minutes?', a: 'Distance is speed times time: 120 x 2.25 = 270 km, or about 167.77 miles. Speeds and distances use one unit, so enter miles with mph and kilometres with km/h.' },
    { q: 'Why does my real trip take longer than the result?', a: 'The result is an average over the whole trip. It does not plan breaks, traffic, border waits or speed limits; the driving time calculator adds breaks to a drive.' },
  ],
  'square-footage-calculator': [
    { q: 'How do I calculate the square footage of a room?', a: 'Multiply the length by the width in feet. A room 12 by 10 ft is 120 ft², and with an 8 by 6 ft hallway the total is 168 ft², or 15.61 m².' },
    { q: 'How do I measure an L shaped room?', a: 'Split it into rectangles, add a row for each and add them up; a cut out row subtracts a rectangle. A flat of 6 x 4 m and 3 x 2.5 m with a 1 x 0.8 m cut out has a total of 30.7 m², or 330.45 ft².' },
    { q: 'How do I find the area of a circle or a triangle?', a: 'A circle is π x diameter² / 4 and a triangle is base x height / 2. A round patio 10 ft across is 78.54 ft², and a triangle with a 10 ft base and a 6 ft height is 30 ft².' },
    { q: 'Why can a listing’s living area differ from the floor area?', a: 'A listing can follow other rules: the German Wohnflächenverordnung, for example, leaves out floor under 1 m of headroom and counts floor between 1 and 2 m at half. The tool measures wall to wall at floor level.' },
  ],
  'sunrise-sunset-calculator': [
    { q: 'What time does the sun rise and set in London on 21 June?', a: 'On 21 June 2027 the calculator gives sunrise in London at 04:42 and sunset at 21:21, local time (UTC+01:00), for 16 h 38 min of daylight.' },
    { q: 'How is the time of sunrise defined?', a: 'Sunrise and sunset are when the top of the sun touches the horizon, allowing for refraction: the sun’s centre is then 0.833 degrees below it. First and last light (civil twilight) are at 6 degrees below. In London on 21 December 2026, first light is at 07:23, sunrise at 08:03, sunset at 15:53 and last light at 16:33.' },
    { q: 'When is the golden hour?', a: 'The calculator counts the golden hour while the sun is lower than 6 degrees above the horizon. In Lisbon on 21 December 2026 the morning golden hour ends at 08:32 and the evening one starts at 16:36, with sunset at 17:18.' },
    { q: 'Why does the sun rise later than the time shown?', a: 'The calculator assumes a flat, clear horizon at sea level, so hills, buildings and weather change what you see. Away from the polar regions it is accurate to about a minute; near the poles the sun may not rise or set at all, which the tool reports.' },
  ],
  'swp-calculator': [
    { q: 'How long will 500,000 last withdrawing 4,000 a month?', a: 'At an expected 7% a year, with each withdrawal taken at the start of the month, the money runs out in year 19, month 6, after 887,671.27 has been paid out. The estimate assumes a steady return.' },
    { q: 'What is the maximum monthly withdrawal that lasts 20 years?', a: 'The tool works out the largest level withdrawal that lasts the whole period. From 500,000 at 7% a year over 20 years it is 3,854.01 a month, rounded down to the cent so that it lasts.' },
    { q: 'What happens if I raise the withdrawal every year?', a: 'The money runs out sooner. Raising the 4,000 by 5% a year, from the second year, runs 500,000 at 7% out in year 13, month 1; to last 20 years with that increase, the withdrawal would have to start at 2,606.46.' },
    { q: 'Does the SWP calculator allow for market falls?', a: 'No. It uses one steady return, while a real portfolio rises and falls, and losses in the first years shorten how long the money lasts more than the average return suggests. No tax, exit load or product rule is applied.' },
  ],
  'tile-calculator': [
    { q: 'How many tiles do I need for a 4 x 3 m floor?', a: 'Divide the area by the area of one tile plus its grout joint, then add the waste allowance. A 4 x 3 m floor is 12 m²; 60 x 30 cm tiles with a 3 mm joint cover it with 65.7 tiles, so buy 73 with 10% waste.' },
    { q: 'How much waste should I allow for tiles?', a: 'The 10% default suits straight layouts; diagonal or herringbone layouts need 15% or more. At 15% the same 4 x 3 m floor takes 76 tiles instead of 73, and the table shows waste from 0 to 20% side by side.' },
    { q: 'How many boxes of tiles do I need?', a: 'Enter the tiles per box under More options and the boxes are rounded up. A 10 x 8 ft bathroom with 12 x 12 in tiles takes 87 tiles with 10% waste: 9 boxes of 10, which at 24.99 a box cost 224.91.' },
    { q: 'Can I use the tile calculator for an L shaped room?', a: 'Yes, in parts. The tool is for rectangular areas, so split an L shaped room into rectangles and add them, and subtract large fixed units such as a shower tray. Buy all boxes from the same batch.' },
  ],
  'time-calculator': [
    { q: 'How do I add hours and minutes together?', a: 'Add the seconds, minutes and hours separately, carrying every 60 seconds to a minute and every 60 minutes to an hour. 2 hours 45 minutes 30 seconds plus 1 hour 20 minutes is 4:05:30, or 4.09 decimal hours.' },
    { q: 'How do I add up the time of two flight legs?', a: 'Enter each leg as hours and minutes: two parts such as 2:45 are hours and minutes. 2:45 plus 7:50 is 10:35:00, or 635 minutes in total.' },
    { q: 'How do I convert hours and minutes to decimal hours?', a: 'Divide the total seconds by 3,600, the form timesheets and invoices usually need. 8 hours minus 1h 15m is 6:45:00, or 6.75 decimal hours; a bare number is read as hours, so 1.5 is 1 hour 30 minutes.' },
    { q: 'What does a negative result mean?', a: 'It means the second duration is longer than the first: 1:30 minus 2:00 gives a result of minus 30 minutes. To count the time between two clock times, use the work hours calculator instead.' },
  ],
  'travel-expense-report-calculator': [
    { q: 'How do I total an expense report in another currency?', a: 'Enter each expense with its exchange rate: the tool multiplies the amount by the rate and adds the expenses up by category. A hotel bill of 400 at a rate of 1.1 counts as 440 in your currency.' },
    { q: 'How are policy limits checked on an expense report?', a: 'Lodging is compared with the limit per night times the nights, meals with the limit per day times the days, and transport and other costs with a limit per trip. At 170 a night for 3 nights, lodging up to 510 is within policy; at 40 a day for 4 days, meals up to 160.' },
    { q: 'What happens if meals go over the policy limit?', a: 'The tool shows the part above policy. With meals of 200 against a limit of 160, 40 is above policy, so of 900 in total, 860 is within policy.' },
    { q: 'Are tax-free allowances applied?', a: 'No. Your company’s policy decides what is claimable, and tax-free allowances are not applied. Limits set to zero are not checked, and the amounts stay in your browser.' },
  ],
  'wallpaper-calculator': [
    { q: 'How many rolls of wallpaper do I need?', a: 'Count strips, not square metres. A 4 x 3.5 m room with 2.5 m walls, less a door and a window, takes 25 strips of 53 cm paper; each strip is 2.6 m with 10 cm to trim, so a 10.05 m roll gives 3 strips: 9 rolls, or 10 with 10% spare.' },
    { q: 'How does a pattern repeat change the number of wallpaper rolls?', a: 'Each strip is the wall height plus the pattern repeat plus 10 cm to trim, and a roll gives only whole strips. With 2.7 m walls a 64 cm repeat makes each strip 3.44 m, so a European roll gives 2 strips instead of 3, and the same room takes 13 rolls instead of 9.' },
    { q: 'What roll sizes does the wallpaper calculator use?', a: 'European 53 cm x 10.05 m, US double roll 20.5 in x 33 ft (0.52 x 10.06 m) and wide 70 cm x 10.05 m; choose Other size for any other roll. A 12 x 14 ft room with 8 ft walls and a 21 in repeat takes 9 US double rolls.' },
    { q: 'Why should I buy a spare roll of wallpaper?', a: 'The paper above doors and below windows is not counted, and it usually comes from the spare roll. Buy every roll from the same batch (lot) number, because the shades can differ between batches.' },
  ],
  'week-number': [
    { q: 'What week number is 19 December 2026?', a: 'ISO week 51 of 2026, written 2026-W51, which runs from Monday 14 December to Sunday 20 December 2026. On a US calendar it is week 51 too.' },
    { q: 'Why is 1 January 2027 in week 53?', a: 'ISO week 1 is the week with the year’s first Thursday, and weeks run Monday to Sunday. 1 January 2027 falls in the week of 28 December 2026 to 3 January 2027, which is week 53 of 2026; ISO week 1 of 2027 starts on 4 January 2027. US calendars count 1 January as week 1.' },
    { q: 'Does a year have 52 or 53 weeks?', a: 'A year has 52 or 53 ISO weeks: 53 when 28 December falls in week 53, which happens in years starting on a Thursday and in leap years starting on a Wednesday. 2026 has 53 ISO weeks and 2027 has 52.' },
    { q: 'Why do ISO and US week numbers differ?', a: 'US calendars start the week on Sunday and count the week holding 1 January as week 1, so the two numbers can differ by one. 4 January 2027 is in ISO week 1 but in US week 2.' },
  ],
  'late-payment-interest-calculator': [
    { q: 'How do I calculate late payment interest per day?', a: 'Multiply the amount by the yearly rate and divide by 365, then multiply by the days late. Under the UK rule with a Bank Rate of 4.00% the rate is 12%, so 10,000 earns 3.29 a day and 295.89 after 90 days.' },
    { q: 'What is the statutory interest rate on late payments in the UK?', a: 'For business to business debts it is 8% a year over the Bank of England Bank Rate in force on 30 June or 31 December before the interest starts to run. That rate then applies for the whole delay, unless the contract sets its own remedy.' },
    { q: 'What is the German Verzugszins for a late invoice?', a: 'Under § 288 BGB it is 9 points over the base rate when no consumer is party to the contract, and 5 points when a consumer is involved. With the base rate of 2.02% from 1 January 2027 that is 11.02% or 7.02% a year.' },
    { q: 'Can I also claim a fixed sum for recovery costs?', a: 'Yes, in most business to business cases. The EU Directive sets at least EUR 40, Germany a lump sum of EUR 40 when the debtor is not a consumer, and the UK 40, 70 or 100 pounds by the size of the debt, on top of the interest.' },
  ],
  'stamp-duty-calculator': [
    { q: 'How much Stamp Duty do I pay on a 295,000 house?', a: 'At the standard rates in England and Northern Ireland: nothing on the first 125,000, 2% on the next 125,000 (2,500) and 5% on the last 45,000 (2,250), so 4,750 in total, about 1.61% of the price.' },
    { q: 'Do first-time buyers pay Stamp Duty?', a: 'Not up to 300,000. From 300,001 to 500,000 they pay 5% on the part above 300,000, so 10,000 on a 500,000 home. Above 500,000 the relief cannot be claimed and the standard rates apply to the whole price.' },
    { q: 'How much extra is Stamp Duty on a second home?', a: 'The higher rates add 5% to every band when the purchase means you will own more than one home, so a 300,000 additional home costs 20,000 instead of 5,000. A buyer not resident in the UK adds a further 2%.' },
    { q: 'Does this calculator work for Scotland or Wales?', a: 'No. Stamp Duty Land Tax applies in England and Northern Ireland. Scotland charges Land and Buildings Transaction Tax and Wales Land Transaction Tax, with their own bands, set out by Revenue Scotland and the Welsh Revenue Authority.' },
  ],
  'take-home-pay-calculator': [
    { q: 'What is my take-home pay on a 35,000 salary in the UK?', a: 'In England, Wales or Northern Ireland in 2026 to 2027: income tax of 4,486.00 and National Insurance of 1,794.40, leaving 28,719.60 a year, which is 2,393.30 a month or 552.30 a week with a standard tax code.' },
    { q: 'How much tax do I pay on 60,000 in 2026 to 2027?', a: 'Income tax of 11,432.00 (20% on 37,700 and 40% on the remaining 9,730 above the allowance) and National Insurance of 3,210.60, so take-home pay is 45,357.40 a year, or 3,779.78 a month.' },
    { q: 'Why is the tax so high between 100,000 and 125,140?', a: 'The personal allowance falls by 1 for every 2 earned above 100,000, so each extra pound is taxed at 40% and also removes 50p of allowance. With National Insurance at 2%, 62% of each extra pound goes; on 110,000 the allowance is 7,570.' },
    { q: 'Does the calculator cover Scotland?', a: 'No. Scottish taxpayers pay Scottish income tax bands from 19% to 48%, so their take-home pay differs. The UK module covers England, Wales and Northern Ireland, which share the same income tax rates in 2026 to 2027.' },
  ],
};

// The questions written from each page for the approved tools that had none
// (faq-tools.js). A hand-written entry above wins.
for (const [slug, list] of Object.entries(TOOL_FAQ)) if (!ENGINE_FAQ[slug]) ENGINE_FAQ[slug] = list;
// Their questions on the published localized pages (faq-tools-l10n.js), in the
// page's language; an entry in faq-l10n.js wins.
for (const [lang, bySlug] of Object.entries(TOOL_FAQ_L10N)) {
  FAQ_L10N[lang] ||= {};
  for (const [slug, list] of Object.entries(bySlug)) if (!FAQ_L10N[lang][slug]) FAQ_L10N[lang][slug] = list;
}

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
