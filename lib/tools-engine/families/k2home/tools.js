// Family k2home: tool definitions (owned by its builder).
// Home, garden, farm, kitchen, party and craft measurements: field work rate,
// garden ponds, archery draw length, cake pricing, toilet paper, popcorn, reel
// line capacity, round pens, sealant, barbecue quantities, diapers, bean bag
// filling, egg boiling time, coverage rates and half square triangles. Ids
// use the QR prefix, batch 36. HOLD until the owner approves them. Prices,
// amounts per person and supply rates are the reader's inputs. No research
// figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { K2H_MONEY_MAX } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = {
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_K_MEASURED', riskClass: 'low', batch: 36, engineId: 'EVERYDAY',
  family: 'k2home', category: 'everyday', sourceIds: [], sources: [], cta: 'move', cta2: 'areas',
};
const KITCHEN = { ...common, cta: 'stay', cta2: 'work' };
const MONEY = { ...common, category: 'finance', simulation: true, cta: 'work', cta2: 'areas' };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const money = (path, label) => ({ path, format: 'money', label });

// ---- Sources --------------------------------------------------------------------
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors (1 in = 2.54 cm, 1 ft = 0.3048 m, 1 US gal = 231 in³ = 3.785411784 L, 1 acre = 43,560 ft²), accessed 19 December 2026', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const ISU_FIELD = { name: 'Iowa State University Extension and Outreach, Estimating the Field Capacity of Farm Machines (Ag Decision Maker A3-24, PM 696, H. Mark Hanna, 2016): theoretical capacity = width (ft) x speed (mph) / 8.25 acres per hour, effective capacity = theoretical capacity x field efficiency, read 27 December 2026', url: 'https://dr.lib.iastate.edu/handle/20.500.12876/58044' };
const ARCHERY360 = { name: 'Archery 360, Archery lingo: draw length (arm span from middle fingertip to middle fingertip divided by 2.5), accessed 19 December 2026', url: 'https://archery360.com/2021/05/04/dialing-in-your-draw-length/' };
const POPCORN = { name: 'The Popcorn Board, Unpopped to popped (1/8 cup or 2 tablespoons of kernels yield 1 quart of popped popcorn), accessed 19 December 2026', url: 'https://popcorn.org/Recipes/Unpopped-to-Popped' };
const WILLIAMS = { name: 'C. D. H. Williams, University of Exeter: Boiling an egg (time from the egg mass, its starting temperature and a yolk edge of 63 °C), accessed 19 December 2026', url: 'https://www.exeter.ac.uk/research-centres/theoretical-physics/boiling-an-egg/' };
const ATM = { name: 'U.S. Standard Atmosphere 1976 (NOAA, NASA, USAF): pressure in the troposphere p = 101,325 Pa x (1 - 2.25577 x 10⁻⁵ h)^5.25588', url: 'https://ntrs.nasa.gov/citations/19770009539' };
const ANTOINE = { name: 'NIST Chemistry WebBook, water: vapour pressure (Antoine equation parameters), accessed 19 December 2026', url: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=4' };
const EU_EGG = { name: 'Commission Regulation (EC) No 589/2008, Article 4: egg weight grades (XL 73 g and more, L 63 to 73 g, M 53 to 63 g, S under 53 g)', url: 'https://eur-lex.europa.eu/eli/reg/2008/589/oj' };

export function TOOLS(currency) {
  return [
    // ---- 1. Acres per hour -----------------------------------------------------------
    {
      ...common, id: 'QR001', slug: 'acres-per-hour-calculator', fn: 'khAcresPerHour', sources: [ISU_FIELD, NIST],
      name: 'Acres per Hour Calculator', line: 'Field capacity of a tractor, sprayer or mower',
      title: 'Acres per Hour Calculator: Field Capacity | LIVDAR',
      description: 'Work out how many acres or hectares per hour a machine covers from its speed, working width and field efficiency, and how long a field will take.',
      h1: 'Acres per hour calculator',
      intro: 'Enter the travel speed, the working width of the implement and the field efficiency, the share of time it really works at full width. Add the field size to see the hours it takes.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'mph, feet and acres'], ['metric', 'km/h, metres and hectares']]), presets: { us: { speed: 6, width: 30, area: 160 }, metric: { speed: 10, width: 9, area: 65 } } }),
        f('speed', 'number', { label: 'Travel speed (mph or km/h)', default: 6, min: 0.1, max: 50, step: 0.1 }),
        f('width', 'number', { label: 'Working width (ft or m)', default: 30, min: 0.1, max: 200 }),
        f('efficiency', 'number', { label: 'Field efficiency', suffix: '%', default: 80, min: 1, max: 100, hint: 'Time spent working at full width; turns, overlap and refilling take the rest.' }),
        f('area', 'number', { label: 'Field size (acres or hectares)', default: 160, min: 0, max: 1000000 }),
      ],
      output: {
        headline: q('rate', 'Effective field capacity'),
        stats: [q('other', 'In the other unit'), q('theoretical', 'Theoretical capacity at 100%'), q('hours', 'Hours for the field'), q('perDay', 'Covered in an 8 hour day'), q('lost', 'Lost to turns and stops')],
      },
      answer: 'Effective capacity = speed x width x efficiency / 8.25 in acres per hour, with the speed in mph and the width in feet. A 30 ft sprayer at 6 mph covers 6 x 30 / 8.25 = 21.8 acres per hour in theory; at 80% field efficiency that is 17.5 acres per hour, so a 160 acre field takes about 9.2 hours.',
      method: [
        'Acres per hour = mph x feet x efficiency / 8.25, because a mile is 5,280 ft and an acre 43,560 ft² (Iowa State University Extension, A3-24).',
        'Hectares per hour = km/h x metres x efficiency / 10, because a hectare is 10,000 m².',
        'Hours for a field = field size / effective capacity.',
      ],
      limits: [
        'The field efficiency is your estimate; it falls in small or odd shaped fields and with frequent refilling.',
        'Overlap between passes is part of the efficiency, not of the width.',
      ],
      examples: [
        { id: 'sprayer', title: '30 ft sprayer at 6 mph, 160 acres', input: { unit: 'us', speed: 6, width: 30, efficiency: 80, area: 160 } },
        { id: 'metric', title: '9 m drill at 10 km/h, 65 ha', input: { unit: 'metric', speed: 10, width: 9, efficiency: 70, area: 65 } },
      ],
      related: ['price-per-acre-calculator', 'square-feet-to-acres', 'round-pen-calculator'],
    },
    // ---- 2. Pond ------------------------------------------------------------------------
    {
      ...common, id: 'QR002', slug: 'pond-calculator', fn: 'khPond', sources: [NIST],
      name: 'Pond Calculator', line: 'Pond volume, liner size and pump flow',
      title: 'Pond Calculator: Volume, Liner Size and Pump Flow | LIVDAR',
      description: 'Work out how much water a garden pond holds, the liner size to buy with an overlap on every edge, and the pump flow to turn the water over in the hours you choose.',
      h1: 'Pond calculator',
      intro: 'Pick the shape and enter the longest length and width and the average depth. The liner covers the bottom, both walls and the overlap you leave on the edge.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'ft', options: opts([['ft', 'Feet and US gallons'], ['m', 'Metres and litres']]), presets: { ft: { length: 10, width: 8, depth: 2, overlap: 1 }, m: { length: 3, width: 2.5, depth: 0.6, overlap: 0.3 } } }),
        f('shape', 'select', { label: 'Shape', default: 'rect', options: opts([['rect', 'Rectangle or square'], ['round', 'Round'], ['oval', 'Oval']]) }),
        f('length', 'number', { label: 'Length, or diameter of a round pond', default: 10, min: 0.1, max: 1000 }),
        f('width', 'number', { label: 'Width', default: 8, min: 0.1, max: 1000, ...show('shape', 'rect', 'oval') }),
        f('depth', 'number', { label: 'Average depth', default: 2, min: 0.05, max: 30 }),
        f('overlap', 'number', { label: 'Liner overlap on each edge', default: 1, min: 0, max: 10 }),
        f('maxDepth', 'number', { label: 'Deepest point, for the liner (optional)', required: false, exclusiveMin: 0, max: 30, advanced: true, hint: 'For a pond with shelves or sloped sides; leave empty when the depth is the same everywhere.' }),
        f('turnover', 'number', { label: 'Turn the water over every', suffix: 'h', default: 2, min: 0.25, max: 48, hint: 'Your choice: the pump moves the whole volume in this time.' }),
      ],
      output: {
        headline: q('volume', 'Water in the pond'),
        stats: [q('other', 'In the other unit'), q('cubic', 'Volume'), q('linerLength', 'Liner length'), q('linerWidth', 'Liner width'), q('linerArea', 'Liner area'), q('surface', 'Water surface'), q('pump', 'Pump flow')],
      },
      answer: 'A 10 x 8 ft pond, 2 ft deep on average, holds 160 ft³, which is 160 x 1,728 / 231 = 1,197 US gallons. Its liner must cover the length plus both walls and the overlap: 10 + 2 x 2 + 2 x 1 = 16 ft by 8 + 4 + 2 = 14 ft. To turn the water over every 2 hours, the pump needs about 598 gallons per hour.',
      method: [
        'Volume = surface x average depth; a round surface is π d² / 4, an oval π L W / 4. 1 US gallon = 231 in³ and 1 ft³ = 7.4805 gal (NIST SP 811).',
        'Liner = (length + 2 x depth + 2 x overlap) by (width + 2 x depth + 2 x overlap), with the deepest point as the depth when you enter it (otherwise the average depth).',
        'Pump flow = volume / turnover time.',
      ],
      limits: [
        'Shelves and sloped sides hold less water than a box; use the average depth for the volume and the deepest point for the liner.',
        'Pump flow falls with the head height and pipe length: check the pump curve.',
      ],
      examples: [
        { id: 'rect', title: '10 x 8 ft pond, 2 ft deep', input: { unit: 'ft', shape: 'rect', length: 10, width: 8, depth: 2, overlap: 1, turnover: 2 } },
        { id: 'round', title: 'Round pond 2.5 m across, 0.6 m deep', input: { unit: 'm', shape: 'round', length: 2.5, depth: 0.6, overlap: 0.3, turnover: 1 } },
      ],
      related: ['pool-volume-calculator', 'bean-bag-filling-calculator', 'psi-to-gpm-calculator'],
    },
    // ---- 3. Draw length ---------------------------------------------------------------
    {
      ...common, id: 'QR003', slug: 'draw-length-calculator', fn: 'khDrawLength', sources: [ARCHERY360, NIST],
      name: 'Draw Length Calculator', line: 'Archery draw length from your arm span',
      title: 'Draw Length Calculator: Archery Draw from Arm Span | LIVDAR',
      description: 'Estimate your archery draw length from your arm span, fingertip to fingertip, divided by 2.5, in inches and centimetres, rounded to the nearest half inch.',
      h1: 'Draw length calculator',
      intro: 'Stand straight with your arms out to the sides, palms forward, and have someone measure from one middle fingertip to the other. That span divided by 2.5 is a starting draw length.',
      inputs: [
        f('unit', 'select', { label: 'Span measured in', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { span: 70 }, cm: { span: 178 } } }),
        f('span', 'number', { label: 'Arm span, fingertip to fingertip', default: 70, min: 30, max: 254, crossCheck: true, hint: 'From 30 to 100 in, or 76 to 254 cm.' }),
      ],
      output: {
        headline: q('draw', 'Draw length'),
        stats: [q('other', 'In the other unit'), q('halfInch', 'Rounded to the nearest half inch'), q('spanIn', 'Arm span in inches')],
      },
      answer: 'Draw length is about the arm span divided by 2.5. A 70 in span gives 70 / 2.5 = 28 in (71.1 cm). A 73 in span gives 29.2 in, or 29 in to the nearest half inch, the step most compound bows are set in.',
      method: [
        'Draw length = arm span / 2.5, the span measured from middle fingertip to middle fingertip with the arms held out in a T (Archery 360).',
        '1 in = 2.54 cm exactly (NIST SP 811); compound bows are usually set in half inch steps.',
      ],
      limits: [
        'A rule of thumb: posture, anchor point and bow type change the right setting, so confirm it at full draw in a bow shop.',
      ],
      examples: [
        { id: 'adult', title: '70 in arm span', input: { unit: 'in', span: 70 } },
        { id: 'metric', title: '185 cm arm span', input: { unit: 'cm', span: 185 } },
      ],
      related: ['fishing-reel-line-capacity-calculator', 'cm-to-inches', 'length-converter'],
    },
    // ---- 4. Cake pricing --------------------------------------------------------------------
    {
      ...MONEY, id: 'QR004', slug: 'cake-pricing-calculator', fn: 'khCakePrice', sources: [],
      name: 'Cake Pricing Calculator', line: 'Price a cake from ingredients, time and markup',
      title: 'Cake Pricing Calculator: What to Charge for a Cake | LIVDAR',
      description: 'Price a cake from the ingredients, packaging, the hours you spend at your own hourly rate, an overhead share and your markup, with the price per serving and the profit.',
      h1: 'Cake pricing calculator',
      intro: 'Add up what the cake costs you, including your time at the hourly rate you want to earn. Overhead covers power, equipment and fees; the markup is your profit on top.',
      inputs: [
        f('ingredients', 'number', { label: 'Ingredients', default: 18, min: 0, max: K2H_MONEY_MAX, step: 0.01 }),
        f('packaging', 'number', { label: 'Box, board and decorations', default: 4, min: 0, max: K2H_MONEY_MAX, step: 0.01 }),
        f('hours', 'number', { label: 'Hours of work', default: 3, min: 0, max: 1000, step: 0.25 }),
        f('rate', 'number', { label: 'Your hourly rate', default: 15, min: 0, max: 1000000, step: 0.01 }),
        f('overheadPct', 'number', { label: 'Overhead (power, equipment, fees)', suffix: '%', default: 10, min: 0, max: 200 }),
        f('markupPct', 'number', { label: 'Markup', suffix: '%', default: 30, min: 0, max: 1000 }),
        f('servings', 'integer', { label: 'Servings', default: 20, min: 1, max: 10000 }),
        currency(),
      ],
      output: {
        headline: money('price', 'Price to charge'),
        stats: [money('perServing', 'Price per serving'), money('cost', 'Your full cost'), money('labour', 'Your time'), money('overhead', 'Overhead'), money('profit', 'Profit'), q('margin', 'Profit margin on the price'), money('costPerServing', 'Cost per serving')],
      },
      answer: 'Cost = ingredients + packaging + hours x rate, plus overhead; price = cost x (1 + markup). With 18 of ingredients, 4 of packaging and 3 hours at 15, the base is 67; 10% overhead makes it 73.70, and a 30% markup gives a price of 95.81, or 4.79 a serving for 20 servings, with 22.11 profit.',
      method: [
        'Base cost = ingredients + packaging + hours x hourly rate; overhead = base x overhead %; full cost = base + overhead.',
        'Price = full cost x (1 + markup %); profit = price - full cost; margin = profit / price.',
      ],
      limits: [
        'Prices, your rate and the overhead share are your inputs; local demand and competitors set what buyers will pay.',
        'Taxes, delivery and permits for selling food are not included.',
      ],
      examples: [
        { id: 'birthday', title: 'Birthday cake, 3 hours, 20 servings', input: { ingredients: 18, packaging: 4, hours: 3, rate: 15, overheadPct: 10, markupPct: 30, servings: 20 } },
        { id: 'wedding', title: 'Three tier cake, 12 hours, 100 servings', input: { ingredients: 120, packaging: 35, hours: 12, rate: 25, overheadPct: 15, markupPct: 40, servings: 100 } },
      ],
      related: ['margin-calculator', 'recipe-scaler', 'popcorn-calculator'],
    },
    // ---- 5. Toilet paper --------------------------------------------------------------------
    {
      ...common, id: 'QR005', slug: 'toilet-paper-calculator', fn: 'khToiletPaper', sources: [],
      name: 'Toilet Paper Calculator', line: 'How long your rolls last and how many to buy',
      title: 'Toilet Paper Calculator: How Long Will It Last? | LIVDAR',
      description: 'Work out how many days your toilet paper will last for your household, and how many rolls to buy for a period, from the sheets per roll and the sheets each person uses.',
      h1: 'Toilet paper calculator',
      intro: 'Count the people at home and estimate the sheets each uses a day. The sheets per roll are on the pack; double and mega rolls simply have more.',
      inputs: [
        f('people', 'integer', { label: 'People in the household', default: 4, min: 1, max: 1000 }),
        f('perDay', 'number', { label: 'Sheets per person per day', default: 20, min: 1, max: 500, hint: 'Your estimate; count the sheets used for a day or two.' }),
        f('sheetsPerRoll', 'integer', { label: 'Sheets per roll', default: 250, min: 10, max: 5000 }),
        f('rolls', 'integer', { label: 'Rolls you have', default: 12, min: 0, max: 100000 }),
        f('days', 'integer', { label: 'Period to cover', suffix: 'days', default: 30, min: 1, max: 3650 }),
      ],
      output: {
        headline: q('lasts', 'Your rolls last'),
        stats: [q('lastsWeeks', 'In weeks'), int('rollsNeeded', 'Rolls for the period'), int('shortfall', 'Rolls still to buy'), q('perWeek', 'Rolls used a week'), q('daily', 'Sheets used a day'), q('perRollDays', 'Days one roll lasts')],
      },
      answer: 'Four people using 20 sheets each go through 80 sheets a day. Twelve rolls of 250 sheets hold 3,000 sheets, which last 3,000 / 80 = 37.5 days. For 30 days you need 2,400 sheets, or 9.6 rolls, so 10 rolls.',
      method: [
        'Sheets a day = people x sheets per person; days the stock lasts = rolls x sheets per roll / sheets a day.',
        'Rolls for a period = sheets a day x days / sheets per roll, rounded up.',
      ],
      limits: [
        'Use differs a lot between people and with guests or illness; your own count is the best figure.',
      ],
      examples: [
        { id: 'family', title: 'Family of four, 12 rolls', input: { people: 4, perDay: 20, sheetsPerRoll: 250, rolls: 12, days: 30 } },
        { id: 'mega', title: 'Two people, mega rolls, three months', input: { people: 2, perDay: 25, sheetsPerRoll: 400, rolls: 6, days: 90 } },
      ],
      related: ['diaper-calculator', 'unit-price-calculator', 'days-between-dates-calculator'],
    },
    // ---- 6. Popcorn ---------------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QR006', slug: 'popcorn-calculator', fn: 'khPopcorn', sources: [POPCORN],
      name: 'Popcorn Calculator', line: 'Kernels to pop for a movie night or party',
      title: 'Popcorn Calculator: Kernels for Your Crowd | LIVDAR',
      description: 'Work out how many popcorn kernels to pop for a group: the popped popcorn for your guests, the kernels in cups, tablespoons or millilitres and the number of batches.',
      h1: 'Popcorn calculator',
      intro: 'Enter the guests and how much popped popcorn each will eat. Kernels expand about 32 times: 2 tablespoons make about a quart. Change the ratio if your kernels pop bigger or smaller.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'US cups'], ['metric', 'Litres and millilitres']]), presets: { us: { perPerson: 4 }, metric: { perPerson: 1 } } }),
        f('people', 'integer', { label: 'People', default: 10, min: 1, max: 100000 }),
        f('perPerson', 'number', { label: 'Popped popcorn per person (cups or litres)', default: 4, min: 0.1, max: 50, step: 0.1 }),
        f('extraPct', 'number', { label: 'Extra', suffix: '%', default: 0, min: 0, max: 100 }),
        f('ratio', 'number', { label: 'Expansion (popped volume per kernel volume)', default: 32, min: 5, max: 60, hint: '32 from The Popcorn Board: 1/8 cup of kernels makes 1 quart.' }),
      ],
      output: {
        headline: q('kernels', 'Kernels to pop'),
        stats: [q('tbsp', 'In tablespoons'), q('other', 'In the other unit'), q('popped', 'Popped popcorn'), q('poppedQuarts', 'Popped, in quarts'), int('batches', 'Batches of a quarter cup'), q('perPersonKernels', 'Kernels per person')],
      },
      answer: 'Kernels = popped volume / 32. Ten people eating 4 cups each need 40 cups popped, so 40 / 32 = 1.25 cups of kernels, which is 20 tablespoons, or five batches of a quarter cup. The Popcorn Board puts it as 2 tablespoons of kernels for 1 quart (4 cups) of popcorn.',
      method: [
        'Popped volume = people x amount each x (1 + extra); kernels = popped volume / expansion ratio.',
        'The Popcorn Board: 1/8 cup (2 tablespoons) of kernels yields 1 quart, a 32 to 1 expansion; 1 cup = 16 tablespoons = 236.6 ml.',
      ],
      limits: [
        'Expansion varies with the kernel type, its moisture and the popper; a few kernels never pop.',
      ],
      examples: [
        { id: 'movie', title: 'Movie night for 10, 4 cups each', input: { unit: 'us', people: 10, perPerson: 4, extraPct: 0, ratio: 32 } },
        { id: 'party', title: 'Party for 40, 1 litre each, 10% extra', input: { unit: 'metric', people: 40, perPerson: 1, extraPct: 10, ratio: 32 } },
      ],
      related: ['pizza-party-calculator', 'bbq-party-calculator', 'egg-boiling-time-calculator'],
    },
    // ---- 7. Fishing reel line capacity ------------------------------------------------------------
    {
      ...common, id: 'QR007', slug: 'fishing-reel-line-capacity-calculator', fn: 'khReelCapacity', sources: [NIST],
      name: 'Fishing Reel Line Capacity Calculator', line: 'How much of a different line fits on your spool',
      title: 'Fishing Reel Line Capacity Calculator | LIVDAR',
      description: 'Convert the line capacity printed on a fishing reel to another line diameter: how many yards or metres of thinner braid or thicker mono the same spool holds.',
      h1: 'Fishing reel line capacity calculator',
      intro: 'Reels list a capacity such as 200 yd of 0.30 mm line. Enter that rating and the diameter of the line you want to use; the spool holds the same volume of line either way.',
      inputs: [
        f('lenUnit', 'select', { label: 'Length unit', default: 'yd', options: opts([['yd', 'yards'], ['m', 'metres']]) }),
        f('diaUnit', 'select', { label: 'Diameter unit', default: 'mm', options: opts([['mm', 'millimetres'], ['in', 'inches']]), presets: { mm: { ratedDia: 0.3, newDia: 0.25 }, in: { ratedDia: 0.012, newDia: 0.01 } } }),
        f('rated', 'number', { label: 'Rated capacity', default: 200, min: 1, max: 10000 }),
        f('ratedDia', 'number', { label: 'Diameter of the rated line', default: 0.3, min: 0.001, max: 3, step: 0.001, crossCheck: true, hint: 'Up to 3 mm or 0.12 in.' }),
        f('newDia', 'number', { label: 'Diameter of your line', default: 0.25, min: 0.001, max: 3, step: 0.001, crossCheck: true, hint: 'Up to 3 mm or 0.12 in.' }),
      ],
      output: {
        headline: q('capacity', 'Capacity with your line'),
        stats: [q('other', 'In the other unit'), q('ratio', 'Capacity ratio'), q('change', 'Change from the rating'), q('newVsRated', 'Diameter ratio')],
      },
      answer: 'The spool volume is fixed, so capacity scales with the square of the diameter ratio. A reel rated for 200 yd of 0.30 mm line holds 200 x (0.30 / 0.25)² = 288 yd of 0.25 mm line, 44% more, or 263 m.',
      method: [
        'New capacity = rated capacity x (rated diameter / new diameter)².',
        '1 yd = 0.9144 m exactly (NIST SP 811).',
      ],
      limits: [
        'Use the real diameter from the line maker, not the pound test: braid is much thinner than mono of the same strength.',
        'Loose winding, backing and leaving a gap below the lip reduce the real capacity.',
      ],
      examples: [
        { id: 'mono', title: '200 yd of 0.30 mm, switching to 0.25 mm', input: { lenUnit: 'yd', diaUnit: 'mm', rated: 200, ratedDia: 0.3, newDia: 0.25 } },
        { id: 'braid', title: '150 m of 0.35 mm, switching to 0.18 mm braid', input: { lenUnit: 'm', diaUnit: 'mm', rated: 150, ratedDia: 0.35, newDia: 0.18 } },
      ],
      related: ['draw-length-calculator', 'meters-to-yards', 'cylinder-volume-calculator'],
    },
    // ---- 8. Round pen -------------------------------------------------------------------------------
    {
      ...common, id: 'QR008', slug: 'round-pen-calculator', fn: 'khRoundPen', sources: [NIST],
      name: 'Round Pen Calculator', line: 'Panels for a horse round pen of any diameter',
      title: 'Round Pen Calculator: Panels and Diameter | LIVDAR',
      description: 'Work out how many panels a horse round pen needs for the diameter you want, or the diameter and area that a number of panels makes, with the pen as a polygon.',
      h1: 'Round pen calculator',
      intro: 'A round pen made of straight panels is a polygon. Enter the panel length (what each panel adds to the fence line, connectors included) and either the diameter you want or the panels you have.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'ft', options: opts([['ft', 'feet'], ['m', 'metres']]), presets: { ft: { diameter: 60, panelLength: 12 }, m: { diameter: 18, panelLength: 3.6 } } }),
        f('mode', 'select', { label: 'Start from', default: 'diameter', options: opts([['diameter', 'The diameter I want'], ['panels', 'The panels I have']]) }),
        f('diameter', 'number', { label: 'Diameter', default: 60, min: 1, max: 500, crossCheck: true, hint: 'Up to 500 ft or 150 m.', ...show('mode', 'diameter') }),
        f('panels', 'integer', { label: 'Number of panels', default: 16, min: 3, max: 200, ...show('mode', 'panels') }),
        f('panelLength', 'number', { label: 'Panel length', default: 12, min: 0.5, max: 30, crossCheck: true, hint: 'Up to 30 ft or 10 m.' }),
      ],
      output: {
        headline: int('panels', 'Panels'),
        stats: [q('across', 'Diameter across the corners'), q('flats', 'Diameter across the flat sides'), q('perimeter', 'Fence line'), q('area', 'Area inside'), q('areaOther', 'Area in acres or hectares'), q('circle', 'Circumference of the circle')],
      },
      answer: 'A 60 ft pen has a circumference of π x 60 = 188.5 ft, so 12 ft panels need at least 15.7, and as a polygon 16 panels: across the corners 12 / sin(180° / 16) = 61.5 ft, across the flats 60.3 ft, enclosing about 2,896 ft². Fifteen panels would only reach 57.7 ft.',
      method: [
        'n panels of length L form a regular polygon: across the corners D = L / sin(180° / n), across the flats L / tan(180° / n).',
        'Panels needed = the smallest n whose corner diameter reaches the diameter you want; area = n L² / (4 tan(180° / n)).',
      ],
      limits: [
        'Gates count as panels of their own width; replace a panel by a gate of the same length to keep the size.',
        'Hinged connectors and uneven ground change the real shape a little.',
      ],
      examples: [
        { id: 'sixty', title: '60 ft pen with 12 ft panels', input: { unit: 'ft', mode: 'diameter', diameter: 60, panelLength: 12 } },
        { id: 'have', title: '20 panels of 10 ft', input: { unit: 'ft', mode: 'panels', panels: 20, panelLength: 10 } },
        { id: 'metric', title: '18 m pen with 3.6 m panels', input: { unit: 'm', mode: 'diameter', diameter: 18, panelLength: 3.6 } },
      ],
      related: ['fence-calculator', 'circle-calculator', 'acres-per-hour-calculator'],
    },
    // ---- 9. Sealant -----------------------------------------------------------------------------------
    {
      ...common, id: 'QR009', slug: 'sealant-calculator', fn: 'khSealant', sources: [NIST],
      name: 'Sealant Calculator', line: 'Caulk and sealant cartridges for a joint',
      title: 'Sealant Calculator: Caulk Cartridges for a Joint | LIVDAR',
      description: 'Work out how many sealant or caulk cartridges a joint needs from its width, depth and length, for a square joint or a triangle fillet, with a waste allowance.',
      h1: 'Sealant and caulk calculator',
      intro: 'Measure the joint width and the depth the sealant will fill (over a backer rod, if you use one), and the total length. The cartridge size is on the label.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'Inches, feet and fl oz'], ['mm', 'Millimetres, metres and ml']]), presets: { in: { width: 0.25, depth: 0.25, length: 50, cartridge: 10.1 }, mm: { width: 6, depth: 6, length: 15, cartridge: 300 } } }),
        f('profile', 'select', { label: 'Joint shape', default: 'rect', options: opts([['rect', 'Square or rectangular joint'], ['triangle', 'Triangle fillet in a corner']]) }),
        f('width', 'number', { label: 'Joint width (in or mm)', default: 0.25, min: 0.01, max: 100, step: 0.01, crossCheck: true, hint: 'Up to 4 in or 100 mm.' }),
        f('depth', 'number', { label: 'Joint depth (in or mm)', default: 0.25, min: 0.01, max: 100, step: 0.01, crossCheck: true, hint: 'Up to 4 in or 100 mm.' }),
        f('length', 'number', { label: 'Total length (ft or m)', default: 50, min: 0.1, max: 100000 }),
        f('cartridge', 'number', { label: 'Cartridge size (fl oz or ml)', default: 10.1, min: 0.1, max: 5000, step: 0.1 }),
        f('wastePct', 'number', { label: 'Waste', suffix: '%', default: 10, min: 0, max: 100 }),
      ],
      output: {
        headline: int('cartridges', 'Cartridges'),
        stats: [q('volume', 'Sealant with waste'), q('other', 'In the other unit'), q('net', 'Sealant in the joint'), q('perCartridge', 'Joint length per cartridge')],
      },
      answer: 'Volume = width x depth x length. A 1/4 x 1/4 in joint 50 ft long holds 0.0625 x 600 = 37.5 in³, which is 20.8 fl oz; with 10% waste that is 22.9 fl oz, so three 10.1 fl oz cartridges. One cartridge fills about 24 ft of that joint.',
      method: [
        'Volume = width x depth x length, or half of that for a triangular fillet; 1 US fl oz = 231 / 128 = 1.8047 in³ (NIST SP 811).',
        'Cartridges = volume x (1 + waste) / cartridge size, rounded up; metric: mm² x m = ml.',
      ],
      limits: [
        'Sealant makers give a width to depth ratio for each joint; follow it, as a joint filled too deep wastes sealant and can crack.',
      ],
      examples: [
        { id: 'window', title: '1/4 in joint, 50 ft, 10.1 fl oz tubes', input: { unit: 'in', profile: 'rect', width: 0.25, depth: 0.25, length: 50, cartridge: 10.1, wastePct: 10 } },
        { id: 'bath', title: '6 mm bath fillet, 15 m, 300 ml', input: { unit: 'mm', profile: 'triangle', width: 6, depth: 6, length: 15, cartridge: 300, wastePct: 10 } },
      ],
      related: ['tile-calculator', 'gallons-per-square-foot-calculator', 'half-square-triangle-calculator'],
    },
    // ---- 10. Barbecue party -------------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QR010', slug: 'bbq-party-calculator', fn: 'khBbq', sources: [NIST],
      name: 'BBQ Party Calculator', line: 'Meat, sides and buns for a barbecue',
      title: 'BBQ Party Calculator: Meat and Sides per Person | LIVDAR',
      description: 'Plan a barbecue: the raw meat to buy from the cooked portion per adult and the cooking yield, plus sides and buns, with children counted as a share of an adult.',
      h1: 'BBQ party calculator',
      intro: 'Enter the adults and children, the cooked meat each adult eats and the cooking yield of the cut: the cooked weight as a share of the raw weight. Slow smoked cuts lose much more than burgers.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: opts([['us', 'Ounces and pounds'], ['metric', 'Grams and kilograms']]), presets: { us: { meat: 8, sides: 6 }, metric: { meat: 225, sides: 170 } } }),
        f('adults', 'integer', { label: 'Adults', default: 20, min: 0, max: 10000 }),
        f('children', 'integer', { label: 'Children', default: 10, min: 0, max: 10000 }),
        f('childPct', 'number', { label: 'A child eats this share of an adult portion', suffix: '%', default: 50, min: 0, max: 100 }),
        f('meat', 'number', { label: 'Cooked meat per adult (oz or g)', default: 8, min: 0, max: 2000 }),
        f('yieldPct', 'number', { label: 'Cooking yield (cooked / raw weight)', suffix: '%', default: 60, min: 20, max: 100, hint: 'Your cut and method: weigh before and after a cook, or use your recipe.' }),
        f('sides', 'number', { label: 'Sides per adult (oz or g)', default: 6, min: 0, max: 2000 }),
        f('buns', 'number', { label: 'Buns per adult', default: 1.5, min: 0, max: 10, step: 0.5 }),
      ],
      output: {
        headline: q('raw', 'Raw meat to buy'),
        stats: [q('cooked', 'Cooked meat served'), q('sides', 'Sides'), int('buns', 'Buns'), q('eaters', 'Adult portions'), q('rawPer', 'Raw meat per adult portion')],
      },
      answer: 'Count adult portions first: 20 adults and 10 children at half a portion make 25. At 8 oz of cooked meat each that is 200 oz, or 12.5 lb cooked. With a 60% cooking yield you buy 12.5 / 0.6 = 20.8 lb raw. Six ounces of sides each add 9.4 lb, and 1.5 buns each make 38 buns.',
      method: [
        'Adult portions = adults + children x child share; cooked meat = portions x cooked amount each.',
        'Raw meat = cooked meat / cooking yield, because the yield is the share of the raw weight left after cooking; 16 oz = 1 lb.',
      ],
      limits: [
        'Portions and yield are your choices; bone in cuts and long smokes lose more weight.',
        'Drinks, desserts and dietary needs are not counted.',
      ],
      examples: [
        { id: 'family', title: '20 adults and 10 children, 8 oz each', input: { unit: 'us', adults: 20, children: 10, childPct: 50, meat: 8, yieldPct: 60, sides: 6, buns: 1.5 } },
        { id: 'metric', title: '40 adults in grams, burgers with 75% yield', input: { unit: 'metric', adults: 40, children: 0, childPct: 50, meat: 200, yieldPct: 75, sides: 150, buns: 2 } },
      ],
      related: ['taco-bar-calculator', 'popcorn-calculator', 'cake-pricing-calculator'],
    },
    // ---- 11. Diapers --------------------------------------------------------------------------------
    {
      ...MONEY, id: 'QR011', slug: 'diaper-calculator', fn: 'khDiaper', sources: [],
      name: 'Diaper Calculator', line: 'Diapers, packs and cost for a period',
      title: 'Diaper Calculator: How Many Diapers and What They Cost | LIVDAR',
      description: 'Work out how many diapers you need for a period, the packs to buy and what they cost a day and a month, from the diapers your baby uses a day and the pack size and price.',
      h1: 'Diaper calculator',
      intro: 'Enter how many diapers your baby goes through a day now, the days to plan for, and the pack size and price you pay. Run it again as the size and the daily count change.',
      inputs: [
        f('perDay', 'number', { label: 'Diapers a day', default: 8, min: 0.5, max: 30, step: 0.5 }),
        f('days', 'integer', { label: 'Days to plan for', default: 30, min: 1, max: 1500 }),
        f('packSize', 'integer', { label: 'Diapers in a pack', default: 44, min: 1, max: 1000 }),
        f('packPrice', 'number', { label: 'Pack price', default: 24.99, min: 0, max: K2H_MONEY_MAX, step: 0.01 }),
        currency(),
      ],
      output: {
        headline: int('count', 'Diapers needed'),
        stats: [int('packs', 'Packs to buy'), money('spend', 'Cost of the packs'), money('perDiaper', 'Price per diaper'), money('perDay', 'Cost a day'), money('perMonth', 'Cost a month'), int('spare', 'Spare diapers in the last pack')],
      },
      answer: 'Eight diapers a day for 30 days is 240 diapers. Packs of 44 cover that with 6 packs (264 diapers); at 24.99 a pack that costs 149.94. One diaper costs 24.99 / 44 = 0.568, so 8 a day is 4.54 a day or about 138 a month.',
      method: [
        'Diapers = per day x days, rounded up; packs = diapers / pack size, rounded up.',
        'Price per diaper = pack price / pack size; a month is 365.25 / 12 = 30.44 days.',
      ],
      limits: [
        'The daily count is your figure; it falls as babies grow and differs from baby to baby.',
        'Larger sizes usually come in smaller packs at a higher price per diaper.',
      ],
      examples: [
        { id: 'month', title: '8 a day for a month', input: { perDay: 8, days: 30, packSize: 44, packPrice: 24.99 } },
        { id: 'year', title: '6 a day for a year', input: { perDay: 6, days: 365, packSize: 120, packPrice: 39.99 } },
      ],
      related: ['toilet-paper-calculator', 'unit-price-calculator', 'budget-calculator'],
    },
    // ---- 12. Bean bag filling ----------------------------------------------------------------------
    {
      ...common, id: 'QR012', slug: 'bean-bag-filling-calculator', fn: 'khBeanBag', sources: [NIST],
      name: 'Bean Bag Filling Calculator', line: 'Litres of beads to fill a bean bag',
      title: 'Bean Bag Filling Calculator: Litres of Beads | LIVDAR',
      description: 'Work out how many litres or cubic feet of bean bag beads a round, cylinder or box shaped cover takes at the fill level you like, and how many bags of filling to buy.',
      h1: 'Bean bag filling calculator',
      intro: 'Measure the cover and pick the shape closest to it. Most people fill a bean bag two thirds to four fifths full so it shapes around them; refill bags are sold in litres or cubic feet.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'cm', options: opts([['cm', 'centimetres'], ['in', 'inches']]), presets: { cm: { diameter: 90, height: 100, length: 100, width: 80 }, in: { diameter: 36, height: 40, length: 40, width: 32 } } }),
        f('shape', 'select', { label: 'Shape', default: 'cylinder', options: opts([['cylinder', 'Cylinder (classic bag)'], ['sphere', 'Ball'], ['box', 'Box or cube']]) }),
        f('diameter', 'number', { label: 'Diameter', default: 90, min: 1, max: 500, crossCheck: true, hint: 'Up to 500 cm or 200 in.', ...show('shape', 'cylinder', 'sphere') }),
        f('length', 'number', { label: 'Length', default: 100, min: 1, max: 500, crossCheck: true, hint: 'Up to 500 cm or 200 in.', ...show('shape', 'box') }),
        f('width', 'number', { label: 'Width', default: 80, min: 1, max: 500, crossCheck: true, hint: 'Up to 500 cm or 200 in.', ...show('shape', 'box') }),
        f('height', 'number', { label: 'Height', default: 100, min: 1, max: 500, crossCheck: true, hint: 'Up to 500 cm or 200 in.', ...show('shape', 'cylinder', 'box') }),
        f('fillPct', 'number', { label: 'Fill level', suffix: '%', default: 80, min: 10, max: 100 }),
        f('bagUnit', 'select', { label: 'Refill bags sold in', default: 'L', options: opts([['L', 'litres'], ['ft3', 'cubic feet']]), presets: { L: { bagSize: 100 }, ft3: { bagSize: 3 } } }),
        f('bagSize', 'number', { label: 'Size of one refill bag', default: 100, min: 0.1, max: 10000 }),
      ],
      output: {
        headline: q('fill', 'Filling needed'),
        stats: [q('fillFt3', 'In cubic feet'), int('bags', 'Refill bags'), q('shell', 'Volume of the cover'), q('shellFt3', 'Cover volume in cubic feet')],
      },
      answer: 'A cylinder bag 90 cm across and 100 cm high holds π x 45² x 100 = 636,173 cm³, or 636 L. Filled to 80% it takes 509 L of beads, about 18 ft³, so six 100 L refill bags.',
      method: [
        'Cylinder = π d² h / 4, ball = π d³ / 6, box = length x width x height; 1,000 cm³ = 1 L and 1 ft³ = 28.3168 L (NIST SP 811).',
        'Filling = volume x fill level; bags = filling / bag size, rounded up.',
      ],
      limits: [
        'A soft cover bulges and settles, and beads compress over time: buy a little extra and top up later.',
      ],
      examples: [
        { id: 'classic', title: 'Classic bag 90 x 100 cm, 80% full', input: { unit: 'cm', shape: 'cylinder', diameter: 90, height: 100, fillPct: 80, bagUnit: 'L', bagSize: 100 } },
        { id: 'cube', title: 'Cube seat 24 in, 3 ft³ bags', input: { unit: 'in', shape: 'box', length: 24, width: 24, height: 24, fillPct: 90, bagUnit: 'ft3', bagSize: 3 } },
      ],
      related: ['cylinder-volume-calculator', 'sphere-volume-calculator', 'pond-calculator'],
    },
    // ---- 13. Egg boiling time --------------------------------------------------------------------------
    {
      ...KITCHEN, id: 'QR013', slug: 'egg-boiling-time-calculator', fn: 'khEggBoil', sources: [WILLIAMS, ATM, ANTOINE, EU_EGG],
      name: 'Egg Boiling Time Calculator', line: 'Boiling time from egg size, start temperature and altitude',
      title: 'Egg Boiling Time Calculator: Soft or Hard Boiled | LIVDAR',
      description: 'Work out how long to boil an egg from its weight, whether it comes from the fridge or the counter, how set you want the yolk and the lower boiling point at your altitude.',
      h1: 'Egg boiling time calculator',
      intro: 'Weigh the egg or use its size class, enter its starting temperature, choose the yolk temperature and your altitude. The time starts when the egg goes into water that is already boiling.',
      inputs: [
        f('mass', 'number', { label: 'Egg weight', suffix: 'g', default: 57, min: 30, max: 100, hint: 'EU sizes: S under 53 g, M 53 to 63 g, L 63 to 73 g, XL 73 g and more.' }),
        f('startTemp', 'number', { label: 'Egg temperature at the start', suffix: '°C', default: 4, min: 0, max: 30, hint: 'About 4 °C from the fridge, about 20 °C from the counter.' }),
        f('yolk', 'number', { label: 'Yolk edge temperature', suffix: '°C', default: 63, min: 60, max: 85, hint: '63 °C gives a soft boiled egg (Williams); a higher value sets more of the yolk.' }),
        f('altUnit', 'select', { label: 'Altitude unit', default: 'm', options: opts([['m', 'metres'], ['ft', 'feet']]) }),
        f('altitude', 'number', { label: 'Altitude', default: 0, min: 0, max: 16400, crossCheck: true, hint: 'Up to 5,000 m or 16,400 ft.' }),
      ],
      output: {
        headline: q('time', 'Boiling time'),
        stats: [int('seconds', 'In seconds'), q('water', 'Water boils at'), q('extra', 'Extra time for the altitude')],
      },
      answer: 'Williams\' formula: t = 0.451 x M^(2/3) x ln(0.76 x (T_egg - T_water) / (T_yolk - T_water)) minutes. A 57 g egg from the fridge at 4 °C, cooked until the yolk edge reaches 63 °C in water at 100 °C, takes 0.451 x 14.81 x ln(0.76 x 96 / 37) = 4.5 minutes; from the counter at 20 °C it takes about 3.3 minutes.',
      method: [
        't = M^(2/3) c ρ^(1/3) / (K π² (4π/3)^(2/3)) x ln(0.76 (T_egg - T_water) / (T_yolk - T_water)), with c = 3.7 J/(g K), ρ = 1.038 g/cm³ and K = 5.4 x 10⁻³ W/(cm K): 0.451 min per g^(2/3) (C. D. H. Williams, University of Exeter).',
        'Water boils at the temperature where its vapour pressure equals the air pressure: the pressure at your altitude from the U.S. Standard Atmosphere, then the Antoine equation for water (A 8.07131, B 1730.63, C 233.426).',
      ],
      limits: [
        'The model treats the egg as a uniform ball; shell thickness, egg shape and a pan that stops boiling when the eggs go in change the time.',
        'For a hard boiled egg choose a yolk temperature of about 75 to 80 °C, or add a few minutes and check one egg.',
      ],
      examples: [
        { id: 'soft', title: 'Soft boiled, 57 g egg from the fridge', input: { mass: 57, startTemp: 4, yolk: 63, altUnit: 'm', altitude: 0 } },
        { id: 'counter', title: 'Large 65 g egg from the counter', input: { mass: 65, startTemp: 20, yolk: 63, altUnit: 'm', altitude: 0 } },
        { id: 'mountain', title: 'At 2,000 m altitude', input: { mass: 57, startTemp: 4, yolk: 63, altUnit: 'm', altitude: 2000 } },
      ],
      related: ['boiling-point-calculator', 'vapor-pressure-of-water-calculator', 'popcorn-calculator'],
    },
    // ---- 14. Gallons per square foot -------------------------------------------------------------------
    {
      ...common, id: 'QR014', slug: 'gallons-per-square-foot-calculator', fn: 'khCoverage', sources: [NIST],
      name: 'Gallons per Square Foot Calculator', line: 'Coverage rates in gal/ft², ft²/gal, L/m² and depth',
      title: 'Gallons per Square Foot Calculator: Coverage Rate | LIVDAR',
      description: 'Convert a coverage or application rate between gallons per square foot, square feet per gallon, litres per m² and layer depth, and get the gallons for your area.',
      h1: 'Gallons per square foot calculator',
      intro: 'Enter the rate from the product label, for paint, sealer, stain or water, in any of the four forms, and the area to cover. The layer depth shows how thick the coat goes on wet.',
      inputs: [
        f('rateUnit', 'select', { label: 'Rate given as', default: 'ft2gal', options: opts([['ft2gal', 'Square feet per gallon'], ['galft2', 'Gallons per square foot'], ['lm2', 'Litres per square metre'], ['m2l', 'Square metres per litre']]), presets: { ft2gal: { rate: 350 }, galft2: { rate: 0.05 }, lm2: { rate: 0.2 }, m2l: { rate: 8 } } }),
        f('rate', 'number', { label: 'Rate', default: 350, min: 0.0001, max: 100000, step: 0.0001 }),
        f('areaUnit', 'select', { label: 'Area unit', default: 'ft2', options: opts([['ft2', 'square feet'], ['m2', 'square metres']]), presets: { ft2: { area: 1200 }, m2: { area: 110 } } }),
        f('area', 'number', { label: 'Area to cover', default: 1200, min: 0, max: 100000000 }),
      ],
      output: {
        headline: q('gallons', 'Gallons for the area'),
        stats: [q('litres', 'Litres for the area'), q('galft2', 'Gallons per square foot'), q('ft2gal', 'Square feet per gallon'), q('lm2', 'Litres per square metre'), q('m2l', 'Square metres per litre'), q('mils', 'Wet layer in mils'), q('depthMm', 'Wet layer in mm'), q('depthIn', 'Wet layer in inches')],
      },
      answer: 'A rate of 350 ft² per gallon is 1 / 350 = 0.00286 gallons per square foot, or 0.116 L/m², a wet coat 0.116 mm (4.6 mils) thick. 1,200 ft² then takes 1,200 / 350 = 3.43 gallons, about 13 litres.',
      method: [
        '1 gal/ft² = 3.785411784 L / 0.09290304 m² = 40.746 L/m² (NIST SP 811); square feet per gallon is the reciprocal.',
        'Spread evenly, 1 L/m² is a layer 1 mm deep and 1 gal/ft² is 231 / 144 = 1.604 in deep; 1 mil = 0.001 in.',
      ],
      limits: [
        'Rough or porous surfaces soak up more than the label rate; the dry film is thinner than the wet coat.',
      ],
      examples: [
        { id: 'paint', title: 'Paint at 350 ft² per gallon, 1,200 ft²', input: { rateUnit: 'ft2gal', rate: 350, areaUnit: 'ft2', area: 1200 } },
        { id: 'sealer', title: 'Sealer at 0.2 L/m², 110 m²', input: { rateUnit: 'lm2', rate: 0.2, areaUnit: 'm2', area: 110 } },
      ],
      related: ['paint-calculator', 'square-footage-calculator', 'sealant-calculator'],
    },
    // ---- 15. Half square triangles ---------------------------------------------------------------------
    {
      ...common, id: 'QR015', slug: 'half-square-triangle-calculator', fn: 'khHst', sources: [],
      name: 'Half Square Triangle Calculator', line: 'Cut size for HST quilt blocks, two or eight at a time',
      title: 'Half Square Triangle Calculator: HST Cut Size | LIVDAR',
      description: 'Find the square size to cut for half square triangles of any finished size, two at a time or eight at a time, and how many squares of each fabric you need.',
      h1: 'Half square triangle (HST) calculator',
      intro: 'Enter the finished size of the triangle square, your seam allowance and how many you need. Add a little for trimming if you like to square the blocks up after pressing.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { finished: 3, seam: 0.25 }, cm: { finished: 8, seam: 0.75 } } }),
        f('method', 'select', { label: 'Method', default: 'two', options: opts([['two', 'Two at a time (sew both sides of one diagonal)'], ['eight', 'Eight at a time (sew both sides of both diagonals)']]) }),
        f('finished', 'number', { label: 'Finished HST size', default: 3, min: 0.25, max: 60, step: 0.125, crossCheck: true, hint: 'Up to 24 in or 60 cm.' }),
        f('seam', 'number', { label: 'Seam allowance', default: 0.25, min: 0.125, max: 1.5, step: 0.125, crossCheck: true, hint: 'From 1/8 to 1/2 in, or 0.3 to 1.5 cm.' }),
        f('count', 'integer', { label: 'HSTs needed', default: 24, min: 1, max: 5000 }),
        f('trim', 'number', { label: 'Extra for trimming', default: 0, min: 0, max: 2.5, step: 0.125, crossCheck: true, hint: 'Up to 1 in or 2.5 cm.' }),
      ],
      output: {
        headline: q('square', 'Cut squares of'),
        stats: [int('pairs', 'Squares of each fabric'), int('made', 'HSTs made'), int('spare', 'Spare HSTs'), q('unfinished', 'Unfinished HST size'), q('exact', 'Exact size before rounding')],
      },
      answer: 'For two at a time, cut squares the finished size plus the seam x (2 + √2): with a 1/4 in seam that is 0.854 in, rounded up to the usual 7/8 in. For 3 in finished HSTs cut 3 7/8 in (3.875 in) squares; 24 HSTs need 12 squares of each fabric. Eight at a time uses squares twice that size, 7.75 in, and three pairs.',
      method: [
        'Two at a time: square = finished + seam x (2 + √2), rounded up to 1/8 in (or 0.25 cm): two seam widths on the sides plus √2 seam widths across the diagonal seam.',
        'Eight at a time: each quarter of the big square is a two at a time square, so the big square is twice that size.',
        'Squares of each fabric = HSTs needed / HSTs per pair (2 or 8), rounded up.',
      ],
      limits: [
        'Bias edges stretch: press gently, and add a trimming allowance if your seams wander.',
      ],
      examples: [
        { id: 'three', title: '24 HSTs, 3 in finished, two at a time', input: { unit: 'in', method: 'two', finished: 3, seam: 0.25, count: 24, trim: 0 } },
        { id: 'eight', title: '40 HSTs, 2 in finished, eight at a time', input: { unit: 'in', method: 'eight', finished: 2, seam: 0.25, count: 40, trim: 0.25 } },
        { id: 'metric', title: '8 cm finished, 0.75 cm seam', input: { unit: 'cm', method: 'two', finished: 8, seam: 0.75, count: 16, trim: 0 } },
      ],
      related: ['quilt-calculator', 'quilt-binding-calculator', 'sealant-calculator'],
    },
  ];
}

export const ART = {
  'acres-per-hour-calculator': ['field work by the hour', 'a clay tractor pulling a wide sprayer across striped crop rows with a clock in the sky'],
  'pond-calculator': ['building a garden pond', 'a clay garden pond with a black liner folded over the edge, stones and a small pump'],
  'draw-length-calculator': ['measuring archery draw length', 'a clay archer with arms spread in a T beside a tape measure and a bow'],
  'cake-pricing-calculator': ['pricing a homemade cake', 'a clay layered cake on a stand beside a price tag, flour and a small pile of coins'],
  'toilet-paper-calculator': ['toilet paper supply', 'a clay stack of toilet paper rolls beside a wall calendar'],
  'popcorn-calculator': ['popcorn for a movie night', 'a clay bowl overflowing with popcorn beside a jar of kernels and a measuring cup'],
  'fishing-reel-line-capacity-calculator': ['spooling a fishing reel', 'a clay spinning reel with a full spool of line beside a line spool and a ruler'],
  'round-pen-calculator': ['a horse round pen', 'a clay round pen of straight metal panels in a field with a horse inside'],
  'sealant-calculator': ['sealing a joint with caulk', 'a clay caulk gun running a neat bead along a window frame'],
  'bbq-party-calculator': ['a backyard barbecue', 'a clay grill with burgers and ribs, bowls of sides and a basket of buns'],
  'diaper-calculator': ['planning a diaper supply', 'a clay stack of diaper packs beside a baby bottle and a calendar'],
  'bean-bag-filling-calculator': ['filling a bean bag', 'a clay bean bag chair half open with a bag of white beads pouring in'],
  'egg-boiling-time-calculator': ['boiling an egg', 'a clay pot of boiling water with eggs, a timer and a soft egg cut open'],
  'gallons-per-square-foot-calculator': ['coverage of a paint or sealer', 'a clay paint can and roller on a floor marked in square tiles'],
  'half-square-triangle-calculator': ['sewing half square triangles', 'clay fabric squares cut on the diagonal and pieced into two colour triangle blocks'],
};
