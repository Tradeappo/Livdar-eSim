import { toolkitPublic } from '../../lib/toolkit/public-base.js';
// Presentation copy for LIVDAR Tools: the card title and line from the
// approved Toolkit design, the one sentence shown above each tool, the search
// keywords and the accent colour. SEO copy (title, description, H1, lead,
// answer) stays in lib/toolkit/registry.js and is unchanged by the interface.

export const TOOL_UI = {
  'schengen-calculator': { short: 'Schengen Calculator', line: '90/180 days', intro: 'Add your trips and see how many of your 90 days are left.', color: '#087953', keywords: 'visa schengen 90 180 days stay europe eu travel passport entry exit' },
  'long-weekend-planner': { short: 'Long Weekends', line: 'Find your next break', intro: 'Find the leave days that turn public holidays into long weekends.', color: '#087953', keywords: 'holiday public holidays bridge day leave vacation calendar weekend break' },
  'time-zone-overlap-calculator': { short: 'Time Zone Overlap', line: 'Find shared working hours', intro: 'See the working hours that two or more time zones share.', color: '#087953', keywords: 'timezone time zone overlap meeting remote work hours clock jobs' },
  'packing-list-generator': { short: 'Packing List', line: 'Never forget an essential', intro: 'Get a packing checklist for your trip length, weather and type.', color: '#087953', keywords: 'pack packing luggage suitcase checklist trip essentials' },
  'where-to-go-by-weather': { short: 'Weather Finder', line: 'Find your ideal climate', intro: 'Find cities with the weather you want in the month you travel.', color: '#087953', keywords: 'climate weather temperature rain sun destination month warm' },
  'road-trip-fuel-cost-calculator': { short: 'Fuel Cost', line: 'Trip & fuel estimate', intro: 'Work out the fuel cost of a drive and what each person pays.', color: '#087953', keywords: 'petrol diesel gasoline gas fuel car drive road trip price electric' },
  'trip-expense-splitter': { short: 'Expense Splitter', line: 'Split trip expenses', intro: 'Add who paid what and get the fewest payments to settle up.', color: '#087953', keywords: 'split bill expenses budget group friends money settle' },
  'rent-split-calculator': { short: 'Rent Split', line: 'Share rent fairly', intro: 'Split the rent fairly by room size, or equally.', color: '#087953', keywords: 'rent flatmates roommates room house apartment share split' },
  'commute-cost-calculator': { short: 'Commute Cost', line: 'Compare daily travel costs', intro: 'Compare two ways to commute by yearly cost and time.', color: '#087953', keywords: 'commute transport bus train car bike work travel cost' },
  'moving-checklist-generator': { short: 'Moving Checklist', line: 'Plan your move', intro: 'Get a dated checklist from today to moving day.', color: '#087953', keywords: 'move moving relocation house checklist plan boxes packing' },
};

// The hub's groups, in the order of the approved design. Presentation only:
// the registry categories (used by the structured data) are unchanged. The
// first row of each original group is the approved design as it was; engine
// tools join as subgroups and as new groups. A tool that is not routed in the
// current build (not approved) is left out by the hub, so production lists
// approved tools only.
export const HUB_GROUPS = [
  { key: 'travel', label: 'Travel planning', layout: 'row', tools: ['schengen-calculator', 'long-weekend-planner', 'packing-list-generator', 'where-to-go-by-weather'],
    subgroups: [
      { key: 'flights', label: 'Flights & airports', tools: ['flight-distance-calculator', 'nearest-airport-finder', 'flight-arrival-time-calculator', 'when-to-leave-for-the-airport-calculator', 'baggage-size-calculator', 'power-bank-wh-calculator', 'airport-information-lookup', 'total-travel-time-calculator', 'jet-lag-calculator', 'passport-photo-size-by-country', 'crosswind-calculator', 'density-altitude-calculator', 'flight-cost-calculator', 'flight-emissions-calculator', 'layover-calculator', 'wind-correction-angle-calculator', 'flight-delay-compensation-calculator', 'passport-validity-checker', 'baggage-claim-deadline-calculator'] },
      { key: 'trip-money', label: 'Trip money', tools: ['tip-calculator', 'points-value-calculator', 'cruise-drink-package-calculator', 'currency-converter', 'currency-exchange-cost-calculator', 'pass-break-even-calculator', 'cruise-budget-calculator', 'destination-wedding-budget-calculator', 'theme-park-budget-calculator', 'accommodation-cost-comparison', 'savings-goal-calculator', 'travel-data-usage-calculator', 'hotel-cost-calculator', 'refundable-vs-non-refundable-calculator', 'travel-budget-pace-calculator', 'vat-refund-calculator', 'camping-trip-budget-calculator', 'ski-trip-budget-calculator', 'car-rental-cost-calculator', 'per-diem-calculator', 'eu-duty-free-allowance-checker', 'cash-declaration-checker'] },
      { key: 'on-the-trip', label: 'On the trip', tools: ['travel-adapter-checker', 'driving-side-by-country', 'itinerary-overlap-checker', 'sleep-cycle-calculator', 'military-time-converter', 'sightseeing-day-planner', 'hiking-time-calculator', 'emergency-contact-card-generator', 'accessible-travel-checklist', 'lunar-calendar-converter', 'embassy-finder', 'school-holidays-by-country', 'pack-weight-calculator', 'days-abroad-calculator', 'travel-mode-comparison', 'antipode-calculator', 'baby-travel-checklist', 'pet-travel-document-checklist', 'train-delay-compensation-calculator'] },
      { key: 'weather', label: 'Weather & daylight', tools: ['sunrise-sunset-calculator', 'feels-like-temperature-calculator', 'dew-point-calculator', 'prayer-times-calculator', 'golden-hour-calculator', 'aurora-viewing-planner', 'sea-temperature-by-month', 'moon-phase', 'frost-date-calculator', 'wet-bulb-temperature-calculator', 'absolute-humidity-calculator', 'air-pressure-at-altitude-calculator'] },
    ] },
  { key: 'living', label: 'Living & relocation', layout: 'three', tools: ['rent-split-calculator', 'moving-checklist-generator', 'trip-expense-splitter'],
    subgroups: [
      { key: 'home', label: 'Home & bills', tools: ['rent-increase-calculator', 'move-in-cost-calculator', 'electricity-cost-calculator', 'quote-comparison-calculator', 'payment-plan-calculator', 'pet-crate-size-calculator', 'pet-travel-cost-calculator', 'city-comparison-scorecard', 'rent-to-income-ratio-calculator', 'cubic-meter-calculator', 'insulation-calculator', 'solar-panel-calculator', 'recessed-lighting-calculator', 'moving-volume-calculator', 'relocation-budget-calculator', 'rent-vs-commute-calculator', 'bill-split-by-income-calculator', 'heating-cost-calculator', 'heat-loss-calculator', 'generator-wattage-calculator', 'water-heating-calculator', 'led-savings-calculator', 'lumens-to-watts-calculator', 'shower-cost-calculator', 'gravel-calculator', 'concrete-calculator', 'stair-calculator', 'mulch-calculator', 'roofing-calculator', 'tank-volume-calculator', 'btu-calculator', 'deposit-return-deadline-calculator', 'rent-affordability-calculator'] },
      { key: 'buying', label: 'Buying a home', tools: ['mortgage-calculator', 'home-affordability-calculator', 'rent-vs-buy-calculator', 'closing-cost-calculator', 'rental-yield-calculator', 'dscr-calculator', 'real-estate-commission-calculator', 'loan-to-value-calculator', 'mortgage-points-calculator', 'arm-mortgage-calculator', 'arv-calculator', 'commercial-lease-calculator', 'net-effective-rent-calculator', 'floor-area-ratio-calculator', 'parking-ratio-calculator', 'price-per-acre-calculator', 'gross-rent-multiplier-calculator', 'mortgage-payoff-calculator', 'home-equity-loan-calculator', 'debt-to-income-ratio-calculator', 'heloc-calculator', 'prorated-rent-calculator', 'cap-rate-calculator', 'rental-property-cash-flow-calculator', 'pmi-calculator'] },
      { key: 'study', label: 'Study abroad', tools: ['study-abroad-budget-calculator', 'gpa-calculator', 'german-grade-points-converter', 'international-grade-converter', 'grade-calculator', 'final-grade-calculator', 'international-school-cost-calculator', 'attendance-percentage-calculator', 'german-grade-to-gpa-converter', 'language-learning-hours-calculator', 'test-grade-calculator', 'school-year-by-birthday-calculator'] },
    ] },
  { key: 'transport', label: 'Transport & mobility', layout: 'lower', tools: ['road-trip-fuel-cost-calculator', 'commute-cost-calculator'],
    subgroups: [
      { key: 'driving', label: 'Driving & walking', tools: ['ev-vs-petrol-cost-calculator', 'fuel-range-calculator', 'carpool-cost-calculator', 'walking-time-calculator', 'driving-time-calculator', 'road-trip-planner', 'ev-range-calculator', 'taxi-fare-calculator', 'speed-distance-time-calculator', 'pace-calculator', 'cycling-time-calculator', 'car-cost-per-km-calculator', 'parking-cost-calculator', 'ev-charging-time-calculator', 'road-trip-budget-calculator', 'ethanol-vs-gasoline-calculator', 'lease-vs-buy-car-calculator', 'steps-to-miles-converter', 'wheel-offset-calculator', 'engine-displacement-calculator', 'bike-commute-savings-calculator', 'horsepower-calculator', 'displacement-calculator', 'power-to-weight-ratio-calculator', 'grade-percentage-calculator', 'bike-gear-ratio-calculator', 'fuel-injector-calculator', 'miles-per-year-calculator', 'braking-distance-calculator', 'carburetor-size-calculator', 'chain-length-calculator', 'engine-horsepower-calculator', 'engine-hours-to-miles-converter', 'fuel-pump-calculator', 'lease-mileage-calculator', 'turbo-size-calculator', 'tire-size-calculator', 'fuel-economy-calculator', 'mileage-reimbursement-calculator', 'leasingfaktor-calculator', 'motorway-vignette-checker'] },
    ] },
  { key: 'remote', label: 'Remote work', layout: 'lower', tools: ['time-zone-overlap-calculator'],
    subgroups: [
      { key: 'time', label: 'Time & dates', tools: ['time-zone-converter', 'days-between-dates-calculator', 'business-days-calculator', 'work-hours-calculator', 'date-calculator', 'time-calculator', 'week-number', 'daylight-saving-time-dates', 'hijri-date-converter', 'decimal-hours-converter', 'todays-date', 'day-of-the-week-calculator', 'day-of-the-year-calculator', 'japanese-era-converter', 'age-difference-calculator', 'lead-time-calculator', 'time-lapse-calculator', 'bc-to-ad-calculator', 'mayan-calendar-converter', 'leap-year-checker', 'words-per-minute-calculator', 'easter-date-calculator', 'world-clock', 'unix-timestamp-converter', 'time-unit-converter'] },
      { key: 'pay', label: 'Pay', tools: ['salary-converter', 'pay-raise-calculator', 'overtime-calculator', 'job-offer-comparison', 'bonus-proration-calculator', 'leave-accrual-calculator', 'travel-expense-report-calculator', 'freelance-rate-calculator', 'contractor-vs-employee-calculator', 'part-time-salary-calculator', 'prorated-salary-calculator', 'money-transfer-comparison', 'equity-vesting-calculator', 'conference-trip-budget-calculator', 'team-retreat-budget-calculator', 'engagement-rate-calculator', 'fte-calculator', 'future-salary-calculator', 'trir-calculator', 'lifetime-earnings-calculator', 'sales-commission-calculator', 'meeting-cost-calculator', 'late-payment-interest-calculator'] },
    ] },
  // The groups below follow the transport and remote work pair (tail: true).
  { key: 'money', label: 'Money & finance', layout: 'three', tail: true, tools: ['loan-calculator', 'compound-interest-calculator', 'inflation-calculator'],
    subgroups: [
      { key: 'saving', label: 'Saving & investing', tools: ['simple-interest-calculator', 'cd-calculator', 'sip-calculator', 'recurring-deposit-calculator', 'swp-calculator', 'annuity-calculator', 'roi-calculator', 'net-worth-calculator', 'emergency-fund-calculator', 'budget-calculator', 'savings-rate-calculator', 'dividend-yield-calculator', 'bond-price-calculator', 'gold-value-calculator', 'ppf-calculator', 'tesouro-direto-calculator', 'poupanca-calculator', '529-calculator', 'cetes-calculator', 'stock-average-calculator', 'price-to-earnings-ratio-calculator', 'value-at-risk-calculator', 'apr-apy-calculator', 'livret-a-calculator', 'rule-of-72-calculator', 'npv-calculator', 'price-to-book-ratio-calculator', 'price-to-sales-ratio-calculator', 'taxable-equivalent-yield-calculator', 'basis-point-calculator', 'black-scholes-calculator', 'bond-yield-calculator', 'cash-back-calculator', 'discounted-cash-flow-calculator', 'dividend-payout-ratio-calculator', 'enterprise-value-calculator', 'expense-ratio-calculator', 'futures-contract-calculator', 'millionaire-calculator', 'net-debt-calculator', 'opportunity-cost-calculator', 'retained-earnings-calculator', 'roic-calculator', 'actual-cash-value-calculator', 'capm-calculator', 'debt-to-capital-ratio-calculator', 'eps-calculator', 'goodwill-calculator', 'payback-period-calculator', 'perpetuity-calculator', 'sharpe-ratio-calculator', 'stock-split-calculator', 'wacc-calculator', 'biweekly-mortgage-calculator', 'checkbook-calculator', 'ebit-calculator', 'financial-ratios-calculator', 'free-cash-flow-calculator', 'margin-call-calculator', 'market-value-added-calculator', 'net-operating-working-capital-calculator', 'pivot-point-calculator', 'portfolio-beta-calculator', 'price-to-cash-flow-calculator', 'pvifa-calculator', 'real-interest-rate-calculator', 'residual-income-calculator', 'stock-beta-calculator', 'retirement-savings-calculator', 'future-value-calculator', 'present-value-calculator', 'stock-profit-calculator', 'savings-bond-calculator', 'fd-calculator'] },
      { key: 'debt', label: 'Debt & credit', tools: ['emi-calculator', 'debt-payoff-calculator', 'credit-card-interest-calculator', 'debt-consolidation-calculator', 'loan-apr-calculator', 'car-affordability-calculator', 'credit-utilization-calculator', 'daily-interest-calculator', 'balloon-payment-calculator', 'blended-rate-calculator', 'balance-transfer-calculator', 'finance-charge-calculator', 'auto-loan-calculator', 'interest-rate-calculator', 'refinance-calculator', 'car-lease-calculator'] },
      { key: 'retirement', label: 'Retirement', tools: ['retirement-runway-calculator', 'fire-calculator', 'retirement-age-calculator', 'inheritance-share-calculator', 'pension-calculator'] },
      { key: 'business', label: 'Prices & business', tools: ['sales-tax-vat-calculator', 'margin-calculator', 'break-even-calculator', 'depreciation-calculator', 'nps-calculator', 'money-counter', 'burn-rate-calculator', 'cake-pricing-calculator', 'days-payable-outstanding-calculator', 'dimensional-weight-calculator', 'pallet-calculator', 'revenue-calculator', 'billable-hours-calculator', 'cac-calculator', 'cogs-calculator', 'comparative-advantage-calculator', 'consumer-surplus-calculator', 'cpa-calculator', 'cycle-time-calculator', 'labor-cost-calculator', 'loss-ratio-calculator', 'man-hours-calculator', 'money-change-calculator', 'pert-calculator', 'streaming-royalties-calculator', 'takt-time-calculator', 'attrition-rate-calculator', 'churn-rate-calculator', 'container-loading-calculator', 'deadweight-loss-calculator', 'dpmo-calculator', 'economic-profit-calculator', 'elasticity-calculator', 'ending-inventory-calculator', 'eoq-calculator', 'grp-calculator', 'hhi-calculator', 'marginal-cost-calculator', 'money-weight-calculator', 'mpc-calculator', 'occupancy-rate-calculator', 'receivables-turnover-calculator', 'revenue-growth-calculator', 'website-ad-revenue-calculator', 'notice-period-calculator'] },
    ] },
  { key: 'diy', label: 'Home & DIY projects', layout: 'three', tail: true, tools: ['paint-calculator', 'tile-calculator', 'square-footage-calculator'],
    subgroups: [
      { key: 'indoor', label: 'Walls, floors & lumber', tools: ['wallpaper-calculator', 'drywall-calculator', 'board-foot-calculator', 'plywood-calculator', 'inches-to-fraction-calculator', 'inch-fraction-calculator', 'grout-calculator', 'epoxy-calculator', 'fabric-calculator', 'quilt-calculator', 'quilt-binding-calculator', 'circle-skirt-calculator', '3d-printing-cost-calculator', 'clay-shrinkage-calculator', 'curtain-size-calculator', 'glass-weight-calculator', 'lighting-calculator', 'rolling-offset-calculator', 'rug-size-calculator', 'speaker-box-calculator', 'tablecloth-size-calculator', 'tv-mounting-height-calculator', 'tv-viewing-distance-calculator', 'wainscoting-calculator', 'bowl-segment-calculator', 'hexagon-quilt-calculator', 'miter-angle-calculator', 'picture-frame-calculator', 'port-length-calculator', 'projector-throw-calculator', 'shiplap-calculator', 'spiral-staircase-calculator', 'bean-bag-filling-calculator', 'half-square-triangle-calculator', 'sealant-calculator', 'mixing-ratio-calculator'] },
      { key: 'outdoor', label: 'Outside the house', tools: ['deck-calculator', 'fence-calculator', 'paver-calculator', 'sod-calculator', 'asphalt-calculator', 'pool-volume-calculator', 'siding-calculator', 'roof-pitch-calculator', 'board-and-batten-calculator', 'concrete-block-calculator', 'pool-salt-calculator', 'concrete-weight-calculator', 'wall-framing-calculator', 'roof-truss-calculator', 'mortar-calculator', 'pool-shock-calculator', 'metal-weight-calculator', 'cfm-calculator', 'acres-per-hour-calculator', 'beam-deflection-calculator', 'birdsmouth-cut-calculator', 'cord-wood-calculator', 'corn-yield-calculator', 'deck-stain-calculator', 'gambrel-roof-calculator', 'hammock-hang-calculator', 'lawn-mowing-calculator', 'log-weight-calculator', 'lumber-calculator', 'lumber-weight-calculator', 'plant-spacing-calculator', 'pond-calculator', 'fire-glass-calculator', 'french-drain-calculator', 'ice-and-water-shield-calculator', 'round-pen-calculator', 'acceleration-calculator'] },
    ] },
  { key: 'everyday', label: 'Everyday calculators', layout: 'three', tail: true, tools: ['percentage-calculator', 'discount-calculator', 'age-calculator'],
    subgroups: [
      { key: 'sizes', label: 'Size converters', tools: ['shoe-size-converter', 'bra-size-calculator', 'ring-size-converter', 'hat-size-calculator', 'clothing-size-converter', 'kids-clothing-size-chart', 'glove-size-chart', 'diamond-carat-calculator', 'cat-age-calculator', 'jeans-size-converter'] },
      { key: 'units', label: 'Unit converters', tools: ['celsius-to-fahrenheit', 'kg-to-lbs', 'km-to-miles', 'cm-to-inches', 'grams-to-ounces', 'weeks-in-a-year', 'square-feet-to-square-meters', 'grams-to-cups-converter', 'gas-mark-converter', 'data-size-converter', 'angle-converter', 'energy-converter', 'number-base-converter', 'binary-to-text-converter', 'letters-to-numbers-converter', 'metric-to-sae-converter', 'number-to-million-converter', 'gallons-per-square-foot-calculator', 'mesh-to-micron-converter', 'natural-gas-converter', 'paper-weight-calculator', 'liters-to-gallons', 'kph-to-mph', 'psi-to-bar', 'feet-to-meters', 'cm-to-feet', 'liters-to-ounces', 'pounds-to-ounces', 'inches-to-mm', 'feet-to-inches', 'meters-to-yards', 'grams-to-pounds', 'kmh-to-knots', 'knots-to-mph', 'kg-to-stone', 'ml-to-oz', 'oz-to-cups', 'tbsp-to-ml', 'feet-to-miles', 'feet-to-yards', 'inches-to-meters', 'meters-to-miles', 'hectares-to-square-meters', 'miles-to-yards', 'liters-to-quarts', 'gallons-to-pounds', 'mg-to-mcg', 'cups-to-quarts', 'celsius-to-kelvin', 'gallons-to-quarts', 'ml-to-teaspoons', 'cups-to-tablespoons', 'cups-to-liters', 'gallons-to-ounces', 'ounces-to-quarts', 'ounces-to-tablespoons', 'cups-to-ml', 'gallons-to-pints', 'gallons-to-ml', 'ounces-to-pints', 'cups-to-gallons', 'liters-to-cubic-meters', 'ml-to-quarts', 'ounces-to-teaspoons', 'cups-to-teaspoons', 'cups-to-pints', 'cl-to-liters', 'liters-to-ml', 'feet-to-mm', 'inches-to-yards', 'feet-to-km', 'kmh-to-ms', 'mph-to-ms', 'fahrenheit-to-kelvin', 'hp-to-kw', 'foot-pounds-to-newton-meters', 'pounds-to-tons', 'kg-to-tonnes', 'kg-to-newtons', 'pounds-to-newtons', 'kpa-to-psi', 'decagrams-to-grams', 'gallons-to-cubic-meters', 'ml-to-pints', 'kg-to-ounces', 'mils-to-mm', 'acres-to-hectares', 'cm-to-mm', 'grams-to-kg', 'pounds-to-stone', 'pounds-to-grams', 'feet-to-cm', 'square-feet-to-acres', 'us-to-uk-gallons', 'nautical-miles-to-km', 'cubic-feet-to-cubic-yards', 'cubic-feet-to-gallons', 'mpa-to-psi', 'bar-to-atm', 'square-feet-to-square-yards', 'square-miles-to-square-km', 'hectoliters-to-liters', 'cubic-centimeters-to-liters', 'tons-to-metric-tons', 'cubic-inches-to-gallons', 'length-converter', 'volume-converter', 'unit-converter', 'rpm-converter', 'frequency-converter', 'electric-current-converter', 'electric-charge-converter', 'voltage-unit-converter', 'light-units-converter', 'data-transfer-rate-converter', 'barrels-to-liters', 'cc-to-ml', 'dm-to-meters', 'grams-to-mg', 'mg-to-lbs', 'mg-to-ounces', 'nanometers-to-meters', 'mmhg-to-atm', 'torr-to-atm', 'mph-to-km-per-second', 'inch-pounds-to-newton-meters', 'download-time-calculator', 'international-driving-permit-checker', 'etias-eta-checker', 'hex-color-converter', 'pixels-to-inches'] },
      { key: 'fun', label: 'Just for fun', tools: ['chinese-zodiac-calculator', 'dog-age-calculator', 'coin-flipper', 'reverse-text-generator', 'sentence-case-converter', 'balloon-arch-calculator', 'helium-balloon-calculator', 'shoelace-length-calculator', 'morse-code-translator', 'random-number-generator', 'dice-roller', 'random-card-generator', 'random-letter-generator', 'random-name-picker', 't9-text-converter', 'character-counter'] },
      { key: 'maths', label: 'Maths & geometry', tools: ['quadratic-equation-solver', 'ratio-calculator', 'slope-calculator', 'gcf-lcm-calculator', 'prime-factorization-calculator', 'long-division-calculator', 'factorial-calculator', 'log-calculator', 'integer-calculator', 'fraction-converter', 'percent-error-calculator', 'aspect-ratio-calculator', 'area-calculator', 'circle-calculator', 'triangle-calculator', 'right-triangle-calculator', 'trapezoid-area-calculator', 'midpoint-calculator', 'cone-volume-calculator', 'cylinder-volume-calculator', 'sphere-volume-calculator', 'cubic-equation-solver', 'absolute-value-calculator', 'law-of-sines-calculator', 'point-slope-form-calculator', 'exponential-growth-calculator', 'bearing-calculator', 'coordinate-converter', 'scale-calculator', 'earth-curvature-calculator', 'arithmetic-sequence-calculator', 'average-rate-of-change-calculator', 'distributive-property-calculator', 'foil-calculator', 'geometric-sequence-calculator', 'long-subtraction-calculator', 'number-sorter', 'parabola-calculator', 'pyramid-calculator', 'trig-identities-calculator', 'vector-calculator', 'arch-calculator', 'coterminal-angle-calculator', 'ellipse-calculator', 'fibonacci-calculator', 'long-addition-calculator', 'place-value-calculator', 'reciprocal-calculator', 'rotation-calculator', 'angle-of-elevation-calculator', 'annulus-calculator', 'capsule-calculator', 'clock-angle-calculator', 'convolution-calculator', 'cycloid-calculator', 'frustum-calculator', 'hyperbolic-functions-calculator', 'pascals-triangle-generator', 'phase-shift-calculator', 'quaternion-calculator', 'subset-calculator', 'sum-product-calculator', 'torus-calculator', 'triangular-number-calculator', 'fraction-calculator', 'percent-difference-calculator', 'circle-sector-calculator', 'surface-area-calculator', 'factor-calculator', 'standard-deviation-calculator', 'roman-numeral-converter', 'adding-machine', 'big-number-calculator', 'combinations-permutations-calculator', 'completing-the-square-calculator', 'digit-sum-calculator', 'distance-between-points-calculator', 'expanded-form-calculator', 'exponent-calculator', 'line-intersection-calculator', 'long-multiplication-calculator', 'matrix-calculator', 'multiples-calculator', 'number-comparison-calculator', 'number-to-words-converter', 'perimeter-calculator', 'rounding-calculator', 'scientific-calculator', 'scientific-notation-converter', 'significant-figures-calculator', 'square-root-calculator', 'trig-calculator', 'cube-calculator', 'cuboid-calculator', 'hemisphere-calculator', 'parallelogram-area-calculator', 'quadrilateral-calculator', 'regular-polygon-calculator', 'rhombus-calculator', 'stadium-shape-calculator', 'triangular-prism-calculator'] },
      { key: 'stats', label: 'Statistics', tools: ['mean-median-mode-calculator', 'percentile-calculator', 'p-value-calculator', 'correlation-coefficient-calculator', 'linear-regression-calculator', 'quartile-calculator', 'coefficient-of-variation-calculator', 'sample-size-calculator', 't-test-calculator', 'effect-size-calculator', 'expected-value-calculator', 'gdp-calculator', 'outlier-calculator', 'poisson-distribution-calculator', 'power-analysis-calculator', 'unemployment-rate-calculator', 'bayes-theorem-calculator', 'empirical-rule-calculator', 'sum-of-squares-calculator', 'birthday-paradox-calculator', 'central-limit-theorem-calculator', 'gini-coefficient-calculator', 'moving-average-calculator', 'confidence-interval-calculator', 'margin-of-error-calculator', 'probability-calculator', 'standard-error-calculator', 'stem-and-leaf-plot-generator', 'z-score-calculator'] },
      { key: 'science', label: 'Science & tech', tools: ['density-calculator', 'ideal-gas-law-calculator', 'molecular-weight-calculator', 'molarity-calculator', 'voltage-divider-calculator', 'ip-subnet-calculator', 'raid-calculator', 'alcohol-by-volume-calculator', 'boiling-point-calculator', 'watt-hour-calculator', 'water-potential-calculator', 'spindle-speed-calculator', 'true-position-calculator', 'battery-charge-time-calculator', 'battery-life-calculator', 'bolt-circle-calculator', 'bolt-torque-calculator', 'chmod-calculator', 'concentration-calculator', 'floating-point-calculator', 'flow-rate-calculator', 'gravitational-force-calculator', 'impact-factor-calculator', 'kva-calculator', 'led-resistor-calculator', 'percent-yield-calculator', 'power-factor-calculator', 'pressure-calculator', 'resistance-calculator', 'roll-length-calculator', 'specific-heat-calculator', 'time-dilation-calculator', 'tube-calculator', 'video-file-size-calculator', 'water-density-calculator', 'activation-energy-calculator', 'angle-of-impact-calculator', 'angular-velocity-calculator', 'annealing-temperature-calculator', 'beer-lambert-law-calculator', 'bending-stress-calculator', 'bit-shift-calculator', 'bond-order-calculator', 'capacitance-calculator', 'centripetal-force-calculator', 'efficiency-calculator', 'friction-calculator', 'headphone-power-calculator', 'joules-to-volts-calculator', 'k-factor-calculator', 'lever-calculator', 'mixed-air-temperature-calculator', 'molality-calculator', 'pcb-trace-width-calculator', 'pi-attenuator-calculator', 'reverberation-time-calculator', 'schwarzschild-radius-calculator', 'streaming-bitrate-calculator', 'taper-calculator', 'terminal-velocity-calculator', 'thermal-expansion-calculator', 'thread-pitch-calculator', 'uptime-calculator', 'water-hardness-calculator', 'angle-of-incidence-calculator', 'angular-acceleration-calculator', 'audio-file-size-calculator', 'capacitor-energy-calculator', 'carbon-equivalent-calculator', 'carnot-efficiency-calculator', 'cell-doubling-time-calculator', 'clearance-hole-calculator', 'countersink-depth-calculator', 'doppler-effect-calculator', 'duty-cycle-calculator', 'earthquake-energy-calculator', 'escape-velocity-calculator', 'image-file-size-calculator', 'impulse-calculator', 'ip-address-converter', 'mass-energy-calculator', 'normal-force-calculator', 'pendulum-calculator', 'psi-to-gpm-calculator', 'ram-latency-calculator', 'redshift-calculator', 'resolution-scale-calculator', 'rlc-impedance-calculator', 'rms-voltage-calculator', 'speed-of-light-calculator', 'three-phase-current-calculator', 'tnt-equivalent-calculator', 'vapor-pressure-of-water-calculator', 'vertical-curve-calculator', 'water-viscosity-calculator', 'soil-calculator', 'work-calculator', 'half-life-calculator', 'pipe-volume-calculator', 'flooring-calculator', 'grass-seed-calculator', 'carpet-calculator', 'ppi-calculator', 'retaining-wall-calculator', 'baluster-calculator', 'momentum-calculator', 'average-velocity-calculator', 'force-calculator', 'free-fall-calculator', 'kinetic-energy-calculator', 'mole-fraction-calculator', 'ohms-law-calculator', 'potential-energy-calculator', 'resistor-color-code-calculator', 'speed-of-sound-calculator', 'wavelength-frequency-calculator', 'zero-to-sixty-calculator', 'barcode-generator', 'password-generator', 'qr-code-generator'] },
      { key: 'sport', label: 'Sport & hobbies', tools: ['one-rep-max-calculator', 'vo2-max-calculator', 'golf-handicap-calculator', 'batting-average-calculator', 'earned-run-average-calculator', 'winning-percentage-calculator', 'cross-stitch-calculator', 'audiobook-speed-calculator', 'passer-rating-calculator', 'dunk-calculator', 'ski-size-calculator', 'pool-table-room-size-calculator', 'bpm-calculator', 'bike-size-calculator', 'depth-of-field-calculator', 'draw-length-calculator', 'erg-calculator', 'heptathlon-calculator', 'triathlon-calculator', 'whip-calculator', 'bowling-average-calculator', 'exposure-calculator', 'fish-weight-calculator', 'fishing-reel-line-capacity-calculator', 'fret-calculator', 'goals-against-average-calculator', 'guitar-string-tension-calculator', 'magic-number-calculator', 'music-interval-calculator', 'net-run-rate-calculator', 'wilks-calculator', 'camera-field-of-view-calculator', 'cycling-power-calculator', 'film-exposure-calculator', 'fip-calculator', 'focal-length-calculator', 'hull-speed-calculator', 'musical-note-frequency-calculator', 'aquarium-volume-calculator'] },
      { key: 'kitchen', label: 'Kitchen & shopping', tools: ['recipe-scaler', 'sourdough-calculator', 'fresh-to-dried-herbs-converter', 'party-drink-calculator', 'unit-price-calculator', 'coffee-ratio-calculator', 'cooked-rice-calculator', 'microwave-wattage-calculator', 'pizza-party-calculator', 'popcorn-calculator', 'priming-sugar-calculator', 'taco-bar-calculator', 'toilet-paper-calculator', 'bakers-percentage-calculator', 'brine-calculator', 'bbq-party-calculator', 'diaper-calculator', 'egg-boiling-time-calculator', 'turkey-size-calculator'] },
    ] },
];

// Search words for the engine tools (their names and lines come from the
// engine registry).
export const ENGINE_KEYWORDS = {
  'flight-distance-calculator': 'flight distance miles km airport plane how far',
  'nearest-airport-finder': 'airport near me closest nearest fly',
  'flight-arrival-time-calculator': 'flight arrival landing local time time zone',
  'tip-calculator': 'tip gratuity restaurant bill split',
  'points-value-calculator': 'points miles award redemption value cents',
  'cruise-drink-package-calculator': 'cruise drink package beverage break even',
  'rent-increase-calculator': 'rent increase percent landlord',
  'move-in-cost-calculator': 'move in deposit advance rent fees cash',
  'electricity-cost-calculator': 'electricity bill kwh energy power',
  'study-abroad-budget-calculator': 'study abroad student budget tuition',
  'gpa-calculator': 'gpa grade average credits weighted',
  'ev-vs-petrol-cost-calculator': 'electric car ev petrol gasoline diesel charging',
  'fuel-range-calculator': 'fuel range tank mpg km',
  'carpool-cost-calculator': 'carpool ride share fuel split',
  'walking-time-calculator': 'walking time walk pace km miles',
  'time-zone-converter': 'time zone converter clock dst',
  'days-between-dates-calculator': 'days between dates count calendar',
  'business-days-calculator': 'business working days weekdays holidays',
  'work-hours-calculator': 'work hours shift break timesheet',
  'salary-converter': 'salary hourly annual monthly pay wage',
  'pay-raise-calculator': 'raise salary increase percent',
  'overtime-calculator': 'overtime pay time and a half',
  'when-to-leave-for-the-airport-calculator': 'airport leave time check in security departure',
  'baggage-size-calculator': 'carry on baggage luggage size cm inches airline',
  'power-bank-wh-calculator': 'power bank wh mah battery flight limit',
  'travel-adapter-checker': 'plug adapter socket voltage country',
  'driving-side-by-country': 'drive left right side of the road country',
  'itinerary-overlap-checker': 'itinerary trip dates overlap clash',
  'sleep-cycle-calculator': 'sleep cycle bedtime wake up',
  'military-time-converter': '24 hour clock military time am pm',
  'sunrise-sunset-calculator': 'sunrise sunset golden hour daylight',
  'feels-like-temperature-calculator': 'feels like heat index wind chill',
  'dew-point-calculator': 'dew point humidity',
  'prayer-times-calculator': 'prayer times salah ramadan fajr maghrib',
  'mortgage-calculator': 'mortgage monthly payment home loan',
  'home-affordability-calculator': 'house afford income mortgage budget',
  'rent-vs-buy-calculator': 'rent or buy home compare',
  'closing-cost-calculator': 'closing costs home purchase fees',
  'german-grade-points-converter': 'german grade abitur points note',
  'driving-time-calculator': 'driving time how long drive',
  'road-trip-planner': 'road trip route stops plan',
  'ev-range-calculator': 'ev range electric car battery km',
  'taxi-fare-calculator': 'taxi fare cab cost estimate',
  'speed-distance-time-calculator': 'speed distance time formula',
  'pace-calculator': 'running pace min per km mile race',
  'date-calculator': 'add days to date subtract weeks',
  'time-calculator': 'add time hours minutes',
  'week-number': 'week number calendar iso',
  'daylight-saving-time-dates': 'daylight saving time clocks change dst',
  'hijri-date-converter': 'hijri islamic gregorian date',
  'job-offer-comparison': 'job offer compare salary benefits',
  'bonus-proration-calculator': 'bonus prorated partial year',
  'leave-accrual-calculator': 'leave accrual vacation days pto',
  'travel-expense-report-calculator': 'expense report per diem mileage',
  'loan-calculator': 'loan payment interest monthly',
  'compound-interest-calculator': 'compound interest savings growth',
  'inflation-calculator': 'inflation purchasing power prices',
  'simple-interest-calculator': 'simple interest principal rate',
  'cd-calculator': 'cd certificate of deposit apy',
  'sip-calculator': 'sip mutual fund monthly investment',
  'recurring-deposit-calculator': 'recurring deposit rd maturity',
  'swp-calculator': 'swp systematic withdrawal plan',
  'annuity-calculator': 'annuity payout income',
  'roi-calculator': 'roi return on investment',
  'net-worth-calculator': 'net worth assets liabilities',
  'debt-payoff-calculator': 'debt payoff snowball avalanche',
  'credit-card-interest-calculator': 'credit card interest apr balance',
  'retirement-runway-calculator': 'retirement savings last years',
  'fire-calculator': 'fire financial independence retire early',
  'retirement-age-calculator': 'retirement age pension when retire',
  'sales-tax-vat-calculator': 'sales tax vat add remove',
  'margin-calculator': 'margin markup profit price',
  'paint-calculator': 'paint how much litres gallons wall',
  'tile-calculator': 'tiles how many floor wall',
  'square-footage-calculator': 'square footage area room sq ft m2',
  'wallpaper-calculator': 'wallpaper rolls how many',
  'drywall-calculator': 'drywall sheets plasterboard',
  'board-foot-calculator': 'board feet lumber wood',
  'deck-calculator': 'deck boards joists materials',
  'fence-calculator': 'fence posts panels materials',
  'paver-calculator': 'pavers patio how many',
  'sod-calculator': 'sod turf lawn rolls',
  'asphalt-calculator': 'asphalt tons driveway',
  'pool-volume-calculator': 'pool volume gallons litres water',
  'siding-calculator': 'siding squares house exterior',
  'roof-pitch-calculator': 'roof pitch slope angle',
  'percentage-calculator': 'percent percentage of increase',
  'discount-calculator': 'discount sale price percent off',
  'age-calculator': 'age how old birthday',
  'shoe-size-converter': 'shoe size eu us uk',
  'bra-size-calculator': 'bra size band cup',
  'ring-size-converter': 'ring size finger',
  'hat-size-calculator': 'hat size head circumference',
  'chinese-zodiac-calculator': 'chinese zodiac animal year',
  'dog-age-calculator': 'dog years human years age',
};

// The illustrations of the approved design (supplied by the owner with it),
// transparent WebP files under public/toolkit/art/, loaded from TOOLKIT_PUBLIC_BASE.
export const ART = {
  hero: { src: toolkitPublic('art/hero.webp'), w: 281, h: 220 },
  walkingTour: { src: toolkitPublic('art/walking-tour.webp'), w: 122, h: 105 },
  explore: { src: toolkitPublic('art/explore.webp'), w: 142, h: 117 },
  'schengen-calculator': { src: toolkitPublic('art/schengen-calculator.webp'), w: 199, h: 146 },
  'long-weekend-planner': { src: toolkitPublic('art/long-weekend-planner.webp'), w: 193, h: 141 },
  'packing-list-generator': { src: toolkitPublic('art/packing-list-generator.webp'), w: 152, h: 140 },
  'where-to-go-by-weather': { src: toolkitPublic('art/where-to-go-by-weather.webp'), w: 157, h: 136 },
  'rent-split-calculator': { src: toolkitPublic('art/rent-split-calculator.webp'), w: 134, h: 94 },
  'moving-checklist-generator': { src: toolkitPublic('art/moving-checklist-generator.webp'), w: 117, h: 106 },
  'trip-expense-splitter': { src: toolkitPublic('art/trip-expense-splitter.webp'), w: 104, h: 106 },
  'road-trip-fuel-cost-calculator': { src: toolkitPublic('art/road-trip-fuel-cost-calculator.webp'), w: 196, h: 93 },
  'commute-cost-calculator': { src: toolkitPublic('art/commute-cost-calculator.webp'), w: 167, h: 81 },
  // Rendered for these tools with scripts/tools-engine/render-art.py, in the same style.
  'emi-calculator': { src: toolkitPublic('art/emi-calculator.webp'), w: 200, h: 137 },
  'fd-calculator': { src: toolkitPublic('art/fd-calculator.webp'), w: 200, h: 129 },
  'currency-converter': { src: toolkitPublic('art/currency-converter.webp'), w: 200, h: 129 },
  'old-currency-to-euro-converter': { src: toolkitPublic('art/old-currency-to-euro-converter.webp'), w: 200, h: 114 },
  'early-payment-discount-calculator': { src: toolkitPublic('art/early-payment-discount-calculator.webp'), w: 200, h: 149 },
  'freight-class-calculator': { src: toolkitPublic('art/freight-class-calculator.webp'), w: 200, h: 143 },
  'time-until-calculator': { src: toolkitPublic('art/time-until-calculator.webp'), w: 200, h: 125 },
  'time-card-calculator': { src: toolkitPublic('art/time-card-calculator.webp'), w: 200, h: 142 },
  'time-zone-overlap-calculator': { src: toolkitPublic('art/time-zone-overlap-calculator.webp'), w: 161, h: 106 },
};

// Links into the LIVDAR app always go to the public site, also from a Vercel
// preview, whose own copies of these routes are not the product.
export const LIVDAR_ORIGIN = 'https://livdar.com';
export const appUrl = (path) => LIVDAR_ORIGIN + path;

// The two quick cards of the approved design. Both routes are LIVDAR app
// pages checked on livdar.com (2026-12-16): they answer 200 and work.
export const QUICK_LINKS = [
  { key: 'walkingTour', path: '/walking-tour', label: 'Walking Tour', line: 'Explore cities on video', art: 'walkingTour' },
  { key: 'explore', path: '/discover', label: 'Explore Cities', line: 'Discover local life', art: 'explore' },
];

// The LIVDAR app's own bottom navigation, as it is on livdar.com
// (#livdar-restored-bottom-nav in /livdar/index.html): same five sections,
// same order, same labels, same icons (viewBox 0 0 40 40). The app opens a
// section from the address hash (#pulse, #areas, #work, #stay, #move).
export const APP_TABS = [
  { tab: 'Pulse', path: '/#pulse', icon: '<rect height="24" rx="4" width="30" x="5" y="8"></rect><path d="M17 14 27 20 17 26Z" fill="currentColor" stroke="none"></path>' },
  { tab: 'Areas', path: '/#areas', icon: '<circle cx="20" cy="20" r="15"></circle><path d="m25 13-4 11-9 4 4-11z"></path><circle cx="20" cy="20" fill="currentColor" r="1" stroke="none"></circle>' },
  { tab: 'Work', path: '/#work', icon: '<rect height="23" rx="3" width="30" x="5" y="13"></rect><path d="M14 13V9a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4M5 22h30M17 20v5h6v-5"></path>' },
  { tab: 'Stay', path: '/#stay', icon: '<path d="m4 19 16-14 16 14M8 16v19h24V16M17 35V24h7v11"></path>' },
  { tab: 'Move', path: '/#move', icon: '<path d="M20 3.5c1.1 0 1.8 1.1 1.8 2.5v10.1l12.4 7.5c.8.5 1.3 1.2 1.3 2.2v2.1l-13.7-4.3v8.2l4.2 3.2v2l-6-1.8-6 1.8v-2l4.2-3.2v-8.2L4.5 27.9v-2.1c0-1 .5-1.7 1.3-2.2l12.4-7.5V6c0-1.4.7-2.5 1.8-2.5Z"></path>' },
];
