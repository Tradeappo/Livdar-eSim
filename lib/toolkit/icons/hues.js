// Topic colours of the Toolkit's tool icons. A tool takes the colour of its topic: the
// category for travel, work, relocation, transport and finance, and for the everyday
// tools the kind of tool its family holds. finance is the LIVDAR green.
export const HUES = {
  finance: { from: '#22C55E', to: '#0E7A4F' },
  travel: { from: '#38BDF8', to: '#0369A1' },
  work: { from: '#818CF8', to: '#4338CA' },
  relocation: { from: '#2DD4BF', to: '#0F766E' },
  transport: { from: '#FB923C', to: '#C2410C' },
  time: { from: '#E879F9', to: '#86198F' },
  math: { from: '#A78BFA', to: '#5B21B6' },
  science: { from: '#22D3EE', to: '#0E7490' },
  build: { from: '#FBBF24', to: '#B45309' },
  tech: { from: '#94A3B8', to: '#1E293B' },
  health: { from: '#FB7185', to: '#BE123C' },
  leisure: { from: '#F472B6', to: '#BE185D' },
  units: { from: '#60A5FA', to: '#1E3A8A' },
};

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

export function iconHue(tool) {
  if (!tool) return 'finance';
  if (FAMILY[tool.family] === 'time' || FAMILY[tool.family] === 'units') return FAMILY[tool.family];
  if (tool.category !== 'everyday' && HUES[tool.category]) return tool.category;
  return FAMILY[tool.family] || (tool.category === 'everyday' ? 'leisure' : 'finance');
}
