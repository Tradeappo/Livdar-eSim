// Family extras: tool definitions (owned by its builder).
// Everyday extras: a cash counter, class attendance, test grades, the Javanese
// weton and selamatan memorial days, phone keypad text, the western sun sign,
// today's date in other calendars, plywood sheets and board and batten
// layouts. HOLD until the owner approves them. No research figures here (this
// repository is public).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const common = { status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 25, engineId: 'EVERYDAY', family: 'extras', category: 'everyday', sourceIds: [], sources: [] };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const WEEKDAYS = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
const UNITS = opts([['us', 'US (feet and inches)'], ['metric', 'Metric (metres and millimetres)']]);

export function TOOLS(currency) {
  return [
    {
      ...common, id: 'EX001', slug: 'money-counter', fn: 'exMoneyCount', cta: 'work', cta2: 'stay',
      name: 'Money Counter', line: 'Count banknotes and coins by denomination',
      title: 'Money Counter: Count Cash by Notes and Coins | LIVDAR',
      description: 'Count a cash drawer, a till or a piggy bank: enter how many of each note and coin you have and get the total per row, the grand total and the number of pieces.',
      h1: 'Money counter',
      intro: 'Pick the currency, then type the face value and the number of pieces of each note or coin. The table lists every note and coin in circulation for 12 common currencies, so you can see what is missing from your count.',
      inputs: [
        f('items', 'list', {
          label: 'Notes and coins', minItems: 1, maxItems: 40,
          default: [{ value: 100, count: 1, kind: 'auto' }, { value: 50, count: 2, kind: 'auto' }, { value: 20, count: 3, kind: 'auto' }, { value: 10, count: 4, kind: 'auto' }, { value: 5, count: 2, kind: 'auto' }, { value: 1, count: 5, kind: 'auto' }],
          item: [
            f('value', 'number', { label: 'Face value', exclusiveMin: 0, max: 1e6, hint: 'For example 20 or 0.50' }),
            f('count', 'integer', { label: 'How many', min: 0, max: 100000, default: 0 }),
            f('kind', 'select', { label: 'Note or coin', default: 'auto', options: opts([['auto', 'Automatic'], ['note', 'Note'], ['coin', 'Coin']]) }),
          ],
        }),
        { ...currency(), advanced: false },
      ],
      output: {
        headline: { path: 'total', format: 'money', label: 'Total cash' },
        stats: [
          { path: 'notesTotal', format: 'money', label: 'In notes' }, { path: 'coinsTotal', format: 'money', label: 'In coins' },
          { path: 'otherTotal', format: 'money', label: 'Not on the list of this currency' },
          { path: 'noteCount', format: 'int', label: 'Number of notes' }, { path: 'coinCount', format: 'int', label: 'Number of coins' },
          { path: 'otherCount', format: 'int', label: 'Other pieces' }, { path: 'pieces', format: 'int', label: 'Pieces in all' },
          { path: 'denominations', format: 'text', label: 'Notes and coins in circulation' },
        ],
        table: { path: 'rows', columns: [
          { path: 'value', label: 'Face value', format: 'money' }, { path: 'kind', label: 'Note or coin', format: 'term' },
          { path: 'count', label: 'How many', format: 'int' }, { path: 'subtotal', label: 'Subtotal', format: 'money' },
          { path: 'status', label: 'Listed', format: 'term' },
        ] },
      },
      terms: {
        note: 'Note', coin: 'Coin', unknown: 'Not known',
        current: 'In circulation', notListed: 'Not on the current list', noList: 'No list for this currency',
      },
      answer: 'Multiply each face value by the number of pieces and add the rows. A US till with one $100 bill, two $50s, three $20s, four $10s, two $5s and five $1 bills holds 100 + 100 + 60 + 40 + 10 + 5 = $315 in 17 notes. Adding 8 quarters and 6 dimes gives $317.60.',
      method: [
        'Row subtotal = face value x number of pieces; total = sum of the rows. Sums are kept in thousandths of the main unit, so 0.10 x 3 is exactly 0.30.',
        'Automatic note or coin: the value is looked up in the list of the chosen currency; where both exist (the US $1, the Indian ₹10 and ₹20) it counts as a note unless you pick Coin.',
        'Lists of notes and coins in circulation, checked 2026-12, from each central bank or mint: EUR, European Central Bank (notes 5 to 500; the 500 is no longer issued but stays legal tender; coins 0.01 to 2). USD, Federal Reserve and US Mint (notes 1, 2, 5, 10, 20, 50, 100; coins 0.01, 0.05, 0.10, 0.25, 0.50, 1). GBP, Bank of England and Royal Mint (notes 5, 10, 20, 50; coins 1p to £2). CHF, Swiss National Bank and Swissmint (notes 10, 20, 50, 100, 200, 1000; coins 0.05 to 5).',
        'PLN, Narodowy Bank Polski (notes 10 to 500; coins 0.01 to 5). BRL, Banco Central do Brasil (notes 2 to 200; coins 0.05, 0.10, 0.25, 0.50, 1). JPY, Bank of Japan and Japan Mint (notes 1000, 2000, 5000, 10000; coins 1, 5, 10, 50, 100, 500). IDR, Bank Indonesia (notes 1000 to 100000, with the 75000 commemorative note; coins 100, 200, 500, 1000). KRW, Bank of Korea (notes 1000, 5000, 10000, 50000; coins 10, 50, 100, 500).',
        'CAD, Bank of Canada and Royal Canadian Mint (notes 5 to 100; coins 0.05, 0.10, 0.25, 0.50, 1, 2). AUD, Reserve Bank of Australia and Royal Australian Mint (notes 5 to 100; coins 0.05 to 2). INR, Reserve Bank of India (notes 10, 20, 50, 100, 200, 500; coins 0.50, 1, 2, 5, 10, 20).',
      ],
      limits: [
        'Older series that stay legal tender (the Brazilian 1 centavo, the Korean 1 and 5 won, the Indian ₹2000 note) can be counted: they show as not on the current list. The US penny, no longer struck for circulation since 2025, is still in circulation and stays on the US list, as the EUR 500 note does.',
        'For any other currency every row is counted as typed, without a note or coin check. Nothing is converted between currencies.',
        'Up to 40 rows, face values up to 1,000,000 and 100,000 pieces a row. A count is only as good as the pieces you enter: count twice for a till.',
      ],
      examples: [
        { id: 'us-till', title: 'A US cash drawer with bills and coins', input: { currency: 'USD', items: [{ value: 100, count: 1, kind: 'auto' }, { value: 50, count: 2, kind: 'auto' }, { value: 20, count: 3, kind: 'auto' }, { value: 10, count: 4, kind: 'auto' }, { value: 5, count: 2, kind: 'auto' }, { value: 1, count: 5, kind: 'auto' }, { value: 0.25, count: 8, kind: 'auto' }, { value: 0.1, count: 6, kind: 'auto' }] } },
        { id: 'coin-jar', title: 'A jar of US coins', input: { currency: 'USD', items: [{ value: 0.25, count: 37, kind: 'auto' }, { value: 0.1, count: 52, kind: 'auto' }, { value: 0.05, count: 41, kind: 'auto' }, { value: 0.01, count: 188, kind: 'auto' }, { value: 1, count: 3, kind: 'coin' }] } },
      ],
      related: ['tip-calculator', 'currency-exchange-cost-calculator', 'cash-declaration-checker', 'money-change-calculator'],
    },
    {
      ...common, id: 'EX002', slug: 'attendance-percentage-calculator', fn: 'exAttendance', cta: 'work', cta2: 'areas',
      name: 'Attendance Percentage Calculator', line: 'Attendance rate, sessions needed and sessions you can miss',
      title: 'Attendance Percentage Calculator: Classes Needed for 75% | LIVDAR',
      description: 'Work out your attendance percentage, how many classes in a row you need to reach a target such as 75%, and how many you can miss and stay above it.',
      h1: 'Attendance percentage calculator',
      intro: 'Enter the classes, lectures or shifts you attended and the total held so far, then the attendance you must keep. Add the sessions left in the term to see how many of them you still need.',
      inputs: [
        f('attended', 'integer', { label: 'Sessions attended', default: 34, min: 0, max: 100000, crossCheck: true }),
        f('total', 'integer', { label: 'Sessions held so far', default: 42, min: 1, max: 100000 }),
        f('target', 'number', { label: 'Target attendance (%)', default: 75, min: 1, max: 100, hint: 'Many colleges ask for 75%; check your own rule' }),
        f('remaining', 'integer', { label: 'Sessions left in the term (optional)', default: 0, min: 0, max: 100000, hint: 'Leave 0 if you do not know' }),
      ],
      output: {
        headline: { path: 'percent', format: 'pct', label: 'Attendance' },
        stats: [
          { path: 'status', format: 'term', label: 'Against the target' },
          { path: 'needInARow', format: 'int', label: 'Sessions to attend in a row to reach the target' },
          { path: 'canMiss', format: 'int', label: 'Sessions you can miss and stay at or above it' },
          { path: 'missed', format: 'int', label: 'Sessions missed so far' },
          { path: 'planStatus', format: 'term', label: 'By the end of the term' },
          { path: 'mustAttend', format: 'int', label: 'Of the sessions left, attend at least' },
          { path: 'canSkip', format: 'int', label: 'Of the sessions left, you can miss' },
          { path: 'finalIfAll', format: 'pct', label: 'Final attendance if you attend every one left' },
        ],
        table: { path: 'rows', columns: [
          { path: 'target', label: 'Target', format: 'pct' }, { path: 'status', label: 'Now', format: 'term' },
          { path: 'need', label: 'Attend in a row', format: 'int' }, { path: 'miss', label: 'Can miss', format: 'int' },
        ] },
      },
      terms: { meets: 'At or above the target', below: 'Below the target', never: 'Below: 100% can no longer be reached', reachable: 'Target can still be met', outOfReach: 'Target can no longer be met this term' },
      answer: 'Attendance is attended divided by held, times 100. With 34 of 42 classes you are at 80.95%; you can miss 3 more and stay above 75% (34 of 45 is 75.56%). With 18 of 30 (60%) you need 18 classes in a row to reach 75%, because 36 of 48 is exactly 75%.',
      method: [
        'Attendance = attended / held x 100.',
        'Sessions needed in a row: the smallest k with (attended + k) / (held + k) ≥ target, so k = (target x held - attended) / (1 - target), rounded up.',
        'Sessions you can miss: the largest m with attended / (held + m) ≥ target, so m = attended / target - held, rounded down.',
        'With sessions left in the term: attend at least target x (held + left) - attended of them, rounded up. The table repeats the working for common targets.',
      ],
      limits: [
        'The target is your institution\'s rule; some count late arrivals, excused absences or labs differently, and some round the percentage. Check the rule before relying on a margin of one.',
        'Every session counts the same; weighted sessions (a double lab) need to be entered as two.',
      ],
      examples: [
        { id: 'above-target', title: '34 of 42 classes with a 75% rule', input: { attended: 34, total: 42, target: 75, remaining: 0 } },
        { id: 'below-target', title: '18 of 30 classes: how many in a row to reach 75%', input: { attended: 18, total: 30, target: 75, remaining: 0 } },
        { id: 'term-plan', title: '50 of 70 with 30 sessions left and an 80% rule', input: { attended: 50, total: 70, target: 80, remaining: 30 } },
      ],
      related: ['percentage-calculator', 'grade-calculator', 'gpa-calculator'],
    },
    {
      ...common, id: 'EX003', slug: 'test-grade-calculator', fn: 'exTestGrade', cta: 'work', cta2: 'areas',
      name: 'Test Grade Calculator', line: 'Test score, percentage and letter grade',
      title: 'Test Grade Calculator: Score, Percent and Letter Grade | LIVDAR',
      description: 'Turn the number of questions wrong, or the points earned, into a percentage and a letter grade, with a grading table for every possible number wrong.',
      h1: 'Test grade calculator',
      intro: 'Enter how many questions there were and how many were wrong, or switch to points. Pick the letter scale your school uses; the table shows the score for every possible number wrong, like a teacher\'s easy grader.',
      inputs: [
        f('mode', 'select', { label: 'Count by', default: 'wrong', options: opts([['wrong', 'Questions wrong'], ['points', 'Points earned']]) }),
        f('total', 'number', { label: 'Number of questions or total points', default: 25, exclusiveMin: 0, max: 1000 }),
        f('wrong', 'integer', { label: 'Questions wrong', default: 3, min: 0, max: 1000, crossCheck: true, hint: 'Used when you count by questions wrong' }),
        f('earned', 'number', { label: 'Points earned', default: 22, min: 0, max: 1000, crossCheck: true, hint: 'Used when you count by points' }),
        f('scale', 'select', { label: 'Letter grade scale', default: 'ten', options: opts([['ten', '10 point: A 90, B 80, C 70, D 60'], ['plusminus', 'With plus and minus: A+ 97, A 93, A- 90 ...'], ['seven', '7 point: A 93, B 85, C 77, D 70']]) }),
      ],
      output: {
        headline: { path: 'percent', format: 'pct', label: 'Score' },
        stats: [
          { path: 'letter', format: 'text', label: 'Letter grade' }, { path: 'correct', format: 'num2', label: 'Right (questions or points)' },
          { path: 'lost', format: 'num2', label: 'Wrong (questions or points)' }, { path: 'perItem', format: 'num2', label: 'Percent each question or point is worth' },
          { path: 'nextLetter', format: 'text', label: 'Next letter up' }, { path: 'toNext', format: 'num2', label: 'More right answers or points needed for it' },
        ],
        table: { path: 'rows', columns: [
          { path: 'lost', label: 'Wrong (or points lost)', format: 'int' }, { path: 'score', label: 'Right (or points)', format: 'int' },
          { path: 'pct', label: 'Score', format: 'pct' }, { path: 'letter', label: 'Letter', format: 'text' },
        ] },
      },
      answer: 'Score = right answers / questions x 100. With 3 wrong out of 25 you have 22 right: 22 / 25 = 88%, a B on the 10 point scale; one more right answer (92%) is an A. Each question is worth 4%. On a 40 point test, 33 points is 82.5%, a B on the 10 point scale and a B- with plus and minus.',
      method: [
        'Questions wrong: right = questions - wrong, score = right / questions x 100. Points: score = points earned / total points x 100.',
        'Letter grade from the unrounded score: 10 point scale A 90 to 100, B 80, C 70, D 60, F below 60; with plus and minus A+ 97, A 93, A- 90, B+ 87, B 83, B- 80, C+ 77, C 73, C- 70, D+ 67, D 63, D- 60; 7 point scale A 93, B 85, C 77, D 70.',
        'Next letter: the right answers (or points) needed = next cutoff x total / 100, rounded up for whole questions, minus what you have.',
      ],
      limits: [
        'Letter scales are conventions: schools, districts and teachers set their own cutoffs and some round 89.5% up. Pick the closest scale and check the syllabus.',
        'Every question counts the same in the questions wrong mode; for weighted questions use points. The grading table covers tests of up to 100 whole questions or points.',
      ],
      examples: [
        { id: 'quiz-25', title: '3 wrong out of 25 questions', input: { mode: 'wrong', total: 25, wrong: 3, scale: 'ten' } },
        { id: 'points-40', title: '33 points out of 40, plus and minus scale', input: { mode: 'points', total: 40, earned: 33, scale: 'plusminus' } },
        { id: 'seven-point', title: '7 wrong out of 50 on a 7 point scale', input: { mode: 'wrong', total: 50, wrong: 7, scale: 'seven' } },
      ],
      related: ['grade-calculator', 'final-grade-calculator', 'percentage-calculator', 'gpa-calculator'],
    },
    {
      ...common, id: 'EX004', slug: 'weton-calculator', fn: 'exWeton', cta: 'walkingTour', cta2: 'stay',
      name: 'Weton Calculator', line: 'Javanese weton, pasaran and neptu of any date',
      title: 'Weton Calculator: Javanese Day, Pasaran and Neptu | LIVDAR',
      description: 'Find the Javanese weton of a date: the weekday and the pasaran (Legi, Pahing, Pon, Wage, Kliwon), their neptu values, the total and the next dates with the same weton.',
      h1: 'Weton calculator (hitung weton)',
      intro: 'Enter a date, such as a birthday, to get its weton: the seven day week (Minggu to Sabtu in Indonesian) combined with the five day Javanese market week, the pasaran. A weton comes back every 35 days.',
      inputs: [
        f('date', 'date', { label: 'Date (tanggal)', default: '@today', hint: 'A birth after sunset is often counted with the next day' }),
      ],
      output: {
        headline: { path: 'weton', format: 'text', label: 'Weton (Indonesian)' },
        stats: [
          { path: 'javanese', format: 'text', label: 'Weton (Javanese)' }, { path: 'weekday', format: 'term', label: 'Weekday' },
          { path: 'dayNeptu', format: 'int', label: 'Neptu of the day' }, { path: 'pasaran', format: 'text', label: 'Pasaran' },
          { path: 'pasaranNeptu', format: 'int', label: 'Neptu of the pasaran' }, { path: 'neptu', format: 'int', label: 'Total neptu' },
          { path: 'next', format: 'isoDate', label: 'Next date with this weton' }, { path: 'previous', format: 'isoDate', label: 'Previous date with this weton' },
        ],
        table: { path: 'rows', columns: [
          { path: 'n', label: 'Repeat', format: 'int' }, { path: 'date', label: 'Date', format: 'isoDate' }, { path: 'days', label: 'Days later', format: 'int' },
        ] },
      },
      terms: WEEKDAYS,
      answer: 'The weton pairs the weekday with the pasaran. 17 August 1945, the day of the Proclamation, was Jumat Legi: neptu 6 for Friday plus 5 for Legi makes 11. 1 January 2000 was Sabtu Legi, neptu 9 + 5 = 14. Each weton repeats every 35 days, so the next Jumat Legi after 17 August 1945 was 21 September 1945.',
      method: [
        'Pasaran (pancawara) cycle: Legi, Pahing, Pon, Wage, Kliwon, without a break. Index = (days since 1 January 1970 - 2) mod 5, where 0 is Legi.',
        'The anchor was checked on four documented dates: 17 August 1945 (Jumat Legi, the Proclamation), 8 July 1633 (Jumat Legi, 1 Sura 1555, the epoch of Sultan Agung\'s Javanese calendar, 35 x 8,957 days earlier), 6 June 1901 (Kamis Pon, birth of Sukarno) and 8 June 1921 (Rabu Kliwon, birth of Soeharto).',
        'Neptu of the day: Minggu (Ngahad) 5, Senin (Senen) 4, Selasa 3, Rabu (Rebo) 7, Kamis (Kemis) 8, Jumat (Jemuwah) 6, Sabtu (Setu) 9. Neptu of the pasaran: Legi 5, Pahing 9, Pon 7, Wage 4, Kliwon 8. Total neptu = day + pasaran, from 7 to 18.',
        'The same weton returns every lcm(7, 5) = 35 days.',
      ],
      limits: [
        'A Javanese day starts at sunset, so a birth in the evening is often given the next weton; check the time of birth.',
        'This finds the weton only. Readings of character, compatibility (jodoh) or lucky days from the neptu are traditions that differ between families and regions, and are not given here.',
        'Dates from 1583 to 9999 on the Gregorian calendar.',
      ],
      examples: [
        { id: 'proclamation', title: '17 August 1945, the Proclamation', input: { date: '1945-08-17' } },
        { id: 'y2k', title: '1 January 2000', input: { date: '2000-01-01' } },
        { id: 'birthday', title: 'A birthday: 21 May 1998', input: { date: '1998-05-21' } },
      ],
      related: ['selamatan-calculator', 'hijri-date-converter', 'chinese-zodiac-calculator', 'date-calculator'],
    },
    {
      ...common, id: 'EX005', slug: 'selamatan-calculator', fn: 'exSelamatan', cta: 'areas', cta2: 'pulse',
      name: 'Selamatan Calculator', line: 'Dates of the Javanese memorial days after a passing',
      title: 'Selamatan Calculator: 3, 7, 40, 100 and 1000 Days | LIVDAR',
      description: 'Dates of the memorial gatherings after a death: nelung dina, mitung dina, matang puluh, nyatus, mendak pisan, mendak pindo and nyewu, with weekday and pasaran.',
      h1: 'Selamatan calculator (hitung hari peringatan)',
      intro: 'Enter the date of the passing to see the dates of the selamatan or tahlilan gatherings held in Javanese and many Indonesian families. The traditional count takes the day of death as day 1; the other count is shown too.',
      inputs: [
        f('death', 'date', { label: 'Date of passing', default: '2026-10-04' }),
        f('convention', 'select', { label: 'How to count', default: 'traditional', options: opts([['traditional', 'Traditional: the day of passing is day 1'], ['elapsed', 'Days after: the next day is day 1']]) }),
        f('mendak', 'select', { label: 'First and second year (mendak)', default: 'javanese', options: opts([['javanese', 'Javanese lunar year (354 and 708 days)'], ['gregorian', 'Same date in the Gregorian calendar']]) }),
        f('from', 'date', { label: 'Find the next gathering from', default: '@today', advanced: true }),
      ],
      output: {
        headline: { path: 'nextDate', format: 'isoDate', label: 'Next memorial day (or the last one, once all have passed)' },
        stats: [
          { path: 'nextEvent', format: 'term', label: 'Which gathering' }, { path: 'daysUntil', format: 'days', label: 'Days from now' },
          { path: 'deathWeton', format: 'text', label: 'Weton of the day of passing' }, { path: 'nyewu', format: 'isoDate', label: 'Nyewu (1000 days)' },
        ],
        table: { path: 'rows', columns: [
          { path: 'event', label: 'Gathering', format: 'term' }, { path: 'day', label: 'Day (passing = day 1)', format: 'int' },
          { path: 'after', label: 'Days after the passing', format: 'int' }, { path: 'date', label: 'Date', format: 'isoDate' },
          { path: 'weton', label: 'Weekday and pasaran', format: 'text' }, { path: 'rule', label: 'Rule of thumb', format: 'text' },
          { path: 'status', label: '', format: 'term' },
        ] },
      },
      terms: {
        nelung: 'Nelung dina (3rd day, 3 hari)', mitung: 'Mitung dina (7th day, 7 hari)', matang: 'Matang puluh (40th day, 40 hari)',
        nyatus: 'Nyatus (100th day, 100 hari)', mendak1: 'Mendak pisan (first year, pendak 1)', mendak2: 'Mendak pindo (second year, pendak 2)',
        nyewu: 'Nyewu (1000th day, 1000 hari)', allPassed: 'All seven gatherings have passed; the last, nyewu, is shown',
        past: 'Passed', today: 'Today', upcoming: 'Upcoming',
      },
      answer: 'In the traditional count the day of passing is day 1, so the 7th day is 6 days later. For a passing on Sunday 4 October 2026 (Minggu Wage): nelung dina Tuesday 6 October, mitung dina Saturday 10 October, matang puluh Thursday 12 November, nyatus Monday 11 January 2027, mendak pisan Wednesday 22 September 2027 and nyewu Friday 29 June 2029.',
      method: [
        'Traditional count: day N falls N - 1 days after the day of passing. Count of days after: day N falls N days after it.',
        'Days used: 3, 7, 40, 100, 354 (mendak pisan), 708 (mendak pindo) and 1000 (nyewu). 354 and 708 days are one and two Javanese lunar years.',
        'The rules of thumb count the weekday and the pasaran from the day of passing (both inclusive): lusarlu (3rd day, 3rd pasaran) for 3 days, tusaro for 7, masarma for 40, rosarma for 100, patsarpat for the first year, jisarlu for the second and nemsarma for 1000 days. The dates in the table follow these rules exactly.',
      ],
      limits: [
        'Customs differ between families, regions and religious communities: some count from the night after the burial, some hold the mendak on the Javanese calendar date (a year can have 355 days) or on the Hijri date. Please agree the dates with the family, the mosque or a community elder.',
        'A Javanese day starts at sunset, so a passing in the evening is often counted from the next day.',
        'The tool gives dates only; it says nothing about how the gatherings are held.',
      ],
      examples: [
        { id: 'traditional', title: 'Passing on 4 October 2026, traditional count', input: { death: '2026-10-04', convention: 'traditional', mendak: 'javanese' } },
        { id: 'elapsed', title: 'The same date, counting days after', input: { death: '2026-10-04', convention: 'elapsed', mendak: 'javanese' } },
        { id: 'gregorian-year', title: 'Passing on 15 March 2025, mendak on the Gregorian date', input: { death: '2025-03-15', convention: 'traditional', mendak: 'gregorian' } },
      ],
      related: ['weton-calculator', 'days-between-dates-calculator', 'date-calculator', 'hijri-date-converter'],
    },
    {
      ...common, id: 'EX006', slug: 't9-text-converter', fn: 'exT9', cta: 'pulse', cta2: 'work',
      name: 'T9 Text Converter', line: 'Text to phone keypad digits and back',
      title: 'T9 Text Converter: Text to Phone Keypad Numbers | LIVDAR',
      description: 'Convert text to old phone keypad numbers: the T9 digits, the multi-tap presses and the press count. Or turn keypad digits back into letters and their options.',
      h1: 'T9 and multi-tap text converter',
      intro: 'Type a message to see how it was typed on a phone keypad, with T9 (one press per letter) and with multi-tap (press 7 four times for s). Or enter digits to read multi-tap presses back as letters and see every letter option of a T9 number.',
      inputs: [
        f('mode', 'select', { label: 'Convert', default: 'encode', options: opts([['encode', 'Text to keypad digits'], ['decode', 'Keypad digits to text']]) }),
        f('text', 'text', { label: 'Text', default: 'Hello world', maxLength: 160, hint: 'Letters, digits, spaces and . , ? !' }),
        f('digits', 'text', { label: 'Digits', default: '44 33 555 555 666 0 9 666 777 555 3', maxLength: 160, hint: 'Leave a space between two letters on the same key' }),
        f('keypad', 'select', { label: 'Read the digits as', default: 'multitap', options: opts([['multitap', 'Multi-tap presses (777 is r)'], ['t9', 'T9: one digit per letter']]) }),
      ],
      output: {
        headline: { path: 'result', format: 'text', label: 'Result' },
        stats: [
          { path: 'reading', format: 'text', label: 'Read as multi-tap instead' },
          { path: 'multitap', format: 'text', label: 'Multi-tap presses' }, { path: 'words', format: 'text', label: 'T9 digits word by word' },
          { path: 'presses', format: 'int', label: 'Key presses' }, { path: 'options', format: 'text', label: 'Letter options of each digit' },
          { path: 'combinations', format: 'text', label: 'Letter combinations' }, { path: 'skipped', format: 'text', label: 'Characters left out' },
        ],
        table: { path: 'rows', columns: [
          { path: 'char', label: 'Character or position', format: 'text' }, { path: 'key', label: 'Key', format: 'text' },
          { path: 'presses', label: 'Presses', format: 'int' }, { path: 'taps', label: 'Keys pressed or letters', format: 'text' },
        ] },
      },
      answer: 'On a phone keypad each letter sits on a digit: 2 abc, 3 def, 4 ghi, 5 jkl, 6 mno, 7 pqrs, 8 tuv, 9 wxyz, and 0 is the space. In T9, hello is 43556 and hello world is 43556096753. With multi-tap, hello world takes 33 presses: 44 33 555 555 666 0 9 666 777 555 3.',
      method: [
        'Keypad layout of ITU E.161, the standard on phones: 2 abc, 3 def, 4 ghi, 5 jkl, 6 mno, 7 pqrs, 8 tuv, 9 wxyz, 0 space, 1 punctuation.',
        'T9: one press of the letter\'s key, the phone guesses the word. Multi-tap: press the key once for the first letter, twice for the second and so on; a digit comes after the letters of its key (2 pressed four times).',
        'Back from digits: a run of the same key is one letter in multi-tap (777 is r); every T9 digit stands for 3 or 4 letters, so the number of letter combinations is the product of those counts.',
      ],
      limits: [
        'Accented letters are typed as the plain letter; other alphabets and emoji are left out and listed. Punctuation on key 1 and the order of symbols vary between phone makers.',
        'The tool does not guess T9 words from a dictionary: it shows every letter option of the digits instead.',
        'Up to 160 characters, the length of one text message.',
      ],
      examples: [
        { id: 'hello', title: 'Hello world in T9 and multi-tap', input: { mode: 'encode', text: 'Hello world' } },
        { id: 'read-taps', title: 'Read multi-tap presses back', input: { mode: 'decode', digits: '7777 33 33 0 999 666 88' } },
        { id: 't9-options', title: 'Letter options of the T9 number 4663', input: { mode: 'decode', digits: '4663', keypad: 't9' } },
      ],
      related: ['binary-to-text-converter', 'character-counter', 'roman-numeral-converter'],
    },
    {
      ...common, id: 'EX007', slug: 'zodiac-sign-calculator', fn: 'exZodiac', cta: 'pulse', cta2: 'walkingTour',
      name: 'Zodiac Sign Calculator', line: 'Western sun sign of a birth date',
      title: 'Zodiac Sign Calculator: Star Sign by Birth Date | LIVDAR',
      description: 'Find the western zodiac sun sign of a birth date with its element and modality, the dates of all twelve signs and a note when the birthday falls on a cusp.',
      h1: 'Zodiac sign calculator',
      intro: 'Enter a birth date to get the western (tropical) sun sign. This is for fun: the tool gives the sign and its traditional element and modality, not predictions.',
      inputs: [
        f('birth', 'date', { label: 'Birth date', default: '1995-08-10' }),
      ],
      output: {
        headline: { path: 'sign', format: 'term', label: 'Sun sign' },
        stats: [
          { path: 'range', format: 'text', label: 'Dates of the sign' }, { path: 'element', format: 'term', label: 'Element' },
          { path: 'modality', format: 'term', label: 'Modality' }, { path: 'opposite', format: 'term', label: 'Opposite sign' },
          { path: 'cusp', format: 'term', label: 'On the cusp with' },
        ],
        table: { path: 'rows', columns: [
          { path: 'sign', label: 'Sign', format: 'term' }, { path: 'range', label: 'Dates', format: 'text' },
          { path: 'element', label: 'Element', format: 'term' }, { path: 'modality', label: 'Modality', format: 'term' }, { path: 'yours', label: '', format: 'term' },
        ] },
      },
      terms: {
        aries: 'Aries', taurus: 'Taurus', gemini: 'Gemini', cancer: 'Cancer', leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Scorpio',
        sagittarius: 'Sagittarius', capricorn: 'Capricorn', aquarius: 'Aquarius', pisces: 'Pisces',
        fire: 'Fire', earth: 'Earth', air: 'Air', water: 'Water', cardinal: 'Cardinal', fixed: 'Fixed', mutable: 'Mutable', yours: 'Your sign',
      },
      answer: 'The sun sign follows the date ranges of the tropical zodiac. A birthday on 10 August falls in Leo (23 July to 22 August), a fire sign of fixed modality. A birthday on 21 March starts Aries, but sources disagree by a day at the edges, so it is shown as on the cusp with Pisces.',
      method: [
        'Common date ranges: Aries 21 Mar to 19 Apr, Taurus 20 Apr to 20 May, Gemini 21 May to 20 Jun, Cancer 21 Jun to 22 Jul, Leo 23 Jul to 22 Aug, Virgo 23 Aug to 22 Sep, Libra 23 Sep to 22 Oct, Scorpio 23 Oct to 21 Nov, Sagittarius 22 Nov to 21 Dec, Capricorn 22 Dec to 19 Jan, Aquarius 20 Jan to 18 Feb, Pisces 19 Feb to 20 Mar.',
        'Elements cycle fire, earth, air, water from Aries; modalities cycle cardinal, fixed, mutable. The opposite sign is six signs on.',
        'A birthday on the first or last day of a sign is flagged as a cusp.',
      ],
      limits: [
        'Entertainment only. The sign says nothing scientific about a person, and no prediction is made.',
        'The Sun enters each sign on a slightly different day and hour each year, and sources list cusp dates a day apart. For a cusp birthday, the exact sign needs the year, time and place of birth.',
        'This is the tropical (western) zodiac; the sidereal zodiac of Indian astrology is about 24 days apart and is not covered.',
      ],
      examples: [
        { id: 'leo', title: 'Born on 10 August 1995', input: { birth: '1995-08-10' } },
        { id: 'cusp', title: 'Born on 21 March 2001 (a cusp)', input: { birth: '2001-03-21' } },
        { id: 'capricorn', title: 'Born on 5 January 1988', input: { birth: '1988-01-05' } },
      ],
      related: ['chinese-zodiac-calculator', 'age-calculator', 'weton-calculator'],
    },
    {
      ...common, id: 'EX008', slug: 'todays-date', fn: 'exTodaysDate', cta: 'pulse', cta2: 'stay',
      name: 'Today\'s Date', line: 'Today\'s date, week, day number and other calendars',
      title: 'Today\'s Date: Week, Day Number and World Calendars | LIVDAR',
      description: 'Today\'s date in ISO format with day of the year, days left, ISO week and quarter, and the same day in the Islamic, Hebrew, Persian, Chinese and Japanese calendars.',
      h1: 'Today\'s date',
      intro: 'Today\'s date with its numbers, and the same day in other calendars used around the world. Change the date to look up any day from 1900 to 2100.',
      inputs: [
        f('date', 'date', { label: 'Date', default: '@today' }),
      ],
      output: {
        headline: { path: 'date', format: 'isoDate', label: 'Date' },
        stats: [
          { path: 'iso', format: 'text', label: 'ISO 8601 date' }, { path: 'weekday', format: 'term', label: 'Day of the week' },
          { path: 'dayOfYear', format: 'int', label: 'Day of the year' }, { path: 'daysLeft', format: 'days', label: 'Days left in the year' },
          { path: 'isoWeek', format: 'text', label: 'ISO week' }, { path: 'quarter', format: 'text', label: 'Quarter' },
          { path: 'daysInYear', format: 'int', label: 'Days in the year' }, { path: 'unixDay', format: 'int', label: 'Days since 1 January 1970' },
        ],
        table: { path: 'rows', columns: [{ path: 'calendar', label: 'Calendar', format: 'term' }, { path: 'date', label: 'Date', format: 'text' }] },
      },
      terms: {
        ...WEEKDAYS,
        islamicCivil: 'Islamic (civil, arithmetic)', islamicUmalqura: 'Islamic (Umm al-Qura, Saudi Arabia)', hebrew: 'Hebrew', persian: 'Persian (Solar Hijri, Iran and Afghanistan)',
        chinese: 'Chinese lunisolar', japanese: 'Japanese era', buddhist: 'Thai Buddhist', roc: 'Minguo (Taiwan)', indian: 'Indian national (Saka)', weton: 'Javanese weton',
      },
      answer: 'Friday 15 January 2027 is 2027-01-15 in ISO 8601: day 15 of 365, with 350 days left, in ISO week 2027-W02 and quarter Q1. The same day is 6 Shaban 1448 AH in the civil Islamic calendar, 7 Shevat 5787 in the Hebrew calendar, 25 Dey 1405 in the Persian calendar, Reiwa 9 in Japan and 2570 BE in Thailand.',
      method: [
        'Day of the year counts 1 January as day 1; a leap year (divisible by 4, except century years not divisible by 400) has 366 days. ISO weeks start on Monday and week 1 holds the year\'s first Thursday.',
        'Other calendars come from the international calendar rules in Unicode CLDR and ICU, built into browsers (Intl.DateTimeFormat): the civil Islamic calendar is arithmetic, Umm al-Qura uses the Saudi tables, Hebrew and Persian follow their fixed rules, the Chinese calendar is astronomical, corrected on the few dates where precise new Moon and solar term times (Meeus, Astronomical Algorithms) give another day.',
        'The Javanese weton is the weekday with the five day pasaran, counted from 17 August 1945, a Jumat Legi.',
      ],
      limits: [
        'Religious dates can differ by a day from the dates shown where a month starts with the sighting of the new moon or a local authority decision (Ramadan and Eid, for example). Check with a local mosque, synagogue or temple for observances.',
        'Days run midnight to midnight here; Islamic, Hebrew and Javanese days traditionally begin at sunset. Dates from 1900 to 2100.',
        'The date is the one on your device; across a time zone it may already be tomorrow or still yesterday.',
      ],
      examples: [
        { id: 'jan-2027', title: '15 January 2027', input: { date: '2027-01-15' } },
        { id: 'leap-day', title: 'A leap day: 29 February 2028', input: { date: '2028-02-29' } },
      ],
      related: ['day-of-the-year-calculator', 'week-number', 'hijri-date-converter', 'japanese-era-converter'],
    },
    {
      ...common, id: 'EX009', slug: 'plywood-calculator', fn: 'exPlywood', cta: 'move', cta2: 'areas',
      name: 'Plywood Calculator', line: 'Plywood or OSB sheets for a floor, wall or roof',
      title: 'Plywood Calculator: Sheets of Plywood or OSB Needed | LIVDAR',
      description: 'Work out how many plywood or OSB sheets cover a floor, wall or roof: 4 x 8 ft, 1220 x 2440, 1250 x 2500 or 600 x 2400 mm sheets, openings and an extra for cuts.',
      h1: 'Plywood and OSB sheet calculator',
      intro: 'Enter the length and width of the floor, wall or roof, the area of any openings such as windows or a stair hole, and the sheet size. The tool adds an extra for cuts and gives the sheets to buy and their cost.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: UNITS, presets: { us: { length: 16, width: 12, openings: 0, sheet: '4x8' }, metric: { length: 5, width: 3.6, openings: 0, sheet: '1220x2440' } } }),
        f('surface', 'select', { label: 'Surface', default: 'floor', options: opts([['floor', 'Floor or subfloor'], ['wall', 'Wall sheathing'], ['roof', 'Roof deck']]) }),
        f('length', 'number', { label: 'Length (ft or m)', default: 16, min: 0.1, max: 1000 }),
        f('width', 'number', { label: 'Width or height (ft or m)', default: 12, min: 0.1, max: 1000 }),
        f('slope', 'number', { label: 'Roof slope in degrees, if measured flat', default: 0, min: 0, max: 60, hint: 'Roof only. 0 if you measured along the roof. 4 in 12 is 18.4°, 6 in 12 is 26.6°, 8 in 12 is 33.7°, 12 in 12 is 45°' }),
        f('openings', 'number', { label: 'Openings to leave out (ft² or m²)', default: 0, min: 0, max: 100000, crossCheck: true, hint: 'Windows, doors, a stair or chimney hole' }),
        f('sheet', 'select', { label: 'Sheet size', default: '4x8', options: opts([['4x8', '4 x 8 ft (1219 x 2438 mm)'], ['1220x2440', '1220 x 2440 mm'], ['1250x2500', '1250 x 2500 mm'], ['600x2400', '600 x 2400 mm (flooring panel)']]) }),
        f('wastePct', 'number', { label: 'Extra for cuts (%)', default: 10, min: 0, max: 50 }),
        f('price', 'number', { label: 'Price per sheet (optional)', default: 0, min: 0, max: 100000 }),
        currency(),
      ],
      output: {
        headline: { path: 'sheets', format: 'int', label: 'Sheets to buy' },
        stats: [
          { path: 'noWaste', format: 'int', label: 'Sheets without the extra' }, { path: 'extra', format: 'int', label: 'Extra sheets for cuts' },
          { path: 'grid', format: 'int', label: 'Whole sheets laid on the plain rectangle' },
          { path: 'net', format: 'qty', label: 'Area to cover' }, { path: 'netAlt', format: 'qty', label: 'Area to cover, other unit' },
          { path: 'gross', format: 'qty', label: 'Surface before openings' }, { path: 'openingsArea', format: 'qty', label: 'Openings left out' },
          { path: 'sheetArea', format: 'qty', label: 'One sheet covers' }, { path: 'cost', format: 'money', label: 'Cost of the sheets' },
        ],
        table: steps,
      },
      answer: 'Sheets = area x (1 + extra) / sheet area, rounded up. A 16 x 12 ft floor is 192 ft²; a 4 x 8 ft sheet covers 32 ft², so 6 sheets without spare and 7 with a 10% extra (211.2 / 32 = 6.6). A 5 x 3.6 m floor (18 m²) in 1220 x 2440 mm sheets (2.977 m² each) needs 7 sheets with 10% extra.',
      method: [
        'Surface area = length x width; a roof measured flat (on plan) is divided by the cosine of its slope. Openings are subtracted.',
        'Sheet area: 4 x 8 ft = 32 ft² (2.973 m²), 1220 x 2440 mm = 2.977 m², 1250 x 2500 mm = 3.125 m², 600 x 2400 mm = 1.44 m².',
        'Sheets = net area x (1 + extra percent / 100) / sheet area, rounded up; the grid count lays whole sheets on the plain rectangle in the better direction, without cuts reused.',
      ],
      limits: [
        'The extra for cuts is a convention (often 10%, more for many angles, hips or small rooms), not a rule.',
        'Thickness, span rating, edge type (tongue and groove) and fixings follow the building code and the maker; this tool counts sheets only.',
        'Roof slopes from 0 to 60 degrees; hips, valleys and dormers need each face measured on its own.',
      ],
      examples: [
        { id: 'subfloor', title: 'A 16 x 12 ft subfloor in 4 x 8 sheets', input: { unit: 'us', surface: 'floor', length: 16, width: 12, slope: 0, openings: 0, sheet: '4x8', wastePct: 10, price: 0 } },
        { id: 'osb-wall', title: 'OSB on a 5 x 2.5 m wall with a window', input: { unit: 'metric', surface: 'wall', length: 5, width: 2.5, slope: 0, openings: 1.5, sheet: '1250x2500', wastePct: 10, price: 0 } },
        { id: 'roof', title: 'A roof side 30 x 14 ft on plan at 6 in 12', input: { unit: 'us', surface: 'roof', length: 30, width: 14, slope: 26.57, openings: 0, sheet: '4x8', wastePct: 10, price: 0 } },
      ],
      related: ['drywall-calculator', 'roofing-calculator', 'square-footage-calculator', 'board-and-batten-calculator'],
    },
    {
      ...common, id: 'EX010', slug: 'board-and-batten-calculator', fn: 'exBoardBatten', cta: 'move', cta2: 'areas',
      name: 'Board and Batten Calculator', line: 'Batten count, even spacing and length',
      title: 'Board and Batten Calculator: Spacing and Battens | LIVDAR',
      description: 'Plan a board and batten wall: how many battens, the evenly adjusted gap and spacing for a target gap, where each batten goes and the length of batten to buy.',
      h1: 'Board and batten calculator',
      intro: 'For an accent wall, enter the wall width, the batten width and the gap you would like: the tool picks the number of battens that gives the closest even gap. For siding, enter the board width: one batten covers each joint.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'us', options: UNITS, presets: { us: { wallWidth: 12, wallHeight: 8, batten: 2.5, gap: 16, board: 7.25, boardGap: 0.5, stock: 8 }, metric: { wallWidth: 3.6, wallHeight: 2.4, batten: 63, gap: 400, board: 184, boardGap: 12, stock: 2.4 } } }),
        f('mode', 'select', { label: 'Layout', default: 'accent', options: opts([['accent', 'Battens on a wall (accent wall)'], ['siding', 'Boards with battens over the joints (siding)']]) }),
        f('wallWidth', 'number', { label: 'Wall width (ft or m)', default: 12, min: 1, max: 1000 }),
        f('wallHeight', 'number', { label: 'Height of the battens (ft or m)', default: 8, min: 0.5, max: 100 }),
        f('batten', 'number', { label: 'Batten width (in or mm)', default: 2.5, min: 0.25, max: 300, crossCheck: true }),
        f('gap', 'number', { label: 'Target gap between battens (in or mm)', default: 16, min: 0.25, max: 2000, hint: 'Accent wall only' }),
        f('board', 'number', { label: 'Board width (in or mm)', default: 7.25, min: 0.5, max: 600, crossCheck: true, hint: 'Siding only: the actual width, a 1 x 8 is 7.25 in' }),
        f('boardGap', 'number', { label: 'Gap between boards (in or mm)', default: 0.5, min: 0, max: 50, hint: 'Siding only' }),
        f('ends', 'boolean', { label: 'Battens at both ends of the wall', default: true }),
        f('rails', 'integer', { label: 'Horizontal rails across the wall', default: 0, min: 0, max: 20, hint: 'Accent wall only, such as a top rail' }),
        f('stock', 'number', { label: 'Length of one batten as sold (ft or m)', default: 8, min: 1, max: 40 }),
      ],
      output: {
        headline: { path: 'count', format: 'int', label: 'Vertical battens' },
        stats: [
          { path: 'gap', format: 'qty', label: 'Even gap between battens' }, { path: 'gapAlt', format: 'qty', label: 'Gap, other unit' },
          { path: 'spacing', format: 'qty', label: 'Spacing, centre to centre' }, { path: 'spacingAlt', format: 'qty', label: 'Spacing, other unit' },
          { path: 'boards', format: 'int', label: 'Boards' }, { path: 'lastBoard', format: 'qty', label: 'Width of the last board' }, { path: 'endGap', format: 'qty', label: 'Left open at the end of the wall' },
          { path: 'battenLength', format: 'qty', label: 'Batten length' }, { path: 'battenLengthAlt', format: 'qty', label: 'Batten length, other unit' },
          { path: 'boardLength', format: 'qty', label: 'Board length' }, { path: 'pieces', format: 'int', label: 'Batten pieces to buy' },
        ],
        table: { path: 'rows', columns: [
          { path: 'n', label: 'Batten', format: 'int' }, { path: 'left', label: 'Left edge from the left end', format: 'text' },
          { path: 'leftAlt', label: 'Other unit', format: 'text' }, { path: 'center', label: 'Centre line', format: 'text' },
        ] },
      },
      answer: 'With battens at both ends, n battens of width b leave n - 1 equal gaps: gap = (wall - n x b) / (n - 1). On a 12 ft (144 in) wall with 2.5 in battens and a 16 in target, 9 battens give an even gap of 15.19 in (8 battens would give 17.71 in), a spacing of 17.69 in centre to centre and 72 ft of batten at 8 ft high.',
      method: [
        'Accent wall with end battens: n battens and n - 1 gaps, n x b + (n - 1) x g = W, so n ≈ (W + g) / (b + g); the tool tries the whole numbers either side and keeps the one whose even gap is closest to the target. Without end battens there are n + 1 gaps.',
        'Siding: boards = W / (board + gap) rounded up; one batten covers each joint, so battens = boards - 1, spaced one board plus one gap apart; the last board is cut to the width left. Where that is more than one board, the board stays whole and the rest is left open at the end: 31 boards of 7.25 in and 30 gaps of 0.5 in cover 239.75 in of a 240 in wall, leaving 0.25 in.',
        'Batten length = battens x height + rails x wall width; pieces = battens x (height / stock length, rounded up) plus the rail length divided by the stock length, rounded up.',
      ],
      limits: [
        'Walls are taken as flat rectangles: outlets, windows and doors interrupt battens and need cutting on site. Lengths include no extra for cuts; add 10% or a spare piece as a convention.',
        'The positions are measured from the left end of the wall to the left edge of each batten; the table lists up to 200 battens.',
        'Siding over sheathing follows the building code and the maker\'s fixing rules for gaps, overlaps and nailing, which this tool does not check.',
      ],
      examples: [
        { id: 'accent-wall', title: '12 ft accent wall, 2.5 in battens about 16 in apart', input: { unit: 'us', mode: 'accent', wallWidth: 12, wallHeight: 8, batten: 2.5, gap: 16, ends: true, rails: 0, stock: 8 } },
        { id: 'metric-wall', title: '3.6 m wall, 63 mm battens about 400 mm apart, with a top rail', input: { unit: 'metric', mode: 'accent', wallWidth: 3.6, wallHeight: 2.4, batten: 63, gap: 400, board: 184, boardGap: 12, ends: true, rails: 1, stock: 2.4 } },
        { id: 'siding', title: 'Siding: 20 ft wall with 1 x 8 boards and 1 x 3 battens', input: { unit: 'us', mode: 'siding', wallWidth: 20, wallHeight: 9, batten: 2.5, board: 7.25, boardGap: 0.5, ends: true, rails: 0, stock: 10 } },
      ],
      related: ['siding-calculator', 'paint-calculator', 'board-foot-calculator', 'plywood-calculator'],
    },
  ];
}

export const ART = {
  'money-counter': ['Counting cash from a till', 'neat stacks of plain banknotes without markings, small piles of round coins, a cash drawer tray and a simple calculator with blank keys'],
  'attendance-percentage-calculator': ['Keeping track of class attendance', 'a wall calendar grid with check marks, a school bag, a notebook and a pen'],
  'test-grade-calculator': ['Marking a test', 'a stack of test papers with tick and cross marks, a red pen and an apple on a desk'],
  'weton-calculator': ['A Javanese calendar of market days', 'a carved wooden calendar wheel with five segments, batik cloth, a small gamelan gong and frangipani flowers'],
  'selamatan-calculator': ['A quiet family remembrance', 'a woven tray with rice in a cone shape, a small vase of jasmine flowers, a lit candle and a folded prayer mat'],
  't9-text-converter': ['Typing on an old keypad phone', 'a classic candy bar mobile phone with a numeric keypad, blank keys and a small screen, beside speech bubbles'],
  'zodiac-sign-calculator': ['Looking at the stars of the zodiac', 'a celestial globe, a crescent moon, small stars and a ring of twelve blank round tokens'],
  'todays-date': ['Calendars from around the world', 'several desk calendars and a page-a-day calendar with blank pages, a globe and a clock'],
  'plywood-calculator': ['Laying plywood sheets on a floor', 'a stack of plywood and OSB sheets, a circular saw, a tape measure and a carpenter\'s pencil'],
  'board-and-batten-calculator': ['A board and batten accent wall', 'a wall section with evenly spaced vertical wooden battens, a spirit level, a tape measure and a nail gun'],
};
