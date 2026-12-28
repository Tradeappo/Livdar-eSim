// Tool families: engine functions by engine group. Only the integrator edits
// this list; each family owns its folder (see README.md).
import * as money_borrow from './money_borrow/engines.js';
import * as money_plan from './money_plan/engines.js';
import * as home_materials from './home_materials/engines.js';
import * as home_volume from './home_volume/engines.js';
import * as auto from './auto/engines.js';
import * as data from './data/engines.js';
import * as school from './school/engines.js';
import * as dates from './dates/engines.js';
import * as money_more from './money_more/engines.js';
import * as travel_time from './travel_time/engines.js';
import * as home_outdoor from './home_outdoor/engines.js';
import * as home_frame from './home_frame/engines.js';
import * as life from './life/engines.js';
import * as savings from './savings/engines.js';
import * as maths from './maths/engines.js';
import * as geomstats from './geomstats/engines.js';
import * as science from './science/engines.js';
import * as numbers from './numbers/engines.js';
import * as health from './health/engines.js';
import * as datafacts from './datafacts/engines.js';
import * as algebra from './algebra/engines.js';
import * as numberwork from './numberwork/engines.js';
import * as shapes from './shapes/engines.js';
import * as physics from './physics/engines.js';
import * as extras from './extras/engines.js';
import * as natfin from './natfin/engines.js';
import * as random from './random/engines.js';
import * as codes from './codes/engines.js';
import * as appliedcalc from './appliedcalc/engines.js';
import * as mathplus from './mathplus/engines.js';
import * as statistics from './statistics/engines.js';
import * as mechanics from './mechanics/engines.js';
import * as waves from './waves/engines.js';
import * as chemgeo from './chemgeo/engines.js';
import * as mathfn from './mathfn/engines.js';
import * as mathseq from './mathseq/engines.js';
import * as bizcalc from './bizcalc/engines.js';
import * as buildphys from './buildphys/engines.js';
import * as regamericas from './regamericas/engines.js';
import * as regeurope from './regeurope/engines.js';
import * as numutil from './numutil/engines.js';
import * as reglabour from './reglabour/engines.js';
import * as regrules from './regrules/engines.js';
import * as homeenergy from './homeenergy/engines.js';
import * as sportsize from './sportsize/engines.js';
import * as textmath from './textmath/engines.js';
import * as j1invest from './j1invest/engines.js';
import * as j1credit from './j1credit/engines.js';
import * as j1biz from './j1biz/engines.js';
import * as j2sci from './j2sci/engines.js';
import * as j2build from './j2build/engines.js';
import * as j2money from './j2money/engines.js';
import * as j3home from './j3home/engines.js';
import * as j3tech from './j3tech/engines.js';
import * as j3leisure from './j3leisure/engines.js';
import * as j4home from './j4home/engines.js';
import * as j4tech from './j4tech/engines.js';
import * as j4eng from './j4eng/engines.js';
import * as opendata from './opendata/engines.js';
import * as k2home from './k2home/engines.js';
import * as k2sci from './k2sci/engines.js';
import * as k2tech from './k2tech/engines.js';
import * as k1money from './k1money/engines.js';
import * as k1biz from './k1biz/engines.js';
import * as k1home from './k1home/engines.js';
import * as l1work from './l1work/engines.js';
import * as m1abroad from './m1abroad/engines.js';

const FAMILIES = [money_borrow, money_plan, home_materials, home_volume, auto, data, school, dates, money_more, travel_time, home_outdoor, home_frame, life, savings, maths, geomstats, science, numbers, health, datafacts, algebra, numberwork, shapes, physics, extras, natfin, random, codes, appliedcalc, mathplus, statistics, mechanics, waves, chemgeo, mathfn, mathseq, bizcalc, buildphys, regamericas, regeurope, numutil, reglabour, regrules, homeenergy, sportsize, textmath, j1invest, j1credit, j1biz, j2sci, j2build, j2money, j3home, j3tech, j3leisure, j4home, j4tech, j4eng, opendata, k2home, k2sci, k2tech, k1money, k1biz, k1home, l1work, m1abroad];

export const FAMILY_ENGINES = {};
for (const m of FAMILIES) {
  for (const [group, fns] of Object.entries(m.ENGINES || {})) {
    FAMILY_ENGINES[group] = FAMILY_ENGINES[group] || {};
    for (const [name, fn] of Object.entries(fns)) {
      if (FAMILY_ENGINES[group][name]) throw new Error(`duplicate family engine function ${group}.${name}`);
      FAMILY_ENGINES[group][name] = fn;
    }
  }
}
