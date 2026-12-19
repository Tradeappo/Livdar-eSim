// Family j3tech: tool definitions (owned by its builder).
// Electronics, engines and boats, numbers and statistics, driving and
// calendars: LED resistor, PCB trace width, pi attenuator, headphone power,
// fuel injector and fuel pump sizing, engine hours to miles, hull speed,
// metric and SAE wrench sizes, sheet metal K factor, IEEE 754 floating
// point, effect size, PERT, engagement rate, miles per year and the Maya
// calendar. HOLD until the owner approves them. No research figures here
// (this repository is public).

import { schemaField as f } from '../../core.js';
import { J3T_SAE } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = { status: 'HOLD', researchDecision: 'ROUND_J_2026_12_19_MEASURED', riskClass: 'low', batch: 33, engineId: 'EVERYDAY', family: 'j3tech', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'areas' };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const text = (path, label) => ({ path, format: 'text', label });
const term = (path, label) => ({ path, format: 'term', label });
const ACC = 'accessed 19 December 2026';

const OS_OHM = { name: `OpenStax, College Physics 2e, 20.2 Ohm's Law: Resistance and Simple Circuits (${ACC})`, url: 'https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits' };
const OS_POWER_E = { name: `OpenStax, College Physics 2e, 20.4 Electric Power and Energy (P = IV = V² / R) (${ACC})`, url: 'https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy' };
const E_SERIES = { name: `E series of preferred numbers (IEC 60063:2015: E12 and E24 resistor values) (${ACC})`, url: 'https://en.wikipedia.org/wiki/E_series_of_preferred_numbers' };
const IPC2221 = { name: `IPC-2221B Generic Standard on Printed Board Design, section 6.2 Conductor Characteristics and appendix charts of current against temperature rise (${ACC})`, url: 'https://www.ipc.org/TOC/IPC-2221B.pdf' };
const IEC60028 = { name: 'IEC 60028:1925 International standard of resistance for copper: 1 / 58 Ω mm²/m at 20 °C', url: 'https://webstore.iec.ch/' };
const AAC_PI = { name: `All About Circuits: Pi attenuator calculator, R1 = Z0 (K + 1) / (K - 1), R2 = Z0 / 2 x (K² - 1) / K (${ACC})`, url: 'https://www.allaboutcircuits.com/tools/pi-attenuator-calculator/' };
const OS_SOUND = { name: `OpenStax, College Physics 2e, 17.3 Sound Intensity and Sound Level (β = 10 log10(I / I0)) (${ACC})`, url: 'https://openstax.org/books/college-physics-2e/pages/17-3-sound-intensity-and-sound-level' };
const BSFC = { name: `Brake specific fuel consumption: pounds of fuel per horsepower hour, typical figures by engine (${ACC})`, url: 'https://en.wikipedia.org/wiki/Brake-specific_fuel_consumption' };
const GASOLINE = { name: `Gasoline: specific gravity of modern petrol 0.71 to 0.77 (${ACC})`, url: 'https://en.wikipedia.org/wiki/Gasoline' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors (inch, pound, mile, US gallon, horsepower)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const OS_SPEED = { name: `OpenStax, College Physics 2e, 2.3 Time, Velocity, and Speed (average speed = distance / time) (${ACC})`, url: 'https://openstax.org/books/college-physics-2e/pages/2-3-time-velocity-and-speed' };
const USNA7 = { name: `US Naval Academy, EN400 Principles of Ship Performance, chapter 7: Resistance and Powering, hull speed VS = 1.34 sqrt(LS) (${ACC})`, url: 'https://www.usna.edu/NAOE/_files/documents/Courses/EN400/02.07%20Chapter%207.pdf' };
const SW_K = { name: `SOLIDWORKS Help: K-Factor, BA = π (R + K T) A / 180 (${ACC})`, url: 'https://help.solidworks.com/2024/english/SolidWorks/sldworks/c_K-Factor.htm' };
const IEEE754 = { name: 'IEEE 754-2019 Standard for Floating-Point Arithmetic: binary32 and binary64 formats, round to nearest, ties to even', url: 'https://standards.ieee.org/ieee/754/6210/' };
const PY_FLOAT = { name: `Python documentation, Floating-Point Arithmetic: Issues and Limitations (the exact value stored for 0.1) (${ACC})`, url: 'https://docs.python.org/3/tutorial/floatingpoint.html' };
const LAKENS = { name: `Lakens D. (2013) Calculating and reporting effect sizes to facilitate cumulative science, Frontiers in Psychology 4:863 (${ACC})`, url: 'https://doi.org/10.3389/fpsyg.2013.00863' };
const OS_NORMAL = { name: `OpenStax, Introductory Statistics 2e, 6.1 The Standard Normal Distribution (${ACC})`, url: 'https://openstax.org/books/introductory-statistics-2e/pages/6-1-the-standard-normal-distribution' };
const MALCOLM = { name: 'Malcolm, Roseboom, Clark and Fazar (1959) Application of a technique for research and development program evaluation, Operations Research 7(5)', url: 'https://doi.org/10.1287/opre.7.5.646' };
const PERT_WIKI = { name: `Program evaluation and review technique: optimistic, most likely and pessimistic times (${ACC})`, url: 'https://en.wikipedia.org/wiki/Program_evaluation_and_review_technique' };
const HOOTSUITE = { name: `Hootsuite: how to calculate engagement rate (engagements divided by reach, followers or impressions, times 100) (${ACC})`, url: 'https://blog.hootsuite.com/calculate-engagement-rate/' };
const REINGOLD = { name: `Reingold and Dershowitz, Calendrical Calculations: The Ultimate Edition (2018), chapters on the Gregorian and Mayan calendars (${ACC})`, url: 'https://doi.org/10.1017/9781107415058' };
const LONGCOUNT = { name: `Mesoamerican Long Count calendar: GMT correlation, Julian Day 584283 (${ACC})`, url: 'https://en.wikipedia.org/wiki/Mesoamerican_Long_Count_calendar' };

const powerFields = [
  f('power', 'number', { label: 'Engine power at the crank', default: 400, min: 1, max: 5000 }),
  f('powerUnit', 'select', { label: 'Power unit', default: 'hp', options: opts([['hp', 'Horsepower (hp)'], ['kw', 'Kilowatts (kW)']]) }),
  f('bsfc', 'number', { label: 'Brake specific fuel consumption', default: 0.5, min: 0.3, max: 1.2, step: 0.01, suffix: 'lb/hp h', hint: 'About 0.45 to 0.50 for a petrol engine without a turbo, 0.60 to 0.65 with boost; use your engine builder\'s figure' }),
];
const densityField = f('density', 'number', { label: 'Fuel density', default: 0.745, min: 0.6, max: 1, step: 0.001, suffix: 'kg/L', hint: 'Petrol is about 0.71 to 0.77 kg/L; E85 and methanol are heavier' });
const PERT_TASKS = [
  { name: 'Design', optimistic: 2, likely: 4, pessimistic: 6 },
  { name: 'Build', optimistic: 3, likely: 5, pessimistic: 9 },
  { name: 'Test', optimistic: 1, likely: 2, pessimistic: 3 },
];

export function TOOLS() {
  return [
    {
      ...common, id: 'QH001', slug: 'led-resistor-calculator', fn: 'j3tLedResistor', sources: [OS_OHM, OS_POWER_E, E_SERIES],
      name: 'LED Resistor Calculator', line: 'Series resistor for one LED or a string of LEDs',
      title: 'LED Resistor Calculator: Series Resistor Value and Watts | LIVDAR',
      description: 'Find the series resistor for one LED or several in a string from the supply voltage, forward voltage and current, with the next E12 value and its power.',
      h1: 'LED resistor calculator',
      intro: 'Enter the supply voltage, the forward voltage and current from the LED data sheet, and how many LEDs share the string. The calculator gives the exact resistance, the next standard E12 and E24 values and the power the resistor must handle.',
      inputs: [
        f('supply', 'number', { label: 'Supply voltage', default: 12, min: 0.1, max: 1000, step: 0.1, suffix: 'V', crossCheck: true }),
        f('vf', 'number', { label: 'LED forward voltage', default: 3, min: 0.1, max: 100, step: 0.1, suffix: 'V', hint: 'Red is about 2 V, white and blue about 3 V; use the data sheet' }),
        f('current', 'number', { label: 'LED current', default: 20, min: 0.01, max: 10000, suffix: 'mA' }),
        f('count', 'integer', { label: 'LEDs in series', default: 3, min: 1, max: 100 }),
      ],
      output: {
        headline: q('r', 'Exact resistance'),
        stats: [q('e12', 'Next E12 value'), q('e24', 'Next E24 value'), q('current12', 'Current with the E12 resistor'), q('power', 'Power in the resistor'), q('ledPower', 'Power in the LEDs'), q('efficiency', 'Share of supply voltage used by LEDs')],
        table: steps,
      },
      answer: 'The resistor takes the voltage the LEDs do not: R = (supply - number of LEDs x forward voltage) / current. Three white LEDs of 3.0 V on a 12 V supply at 20 mA leave 3 V, and 3 V / 0.020 A = 150 Ω, which is a standard E12 value. The resistor dissipates 0.020² x 150 = 60 mW, so a 1/8 W part is enough.',
      method: [
        'Voltage across the resistor = supply - n x forward voltage; R = that voltage / current (Ohm\'s law); power = I² R.',
        'The next standard value at or above R is taken from the E12 and E24 series of IEC 60063, which keeps the current at or under the target.',
      ],
      limits: [
        'Forward voltage varies between parts and with temperature; measure it if the current matters.',
        'Pick a resistor rated for at least twice the power shown.',
      ],
      examples: [
        { id: 'three', title: 'Three white LEDs on 12 V', input: { supply: 12, vf: 3, current: 20, count: 3 } },
        { id: 'red9v', title: 'One red LED on a 9 V battery', input: { supply: 9, vf: 2, current: 15, count: 1 } },
        { id: 'usb', title: 'One blue LED on 5 V at 10 mA', input: { supply: 5, vf: 3.1, current: 10, count: 1 } },
      ],
      related: ['ohms-law-calculator', 'resistor-color-code-calculator', 'voltage-divider-calculator', 'pcb-trace-width-calculator'],
    },
    {
      ...common, id: 'QH002', slug: 'pcb-trace-width-calculator', fn: 'j3tTraceWidth', sources: [IPC2221, IEC60028],
      name: 'PCB Trace Width Calculator', line: 'Copper track width for a current and temperature rise',
      title: 'PCB Trace Width Calculator (IPC-2221) | LIVDAR',
      description: 'Size a printed circuit board track for a current with the IPC-2221 formula, for outer or inner layers and 0.5 to 3 oz copper, with its resistance and voltage drop.',
      h1: 'PCB trace width calculator',
      intro: 'Enter the current the track carries, the temperature rise you accept, the copper weight and whether the track is on an outer or an inner layer. The calculator gives the minimum width, and from the track length its resistance, voltage drop and heat.',
      inputs: [
        f('current', 'number', { label: 'Current', default: 1, min: 0.01, max: 100, step: 0.01, suffix: 'A' }),
        f('rise', 'number', { label: 'Allowed temperature rise', default: 10, min: 1, max: 100, suffix: '°C' }),
        f('copper', 'select', { label: 'Copper weight', default: '1', options: opts([['0.5', '0.5 oz (17.5 µm)'], ['1', '1 oz (35 µm)'], ['2', '2 oz (70 µm)'], ['3', '3 oz (105 µm)']]) }),
        f('layer', 'select', { label: 'Layer', default: 'external', options: opts([['external', 'Outer layer (in air)'], ['internal', 'Inner layer']]) }),
        f('length', 'number', { label: 'Track length', default: 50, min: 1, max: 10000, suffix: 'mm' }),
      ],
      output: {
        headline: q('widthMm', 'Minimum track width'),
        stats: [q('widthMil', 'Width in mils'), q('area', 'Cross section'), q('thickness', 'Copper thickness'), q('resistance', 'Track resistance'), q('drop', 'Voltage drop'), q('loss', 'Heat in the track')],
        table: steps,
      },
      answer: 'IPC-2221 relates current to the track cross section with I = k x ΔT^0.44 x A^0.725, where A is in square mils and k is 0.048 for outer layers. For 1 A and a 10 °C rise, A = (1 / (0.048 x 10^0.44))^(1 / 0.725) = 16.3 square mils; with 1 oz copper (1.378 mil thick) the track must be 11.8 mil, about 0.30 mm wide. A 50 mm track of that size has about 82 mΩ.',
      method: [
        'A = (I / (k x ΔT^0.44))^(1 / 0.725) square mils, with k = 0.048 for outer and 0.024 for inner layers (IPC-2221 chart fit).',
        'Width = A / copper thickness, with 1 oz/ft² = 1.378 mil = 35 µm. Resistance = ρ L / A with ρ = 1 / 58 Ω mm²/m (IEC 60028).',
      ],
      limits: [
        'The IPC-2221 curves are conservative and were measured on small boards; IPC-2152 gives a more detailed method.',
        'Planes, nearby tracks and airflow change the real temperature rise.',
      ],
      examples: [
        { id: 'oneamp', title: '1 A, outer layer, 1 oz', input: { current: 1, rise: 10, copper: '1', layer: 'external', length: 50 } },
        { id: 'inner', title: '3 A, inner layer, 1 oz', input: { current: 3, rise: 20, copper: '1', layer: 'internal', length: 100 } },
        { id: 'heavy', title: '10 A, outer layer, 2 oz', input: { current: 10, rise: 30, copper: '2', layer: 'external', length: 80 } },
      ],
      related: ['wire-size-calculator', 'voltage-drop-calculator', 'resistance-calculator', 'led-resistor-calculator'],
    },
    {
      ...common, id: 'QH003', slug: 'pi-attenuator-calculator', fn: 'j3tPiAttenuator', sources: [AAC_PI],
      name: 'Pi Attenuator Calculator', line: 'Resistor values for a matched pi pad',
      title: 'Pi Attenuator Calculator: Pi Pad Resistor Values | LIVDAR',
      description: 'Get the shunt and series resistors of a symmetrical pi attenuator for any loss in dB and impedance such as 50 or 75 Ω, with the matching tee pad values too.',
      h1: 'Pi attenuator calculator',
      intro: 'Enter the attenuation you need in decibels and the impedance of the line. The calculator gives the two equal shunt resistors and the series resistor of a pi pad, and the resistors of the equivalent tee pad.',
      inputs: [
        f('db', 'number', { label: 'Attenuation', default: 10, min: 0.1, max: 100, step: 0.1, suffix: 'dB' }),
        f('z', 'number', { label: 'Line impedance', default: 50, min: 1, max: 10000, suffix: 'Ω' }),
      ],
      output: {
        headline: q('shunt', 'Shunt resistors (each)'),
        stats: [q('series', 'Series resistor'), q('k', 'Voltage ratio K'), q('powerRatio', 'Power ratio'), q('outPct', 'Output voltage share'), q('teeSeries', 'Tee pad: series resistors (each)'), q('teeShunt', 'Tee pad: shunt resistor')],
        table: steps,
      },
      answer: 'A pi pad matched at both ends uses K = 10^(dB / 20), shunt resistors of Z (K + 1) / (K - 1) and a series resistor of Z (K² - 1) / (2K). For a 10 dB pad on a 50 Ω line, K = 3.1623, so each shunt resistor is 50 x 4.1623 / 2.1623 = 96.25 Ω and the series resistor is 50 x 9 / 6.3246 = 71.15 Ω.',
      method: [
        'K = 10^(A / 20); shunt R1 = Z0 (K + 1) / (K - 1); series R2 = Z0 (K² - 1) / (2K).',
        'Tee pad for comparison: series Z0 (K - 1) / (K + 1) each, shunt 2 Z0 K / (K² - 1).',
      ],
      limits: [
        'Use the nearest standard values, or two in series, and check the result; small errors change the match more than the loss.',
        'At radio frequencies the parasitic inductance and capacitance of the resistors matter.',
      ],
      examples: [
        { id: 'ten50', title: '10 dB at 50 Ω', input: { db: 10, z: 50 } },
        { id: 'six75', title: '6 dB at 75 Ω', input: { db: 6, z: 75 } },
        { id: 'twenty600', title: '20 dB at 600 Ω', input: { db: 20, z: 600 } },
      ],
      related: ['rlc-impedance-calculator', 'resistance-calculator', 'headphone-power-calculator'],
    },
    {
      ...common, id: 'QH004', slug: 'headphone-power-calculator', fn: 'j3tHeadphone', sources: [OS_SOUND, OS_POWER_E],
      name: 'Headphone Power Calculator', line: 'Power and voltage a pair of headphones needs',
      title: 'Headphone Power Calculator: mW and Volts for a Loudness | LIVDAR',
      description: 'Work out the power, voltage and current your headphones need to reach a loudness from their impedance and sensitivity in dB/mW or dB/V, or how loud an amp drives them.',
      h1: 'Headphone power calculator',
      intro: 'Enter the impedance and sensitivity from the headphone specification, then either the peak loudness you want or the power your amplifier gives. The calculator converts between dB/mW and dB/V and shows the voltage and current at that level.',
      inputs: [
        f('mode', 'select', { label: 'I want to know', default: 'target', options: opts([['target', 'The power for a loudness'], ['amp', 'How loud a given power plays']]) }),
        f('impedance', 'number', { label: 'Impedance', default: 32, min: 1, max: 1000, suffix: 'Ω' }),
        f('sensitivity', 'number', { label: 'Sensitivity', default: 100, min: 60, max: 150, step: 0.1, suffix: 'dB' }),
        f('sensUnit', 'select', { label: 'Sensitivity is given per', default: 'dbmw', options: opts([['dbmw', 'Milliwatt (dB/mW)'], ['dbv', 'Volt (dB/V)']]) }),
        f('spl', 'number', { label: 'Peak loudness wanted', default: 110, min: 40, max: 140, suffix: 'dB SPL', ...show('mode', 'target') }),
        f('ampMw', 'number', { label: 'Amplifier power into this impedance', default: 100, min: 0.001, max: 100000, suffix: 'mW', ...show('mode', 'amp') }),
      ],
      output: {
        headline: q('power', 'Power'),
        stats: [q('spl', 'Loudness'), q('vrms', 'Voltage (rms)'), q('ma', 'Current'), q('sensMw', 'Sensitivity per mW'), q('sensV', 'Sensitivity per volt')],
        table: steps,
      },
      answer: 'Loudness rises 10 dB for every tenfold increase in power, so the power is 10^((target - sensitivity) / 10) mW. Headphones of 32 Ω and 100 dB/mW need 10^((110 - 100) / 10) = 10 mW for 110 dB peaks. From P = V² / R that is sqrt(0.010 x 32) = 0.566 V rms and 17.7 mA.',
      method: [
        'SPL = sensitivity (dB/mW) + 10 log10(P in mW), from the sound level scale β = 10 log10(I / I0).',
        'P = V² / R and I = V / R; dB/V = dB/mW + 10 log10(1000 / R).',
      ],
      limits: [
        'Impedance changes with frequency, so the real power differs from the nominal figure.',
        'Long exposure above about 85 dB can damage hearing; the peaks here are for short music peaks, not listening level.',
      ],
      examples: [
        { id: 'iem', title: '32 Ω, 100 dB/mW, 110 dB peaks', input: { mode: 'target', impedance: 32, sensitivity: 100, sensUnit: 'dbmw', spl: 110 } },
        { id: 'studio', title: '250 Ω, 96 dB/V, 110 dB peaks', input: { mode: 'target', impedance: 250, sensitivity: 96, sensUnit: 'dbv', spl: 110 } },
        { id: 'amp', title: '300 Ω, 97 dB/mW on a 50 mW amp', input: { mode: 'amp', impedance: 300, sensitivity: 97, sensUnit: 'dbmw', ampMw: 50 } },
      ],
      related: ['rms-voltage-calculator', 'ohms-law-calculator', 'pi-attenuator-calculator'],
    },
    {
      ...common, id: 'QH005', slug: 'fuel-injector-calculator', fn: 'j3tInjector', sources: [BSFC, GASOLINE, NIST],
      name: 'Fuel Injector Calculator', line: 'Injector size in lb/h and cc/min for a power target',
      title: 'Fuel Injector Calculator: Injector Size in lb/h and cc/min | LIVDAR',
      description: 'Size fuel injectors for a horsepower target from BSFC, the number of injectors and the maximum duty cycle, in lb/h and cc/min, with a table of duty cycles.',
      h1: 'Fuel injector size calculator',
      intro: 'Enter the crank power you plan for, the number of injectors, the brake specific fuel consumption of the engine and the highest duty cycle you will run. The calculator gives the flow each injector needs, in pounds per hour and in cc per minute.',
      inputs: [
        ...powerFields,
        f('injectors', 'integer', { label: 'Number of injectors', default: 8, min: 1, max: 16 }),
        f('duty', 'number', { label: 'Maximum duty cycle', default: 80, min: 10, max: 100, suffix: '%' }),
        densityField,
      ],
      output: {
        headline: q('lbh', 'Flow per injector'),
        stats: [q('ccmin', 'Flow per injector in cc/min'), q('gmin', 'Flow per injector in g/min'), q('total', 'Fuel for the whole engine'), q('totalL', 'Fuel for the whole engine in L/h'), q('hp', 'Power used')],
        table: { path: 'table', columns: [{ path: 'duty', label: 'Duty cycle', format: 'qty' }, { path: 'lbh', label: 'lb/h per injector', format: 'qty' }, { path: 'ccmin', label: 'cc/min per injector', format: 'qty' }] },
      },
      answer: 'Each injector must flow power x BSFC / (injectors x duty cycle). A 400 hp engine at 0.5 lb/hp h burns 200 lb of fuel an hour; shared by 8 injectors at no more than 80% duty, each needs 200 / (8 x 0.8) = 31.25 lb/h. With petrol at 0.745 kg/L that is 31.25 x 453.6 g / 60 / 0.745 = 317 cc/min.',
      method: [
        'Engine fuel flow (lb/h) = crank horsepower x brake specific fuel consumption; per injector = that / (number of injectors x maximum duty cycle).',
        'cc/min = lb/h x 453.59237 g/lb / 60 / density in g/cc; 1 kW = 1 / 0.74570 hp.',
      ],
      limits: [
        'Injector ratings depend on fuel pressure; check the flow at the pressure you will run.',
        'BSFC is an estimate for your engine; ethanol blends need far more fuel than petrol.',
      ],
      examples: [
        { id: 'v8', title: '400 hp V8, 80% duty', input: { power: 400, powerUnit: 'hp', bsfc: 0.5, injectors: 8, duty: 80, density: 0.745 } },
        { id: 'turbo4', title: '300 hp turbo four, BSFC 0.6', input: { power: 300, powerUnit: 'hp', bsfc: 0.6, injectors: 4, duty: 85, density: 0.745 } },
        { id: 'kw', title: '150 kW six cylinder', input: { power: 150, powerUnit: 'kw', bsfc: 0.5, injectors: 6, duty: 80, density: 0.745 } },
      ],
      related: ['engine-horsepower-calculator', 'engine-displacement-calculator', 'fuel-pump-calculator'],
    },
    {
      ...common, id: 'QH006', slug: 'fuel-pump-calculator', fn: 'j3tFuelPump', sources: [BSFC, GASOLINE, NIST],
      name: 'Fuel Pump Calculator', line: 'Fuel pump flow for a horsepower target',
      title: 'Fuel Pump Calculator: Flow in L/h and GPH for Horsepower | LIVDAR',
      description: 'Find the fuel pump flow an engine needs at full power from horsepower and BSFC, with your safety reserve, in lb/h, litres per hour and US gallons per hour.',
      h1: 'Fuel pump flow calculator',
      intro: 'Enter the crank power, the brake specific fuel consumption, the fuel density and the reserve you want on top. The calculator gives the flow the pump must deliver at your fuel pressure.',
      inputs: [
        ...powerFields,
        densityField,
        f('margin', 'number', { label: 'Reserve above engine demand', default: 20, min: 0, max: 200, suffix: '%' }),
      ],
      output: {
        headline: q('lph', 'Pump flow needed'),
        stats: [q('gph', 'In US gallons per hour'), q('lbh', 'In pounds per hour'), q('lpm', 'In litres per minute'), q('engine', 'Engine demand without reserve'), q('engineL', 'Engine demand in L/h'), q('hp', 'Power used')],
        table: steps,
      },
      answer: 'The pump must cover the fuel the engine burns plus a reserve. A 400 hp engine at 0.5 lb/hp h burns 200 lb/h; with a 20% reserve the pump must move 240 lb/h. At 0.745 kg/L that is 240 x 0.4536 / 0.745 = 146.1 litres an hour, or 38.6 US gallons an hour, measured at the pressure the system runs.',
      method: [
        'Engine demand (lb/h) = horsepower x BSFC; pump flow = demand x (1 + reserve).',
        'Volume flow = mass flow / density; 1 lb = 0.45359237 kg and 1 US gallon = 3.785411784 L (NIST).',
      ],
      limits: [
        'Pump flow falls as pressure rises and voltage drops; read the pump chart at your base pressure plus boost.',
        'A return style system also circulates fuel back to the tank, which this does not add.',
      ],
      examples: [
        { id: 'v8', title: '400 hp, 20% reserve', input: { power: 400, powerUnit: 'hp', bsfc: 0.5, density: 0.745, margin: 20 } },
        { id: 'turbo', title: '600 hp turbo, BSFC 0.65', input: { power: 600, powerUnit: 'hp', bsfc: 0.65, density: 0.745, margin: 25 } },
        { id: 'kw', title: '200 kW, 15% reserve', input: { power: 200, powerUnit: 'kw', bsfc: 0.5, density: 0.745, margin: 15 } },
      ],
      related: ['fuel-injector-calculator', 'horsepower-calculator', 'fuel-economy-calculator'],
    },
    {
      ...common, id: 'QH007', slug: 'engine-hours-to-miles-converter', fn: 'j3tEngineHours', sources: [OS_SPEED, NIST],
      name: 'Engine Hours to Miles Converter', line: 'Hour meter reading to miles, and back',
      title: 'Engine Hours to Miles Converter | LIVDAR',
      description: 'Convert an engine hour meter reading into equivalent miles or kilometres at your average speed, or miles into engine hours, with a table for other speeds.',
      h1: 'Engine hours to miles converter',
      intro: 'Enter the hours on the meter and the average speed the vehicle or boat runs at, idling included, or turn a distance into hours. A table shows the result for other average speeds.',
      inputs: [
        f('mode', 'select', { label: 'Convert', default: 'toMiles', options: opts([['toMiles', 'Engine hours to miles'], ['toHours', 'Miles to engine hours']]) }),
        f('hours', 'number', { label: 'Engine hours', default: 1000, min: 0, max: 1000000, suffix: 'h', ...show('mode', 'toMiles') }),
        f('miles', 'number', { label: 'Miles', default: 30000, min: 0, max: 10000000, suffix: 'mi', ...show('mode', 'toHours') }),
        f('speed', 'number', { label: 'Average speed while the engine runs', default: 30, min: 1, max: 200 }),
        f('speedUnit', 'select', { label: 'Speed unit', default: 'mph', options: opts([['mph', 'mph'], ['kmh', 'km/h']]) }),
      ],
      output: {
        headline: q('headline', 'Result'),
        stats: [q('miles', 'Miles'), q('km', 'Kilometres'), q('hours', 'Engine hours'), q('mph', 'Average speed in mph'), q('kmh', 'Average speed in km/h')],
        table: { path: 'table', columns: [{ path: 'speed', label: 'Average speed', format: 'qty' }, { path: 'miles', label: 'Miles', format: 'qty' }, { path: 'hours', label: 'Hours', format: 'qty' }] },
      },
      answer: 'An hour meter counts running time, so distance = hours x average speed while running, idling and traffic included. 1,000 engine hours at an average of 30 mph is 1,000 x 30 = 30,000 miles, or 48,280 km. Town driving averages less, so the same hours mean fewer miles there.',
      method: [
        'Distance = engine hours x average speed; hours = distance / average speed (average speed = distance / time).',
        '1 mile = 1.609344 km exactly (NIST).',
      ],
      limits: [
        'The result depends entirely on the average speed you enter; idling hours add wear but no distance.',
        'Some meters count only when the engine is above a set speed.',
      ],
      examples: [
        { id: 'car', title: '1,000 hours at 30 mph', input: { mode: 'toMiles', hours: 1000, speed: 30, speedUnit: 'mph' } },
        { id: 'boat', title: '500 hours at 25 km/h', input: { mode: 'toMiles', hours: 500, speed: 25, speedUnit: 'kmh' } },
        { id: 'back', title: '60,000 miles at 35 mph', input: { mode: 'toHours', miles: 60000, speed: 35, speedUnit: 'mph' } },
      ],
      related: ['speed-distance-time-calculator', 'miles-per-year-calculator', 'fuel-range-calculator', 'hull-speed-calculator'],
    },
    {
      ...common, id: 'QH008', slug: 'hull-speed-calculator', fn: 'j3tHullSpeed', sources: [USNA7, NIST],
      name: 'Hull Speed Calculator', line: 'Top displacement speed of a boat from its waterline',
      title: 'Hull Speed Calculator: Knots from Waterline Length | LIVDAR',
      description: 'Estimate the hull speed of a displacement boat from its waterline length in feet or metres, in knots, km/h and mph, with the Froude number and a speed table.',
      h1: 'Hull speed calculator',
      intro: 'Enter the length of the boat at the waterline, not the length overall. The calculator gives the hull speed of 1.34 times the square root of the length in feet, and a table of speed to length ratios.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'ft', options: opts([['ft', 'Feet'], ['m', 'Metres']]) }),
        f('lwl', 'number', { label: 'Waterline length', default: 25, min: 1, max: 1000, step: 0.1 }),
      ],
      output: {
        headline: q('knots', 'Hull speed'),
        stats: [q('kmh', 'In km/h'), q('mph', 'In mph'), q('ms', 'In m/s'), q('lwlFt', 'Waterline in feet'), q('lwlM', 'Waterline in metres'), q('froude', 'Froude number')],
        table: { path: 'table', columns: [{ path: 'ratio', label: 'Speed / sqrt(length in ft)', format: 'qty' }, { path: 'knots', label: 'Speed', format: 'qty' }, { path: 'froude', label: 'Froude number', format: 'qty' }] },
      },
      answer: 'Hull speed is 1.34 x sqrt(waterline length in feet) knots: at that speed the bow wave is as long as the hull, and resistance climbs steeply. A boat with a 25 ft waterline has a hull speed of 1.34 x 5 = 6.7 knots, which is 12.4 km/h. Planing hulls and light multihulls can go faster.',
      method: [
        'Hull speed VS = 1.34 sqrt(LS), with VS in knots and LS in feet (US Naval Academy EN400, chapter 7).',
        'Froude number = V / sqrt(g L) with g = 9.80665 m/s²; hull speed is a Froude number of about 0.40. 1 knot = 1.852 km/h.',
      ],
      limits: [
        'A rule of thumb for displacement hulls; it is not a hard limit.',
        'Waterline length changes with load and heel.',
      ],
      examples: [
        { id: 'yacht', title: '25 ft waterline', input: { unit: 'ft', lwl: 25 } },
        { id: 'metric', title: '10 m waterline', input: { unit: 'm', lwl: 10 } },
        { id: 'dinghy', title: '12 ft dinghy', input: { unit: 'ft', lwl: 12 } },
      ],
      related: ['knots-to-mph', 'kmh-to-knots', 'speed-distance-time-calculator', 'engine-hours-to-miles-converter'],
    },
    {
      ...common, id: 'QH009', slug: 'metric-to-sae-converter', fn: 'j3tMetricSae', sources: [NIST],
      name: 'Metric to SAE Converter', line: 'Wrench and socket sizes in mm and inches',
      title: 'Metric to SAE Converter: Wrench and Socket Sizes | LIVDAR',
      description: 'Convert a metric wrench or socket size to inches and find the closest SAE size, or turn an SAE fraction into millimetres, with the fit difference in mm.',
      h1: 'Metric to SAE wrench converter',
      intro: 'Pick a metric size in millimetres or an SAE fraction of an inch. The calculator converts it, names the closest size in the other system and shows how much bigger or smaller it is, with nearby sizes from both sets.',
      inputs: [
        f('mode', 'select', { label: 'I have', default: 'mm', options: opts([['mm', 'A metric size (mm)'], ['sae', 'An SAE size (inches)']]) }),
        f('mm', 'number', { label: 'Metric size', default: 13, min: 1, max: 100, step: 0.5, suffix: 'mm', ...show('mode', 'mm') }),
        f('sae', 'select', { label: 'SAE size', default: '1/2', options: opts(J3T_SAE.map((s) => [s, `${s} in`])), ...show('mode', 'sae') }),
      ],
      output: {
        headline: q('headline', 'Converted size'),
        stats: [text('nearestSae', 'Closest SAE size'), q('saeMm', 'That SAE size in mm'), q('saeDiff', 'SAE size minus yours'), q('nearestMetric', 'Closest metric size'), q('metricDiff', 'Metric size minus yours')],
        table: { path: 'rows', columns: [{ path: 'size', label: 'Size', format: 'text' }, { path: 'mm', label: 'mm', format: 'qty' }, { path: 'inches', label: 'Inches', format: 'qty' }, { path: 'diff', label: 'Difference', format: 'qty' }] },
      },
      answer: 'One inch is exactly 25.4 mm, so a 13 mm wrench is 13 / 25.4 = 0.512 inch. The closest SAE size is 1/2 inch, which is 12.7 mm, 0.3 mm smaller: too tight to fit a 13 mm nut. A 19 mm wrench, at 0.748 inch, is within 0.05 mm of 3/4 inch and the two swap well.',
      method: [
        'Inches = mm / 25.4 and mm = inches x 25.4 (exact, NIST).',
        'The closest size is the one with the smallest difference in millimetres, from SAE sizes 1/4 to 1 1/2 inch and metric sizes 4 to 36 mm.',
      ],
      limits: [
        'A tool smaller than the fastener will not fit; one much larger rounds the corners. Prefer a difference under about 0.1 mm.',
        'Real tool openings are a little larger than nominal, and the tolerance varies between makers.',
      ],
      examples: [
        { id: 'thirteen', title: '13 mm', input: { mode: 'mm', mm: 13 } },
        { id: 'nineteen', title: '19 mm', input: { mode: 'mm', mm: 19 } },
        { id: 'nine16', title: '9/16 inch', input: { mode: 'sae', sae: '9/16' } },
      ],
      related: ['inches-to-mm', 'inch-fraction-calculator', 'inch-pounds-to-newton-meters', 'k-factor-calculator'],
    },
    {
      ...common, id: 'QH010', slug: 'k-factor-calculator', fn: 'j3tKFactor', sources: [SW_K],
      name: 'K Factor Calculator', line: 'Sheet metal bend allowance, deduction and flat length',
      title: 'K Factor Calculator: Bend Allowance and Flat Length | LIVDAR',
      description: 'Work out sheet metal bend allowance, bend deduction and flat blank length from thickness, inside radius, bend angle and K factor, or find K from a test bend.',
      h1: 'Sheet metal K factor calculator',
      intro: 'Enter the sheet thickness, the inside bend radius, the bend angle and the two outside flange lengths. With a K factor the calculator gives the flat length to cut; from a measured test piece it finds the K factor of your tooling.',
      inputs: [
        f('mode', 'select', { label: 'I want to find', default: 'allowance', options: opts([['allowance', 'Flat length from a K factor'], ['kfactor', 'K factor from a test bend']]) }),
        f('unit', 'select', { label: 'Unit', default: 'mm', options: opts([['mm', 'Millimetres'], ['in', 'Inches']]) }),
        f('thickness', 'number', { label: 'Sheet thickness (T)', default: 2, min: 0.01, max: 100, step: 0.01 }),
        f('radius', 'number', { label: 'Inside bend radius (R)', default: 2, min: 0, max: 1000, step: 0.01 }),
        f('angle', 'number', { label: 'Bend angle', default: 90, min: 1, max: 179, suffix: '°', hint: 'The angle the sheet is bent through: 90 for a right angle' }),
        f('k', 'number', { label: 'K factor', default: 0.33, min: 0, max: 1, step: 0.01, hint: 'Position of the neutral axis as a share of the thickness, often 0.3 to 0.5', ...show('mode', 'allowance') }),
        f('flange1', 'number', { label: 'Flange 1, outside length', default: 50, min: 0.01, max: 10000, step: 0.01, crossCheck: true }),
        f('flange2', 'number', { label: 'Flange 2, outside length', default: 50, min: 0.01, max: 10000, step: 0.01, crossCheck: true }),
        f('flat', 'number', { label: 'Measured flat length of the test piece', default: 96.18, min: 0.01, max: 20000, step: 0.01, crossCheck: true, ...show('mode', 'kfactor') }),
      ],
      output: {
        headline: q('headline', 'Result'),
        stats: [q('flat', 'Flat length'), q('ba', 'Bend allowance'), q('bd', 'Bend deduction'), q('ossb', 'Outside setback'), q('k', 'K factor'), q('neutral', 'Neutral axis radius')],
        table: steps,
      },
      answer: 'The bend allowance is the arc length of the neutral axis: BA = π / 180 x angle x (R + K T). For 2 mm sheet, a 2 mm inside radius, a 90° bend and K = 0.33, BA = 1.5708 x 2.66 = 4.178 mm. The outside setback is tan(45°) x 4 = 4 mm, so the bend deduction is 8 - 4.178 = 3.822 mm, and two 50 mm flanges need a 96.18 mm blank.',
      method: [
        'BA = π / 180 x A x (R + K T); OSSB = tan(A / 2) x (R + T); BD = 2 OSSB - BA; flat = flange 1 + flange 2 - BD.',
        'From a test bend: BD = flanges - flat, BA = 2 OSSB - BD, K = (180 BA / (π A) - R) / T.',
      ],
      limits: [
        'K depends on material, thickness, tooling and method; a test bend in your own shop is the reliable source.',
        'Flanges are measured to the outside, to where the outer faces would meet.',
      ],
      examples: [
        { id: 'ninety', title: '2 mm sheet, 90°, K 0.33', input: { mode: 'allowance', unit: 'mm', thickness: 2, radius: 2, angle: 90, k: 0.33, flange1: 50, flange2: 50 } },
        { id: 'inch', title: '0.06 in sheet, 45°, K 0.42', input: { mode: 'allowance', unit: 'in', thickness: 0.06, radius: 0.06, angle: 45, k: 0.42, flange1: 1.5, flange2: 2 } },
        { id: 'test', title: 'K from a test piece', input: { mode: 'kfactor', unit: 'mm', thickness: 3, radius: 4, angle: 90, flange1: 40, flange2: 60, flat: 94.17 } },
      ],
      related: ['metal-weight-calculator', 'inches-to-mm', 'metric-to-sae-converter'],
    },
    {
      ...common, id: 'QH011', slug: 'floating-point-calculator', fn: 'j3tFloat', sources: [IEEE754, PY_FLOAT],
      name: 'Floating Point Calculator', line: 'IEEE 754 single and double precision bits of a number',
      title: 'Floating Point Calculator: IEEE 754 Float and Double | LIVDAR',
      description: 'See how a decimal number is stored as an IEEE 754 float or double: sign, exponent and fraction bits, hex, the exact stored value and the rounding error.',
      h1: 'IEEE 754 floating point calculator',
      intro: 'Type a decimal number, such as 0.1 or 6.02e23, and pick single precision (32 bit) or double precision (64 bit). The calculator rounds it exactly as a computer does and shows the bits, the hex word, the value really stored and how far it is from what you typed.',
      inputs: [
        f('value', 'text', { label: 'Decimal number', default: '0.1', maxLength: 60, hint: 'Digits with an optional sign, decimal point and exponent, such as -1.5e-7' }),
        f('format', 'select', { label: 'Format', default: 'binary32', options: opts([['binary32', 'Single precision, binary32 (float)'], ['binary64', 'Double precision, binary64 (double)']]) }),
      ],
      output: {
        headline: text('stored', 'Value actually stored'),
        stats: [text('hex', 'Hex'), text('bits', 'Bits: sign, exponent, fraction'), term('kind', 'Kind of number'), int('biased', 'Biased exponent'), int('exponent', 'Exponent'), text('significand', 'Binary significand'), text('error', 'Rounding error (stored minus typed)'), q('relError', 'Relative error'), int('digits', 'Shortest decimal that reads back the same (digits)')],
      },
      terms: { normal: 'Normal number', subnormal: 'Subnormal (below the smallest normal number)', zero: 'Zero', infinity: 'Infinity (overflow)' },
      answer: 'A float keeps 24 significant bits, so most decimals are rounded. 0.1 in single precision becomes 13,421,773 x 2^-27 = 0.100000001490116119384765625, stored as 0x3DCCCCCD: sign 0, biased exponent 123 (2^-4) and fraction bits 10011001100110011001101. The error is about 1.49 x 10^-9, or 0.0000015% of the value.',
      method: [
        'The number is read as an exact fraction and rounded once to p significant bits (24 for binary32, 53 for binary64), round to nearest with ties to even, as IEEE 754 requires.',
        'Bits are sign, exponent + bias (127 or 1023) and the fraction without its leading 1; numbers below 2^-126 or 2^-1022 are subnormal. The stored value is shown as an exact decimal.',
      ],
      limits: [
        'Shows the default rounding mode only; NaN payloads and other rounding modes are not covered.',
        'Very long exact values are shortened to their first 40 significant digits.',
      ],
      examples: [
        { id: 'tenth', title: '0.1 as a float', input: { value: '0.1', format: 'binary32' } },
        { id: 'double', title: '0.1 as a double', input: { value: '0.1', format: 'binary64' } },
        { id: 'big', title: '16,777,217 as a float', input: { value: '16777217', format: 'binary32' } },
      ],
      related: ['binary-to-text-converter', 'decimal-to-fraction-converter', 'percent-error-calculator'],
    },
    {
      ...common, id: 'QH012', slug: 'effect-size-calculator', fn: 'j3tEffectSize', sources: [LAKENS, OS_NORMAL],
      name: 'Effect Size Calculator', line: 'Cohen\'s d, Hedges\' g and Glass\'s delta for two groups',
      title: 'Effect Size Calculator: Cohen\'s d and Hedges\' g | LIVDAR',
      description: 'Compute Cohen\'s d, Hedges\' g and Glass\'s delta for two independent groups from their means, standard deviations and sizes, with a 95% interval and a label.',
      h1: 'Effect size calculator (Cohen\'s d)',
      intro: 'Enter the mean, standard deviation and size of each group, with the treatment or first group as group 1. The calculator gives the standardised difference between them in three common forms, an approximate 95% interval for d and Cohen\'s size label.',
      inputs: [
        f('mean1', 'number', { label: 'Group 1 mean', default: 110, min: -1e9, max: 1e9, step: 0.01 }),
        f('sd1', 'number', { label: 'Group 1 standard deviation', default: 15, min: 0.0001, max: 1e9, step: 0.01 }),
        f('n1', 'integer', { label: 'Group 1 size', default: 30, min: 2, max: 10000000 }),
        f('mean2', 'number', { label: 'Group 2 (control) mean', default: 100, min: -1e9, max: 1e9, step: 0.01 }),
        f('sd2', 'number', { label: 'Group 2 standard deviation', default: 15, min: 0.0001, max: 1e9, step: 0.01 }),
        f('n2', 'integer', { label: 'Group 2 size', default: 30, min: 2, max: 10000000 }),
      ],
      output: {
        headline: q('d', 'Cohen\'s d'),
        stats: [term('size', 'Size (Cohen)'), q('g', 'Hedges\' g'), q('glass', 'Glass\'s delta (control SD)'), q('pooled', 'Pooled standard deviation'), q('lo', '95% interval for d: low'), q('hi', '95% interval for d: high'), q('u3', 'Group 1 mean above this share of group 2')],
        table: steps,
      },
      terms: { negligible: 'Negligible (under 0.2)', small: 'Small (0.2 to 0.5)', medium: 'Medium (0.5 to 0.8)', large: 'Large (0.8 or more)' },
      answer: 'Cohen\'s d divides the difference in means by the pooled standard deviation. Two groups of 30 with means 110 and 100 and a standard deviation of 15 each give d = 10 / 15 = 0.667, a medium effect. Hedges\' correction for small samples multiplies by 1 - 3 / (4 x 60 - 9), giving g = 0.658.',
      method: [
        'Pooled SD = sqrt(((n1 - 1) s1² + (n2 - 1) s2²) / (n1 + n2 - 2)); d = (M1 - M2) / pooled SD; g = d x (1 - 3 / (4 (n1 + n2) - 9)); Glass\'s delta = (M1 - M2) / s2 (Lakens 2013).',
        '95% interval: d ± 1.96 sqrt((n1 + n2) / (n1 n2) + d² / (2 (n1 + n2))). U3 = Φ(d), the standard normal distribution.',
      ],
      limits: [
        'For independent groups only; paired or repeated measures need a different formula.',
        'Cohen\'s labels are rough conventions; what counts as large depends on the field.',
      ],
      examples: [
        { id: 'medium', title: '110 against 100, SD 15, 30 each', input: { mean1: 110, sd1: 15, n1: 30, mean2: 100, sd2: 15, n2: 30 } },
        { id: 'small', title: 'Small samples, unequal SDs', input: { mean1: 24, sd1: 6, n1: 12, mean2: 20, sd2: 4, n2: 10 } },
        { id: 'negative', title: 'Group 1 lower', input: { mean1: 68, sd1: 10, n1: 200, mean2: 70, sd2: 11, n2: 180 } },
      ],
      related: ['t-test-calculator', 'standard-deviation-calculator', 'sample-size-calculator', 'confidence-interval-calculator'],
    },
    {
      ...common, id: 'QH013', slug: 'pert-calculator', fn: 'j3tPert', sources: [MALCOLM, PERT_WIKI, OS_NORMAL],
      name: 'PERT Calculator', line: 'Three point estimates for a project and its chance of finishing',
      title: 'PERT Calculator: Three Point Estimate and Probability | LIVDAR',
      description: 'Add up PERT three point estimates for tasks in a row, with expected time, standard deviation and the chance of finishing by a target, plus 90% and 95% dates.',
      h1: 'PERT three point estimate calculator',
      intro: 'List the tasks on the critical path with an optimistic, a most likely and a pessimistic duration each, in any one time unit. Add a target and the calculator gives the expected total, its spread and the chance of finishing by then.',
      inputs: [
        f('tasks', 'list', {
          label: 'Tasks in a row (1 to 50)', minItems: 1, maxItems: 50, default: PERT_TASKS,
          item: [
            f('name', 'text', { label: 'Task', default: 'Task', maxLength: 40 }),
            f('optimistic', 'number', { label: 'Optimistic (O)', default: 2, min: 0, max: 1000000 }),
            f('likely', 'number', { label: 'Most likely (M)', default: 4, min: 0, max: 1000000 }),
            f('pessimistic', 'number', { label: 'Pessimistic (P)', default: 6, min: 0, max: 1000000 }),
          ],
        }),
        f('target', 'number', { label: 'Target total', default: 12, min: 0, max: 1000000, hint: 'In the same unit as the tasks' }),
      ],
      output: {
        headline: q('expected', 'Expected total'),
        stats: [q('sd', 'Standard deviation'), q('prob', 'Chance of finishing by the target'), q('z', 'z score of the target'), q('p90', '90% likely by'), q('p95', '95% likely by')],
        table: { path: 'rows', columns: [{ path: 'task', label: 'Task', format: 'text' }, { path: 'working', label: '(O + 4M + P) / 6', format: 'text' }, { path: 'expected', label: 'Expected', format: 'qty' }, { path: 'sd', label: 'SD', format: 'qty' }] },
      },
      answer: 'PERT weights the most likely time four times: E = (O + 4M + P) / 6, with a standard deviation of (P - O) / 6. Tasks of 2, 4, 6 and 3, 5, 9 and 1, 2, 3 days give 4 + 5.33 + 2 = 11.33 days, and a spread of sqrt(0.444 + 1 + 0.111) = 1.25 days. The chance of finishing within 12 days is Φ(0.53) = 70.4%.',
      method: [
        'Each task: E = (O + 4M + P) / 6 and σ = (P - O) / 6 (Malcolm et al. 1959). Along a path, expected times add and variances add.',
        'The total is taken as normal: P(T) = Φ((T - E) / σ); the 90% and 95% points are E + 1.2816 σ and E + 1.6449 σ.',
      ],
      limits: [
        'Only the tasks you list count; a parallel path that runs late can set the real finish.',
        'The beta and normal assumptions are approximations, and estimates tend to be optimistic.',
      ],
      examples: [
        { id: 'three', title: 'Three tasks, 12 day target', input: { tasks: PERT_TASKS, target: 12 } },
        { id: 'one', title: 'One task, 10 to 30 weeks', input: { tasks: [{ name: 'Fit out', optimistic: 10, likely: 16, pessimistic: 30 }], target: 20 } },
      ],
      related: ['z-score-calculator', 'standard-deviation-calculator', 'effect-size-calculator'],
    },
    {
      ...common, id: 'QH014', slug: 'engagement-rate-calculator', fn: 'j3tEngagement', sources: [HOOTSUITE],
      name: 'Engagement Rate Calculator', line: 'Social media engagement rate by followers, reach or impressions',
      title: 'Engagement Rate Calculator for Social Media Posts | LIVDAR',
      description: 'Work out the engagement rate of social media posts from likes, comments, shares and saves, divided by followers, reach or impressions, per post and per 1,000.',
      h1: 'Engagement rate calculator',
      intro: 'Enter the likes, comments, shares and saves of one post or the totals of several, how many posts that is, and the audience to divide by: followers, reach or impressions. The calculator gives the engagement rate per post.',
      inputs: [
        f('likes', 'integer', { label: 'Likes and reactions', default: 250, min: 0, max: 10000000000 }),
        f('comments', 'integer', { label: 'Comments', default: 30, min: 0, max: 10000000000 }),
        f('shares', 'integer', { label: 'Shares', default: 15, min: 0, max: 10000000000 }),
        f('saves', 'integer', { label: 'Saves', default: 5, min: 0, max: 10000000000 }),
        f('posts', 'integer', { label: 'Number of posts these totals cover', default: 1, min: 1, max: 10000 }),
        f('basis', 'select', { label: 'Divide by', default: 'followers', options: opts([['followers', 'Followers'], ['reach', 'Reach (people who saw it)'], ['impressions', 'Impressions (times it was shown)']]) }),
        f('audience', 'integer', { label: 'Followers, reach or impressions', default: 10000, min: 1, max: 10000000000, hint: 'For reach or impressions, the total for the same posts' }),
      ],
      output: {
        headline: q('rate', 'Engagement rate per post'),
        stats: [int('total', 'Total interactions'), q('perPost', 'Interactions per post'), q('per1000', 'Interactions per 1,000'), q('likeShare', 'Share that are likes')],
        table: steps,
      },
      answer: 'Engagement rate is interactions divided by the audience, times 100. A post with 250 likes, 30 comments, 15 shares and 5 saves has 300 interactions; on an account with 10,000 followers the rate is 300 / 10,000 x 100 = 3%. Divided by a reach of 6,000 people instead, the same post scores 5%.',
      method: [
        'Engagement rate = (likes + comments + shares + saves) / posts / audience x 100, with followers, reach or impressions as the audience.',
        'Rates by reach and by impressions use the totals for the same posts.',
      ],
      limits: [
        'Platforms and tools count interactions differently; compare rates only when they use the same formula.',
        'Large accounts usually have lower rates than small ones.',
      ],
      examples: [
        { id: 'followers', title: 'One post, 10,000 followers', input: { likes: 250, comments: 30, shares: 15, saves: 5, posts: 1, basis: 'followers', audience: 10000 } },
        { id: 'reach', title: 'One post, reach 6,000', input: { likes: 250, comments: 30, shares: 15, saves: 5, posts: 1, basis: 'reach', audience: 6000 } },
        { id: 'month', title: 'A month of 12 posts', input: { likes: 4800, comments: 360, shares: 240, saves: 120, posts: 12, basis: 'followers', audience: 25000 } },
      ],
      related: ['percentage-calculator', 'percent-difference-calculator'],
    },
    {
      ...common, id: 'QH015', slug: 'miles-per-year-calculator', fn: 'j3tMilesPerYear', sources: [REINGOLD, NIST],
      name: 'Miles per Year Calculator', line: 'Annual mileage from odometer readings or a weekly routine',
      title: 'Miles per Year Calculator: Annual Mileage | LIVDAR',
      description: 'Work out how many miles or kilometres a car covers a year from two odometer readings and their dates, or from a commute and weekly extras, with a lease total.',
      h1: 'Miles per year calculator',
      intro: 'Enter two odometer readings and the dates you took them, or describe a routine: the one way commute, days a week, weeks a year and extra weekly miles. The calculator gives the yearly, monthly and daily figures and the total over a lease or ownership period.',
      inputs: [
        f('mode', 'select', { label: 'Work it out from', default: 'odometer', options: opts([['odometer', 'Two odometer readings'], ['routine', 'My weekly routine']]) }),
        f('unit', 'select', { label: 'Unit', default: 'mi', options: opts([['mi', 'Miles'], ['km', 'Kilometres']]) }),
        f('start', 'number', { label: 'First odometer reading', default: 10000, min: 0, max: 10000000, ...show('mode', 'odometer') }),
        f('startDate', 'date', { label: 'Date of the first reading', default: '2025-01-01', ...show('mode', 'odometer') }),
        f('end', 'number', { label: 'Latest odometer reading', default: 22000, min: 0, max: 10000000, crossCheck: true, ...show('mode', 'odometer') }),
        f('endDate', 'date', { label: 'Date of the latest reading', default: '2026-01-01', ...show('mode', 'odometer') }),
        f('oneWay', 'number', { label: 'One way commute', default: 15, min: 0, max: 1000, ...show('mode', 'routine') }),
        f('days', 'number', { label: 'Commuting days a week', default: 5, min: 0, max: 7, ...show('mode', 'routine') }),
        f('weeks', 'number', { label: 'Weeks a year you drive', default: 48, min: 0, max: 52, ...show('mode', 'routine') }),
        f('extra', 'number', { label: 'Other driving a week', default: 50, min: 0, max: 10000, ...show('mode', 'routine') }),
        f('years', 'number', { label: 'Years for the total', default: 3, min: 1, max: 30, hint: 'A lease term or how long you will keep the car' }),
      ],
      output: {
        headline: q('perYear', 'Per year'),
        stats: [q('other', 'Per year in the other unit'), q('perMonth', 'Per month'), q('perWeek', 'Per week'), q('perDay', 'Per day'), q('total', 'Total over the years chosen')],
        table: steps,
      },
      answer: 'Annual mileage is the distance driven divided by the days between readings, times the length of a year. An odometer that went from 10,000 to 22,000 between 1 January 2025 and 1 January 2026, 365 days, gives 12,000 / 365 x 365.2425 = 12,008 miles a year, about 1,000 a month and 36,024 over a three year lease.',
      method: [
        'From readings: per year = (latest - first) / days between x 365.2425, the mean Gregorian year.',
        'From a routine: per year = (one way x 2 x days a week + other weekly driving) x weeks a year. 1 mile = 1.609344 km.',
      ],
      limits: [
        'A short gap between readings may not reflect holidays or seasonal driving.',
        'A lease charges excess miles against its own allowance, which is not checked here.',
      ],
      examples: [
        { id: 'odo', title: 'Odometer over one year', input: { mode: 'odometer', unit: 'mi', start: 10000, startDate: '2025-01-01', end: 22000, endDate: '2026-01-01', years: 3 } },
        { id: 'routine', title: '15 mile commute, 5 days', input: { mode: 'routine', unit: 'mi', oneWay: 15, days: 5, weeks: 48, extra: 50, years: 3 } },
        { id: 'km', title: 'Kilometres over 7 months', input: { mode: 'odometer', unit: 'km', start: 45200, startDate: '2026-03-15', end: 54800, endDate: '2026-10-15', years: 4 } },
      ],
      related: ['mileage-reimbursement-calculator', 'car-lease-calculator', 'days-between-dates-calculator', 'engine-hours-to-miles-converter'],
    },
    {
      ...common, id: 'QH016', slug: 'mayan-calendar-converter', fn: 'j3tMaya', sources: [REINGOLD, LONGCOUNT],
      name: 'Mayan Calendar Converter', line: 'Long Count, Tzolk\'in and Haab\' of a date',
      title: 'Mayan Calendar Converter: Long Count, Tzolk\'in, Haab\' | LIVDAR',
      description: 'Convert a date into the Maya Long Count, the Tzolk\'in and Haab\' calendar round and the Lord of the Night, with the GMT correlation or its two day variant.',
      h1: 'Mayan calendar converter',
      intro: 'Pick a date in the Gregorian calendar. The converter gives its Maya Long Count, the 260 day Tzolk\'in and 365 day Haab\' dates that make up the calendar round, the Lord of the Night and the days since the Long Count began.',
      inputs: [
        f('date', 'date', { label: 'Date (Gregorian)', default: '2012-12-21' }),
        f('correlation', 'select', { label: 'Correlation', default: '584283', options: opts([['584283', 'GMT, 584283 (most used)'], ['584285', 'Two days later, 584285']]) }),
      ],
      output: {
        headline: text('longCount', 'Long Count'),
        stats: [text('tzolkin', 'Tzolk\'in'), text('haab', 'Haab\''), text('round', 'Calendar round'), text('lord', 'Lord of the Night'), int('days', 'Days since 0.0.0.0.0'), int('nextBaktun', 'Days to the next b\'ak\'tun'), int('jdn', 'Julian Day Number')],
        table: { path: 'rows', columns: [{ path: 'unit', label: 'Unit', format: 'text' }, { path: 'count', label: 'Count', format: 'int' }] },
      },
      answer: 'The Long Count counts days from a start date that the GMT correlation puts at Julian Day 584,283. 21 December 2012 is Julian Day 2,456,283, which is 1,872,000 days later: exactly 13 b\'ak\'tuns of 144,000 days, written 13.0.0.0.0. Its calendar round is 4 Ajaw 3 K\'ank\'in, and the Lord of the Night is G9.',
      method: [
        'Days = Julian Day Number - correlation; the Long Count splits them into 144,000, 7,200, 360, 20 and 1 day units (Reingold and Dershowitz).',
        'Tzolk\'in number = (days + 3) mod 13 + 1 and name = (days + 19) mod 20; Haab\' position = (days + 348) mod 365, 18 months of 20 days and Wayeb\' of 5; Lord of the Night = (days + 8) mod 9 + 1.',
      ],
      limits: [
        'Experts still debate the correlation; the GMT value is the most widely used.',
        'Dates before the start of the Long Count, in 3114 BCE, are not covered.',
      ],
      examples: [
        { id: 'baktun', title: '21 December 2012', input: { date: '2012-12-21' } },
        { id: 'today', title: '19 December 2026', input: { date: '2026-12-19' } },
        { id: 'alt', title: '2012 with the 584285 correlation', input: { date: '2012-12-21', correlation: '584285' } },
      ],
      related: ['hijri-date-converter', 'lunar-calendar-converter', 'day-of-the-week-calculator', 'days-between-dates-calculator'],
    },
  ];
}

export const ART = {
  'led-resistor-calculator': ['A resistor for an LED', 'a clay LED glowing on a small breadboard with a striped resistor and a battery'],
  'pcb-trace-width-calculator': ['Copper tracks on a circuit board', 'a clay green circuit board with copper tracks of different widths and a small chip'],
  'pi-attenuator-calculator': ['A pad that softens a signal', 'three clay resistors arranged like the Greek letter pi between two cable ends'],
  'headphone-power-calculator': ['Driving a pair of headphones', 'a pair of clay headphones plugged into a small amplifier with a volume knob'],
  'fuel-injector-calculator': ['Sizing fuel injectors', 'a row of clay fuel injectors on a fuel rail above an engine block'],
  'fuel-pump-calculator': ['Fuel flow for an engine', 'a clay fuel pump with a hose running from a small fuel tank to an engine'],
  'engine-hours-to-miles-converter': ['Hours on the meter', 'a clay engine hour meter beside an odometer and a small road'],
  'hull-speed-calculator': ['A boat and its bow wave', 'a clay sailing boat on water making one long wave along its hull'],
  'metric-to-sae-converter': ['Metric and inch wrenches', 'two clay wrenches side by side, one marked in millimetres and one in inch fractions'],
  'k-factor-calculator': ['Bending sheet metal', 'a clay sheet of metal bent at a right angle with a dotted line through its middle'],
  'floating-point-calculator': ['How a computer stores a number', 'a clay row of small tiles showing ones and zeros grouped into sign, exponent and fraction'],
  'effect-size-calculator': ['How far apart two groups are', 'two overlapping clay bell curves with a small gap between their peaks'],
  'pert-calculator': ['Estimating a project', 'a clay timeline of three tasks with short, likely and long arrows above each'],
  'engagement-rate-calculator': ['Likes, comments and shares', 'a clay phone showing a post with small heart, speech bubble and share icons'],
  'miles-per-year-calculator': ['A year of driving', 'a clay car beside a calendar and an odometer with rising numbers'],
  'mayan-calendar-converter': ['The Maya calendar', 'a clay round stone calendar with carved day signs and a ring of numbers'],
};
