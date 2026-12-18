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

const FAMILIES = [money_borrow, money_plan, home_materials, home_volume, auto, data, school, dates];

export const familyTools = (currency) => FAMILIES.flatMap((m) => m.TOOLS(currency));
export const FAMILY_ART = Object.assign({}, ...FAMILIES.map((m) => m.ART || {}));
