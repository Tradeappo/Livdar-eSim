// Tool families: definitions and illustration briefs. Only the integrator
// edits this list; each family owns its folder (see README.md).
import * as money_borrow from './money_borrow/tools.js';
import * as money_plan from './money_plan/tools.js';
import * as home_materials from './home_materials/tools.js';
import * as home_volume from './home_volume/tools.js';
import * as auto from './auto/tools.js';
import * as data from './data/tools.js';
import * as school from './school/tools.js';
import * as dates from './dates/tools.js';
import * as money_more from './money_more/tools.js';
import * as travel_time from './travel_time/tools.js';
import * as home_outdoor from './home_outdoor/tools.js';
import * as home_frame from './home_frame/tools.js';
import * as life from './life/tools.js';
import * as savings from './savings/tools.js';
import * as maths from './maths/tools.js';
import * as geomstats from './geomstats/tools.js';
import * as science from './science/tools.js';
import * as numbers from './numbers/tools.js';
import * as health from './health/tools.js';
import * as datafacts from './datafacts/tools.js';
import * as algebra from './algebra/tools.js';
import * as numberwork from './numberwork/tools.js';
import * as shapes from './shapes/tools.js';
import * as physics from './physics/tools.js';
import * as extras from './extras/tools.js';
import * as natfin from './natfin/tools.js';
import * as random from './random/tools.js';
import * as codes from './codes/tools.js';
import * as appliedcalc from './appliedcalc/tools.js';
import * as mathplus from './mathplus/tools.js';
import * as statistics from './statistics/tools.js';
import * as mechanics from './mechanics/tools.js';
import * as waves from './waves/tools.js';
import * as chemgeo from './chemgeo/tools.js';
import * as mathfn from './mathfn/tools.js';
import * as mathseq from './mathseq/tools.js';
import * as bizcalc from './bizcalc/tools.js';
import * as buildphys from './buildphys/tools.js';
import * as regamericas from './regamericas/tools.js';
import * as regeurope from './regeurope/tools.js';
import * as numutil from './numutil/tools.js';
import * as reglabour from './reglabour/tools.js';

const FAMILIES = [money_borrow, money_plan, home_materials, home_volume, auto, data, school, dates, money_more, travel_time, home_outdoor, home_frame, life, savings, maths, geomstats, science, numbers, health, datafacts, algebra, numberwork, shapes, physics, extras, natfin, random, codes, appliedcalc, mathplus, statistics, mechanics, waves, chemgeo, mathfn, mathseq, bizcalc, buildphys, regamericas, regeurope, numutil, reglabour];

export const familyTools = (currency) => FAMILIES.flatMap((m) => m.TOOLS(currency));
export const FAMILY_ART = Object.assign({}, ...FAMILIES.map((m) => m.ART || {}));
