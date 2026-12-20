// Topic of a tool, for the hub's "More tools" sections: the category for travel,
// work, relocation, transport and finance, and for the everyday tools the kind of
// tool its family holds. Time and unit converters are topics of their own.
export const TOPICS = ['travel', 'relocation', 'transport', 'work', 'time', 'finance', 'build', 'leisure', 'health', 'units', 'math', 'science', 'tech'];
const CATEGORY_TOPICS = new Set(['travel', 'work', 'relocation', 'transport', 'finance']);

const FAMILY = {
  time: 'time',
  units: 'units',
  // everyday families by kind
  algebra: 'math', maths: 'math', mathplus: 'math', mathfn: 'math', mathseq: 'math', math: 'math',
  numberwork: 'math', numutil: 'math', numbers: 'tech', geomstats: 'math', shapes: 'math',
  statistics: 'math', textmath: 'math', chemgeo: 'science',
  science: 'science', physics: 'science', mechanics: 'science', waves: 'science',
  appliedcalc: 'science', k2sci: 'science', j2sci: 'science',
  buildphys: 'build', home: 'build', home_volume: 'build', j2build: 'build', j3home: 'build',
  j4home: 'build', k2home: 'build', k1home: 'build',
  codes: 'tech', j3tech: 'tech', j4tech: 'tech', k2tech: 'tech', j4eng: 'tech', data: 'tech',
  health: 'health', pets: 'health', sportsize: 'health',
  j3leisure: 'leisure', kitchen: 'leisure', shopping: 'leisure', random: 'leisure',
  life: 'leisure', extras: 'leisure', education: 'work', auto: 'transport',
  'open-data': 'travel', outdoors: 'travel', bizcalc: 'finance', j2money: 'finance',
};

export function toolTopic(tool) {
  if (!tool) return 'finance';
  if (FAMILY[tool.family] === 'time' || FAMILY[tool.family] === 'units') return FAMILY[tool.family];
  if (tool.category !== 'everyday' && CATEGORY_TOPICS.has(tool.category)) return tool.category;
  return FAMILY[tool.family] || (tool.category === 'everyday' ? 'leisure' : 'finance');
}
