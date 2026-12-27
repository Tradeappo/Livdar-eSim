// Family j3leisure: tool definitions (owned by its builder).
// Sport statistics and scores, outdoor and party helpers, kitchen conversions
// and music: rowing erg splits, FIP, goals against average, golf Handicap
// Index, heptathlon points, magic number, net run rate, passer rating, fish
// and horse weight, hammock hang, helium balloons, party drinks, microwave
// wattage, fresh and dried herbs, string tension, frets and intervals.
// HOLD until the owner approves them. No research figures here (this
// repository is public).

import { schemaField as f } from '../../core.js';
import { BP_NOTES } from '../buildphys/engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = { status: 'HOLD', researchDecision: 'ROUND_J_2026_12_19_MEASURED', riskClass: 'low', batch: 33, engineId: 'EVERYDAY', family: 'j3leisure', category: 'everyday', sourceIds: [], sources: [], cta: 'pulse', cta2: 'areas' };
const steps = { path: 'rows', columns: [{ path: 'step', label: 'Step', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }] };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const text = (path, label) => ({ path, format: 'text', label });
const term = (path, label) => ({ path, format: 'term', label });
const NOTE_OPTS = opts(BP_NOTES.map((n, i) => [String(i), n]));
const ACC = 'accessed 19 December 2026';

const C2 = { name: `Concept2: Watts calculator, watts = 2.80 / pace³ with the pace in seconds per metre (${ACC})`, url: 'https://www.concept2.com/training/watts-calculator' };
const MLB_FIP = { name: `MLB glossary: Fielding Independent Pitching (FIP) (${ACC})`, url: 'https://www.mlb.com/glossary/advanced-stats/fielding-independent-pitching' };
const ESPN_NHL = { name: `ESPN NHL statistics glossary: GAA, goals against divided by minutes played, times 60 (${ACC})`, url: 'https://www.espn.com/nhl/stats/glossary.html' };
const RA_R5 = { name: `The R&A and USGA, Rules of Handicapping, Rule 5: Handicap Index (5.1 Score Differential, 5.2 calculation, rounding, 54.0 maximum) (${ACC})`, url: 'https://www.randa.org/roh/the-rules-of-handicapping/rule-5' };
const USGA_SD = { name: 'USGA World Handicap System FAQ: what is a Score Differential, (113 / Slope Rating) x (Adjusted Gross Score - Course Rating - PCC)', url: 'https://www.usga.org/content/usga/home-page/handicapping/world-handicap-system/world-handicap-system-usga-golf-faqs/faqs---what-is-a-score-differential.html' };
const RA_R6 = { name: `The R&A and USGA, Rules of Handicapping, Rule 6: Course Handicap (${ACC})`, url: 'https://www.randa.org/roh/the-rules-of-handicapping/rule-6' };
const WA_TABLES = { name: `World Athletics technical information: Scoring Tables for Combined Events (${ACC})`, url: 'https://worldathletics.org/about-iaaf/documents/technical-information' };
const UKA_CE = { name: `UK Athletics: combined events scoring (${ACC})`, url: 'https://www.uka.org.uk/combined-events-scoring/' };
const ICC_16 = { name: 'ICC Men\'s ODI Playing Conditions, clause 16.10: net run rate (a side bowled out is counted with its full quota of overs)', url: 'https://www.icc-cricket.com/news/mens-odi-match-clause-16-the-result' };
const PFHOF = { name: `Pro Football Hall of Fame: NFL's passer rating (the four parts, 0 to 2.375 each) (${ACC})`, url: 'https://www.profootballhof.com/football-history/nfl-s-passer-rating/' };
const TPWD = { name: `Texas Parks and Wildlife Department: estimating fish weight, length x girth² / 800 (${ACC})`, url: 'https://tpwd.texas.gov/landwater/land/habitats/faq/fisheries/f4.phtml' };
const UAEX = { name: `University of Arkansas Cooperative Extension Service: estimating the weight of a horse, heart girth² x body length / 330 (${ACC})`, url: 'https://www.uaex.uada.edu/farm-ranch/animals-forages/horses/estimating_weight.pdf' };
const OS_STATIC = { name: `OpenStax, University Physics Volume 1, 12.2 Examples of Static Equilibrium (${ACC})`, url: 'https://openstax.org/books/university-physics-volume-1/pages/12-2-examples-of-static-equilibrium' };
const NIST_R = { name: `NIST CODATA: molar gas constant R = 8.314 462 618 J/(mol K) (${ACC})`, url: 'https://physics.nist.gov/cgi-bin/cuu/Value?r' };
const CIAAW_HE = { name: `IUPAC CIAAW: atomic weight of helium (${ACC})`, url: 'https://www.ciaaw.org/helium.htm' };
const ISO2533 = { name: 'ISO 2533:1975 Standard Atmosphere: molar mass of dry air 28.964 4 g/mol', url: 'https://www.iso.org/standard/7472.html' };
const NIAAA = { name: `NIAAA: What is a standard drink? (5 fl oz of wine, 12 fl oz of beer, 1.5 fl oz of spirits) (${ACC})`, url: 'https://www.niaaa.nih.gov/alcohols-effects-health/what-standard-drink' };
const OS_POWER = { name: `OpenStax, College Physics 2e, 7.7 Power (energy = power x time) (${ACC})`, url: 'https://openstax.org/books/college-physics-2e/pages/7-7-power' };
const ILLINOIS = { name: `University of Illinois Extension: More herbs, less salt (1 tablespoon fresh = 1 teaspoon dried, a 3:1 ratio) (${ACC})`, url: 'https://extension.illinois.edu/blogs/live-well-eat-well/2014-09-30-more-herbs-less-salt-part-2' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors (teaspoon, fluid ounce, pound, inch)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const OS_WAVES = { name: `OpenStax, University Physics Volume 1, 16.6 Standing Waves and Resonance (f = v / 2L, v = sqrt(T / μ)) (${ACC})`, url: 'https://openstax.org/books/university-physics-volume-1/pages/16-6-standing-waves-and-resonance' };
const EC_STEEL = { name: 'EN 1993-1-1 (Eurocode 3) 3.2.6: density of steel 7,850 kg/m³', url: 'https://eurocodes.jrc.ec.europa.eu/EN-Eurocodes' };
const ISO16 = { name: 'ISO 16:1975 Acoustics: standard tuning frequency (standard musical pitch, A = 440 Hz)', url: 'https://www.iso.org/standard/3601.html' };

const HANDICAP_ROUNDS = [[85, 71.2, 125], [90, 72.5, 131], [88, 70.1, 120], [92, 73.0, 128], [86, 71.2, 125], [89, 72.5, 131], [84, 70.1, 120], [91, 73.0, 128]].map(([score, rating, slope]) => ({ score, rating, slope, pcc: 0 }));
const NRR_MATCHES = [
  { quota: 20, runsFor: 180, oversFor: 20, allOutFor: 'no', runsAgainst: 160, oversAgainst: 20, allOutAgainst: 'no' },
  { quota: 20, runsFor: 150, oversFor: 18.4, allOutFor: 'yes', runsAgainst: 151, oversAgainst: 17.2, allOutAgainst: 'no' },
];
const yesNo = opts([['no', 'No'], ['yes', 'Yes, all out']]);

export function TOOLS() {
  return [
    {
      ...common, id: 'QI001', slug: 'erg-calculator', fn: 'j3lErg', sources: [C2],
      name: 'Erg Calculator', line: 'Rowing machine split, watts and race times',
      title: 'Erg Calculator: Rowing Split to Watts and 2k Time | LIVDAR',
      description: 'Turn a rowing machine split per 500 m into watts, or watts into a split, with the Concept2 formula, plus the matching 2,000 m and 5,000 m times.',
      h1: 'Erg calculator',
      intro: 'Enter your average split per 500 metres, the watts on the monitor, or a distance and the time it took. The calculator converts between them and shows the times for 1,000, 2,000 and 5,000 metres at that pace.',
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'split', options: opts([['split', 'My split per 500 m'], ['watts', 'My watts'], ['piece', 'A distance and its time']]) }),
        f('splitMin', 'integer', { label: 'Split: minutes', default: 2, min: 1, max: 10, ...show('mode', 'split') }),
        f('splitSec', 'number', { label: 'Split: seconds', default: 5, min: 0, max: 59.9, step: 0.1, ...show('mode', 'split') }),
        f('watts', 'number', { label: 'Average watts', default: 180, min: 1, max: 2000, suffix: 'W', ...show('mode', 'watts') }),
        f('distance', 'number', { label: 'Distance', default: 2000, min: 100, max: 100000, suffix: 'm', ...show('mode', 'piece') }),
        f('hours', 'integer', { label: 'Time: hours', default: 0, min: 0, max: 24, ...show('mode', 'piece') }),
        f('minutes', 'integer', { label: 'Time: minutes', default: 7, min: 0, max: 59, ...show('mode', 'piece') }),
        f('seconds', 'number', { label: 'Time: seconds', default: 30, min: 0, max: 59.9, step: 0.1, ...show('mode', 'piece') }),
      ],
      output: {
        headline: text('split', 'Split per 500 m'),
        stats: [q('watts', 'Average power'), text('per1000', 'Pace per 1,000 m'), text('time2k', '2,000 m at this pace'), text('time5k', '5,000 m at this pace'), q('speed', 'Boat speed')],
        table: { path: 'table', columns: [{ path: 'split', label: 'Split /500 m', format: 'text' }, { path: 'watts', label: 'Watts', format: 'qty' }, { path: 'time2k', label: '2,000 m', format: 'text' }] },
      },
      answer: 'Concept2 rowing machines turn pace into power with watts = 2.80 / pace³, where the pace is seconds per metre. A 2:05 split is 125 s / 500 m = 0.25 s per metre, so the power is 2.80 / 0.25³ = 179.2 W, and 2,000 m at that pace takes 8:20.0. Because power grows with the cube of speed, 200 W needs a 2:00.5 split, only 4.5 seconds faster.',
      method: [
        'Pace (s per metre) = split / 500; watts = 2.80 / pace³; and back, pace = cube root of (2.80 / watts) (Concept2).',
        'From a distance and a time: split = time / distance x 500. Race times = pace x distance.',
      ],
      limits: [
        'The formula is the one the Concept2 monitor uses; other ergometers can show different watts for the same split.',
        'Race times assume an even pace throughout, which few pieces have.',
      ],
      examples: [
        { id: 'split', title: '2:05 split per 500 m', input: { mode: 'split', splitMin: 2, splitSec: 5 } },
        { id: 'watts', title: '200 W', input: { mode: 'watts', watts: 200 } },
        { id: 'piece', title: '2,000 m in 7:30', input: { mode: 'piece', distance: 2000, hours: 0, minutes: 7, seconds: 30 } },
      ],
      related: ['pace-calculator', 'cycling-power-calculator', 'heptathlon-calculator'],
    },
    {
      ...common, id: 'QI002', slug: 'fip-calculator', fn: 'j3lFip', sources: [MLB_FIP],
      name: 'FIP Calculator', line: 'Fielding independent pitching from HR, BB, HBP, K and IP',
      title: 'FIP Calculator: Fielding Independent Pitching | LIVDAR',
      description: 'Work out a pitcher\'s FIP from home runs, walks, hit batters, strikeouts and innings pitched, with your own FIP constant, plus K/9, BB/9 and HR/9.',
      h1: 'FIP calculator',
      intro: 'Enter the pitcher\'s home runs allowed, walks, hit batters, strikeouts and innings pitched. Innings use baseball notation: 180.1 means 180 innings and one out. Set the FIP constant of the league and season you compare with.',
      inputs: [
        f('hr', 'integer', { label: 'Home runs allowed (HR)', default: 13, min: 0, max: 1000 }),
        f('bb', 'integer', { label: 'Walks (BB)', default: 50, min: 0, max: 1000 }),
        f('hbp', 'integer', { label: 'Hit by pitch (HBP)', default: 5, min: 0, max: 1000 }),
        f('k', 'integer', { label: 'Strikeouts (K)', default: 200, min: 0, max: 1000 }),
        f('ipFull', 'integer', { label: 'Innings pitched: whole innings', default: 180, min: 0, max: 400, crossCheck: true }),
        f('ipOuts', 'select', { label: 'Innings pitched: extra outs', default: '1', options: opts([['0', '.0 (no extra out)'], ['1', '.1 (one out)'], ['2', '.2 (two outs)']]) }),
        f('constant', 'number', { label: 'FIP constant of the league and season', default: 3.1, min: 0, max: 10, step: 0.001, hint: 'Published each season by baseball statistics sites; it puts FIP on the scale of league ERA' }),
      ],
      output: {
        headline: q('fip', 'FIP'),
        stats: [q('core', 'FIP before the constant'), text('ip', 'Innings pitched'), q('k9', 'Strikeouts per 9 innings'), q('bb9', 'Walks per 9 innings'), q('hr9', 'Home runs per 9 innings'), q('kbb', 'Strikeouts per walk')],
        table: steps,
      },
      answer: 'FIP = (13 x HR + 3 x (BB + HBP) - 2 x K) / IP + the FIP constant. A pitcher with 13 home runs, 50 walks, 5 hit batters and 200 strikeouts in 180.1 innings scores (169 + 165 - 400) / 180.333 = -0.366; with a constant of 3.10 his FIP is 2.73. Only strikeouts, walks, hit batters and home runs count, because the defence has little say in them.',
      method: [
        'FIP = ((13 x HR) + (3 x (BB + HBP)) - (2 x K)) / IP + FIP constant (MLB glossary).',
        'Innings in baseball notation: .1 is one out and .2 two outs, so 180.1 innings are 180 1/3. Rates per 9 innings = count x 9 / IP.',
        'The constant is set each season so that league FIP equals league ERA; enter the one for the league and year you compare with.',
      ],
      limits: [
        'The constant is your input: the calculator holds no season data.',
        'FIP leaves out balls in play, so it is a guide to a pitcher\'s own share of runs, not a full measure.',
      ],
      examples: [
        { id: 'ace', title: '13 HR, 50 BB, 5 HBP, 200 K in 180.1 IP', input: { hr: 13, bb: 50, hbp: 5, k: 200, ipFull: 180, ipOuts: '1', constant: 3.1 } },
        { id: 'reliever', title: 'Reliever: 6 HR, 25 BB, 2 HBP, 70 K in 65.2 IP', input: { hr: 6, bb: 25, hbp: 2, k: 70, ipFull: 65, ipOuts: '2', constant: 3.1 } },
      ],
      related: ['winning-percentage-calculator', 'magic-number-calculator', 'average-calculator'],
    },
    {
      ...common, id: 'QI003', slug: 'goals-against-average-calculator', fn: 'j3lGaa', sources: [ESPN_NHL],
      name: 'Goals Against Average Calculator', line: 'GAA and save percentage for a goalie',
      title: 'Goals Against Average Calculator: GAA and Save % | LIVDAR',
      description: 'Calculate a goalie\'s goals against average from goals allowed and minutes played, with save percentage, saves and shots per game, for any game length.',
      h1: 'Goals against average calculator',
      intro: 'Enter the goals the goalie allowed, the minutes played and the shots faced. Game length is 60 minutes in ice hockey; change it for leagues with shorter games.',
      inputs: [
        f('ga', 'integer', { label: 'Goals against', default: 45, min: 0, max: 10000 }),
        f('minutes', 'number', { label: 'Minutes played', default: 1800, min: 0, max: 100000, crossCheck: true }),
        f('seconds', 'integer', { label: 'Plus seconds', default: 0, min: 0, max: 59, advanced: true }),
        f('shots', 'integer', { label: 'Shots against', default: 900, min: 0, max: 100000, crossCheck: true, hint: 'At least the goals against' }),
        f('gameLength', 'number', { label: 'Length of a game', default: 60, min: 1, max: 120, suffix: 'min', advanced: true }),
      ],
      output: {
        headline: q('gaa', 'Goals against average'),
        stats: [q('savePct', 'Save percentage'), int('saves', 'Saves'), q('games', 'Full games played'), q('perShot', 'Shots against per game')],
        table: steps,
      },
      answer: 'Goals against average = goals against x 60 / minutes played. A goalie who allows 45 goals in 1,800 minutes, the same as 30 full games, has a GAA of 45 x 60 / 1,800 = 1.50. Facing 900 shots he made 855 saves, a save percentage of 95.0%, often written .950.',
      method: [
        'GAA = goals against / minutes played x 60, the goals allowed per full game (ESPN NHL glossary); for leagues with shorter games the game length replaces 60.',
        'Save percentage = (shots against - goals against) / shots against.',
      ],
      limits: [
        'Leagues differ on details such as empty net goals and shootouts; enter the goals your league counts against the goalie.',
        'GAA depends on the team in front of the goalie as much as on the goalie.',
      ],
      examples: [
        { id: 'season', title: '45 goals in 1,800 minutes, 900 shots', input: { ga: 45, minutes: 1800, seconds: 0, shots: 900, gameLength: 60 } },
        { id: 'short', title: '3 goals in 58:30, 31 shots', input: { ga: 3, minutes: 58, seconds: 30, shots: 31, gameLength: 60 } },
      ],
      related: ['winning-percentage-calculator', 'fip-calculator', 'percentage-calculator'],
    },
    {
      ...common, id: 'QI004', slug: 'golf-handicap-calculator', fn: 'j3lHandicap', sources: [RA_R5, USGA_SD, RA_R6],
      name: 'Golf Handicap Calculator', line: 'Handicap Index and Course Handicap under the World Handicap System',
      title: 'Golf Handicap Calculator: WHS Handicap Index | LIVDAR',
      description: 'Work out a World Handicap System Handicap Index from 3 to 20 rounds, with each Score Differential shown, and the Course Handicap for the course you play.',
      h1: 'Golf handicap calculator',
      intro: 'Add one row per 18 hole round: the adjusted gross score, the Course Rating and the Slope Rating of the tees you played, and the playing conditions adjustment (PCC, usually 0). Then enter the course you are about to play.',
      inputs: [
        f('rounds', 'list', {
          label: 'Rounds (most recent 3 to 20)', minItems: 3, maxItems: 20, default: HANDICAP_ROUNDS,
          item: [
            f('score', 'integer', { label: 'Adjusted gross score', default: 90, min: 40, max: 200 }),
            f('rating', 'number', { label: 'Course Rating', default: 72, min: 50, max: 90, step: 0.1 }),
            f('slope', 'integer', { label: 'Slope Rating', default: 113, min: 55, max: 155 }),
            f('pcc', 'integer', { label: 'PCC', default: 0, min: -1, max: 3 }),
          ],
        }),
        f('courseRating', 'number', { label: 'Course you will play: Course Rating', default: 72.5, min: 50, max: 90, step: 0.1 }),
        f('slope', 'integer', { label: 'Course you will play: Slope Rating', default: 131, min: 55, max: 155 }),
        f('par', 'integer', { label: 'Course you will play: par', default: 72, min: 54, max: 80 }),
      ],
      output: {
        headline: q('index', 'Handicap Index'),
        stats: [text('used', 'Differentials used'), q('adjustment', 'Adjustment'), q('average', 'Average of the differentials used'), q('best', 'Lowest differential'), int('course', 'Course Handicap on the course you will play')],
        table: { path: 'rows', columns: [{ path: 'round', label: 'Round', format: 'int' }, { path: 'score', label: 'Score', format: 'int' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'diff', label: 'Differential', format: 'qty' }, { path: 'used', label: 'Used', format: 'text' }] },
      },
      answer: 'Each round gives a Score Differential = (113 / Slope Rating) x (score - Course Rating - PCC): 85 on a 71.2 rated course with slope 125 is 113 / 125 x 13.8 = 12.5. With 8 rounds the World Handicap System averages the lowest 2; for the example rounds that is 12.5 and 13.1, so the Handicap Index is 12.8. On a course rated 72.5 with slope 131 and par 72 the Course Handicap is 12.8 x 131 / 113 + 0.5 = 15.3, so 15 strokes.',
      method: [
        'Score Differential = (113 / Slope Rating) x (Adjusted Gross Score - Course Rating - PCC), rounded to the nearest tenth (Rules of Handicapping, Rule 5.1).',
        'Handicap Index = average of the lowest differentials, 8 of the latest 20; with fewer rounds: 3 rounds the lowest 1 minus 2.0, 4 the lowest 1 minus 1.0, 5 the lowest 1, 6 the lowest 2 minus 1.0, 7 or 8 the lowest 2, 9 to 11 the lowest 3, 12 to 14 the lowest 4, 15 or 16 the lowest 5, 17 or 18 the lowest 6, 19 the lowest 7; rounded to the nearest tenth, at most 54.0 (Rule 5.2).',
        'Course Handicap = Handicap Index x (Slope Rating / 113) + (Course Rating - par), rounded to a whole number (Rule 6.1).',
      ],
      limits: [
        'Enter adjusted gross scores (net double bogey already applied) for 18 holes; 9 hole scores and the soft and hard caps against your low index are not applied.',
        'An official Handicap Index comes only from your golf club or association; this is an estimate from the rounds you enter.',
      ],
      examples: [
        { id: 'eight', title: 'Eight rounds', input: { rounds: HANDICAP_ROUNDS, courseRating: 72.5, slope: 131, par: 72 } },
        { id: 'three', title: 'Three rounds (lowest 1 minus 2.0)', input: { rounds: HANDICAP_ROUNDS.slice(0, 3), courseRating: 72.5, slope: 131, par: 72 } },
      ],
      related: ['average-calculator', 'heptathlon-calculator', 'winning-percentage-calculator'],
    },
    {
      ...common, id: 'QI005', slug: 'heptathlon-calculator', fn: 'j3lHeptathlon', sources: [WA_TABLES, UKA_CE],
      name: 'Heptathlon Calculator', line: 'Points for each event and the total',
      title: 'Heptathlon Calculator: Points per Event and Total | LIVDAR',
      description: 'Score a heptathlon with the World Athletics combined events formula: points for the 100 m hurdles, high jump, shot, 200 m, long jump, javelin and 800 m.',
      h1: 'Heptathlon calculator',
      intro: 'Enter the seven marks of a heptathlon: times in seconds (fully automatic timing), heights and distances in metres. The calculator gives the points of each event, each day and the total.',
      inputs: [
        f('hurdles', 'number', { label: '100 m hurdles', default: 13.5, min: 10, max: 30, step: 0.01, suffix: 's' }),
        f('highJump', 'number', { label: 'High jump', default: 1.75, min: 0.5, max: 2.5, step: 0.01, suffix: 'm' }),
        f('shotPut', 'number', { label: 'Shot put', default: 14, min: 1, max: 25, step: 0.01, suffix: 'm' }),
        f('run200', 'number', { label: '200 m', default: 24.5, min: 20, max: 60, step: 0.01, suffix: 's' }),
        f('longJump', 'number', { label: 'Long jump', default: 6.2, min: 1, max: 9, step: 0.01, suffix: 'm' }),
        f('javelin', 'number', { label: 'Javelin throw', default: 45, min: 1, max: 90, step: 0.01, suffix: 'm' }),
        f('run800Min', 'integer', { label: '800 m: minutes', default: 2, min: 1, max: 5 }),
        f('run800Sec', 'number', { label: '800 m: seconds', default: 15, min: 0, max: 59.99, step: 0.01 }),
      ],
      output: {
        headline: int('total', 'Total points'),
        stats: [int('day1', 'Day 1 (hurdles, high jump, shot, 200 m)'), int('day2', 'Day 2 (long jump, javelin, 800 m)'), q('average', 'Average per event'), text('best', 'Best scoring event')],
        table: { path: 'rows', columns: [{ path: 'event', label: 'Event', format: 'text' }, { path: 'mark', label: 'Mark', format: 'text' }, { path: 'points', label: 'Points', format: 'int' }] },
      },
      answer: 'Each event is scored with the World Athletics formula: points = A (B - T)^C for runs and A (M - B)^C for jumps and throws, rounded down. For the 100 m hurdles A = 9.23076, B = 26.7 and C = 1.835, so 12.69 s scores 9.23076 x 14.01^1.835 = 1,172 points. The marks of the 1988 world record (12.69, 1.86 m, 15.80 m, 22.56, 7.27 m, 45.66 m and 2:08.51) add up to 7,291 points.',
      method: [
        'Runs: points = A x (B - time)^C; jumps and throws: points = A x (mark - B)^C, rounded down to a whole point; a mark beyond B scores 0 (World Athletics Scoring Tables for Combined Events).',
        'Constants A, B, C: hurdles 9.23076, 26.7, 1.835; high jump 1.84523, 75, 1.348 (cm); shot 56.0211, 1.50, 1.05; 200 m 4.99087, 42.5, 1.81; long jump 0.188807, 210, 1.41 (cm); javelin 15.9803, 3.80, 1.04; 800 m 0.11193, 254, 1.88.',
        'The constants were checked against the 1988 world record series, which they reproduce event by event (1,172, 1,054, 915, 1,123, 1,264, 776 and 987 points).',
      ],
      limits: [
        'Fully automatic times only: hand times are adjusted before scoring under the rules, which this tool does not do.',
        'Women\'s outdoor heptathlon only; the decathlon and indoor events use other constants.',
      ],
      examples: [
        { id: 'record', title: 'World record series (Seoul 1988)', input: { hurdles: 12.69, highJump: 1.86, shotPut: 15.8, run200: 22.56, longJump: 7.27, javelin: 45.66, run800Min: 2, run800Sec: 8.51 } },
        { id: 'club', title: 'Club athlete', input: { hurdles: 15.2, highJump: 1.55, shotPut: 10.5, run200: 27.1, longJump: 5.3, javelin: 32, run800Min: 2, run800Sec: 35 } },
      ],
      related: ['erg-calculator', 'pace-calculator', 'golf-handicap-calculator'],
    },
    {
      ...common, id: 'QI006', slug: 'magic-number-calculator', fn: 'j3lMagicNumber',
      name: 'Magic Number Calculator', line: 'Wins and losses that clinch a title',
      title: 'Magic Number Calculator: Clinch a Division or League | LIVDAR',
      description: 'Find the magic number of a team leading the standings: the wins by the leader plus losses by the second team that clinch first place, with games left.',
      h1: 'Magic number calculator',
      intro: 'Enter the number of games in the season and the wins and losses of the leader and of the team in second place. Each win by the leader and each loss by the second team takes one off the magic number.',
      terms: { clinched: 'Clinched: the leader cannot be caught', alive: 'Not clinched yet' },
      inputs: [
        f('games', 'integer', { label: 'Games in the season', default: 162, min: 1, max: 200 }),
        f('leaderW', 'integer', { label: 'Leader: wins', default: 95, min: 0, max: 200 }),
        f('leaderL', 'integer', { label: 'Leader: losses', default: 60, min: 0, max: 200, crossCheck: true }),
        f('chaserW', 'integer', { label: 'Second team: wins', default: 88, min: 0, max: 200 }),
        f('chaserL', 'integer', { label: 'Second team: losses', default: 67, min: 0, max: 200, crossCheck: true }),
        f('tiebreak', 'select', { label: 'If both teams finish level', default: 'none', options: opts([['none', 'A tie is not enough for the leader'], ['leader', 'The leader holds the tiebreaker']]) }),
      ],
      output: {
        headline: int('magic', 'Magic number'),
        stats: [term('status', 'Status'), int('leaderLeft', 'Games left for the leader'), int('chaserLeft', 'Games left for the second team'), int('chaserMax', 'Most wins the second team can reach'), q('gamesBehind', 'Games behind')],
        table: steps,
      },
      answer: 'Magic number = games in the season + 1 - wins of the leader - losses of the team in second place. With a 162 game season, a leader at 95-60 and a second team at 88-67 the magic number is 162 + 1 - 95 - 67 = 1: one more win by the leader or one more loss by the second team clinches it. If the leader wins a tiebreaker, drop the + 1.',
      method: [
        'Magic number = G + 1 - W(leader) - L(second team); with the tiebreaker in the leader\'s favour, G - W - L. At 0 or below the title is clinched.',
        'Games behind = ((leader wins - leader losses) - (second wins - second losses)) / 2.',
      ],
      limits: [
        'Ties in single games are left out; for leagues with points instead of wins compare points instead.',
        'For a wild card race, use the team just outside the last place that qualifies as the second team.',
      ],
      examples: [
        { id: 'one', title: 'Leader 95-60, second 88-67', input: { games: 162, leaderW: 95, leaderL: 60, chaserW: 88, chaserL: 67, tiebreak: 'none' } },
        { id: 'early', title: 'Early September: 80-58 and 76-62', input: { games: 162, leaderW: 80, leaderL: 58, chaserW: 76, chaserL: 62, tiebreak: 'none' } },
      ],
      related: ['winning-percentage-calculator', 'fip-calculator', 'net-run-rate-calculator'],
    },
    {
      ...common, id: 'QI007', slug: 'net-run-rate-calculator', fn: 'j3lNetRunRate', sources: [ICC_16],
      name: 'Net Run Rate Calculator', line: 'Cricket NRR over a tournament',
      title: 'Net Run Rate Calculator: Cricket NRR with Steps | LIVDAR',
      description: 'Work out cricket net run rate over several matches: runs scored per over faced minus runs conceded per over bowled, with all out sides on their full quota.',
      h1: 'Net run rate calculator',
      intro: 'Add one row per completed match: runs and overs for your team, runs and overs for the opponent, and whether either side was all out. Overs use cricket notation: 18.4 means 18 overs and 4 balls.',
      inputs: [
        f('matches', 'list', {
          label: 'Matches', minItems: 1, maxItems: 30, default: NRR_MATCHES,
          item: [
            f('quota', 'integer', { label: 'Overs per side', default: 20, min: 1, max: 50 }),
            f('runsFor', 'integer', { label: 'Runs scored', default: 150, min: 0, max: 1000 }),
            f('oversFor', 'number', { label: 'Overs faced', default: 20, min: 0, max: 50, step: 0.1 }),
            f('allOutFor', 'select', { label: 'Bowled out?', default: 'no', options: yesNo }),
            f('runsAgainst', 'integer', { label: 'Runs conceded', default: 150, min: 0, max: 1000 }),
            f('oversAgainst', 'number', { label: 'Overs bowled', default: 20, min: 0, max: 50, step: 0.1 }),
            f('allOutAgainst', 'select', { label: 'Opponent bowled out?', default: 'no', options: yesNo }),
          ],
        }),
      ],
      output: {
        headline: q('nrr', 'Net run rate'),
        stats: [q('forRate', 'Runs per over scored'), q('againstRate', 'Runs per over conceded'), int('runsFor', 'Runs scored'), q('oversFor', 'Overs faced (decimal)'), int('runsAgainst', 'Runs conceded'), q('oversAgainst', 'Overs bowled (decimal)')],
        table: { path: 'rows', columns: [{ path: 'match', label: 'Match', format: 'int' }, { path: 'forText', label: 'Batting', format: 'text' }, { path: 'againstText', label: 'Bowling', format: 'text' }, { path: 'nrr', label: 'NRR of the match', format: 'qty' }] },
      },
      answer: 'Net run rate = total runs scored / total overs faced - total runs conceded / total overs bowled. A team that scores 180 in 20 overs and concedes 160 in 20 has an NRR of 9.000 - 8.000 = +1.000. If it then is bowled out for 150 in 18.4 overs, that counts as 20 overs, and the opponent chases 151 in 17.2 overs (17.333): over both matches 330 / 40 - 311 / 37.333 = -0.080.',
      method: [
        'NRR = (sum of runs scored / sum of overs faced) - (sum of runs conceded / sum of overs bowled), over all completed matches (ICC playing conditions, clause 16.10).',
        'Overs in notation become decimals: 18.4 = 18 + 4/6 = 18.667. A side bowled out counts its full quota of overs.',
      ],
      limits: [
        'Matches without a result are left out of NRR; matches decided by a rain rule use the revised targets and overs, which you enter yourself.',
        'Balls past .5 in an over are refused: 18.6 is 19.0.',
      ],
      examples: [
        { id: 'two', title: 'Two T20 matches', input: { matches: NRR_MATCHES } },
        { id: 'one', title: 'One win: 180 in 20 against 160 in 20', input: { matches: NRR_MATCHES.slice(0, 1) } },
      ],
      related: ['average-calculator', 'magic-number-calculator', 'winning-percentage-calculator'],
    },
    {
      ...common, id: 'QI008', slug: 'passer-rating-calculator', fn: 'j3lPasserRating', sources: [PFHOF],
      name: 'Passer Rating Calculator', line: 'NFL quarterback rating from the box score',
      title: 'Passer Rating Calculator: NFL QB Rating with Steps | LIVDAR',
      description: 'Calculate the NFL passer rating from attempts, completions, yards, touchdowns and interceptions, with the four parts of the formula and 158.3 as the maximum.',
      h1: 'Passer rating calculator',
      intro: 'Enter a quarterback\'s pass attempts, completions, passing yards, touchdown passes and interceptions for a game or a season.',
      inputs: [
        f('att', 'integer', { label: 'Pass attempts', default: 502, min: 1, max: 10000 }),
        f('comp', 'integer', { label: 'Completions', default: 343, min: 0, max: 10000, crossCheck: true }),
        f('yds', 'integer', { label: 'Passing yards', default: 4643, min: -10000, max: 100000 }),
        f('td', 'integer', { label: 'Touchdown passes', default: 45, min: 0, max: 10000, crossCheck: true }),
        f('ints', 'integer', { label: 'Interceptions', default: 6, min: 0, max: 10000 }),
      ],
      output: {
        headline: q('rating', 'Passer rating'),
        stats: [q('compPct', 'Completion percentage'), q('ypa', 'Yards per attempt'), q('tdPct', 'Touchdown percentage'), q('intPct', 'Interception percentage')],
        table: { path: 'rows', columns: [{ path: 'part', label: 'Part', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'points', label: 'Points (0 to 2.375)', format: 'qty' }] },
      },
      answer: 'The NFL rating adds four parts, each held between 0 and 2.375: (completion % - 30) x 0.05, (yards per attempt - 3) x 0.25, touchdown % x 0.2 and 2.375 - interception % x 0.25. Then it divides by 6 and multiplies by 100. 343 of 502 for 4,643 yards, 45 touchdowns and 6 interceptions gives 1.916 + 1.562 + 1.793 + 2.076 = 7.348, a rating of 122.5.',
      method: [
        'a = (completions / attempts - 0.3) x 5; b = (yards / attempts - 3) x 0.25; c = touchdowns / attempts x 20; d = 2.375 - interceptions / attempts x 25.',
        'Each part is set to 0 if negative and to 2.375 if larger; rating = (a + b + c + d) / 6 x 100, from 0 to 158.3 (Pro Football Hall of Fame).',
      ],
      limits: [
        'NFL formula only; college football uses a different passing efficiency formula.',
        'The rating leaves out sacks, rushing and the game situation.',
      ],
      examples: [
        { id: 'season', title: 'Season: 343 of 502, 4,643 yd, 45 TD, 6 INT', input: { att: 502, comp: 343, yds: 4643, td: 45, ints: 6 } },
        { id: 'perfect', title: 'Perfect game: 20 of 25, 320 yd, 4 TD, 0 INT', input: { att: 25, comp: 20, yds: 320, td: 4, ints: 0 } },
      ],
      related: ['winning-percentage-calculator', 'fip-calculator', 'percentage-calculator'],
    },
    {
      ...common, id: 'QI009', slug: 'fish-weight-calculator', fn: 'j3lFishWeight', sources: [TPWD, NIST],
      name: 'Fish Weight Calculator', line: 'Weight from length and girth, without a scale',
      title: 'Fish Weight Calculator: Length and Girth Formula | LIVDAR',
      description: 'Estimate the weight of a fish from its length and girth with the length x girth² / 800 formula, in pounds, ounces and kilograms, for catch and release.',
      h1: 'Fish weight calculator',
      intro: 'Measure the fish from the tip of the snout to the tip of the tail and its girth around the thickest part of the body, then enter both. Change the divisor for very slim or very deep bodied species.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { length: 26, girth: 20.25 }, cm: { length: 66, girth: 51.4 } } }),
        f('length', 'number', { label: 'Length', default: 26, exclusiveMin: 0, max: 500, step: 0.25 }),
        f('girth', 'number', { label: 'Girth', default: 20.25, exclusiveMin: 0, max: 500, step: 0.25 }),
        f('divisor', 'number', { label: 'Divisor', default: 800, min: 100, max: 5000, advanced: true, hint: '800 for fish of average build; a larger divisor gives a lighter, slimmer fish' }),
      ],
      output: {
        headline: q('lb', 'Estimated weight'),
        stats: [text('lbOz', 'In pounds and ounces'), q('kg', 'In kilograms'), q('lengthIn', 'Length in inches'), q('girthIn', 'Girth in inches')],
        table: steps,
      },
      answer: 'Square the girth, multiply by the length and divide by 800, with both in inches, to get pounds. A bass 26 inches long with a girth of 20.25 inches weighs about 20.25 x 20.25 x 26 / 800 = 13.33 lb, or 13 lb 5.2 oz (6.05 kg). The formula fits fish of average build; slim fish such as pike weigh less for the same measurements.',
      method: [
        'Weight (lb) = length (in) x girth (in)² / 800 (Texas Parks and Wildlife Department); centimetres are divided by 2.54 first.',
        '1 lb = 16 oz = 0.45359237 kg exactly (NIST SP 811).',
      ],
      limits: [
        'An estimate: body shape, the season and spawning change the weight, so a record still needs a certified scale.',
        'Measure the girth at the thickest part with a soft tape and keep the fish wet and supported.',
      ],
      examples: [
        { id: 'bass', title: 'Bass: 26 in long, 20.25 in girth', input: { unit: 'in', length: 26, girth: 20.25, divisor: 800 } },
        { id: 'trout', title: 'Trout: 50 cm long, 26 cm girth', input: { unit: 'cm', length: 50, girth: 26, divisor: 800 } },
      ],
      related: ['horse-weight-calculator', 'kg-to-lbs', 'pack-weight-calculator'],
    },
    {
      ...common, id: 'QI010', slug: 'horse-weight-calculator', fn: 'j3lHorseWeight', sources: [UAEX, NIST], riskClass: 'health',
      name: 'Horse Weight Calculator', line: 'Body weight from heart girth and body length',
      title: 'Horse Weight Calculator: Heart Girth and Length | LIVDAR',
      description: 'Estimate a horse\'s body weight from heart girth and body length with the extension formula girth² x length / 330, in pounds and kilograms, without a scale.',
      h1: 'Horse weight calculator',
      intro: 'Measure the heart girth around the barrel just behind the elbows and the body length from the point of the shoulder to the point of the buttock, with the horse standing square, then enter both.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'in', options: opts([['in', 'inches'], ['cm', 'centimetres']]), presets: { in: { girth: 70, length: 78 }, cm: { girth: 178, length: 198 } } }),
        f('girth', 'number', { label: 'Heart girth', default: 70, min: 20, max: 300, step: 0.5 }),
        f('length', 'number', { label: 'Body length', default: 78, min: 20, max: 300, step: 0.5 }),
      ],
      output: {
        headline: q('lb', 'Estimated weight'),
        stats: [q('kg', 'In kilograms'), q('girthIn', 'Heart girth in inches'), q('lengthIn', 'Body length in inches')],
        table: steps,
      },
      answer: 'Multiply the heart girth by itself and by the body length, both in inches, then divide by 330 to get pounds. A horse with a heart girth of 70 in and a body length of 78 in weighs about 70 x 70 x 78 / 330 = 1,158 lb, or 525 kg. Measure the same way each time and the estimate tracks weight gain or loss well.',
      method: [
        'Weight (lb) = heart girth (in) x heart girth (in) x body length (in) / 330 (University of Arkansas Cooperative Extension Service); centimetres are divided by 2.54 first.',
        'Kilograms = pounds x 0.45359237 (NIST SP 811).',
      ],
      limits: [
        'For adult horses of usual build; foals, ponies, drafts and miniature horses need breed specific equations, and only a scale gives the true weight.',
        'Not veterinary advice: ask a veterinarian before using the figure for feed changes or medication doses.',
      ],
      examples: [
        { id: 'horse', title: 'Girth 70 in, length 78 in', input: { unit: 'in', girth: 70, length: 78 } },
        { id: 'metric', title: 'Girth 185 cm, length 165 cm', input: { unit: 'cm', girth: 185, length: 165 } },
      ],
      related: ['fish-weight-calculator', 'kg-to-lbs', 'dog-calorie-calculator'],
    },
    {
      ...common, id: 'QI011', slug: 'hammock-hang-calculator', fn: 'j3lHammock', sources: [OS_STATIC],
      name: 'Hammock Hang Calculator', line: 'Strap tension, strap length and hang height',
      title: 'Hammock Hang Calculator: Strap Angle and Tension | LIVDAR',
      description: 'See the pull on each hammock strap for your weight and hang angle, and the strap length and height of the hang points for the distance between two trees.',
      h1: 'Hammock hang calculator',
      intro: 'Enter your weight, the angle the straps make with the ground, the distance between the two trees or posts and the end to end length of the hammock as it hangs. A hang angle of about 30° is a common choice.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'metric', options: opts([['metric', 'kg and metres'], ['us', 'lb and feet']]), presets: { metric: { weight: 80, distance: 4.5, hammock: 3, sit: 0.45 }, us: { weight: 180, distance: 15, hammock: 10, sit: 1.5 } } }),
        f('weight', 'number', { label: 'Weight in the hammock', default: 80, min: 1, max: 1100 }),
        f('angle', 'number', { label: 'Hang angle from the horizontal', default: 30, min: 5, max: 85, suffix: '°' }),
        f('distance', 'number', { label: 'Distance between the anchors', default: 4.5, min: 1, max: 100 }),
        f('hammock', 'number', { label: 'Hammock length as it hangs (end to end)', default: 3, min: 1, max: 33, crossCheck: true, hint: 'Shorter than the distance between the anchors' }),
        f('sit', 'number', { label: 'Sit height you want (m or ft)', default: 0.45, min: 0, max: 30, step: 0.05, hint: 'Seat above the ground when you sit in the middle; chair height is about 0.45 m (1.5 ft)' }),
      ],
      output: {
        headline: q('tension', 'Pull on each strap'),
        stats: [q('newtons', 'In newtons'), q('ratio', 'Pull per strap as a share of your weight'), q('strap', 'Strap length each side'), q('rise', 'Hang point above the hammock end'), q('run', 'Horizontal gap each side'), q('hang', 'Hang point above the ground'), q('endHeight', 'Hammock end above the ground'), q('sag', 'Seat below the hammock ends')],
        table: { path: 'table', columns: [{ path: 'angle', label: 'Hang angle', format: 'qty' }, { path: 'ratio', label: 'Share of weight per strap', format: 'qty' }, { path: 'tension', label: 'Pull per strap', format: 'qty' }] },
      },
      answer: 'Each strap carries weight / (2 sin angle). At a 30° hang angle sin 30° = 0.5, so each strap pulls with your full weight: 80 kg puts 80 kgf (785 N) on each tree. Hang the straps flatter and the pull grows fast: at 10° it is 2.9 times your weight. With 4.5 m between the trees and a 3 m hammock, each strap spans 0.75 m across, is 0.87 m long and rises 0.43 m.',
      method: [
        'Two straps at the same angle θ hold the weight W: 2 T sin θ = W, so T = W / (2 sin θ) (static equilibrium, OpenStax University Physics 12.2).',
        'Horizontal gap per side = (anchor distance - hammock length) / 2; strap length = gap / cos θ; height of the hang point above the hammock end = gap x tan θ.',
        'Sitting in the middle, each strap and its half of the hammock form a straight line at the hang angle: the seat sits hammock length / 2 x tan θ below the hammock ends, so the hang point is sit height + anchor distance / 2 x tan θ above the ground.',
      ],
      limits: [
        'A static load: getting in, swinging or bouncing adds load, so straps, trees and fittings need a large margin over this figure.',
        'The hang height treats you as a load in the middle of a hammock that does not stretch; fabric and ropes stretch, so start a little higher and adjust.',
        'Use wide tree straps on healthy, living trees and follow the hammock maker\'s weight limit.',
      ],
      examples: [
        { id: 'thirty', title: '80 kg at 30°, trees 4.5 m apart', input: { unit: 'metric', weight: 80, angle: 30, distance: 4.5, hammock: 3, sit: 0.45 } },
        { id: 'flat', title: '180 lb at 15°, trees 15 ft apart', input: { unit: 'us', weight: 180, angle: 15, distance: 15, hammock: 10, sit: 1.5 } },
      ],
      related: ['pack-weight-calculator', 'normal-force-calculator', 'helium-balloon-calculator'],
    },
    {
      ...common, id: 'QI012', slug: 'helium-balloon-calculator', fn: 'j3lHelium', sources: [NIST_R, CIAAW_HE, ISO2533],
      name: 'Helium Balloon Calculator', line: 'Lift per balloon, balloons to lift a weight and balloons per tank',
      title: 'Helium Balloon Calculator: Lift and Balloons per Tank | LIVDAR',
      description: 'Work out how much a helium balloon lifts from its size, how many balloons lift a given weight and how many a tank fills, at your temperature and pressure.',
      h1: 'Helium balloon calculator',
      intro: 'Enter the diameter of the inflated balloon and the weight of one empty balloon with its ribbon. Add a weight to lift or the helium in your tank, in litres of gas, to see how many balloons you need.',
      inputs: [
        f('unit', 'select', { label: 'Diameter unit', default: 'cm', options: opts([['cm', 'centimetres'], ['in', 'inches']]), presets: { cm: { diameter: 28 }, in: { diameter: 11 } } }),
        f('diameter', 'number', { label: 'Balloon diameter when filled', default: 28, min: 2, max: 300 }),
        f('balloonGrams', 'number', { label: 'Weight of one empty balloon with ribbon', default: 3, min: 0, max: 1000, suffix: 'g', crossCheck: true }),
        f('payload', 'number', { label: 'Weight to lift (0 = none)', default: 100, min: 0, max: 100000, suffix: 'g' }),
        f('tank', 'number', { label: 'Helium in the tank (0 = none)', default: 250, min: 0, max: 100000, suffix: 'L', hint: 'Litres of gas at room pressure, from the tank label' }),
        f('tempC', 'number', { label: 'Air temperature', default: 20, min: -40, max: 50, suffix: '°C', advanced: true }),
        f('pressure', 'number', { label: 'Air pressure', default: 1013.25, min: 500, max: 1100, suffix: 'hPa', advanced: true }),
      ],
      output: {
        headline: q('net', 'Net lift per balloon'),
        stats: [q('gross', 'Gross lift per balloon'), q('litres', 'Helium per balloon'), int('needed', 'Balloons to lift the weight'), int('fromTank', 'Balloons from the tank'), q('perLitre', 'Lift per litre of helium'), q('rhoAir', 'Density of air'), q('rhoHe', 'Density of helium')],
      },
      answer: 'A balloon lifts the weight of the air it pushes aside minus the weight of its helium. At 20 °C and 1,013 hPa air weighs 1.204 g per litre and helium 0.166 g, so each litre lifts 1.04 g. An 11 inch latex balloon filled to 28 cm holds 11.5 L and lifts 11.9 g, or 8.9 g after its own 3 g. Lifting 100 g takes 12 such balloons, and a 250 L tank fills 21.',
      method: [
        'Density of a gas ρ = p M / (R T), with R = 8.314462618 J/(mol K) (CODATA), M = 28.9644 g/mol for dry air (ISO 2533) and 4.002602 g/mol for helium (IUPAC).',
        'Volume of a sphere = π d³ / 6; gross lift = (ρ air - ρ helium) x volume; net lift = gross lift - weight of the empty balloon and ribbon.',
        'Balloons to lift a weight = weight / net lift, rounded up; balloons from a tank = tank litres / litres per balloon, rounded down.',
      ],
      limits: [
        'Balloon gas from party tanks is often helium mixed with air, which lifts less; latex balloons also lose helium within hours.',
        'Real balloons are not perfect spheres; measure the size you actually fill to. Never release balloons outdoors where rules forbid it.',
      ],
      examples: [
        { id: 'latex', title: '28 cm balloon, 100 g to lift, 250 L tank', input: { unit: 'cm', diameter: 28, balloonGrams: 3, payload: 100, tank: 250, tempC: 20, pressure: 1013.25 } },
        { id: 'big', title: '36 inch balloon, 500 g to lift', input: { unit: 'in', diameter: 36, balloonGrams: 30, payload: 500, tank: 0, tempC: 20, pressure: 1013.25 } },
      ],
      related: ['party-drink-calculator', 'density-calculator', 'sphere-volume-calculator'],
    },
    {
      ...common, id: 'QI013', slug: 'party-drink-calculator', fn: 'j3lPartyDrinks', sources: [NIAAA],
      name: 'Party Drink Calculator', line: 'Wine, beer, spirits and soft drinks for a party',
      title: 'Party Drink Calculator: Wine, Beer and Spirits | LIVDAR',
      description: 'Plan drinks for a party or wedding: total drinks from guests, hours and drinks per hour, split into wine bottles, beer cans, bottles of spirits and soft drinks.',
      h1: 'Party drink calculator',
      intro: 'Enter the guests, the length of the party and how many drinks a guest has per hour, then the share of wine, beer and spirits. Whatever is left is planned as soft drinks.',
      inputs: [
        f('guests', 'integer', { label: 'Guests', default: 50, min: 1, max: 10000 }),
        f('hours', 'number', { label: 'Length of the party', default: 4, min: 0.5, max: 24, step: 0.5, suffix: 'h' }),
        f('perHour', 'number', { label: 'Drinks per guest per hour', default: 1, min: 0.1, max: 5, step: 0.1 }),
        f('wine', 'number', { label: 'Share of wine', default: 40, min: 0, max: 100, suffix: '%' }),
        f('beer', 'number', { label: 'Share of beer', default: 40, min: 0, max: 100, suffix: '%' }),
        f('spirits', 'number', { label: 'Share of spirits', default: 20, min: 0, max: 100, suffix: '%', crossCheck: true, hint: 'The three shares together at most 100%' }),
        f('wineBottle', 'number', { label: 'Wine bottle size', default: 750, min: 100, max: 3000, suffix: 'mL', advanced: true }),
        f('spiritsBottle', 'number', { label: 'Spirits bottle size', default: 750, min: 100, max: 3000, suffix: 'mL', advanced: true }),
      ],
      output: {
        headline: q('total', 'Drinks in total'),
        stats: [int('wineBottles', 'Bottles of wine'), int('beers', 'Beers (12 fl oz)'), int('spiritBottles', 'Bottles of spirits'), int('soft', 'Soft drink servings'), q('perGuest', 'Drinks per guest over the party')],
        table: { path: 'rows', columns: [{ path: 'drink', label: 'Drink', format: 'text' }, { path: 'serves', label: 'Servings', format: 'qty' }, { path: 'per', label: 'Servings per bottle', format: 'qty' }, { path: 'buy', label: 'To buy', format: 'text' }] },
      },
      answer: 'Total drinks = guests x hours x drinks per guest per hour. 50 guests for 4 hours at one drink an hour need 200 drinks. With 40% wine, 40% beer and 20% spirits that is 80 glasses of wine, 16 bottles at about 5 glasses each (5 fl oz pours from 750 mL), 80 beers and 40 shots, or 3 bottles of spirits at about 17 shots each.',
      method: [
        'Drinks = guests x hours x drinks per hour; each share takes its percentage, the rest is soft drinks.',
        'Servings are US standard drinks (NIAAA): a 5 fl oz glass of wine, a 12 fl oz beer, a 1.5 fl oz shot; a 750 mL bottle holds 5.07 glasses of wine or 16.9 shots. Bottles are rounded up.',
      ],
      limits: [
        'Drinks per hour is your planning figure: crowds, food and the time of day change it.',
        'Plan water, soft drinks and a safe way home for every guest, and follow local rules on serving alcohol.',
      ],
      examples: [
        { id: 'party', title: '50 guests for 4 hours', input: { guests: 50, hours: 4, perHour: 1, wine: 40, beer: 40, spirits: 20 } },
        { id: 'wedding', title: '120 guests for 6 hours, mostly wine', input: { guests: 120, hours: 6, perHour: 1, wine: 60, beer: 25, spirits: 10 } },
      ],
      related: ['helium-balloon-calculator', 'destination-wedding-budget-calculator', 'cruise-drink-package-calculator'],
    },
    {
      ...common, id: 'QI014', slug: 'microwave-wattage-calculator', fn: 'j3lMicrowave', sources: [OS_POWER],
      name: 'Microwave Wattage Calculator', line: 'Adjust the cooking time to your oven\'s power',
      title: 'Microwave Wattage Calculator: Convert Cooking Times | LIVDAR',
      description: 'Convert a microwave cooking time written for one wattage to your oven: 3 minutes at 1,000 W is 3 minutes 45 seconds at 800 W, with a table for common powers.',
      h1: 'Microwave wattage calculator',
      intro: 'Enter the time on the packet, the wattage the packet is written for and the wattage of your microwave, which is on the label inside the door or in the manual.',
      inputs: [
        f('minutes', 'integer', { label: 'Time on the packet: minutes', default: 3, min: 0, max: 120 }),
        f('seconds', 'integer', { label: 'Time on the packet: seconds', default: 0, min: 0, max: 59 }),
        f('packWatts', 'number', { label: 'Wattage on the packet', default: 1000, min: 100, max: 3000, suffix: 'W' }),
        f('yourWatts', 'number', { label: 'Wattage of your microwave', default: 800, min: 100, max: 3000, suffix: 'W' }),
      ],
      output: {
        headline: text('time', 'Time in your microwave'),
        stats: [int('seconds', 'In seconds'), q('factor', 'Time factor'), q('energy', 'Energy delivered')],
        table: { path: 'table', columns: [{ path: 'watts', label: 'Oven power', format: 'qty' }, { path: 'time', label: 'Time', format: 'text' }] },
      },
      answer: 'Energy is power times time, so to give the food the same energy multiply the time by the packet wattage and divide by yours. 3 minutes at 1,000 W is 180 s x 1,000 / 800 = 225 s, or 3 min 45 s, in an 800 W oven; in a 1,200 W oven it is 2 min 30 s. Stir or turn the food halfway and check it is hot all the way through.',
      method: [
        'Energy = power x time (OpenStax College Physics 7.7), so your time = packet time x packet wattage / your wattage.',
        'The table repeats the calculation for common oven powers from 600 to 1,200 W.',
      ],
      limits: [
        'Microwaves heat unevenly and the rated wattage is the output at full power; always follow the standing time and check the food is steaming hot in the middle.',
        'Defrost and part power settings are not covered.',
      ],
      examples: [
        { id: 'meal', title: '3 min at 1,000 W in an 800 W oven', input: { minutes: 3, seconds: 0, packWatts: 1000, yourWatts: 800 } },
        { id: 'popcorn', title: '2 min 30 s at 900 W in a 1,100 W oven', input: { minutes: 2, seconds: 30, packWatts: 900, yourWatts: 1100 } },
      ],
      related: ['fresh-to-dried-herbs-converter', 'roast-cooking-time-calculator', 'watt-hour-calculator'],
    },
    {
      ...common, id: 'QI015', slug: 'fresh-to-dried-herbs-converter', fn: 'j3lHerbs', sources: [ILLINOIS, NIST],
      name: 'Fresh to Dried Herbs Converter', line: 'Swap fresh herbs for dried and back',
      title: 'Fresh to Dried Herbs Converter: 3 to 1 Ratio | LIVDAR',
      description: 'Convert fresh herbs to dried and dried to fresh in teaspoons, tablespoons, cups or millilitres: 1 tablespoon of fresh herbs is 1 teaspoon of dried herbs.',
      h1: 'Fresh to dried herbs converter',
      intro: 'Choose which way to convert, then enter the amount the recipe asks for. The usual swap is three parts of chopped fresh leaves for one part of crumbled dried leaves.',
      inputs: [
        f('direction', 'select', { label: 'Convert', default: 'freshToDried', options: opts([['freshToDried', 'Fresh to dried'], ['driedToFresh', 'Dried to fresh']]) }),
        f('amount', 'number', { label: 'Amount in the recipe', default: 1, exclusiveMin: 0, max: 10000, step: 0.25 }),
        f('unit', 'select', { label: 'Unit', default: 'tbsp', options: opts([['tsp', 'teaspoons (tsp)'], ['tbsp', 'tablespoons (tbsp)'], ['cup', 'cups'], ['ml', 'millilitres (mL)']]), presets: { tsp: { amount: 3 }, tbsp: { amount: 1 }, cup: { amount: 0.25 }, ml: { amount: 15 } } }),
        f('ratio', 'number', { label: 'Fresh to dried ratio', default: 3, min: 1, max: 10, step: 0.5, advanced: true }),
      ],
      output: {
        headline: q('tsp', 'Amount to use'),
        stats: [q('tbsp', 'In tablespoons'), q('ml', 'In millilitres'), q('cups', 'In cups')],
        table: steps,
      },
      answer: 'Dried herbs are about three times as strong as fresh ones by volume, so use one third as much: 1 tablespoon of chopped fresh herbs, which is 3 teaspoons, becomes 1 teaspoon of dried. The other way, 2 teaspoons of dried herbs become 6 teaspoons, or 2 tablespoons, of fresh. Add dried herbs early in cooking and fresh ones near the end.',
      method: [
        'Dried = fresh / 3 and fresh = dried x 3, by volume (University of Illinois Extension).',
        '1 tbsp = 3 tsp, 1 cup = 48 tsp and 1 US teaspoon = 4.92892 mL (NIST SP 811).',
      ],
      limits: [
        'Ground dried herbs are stronger than crumbled leaves; start with less and taste.',
        'Herbs such as basil, parsley and chives lose much of their flavour when dried; the ratio is a starting point.',
      ],
      examples: [
        { id: 'tbsp', title: '1 tbsp fresh to dried', input: { direction: 'freshToDried', amount: 1, unit: 'tbsp', ratio: 3 } },
        { id: 'back', title: '2 tsp dried to fresh', input: { direction: 'driedToFresh', amount: 2, unit: 'tsp', ratio: 3 } },
      ],
      related: ['microwave-wattage-calculator', 'recipe-scaler', 'gas-mark-converter'],
    },
    {
      ...common, id: 'QI016', slug: 'guitar-string-tension-calculator', fn: 'j3lStringTension', sources: [OS_WAVES, EC_STEEL, ISO16],
      name: 'Guitar String Tension Calculator', line: 'Tension from scale length, pitch and string',
      title: 'Guitar String Tension Calculator: Scale and Pitch | LIVDAR',
      description: 'Find the tension of a guitar or bass string from its scale length, the note it is tuned to and its gauge or unit weight, in pounds, newtons and kilograms.',
      h1: 'Guitar string tension calculator',
      intro: 'Enter the scale length, the note the string is tuned to and the string: a plain steel string by its gauge, or any string by the unit weight from the maker\'s tension chart.',
      inputs: [
        f('scaleUnit', 'select', { label: 'Scale length unit', default: 'in', options: opts([['in', 'inches'], ['mm', 'millimetres']]), presets: { in: { scale: 25.5 }, mm: { scale: 648 } } }),
        f('scale', 'number', { label: 'Scale length', default: 25.5, min: 10, max: 1000, step: 0.01 }),
        f('pitch', 'select', { label: 'Tuned to', default: 'note', options: opts([['note', 'A note'], ['freq', 'A frequency']]) }),
        f('note', 'select', { label: 'Note', default: '4', options: NOTE_OPTS, ...show('pitch', 'note') }),
        f('octave', 'integer', { label: 'Octave (E4 is the high E string)', default: 4, min: 0, max: 8, ...show('pitch', 'note') }),
        f('freq', 'number', { label: 'Frequency', default: 329.63, min: 10, max: 5000, suffix: 'Hz', ...show('pitch', 'freq') }),
        f('string', 'select', { label: 'String', default: 'plain', options: opts([['plain', 'Plain steel, by gauge'], ['unitWeight', 'Any string, by unit weight']]) }),
        f('gauge', 'number', { label: 'Gauge (diameter)', default: 0.01, min: 0.005, max: 0.1, step: 0.001, suffix: 'in', ...show('string', 'plain') }),
        f('unitWeight', 'number', { label: 'Unit weight from the maker\'s chart', default: 0.00002215, min: 0.000001, max: 0.01, step: 0.00000001, suffix: 'lb/in', ...show('string', 'unitWeight') }),
        f('a4', 'number', { label: 'Reference pitch A4', default: 440, min: 400, max: 480, suffix: 'Hz', advanced: true }),
      ],
      output: {
        headline: q('lbf', 'String tension'),
        stats: [q('newtons', 'In newtons'), q('kgf', 'In kilograms force'), q('freq', 'Frequency'), q('gm', 'Mass per length'), q('length', 'Scale length')],
        table: steps,
      },
      answer: 'A string tuned to frequency f over a scale length L needs a tension T = μ (2 L f)², where μ is its mass per length. A plain steel .010 in string weighs 0.398 g per metre; tuned to E4 (329.63 Hz) on a 25.5 in (0.6477 m) scale it pulls 0.000398 x (2 x 0.6477 x 329.63)² = 72.5 N, or 16.3 lb. Tuning a whole step down cuts the tension by about 21%.',
      method: [
        'Mersenne\'s law: f = (1 / 2L) x sqrt(T / μ), so T = μ (2 L f)² (OpenStax University Physics 16.6).',
        'Plain steel: μ = 7,850 kg/m³ x π d² / 4 (EN 1993-1-1 steel density). Wound strings: use the unit weight in lb/in from the maker\'s chart; 1 lb/in = 17.858 kg/m.',
        'Notes in equal temperament from A4 = 440 Hz (ISO 16): f = 440 x 2^((n - 69) / 12).',
      ],
      limits: [
        'Plain steel strings only by gauge: wound strings have a core and a wrap, so use their unit weight.',
        'An ideal string: stiffness, the wrap at the ball end and the length behind the nut are ignored.',
      ],
      examples: [
        { id: 'highE', title: 'Plain .010 at E4, 25.5 in', input: { scaleUnit: 'in', scale: 25.5, pitch: 'note', note: '4', octave: 4, string: 'plain', gauge: 0.01, a4: 440 } },
        { id: 'g3', title: 'Plain .017 at G3, 24.75 in', input: { scaleUnit: 'in', scale: 24.75, pitch: 'note', note: '7', octave: 3, string: 'plain', gauge: 0.017, a4: 440 } },
        { id: 'bass', title: 'Bass E1 by unit weight, 34 in', input: { scaleUnit: 'in', scale: 34, pitch: 'note', note: '4', octave: 1, string: 'unitWeight', unitWeight: 0.0006, a4: 440 } },
      ],
      related: ['fret-calculator', 'musical-note-frequency-calculator', 'music-interval-calculator'],
    },
    {
      ...common, id: 'QI017', slug: 'fret-calculator', fn: 'j3lFrets', sources: [OS_WAVES],
      name: 'Fret Calculator', line: 'Fret positions for any scale length',
      title: 'Fret Calculator: Fret Positions for Any Scale Length | LIVDAR',
      description: 'Lay out the frets of a guitar, bass or ukulele for any scale length: the distance of every fret from the nut and from the fret before, in inches or millimetres.',
      h1: 'Fret calculator',
      intro: 'Enter the scale length, the distance from the nut to the saddle, and the number of frets. The table gives the position of each fret from the nut for marking out a fretboard.',
      inputs: [
        f('unit', 'select', { label: 'Unit', default: 'in', options: opts([['in', 'inches'], ['mm', 'millimetres']]), presets: { in: { scale: 25.5 }, mm: { scale: 648 } } }),
        f('scale', 'number', { label: 'Scale length', default: 25.5, min: 10, max: 1000, step: 0.01 }),
        f('frets', 'integer', { label: 'Number of frets', default: 22, min: 1, max: 36 }),
      ],
      output: {
        headline: q('twelfth', '12th fret from the nut'),
        stats: [q('first', '1st fret from the nut'), q('last', 'Last fret from the nut'), q('ratio', 'Ratio between frets')],
        table: { path: 'rows', columns: [{ path: 'fret', label: 'Fret', format: 'int' }, { path: 'fromNut', label: 'From the nut', format: 'qty' }, { path: 'fromPrevious', label: 'From the fret before', format: 'qty' }, { path: 'toSaddle', label: 'To the saddle', format: 'qty' }] },
      },
      answer: 'In equal temperament each fret shortens the vibrating string by the factor 2^(1/12), so fret n sits at L x (1 - 2^(-n/12)) from the nut. On a 25.5 in scale the 1st fret is 25.5 x (1 - 0.94387) = 1.431 in from the nut and the 12th fret is exactly halfway, 12.75 in, where the note is one octave up. On a 648 mm scale the 24th fret is at 486 mm.',
      method: [
        'Frequency of a string is inversely proportional to its vibrating length (f = v / 2L, OpenStax University Physics 16.6); one semitone is a frequency ratio of 2^(1/12).',
        'Distance of fret n from the nut = L x (1 - 2^(-n/12)); from the fret before = the difference of two consecutive positions.',
      ],
      limits: [
        'Theoretical positions: saddle compensation and fret slot width are left to the builder.',
        'Multiscale (fanned fret) necks need the calculation for each string\'s own scale length.',
      ],
      examples: [
        { id: 'strat', title: '25.5 in scale, 22 frets', input: { unit: 'in', scale: 25.5, frets: 22 } },
        { id: 'metric', title: '648 mm scale, 24 frets', input: { unit: 'mm', scale: 648, frets: 24 } },
        { id: 'uke', title: 'Soprano ukulele: 13 in, 12 frets', input: { unit: 'in', scale: 13, frets: 12 } },
      ],
      related: ['guitar-string-tension-calculator', 'music-interval-calculator', 'musical-note-frequency-calculator'],
    },
    {
      ...common, id: 'QI018', slug: 'music-interval-calculator', fn: 'j3lInterval', sources: [ISO16],
      name: 'Music Interval Calculator', line: 'Interval name, semitones and ratio between two notes',
      title: 'Music Interval Calculator: Name, Semitones, Ratio | LIVDAR',
      description: 'Find the interval between two notes: its name, the semitones and cents between them, the equal tempered and just frequency ratios, and its inversion.',
      h1: 'Music interval calculator',
      intro: 'Pick two notes with their octaves. Middle C is C4 and the A above it is A4. The calculator names the interval from the lower note up to the higher one.',
      inputs: [
        f('note1', 'select', { label: 'First note', default: '0', options: NOTE_OPTS }),
        f('octave1', 'integer', { label: 'First note: octave', default: 4, min: 0, max: 8 }),
        f('note2', 'select', { label: 'Second note', default: '7', options: NOTE_OPTS }),
        f('octave2', 'integer', { label: 'Second note: octave', default: 4, min: 0, max: 8 }),
        f('a4', 'number', { label: 'Reference pitch A4', default: 440, min: 400, max: 480, suffix: 'Hz', advanced: true }),
      ],
      output: {
        headline: text('name', 'Interval'),
        stats: [int('semitones', 'Semitones'), int('cents', 'Cents'), q('ratio', 'Equal tempered frequency ratio'), text('just', 'Just intonation ratio'), text('inversion', 'Inversion'), text('low', 'Lower note'), text('high', 'Higher note')],
        table: { path: 'table', columns: [{ path: 'semitones', label: 'Semitones', format: 'int' }, { path: 'name', label: 'Interval', format: 'text' }, { path: 'ratio', label: 'Equal tempered ratio', format: 'qty' }, { path: 'just', label: 'Just ratio', format: 'text' }] },
      },
      answer: 'Count the semitones from the lower note to the higher: from C4 to G4 there are 7, a perfect fifth. In equal temperament each semitone multiplies the frequency by 2^(1/12), so a fifth is 2^(7/12) = 1.498 (261.63 Hz to 392.00 Hz), just under the pure 3:2 ratio of 702 cents. Its inversion, G up to C, is a perfect fourth of 5 semitones.',
      method: [
        'Semitones = MIDI number of the higher note - MIDI number of the lower, with C4 = 60; cents = semitones x 100.',
        'Equal tempered ratio = 2^(semitones / 12); frequencies from A4 = 440 Hz (ISO 16). Just ratios: 16:15, 9:8, 6:5, 5:4, 4:3, 45:32, 3:2, 8:5, 5:3, 9:5, 15:8 and 2:1.',
        'Intervals beyond an octave are named as the simple interval plus octaves, and their just ratio is the simple one doubled for each octave: a minor third plus an octave is 6:5 x 2 = 12:5. The inversion of an interval of s semitones has 12 - s.',
      ],
      limits: [
        'Notes are spelled with sharps and flats together, so enharmonic names such as augmented second and minor third are not told apart.',
        'Just ratios are the usual five limit choices; other tunings use other ratios.',
      ],
      examples: [
        { id: 'fifth', title: 'C4 to G4', input: { note1: '0', octave1: 4, note2: '7', octave2: 4 } },
        { id: 'tenth', title: 'A3 to C5', input: { note1: '9', octave1: 3, note2: '0', octave2: 5 } },
      ],
      related: ['musical-note-frequency-calculator', 'fret-calculator', 'guitar-string-tension-calculator'],
    },
  ];
}

export const ART = {
  'erg-calculator': ['Rowing machine power', 'a clay rowing machine with a small monitor showing a split time and a flywheel'],
  'fip-calculator': ['Pitching statistics', 'a clay baseball pitcher on a mound with a small scoreboard of strikeouts and walks'],
  'goals-against-average-calculator': ['A goalie\'s record', 'a clay ice hockey goalie in front of a net with a few pucks and a stopwatch'],
  'golf-handicap-calculator': ['Golf scores becoming a handicap', 'a clay golf scorecard with a pencil, a golf ball on a tee and a small flag'],
  'heptathlon-calculator': ['Seven events, one score', 'a clay hurdle, a shot, a javelin and a running track lane beside a points board'],
  'magic-number-calculator': ['Counting down to a title', 'a clay league standings board with a countdown number and a small pennant'],
  'net-run-rate-calculator': ['Cricket run rates', 'a clay cricket bat and ball beside a scoreboard of runs and overs'],
  'passer-rating-calculator': ['A quarterback\'s passing', 'a clay American football in flight over a small field with yard lines'],
  'fish-weight-calculator': ['Weighing a fish without a scale', 'a clay fish on a measuring board with a soft tape around its middle'],
  'horse-weight-calculator': ['Measuring a horse', 'a clay horse with a measuring tape around its barrel behind the front legs'],
  'hammock-hang-calculator': ['Hanging a hammock', 'a clay hammock slung between two trees with straps at an angle'],
  'helium-balloon-calculator': ['Balloons lifting a weight', 'a bunch of clay balloons on ribbons lifting a small gift box'],
  'party-drink-calculator': ['Drinks for a party', 'clay wine bottles, beer cans and glasses on a party table'],
  'microwave-wattage-calculator': ['Cooking time by oven power', 'a clay microwave oven with a plate inside and a timer display'],
  'fresh-to-dried-herbs-converter': ['Fresh and dried herbs', 'a bunch of clay fresh herbs beside a small jar of dried herbs and measuring spoons'],
  'guitar-string-tension-calculator': ['A tuned guitar string', 'a clay guitar headstock with a string pulled tight over the nut and a tuning peg'],
  'fret-calculator': ['Laying out frets', 'a clay guitar fretboard with frets getting closer together toward the body and a ruler'],
  'music-interval-calculator': ['Two notes and the distance between them', 'a clay piano keyboard with two keys pressed and an arc joining them'],
};
