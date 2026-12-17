// Markets.
//
// A market is a search market, not a translation target. Each one carries its
// own keyword research, its own destinations, its own intents and its own
// competitors, and it is activated only when measured demand and usable
// sources exist for the families it would carry. Two markets that share a
// language are still separate markets: en-US and en-GB are measured apart,
// and they share a page only where the intent and the useful answer are the
// same, which is a decision the uniqueness rule makes, not a default.
//
// Romanian is deliberately absent. The existing Romanian eSIM pages stay
// exactly as they are; the Atlas programme does not extend into Romanian, so
// no Romanian candidate is ever enumerated.

export const MARKET_STATES = ['active', 'research', 'evaluate', 'excluded'];

// `language` is the hreflang language subtag used in URLs and markup.
// `region` is the search country the demand is measured in.
// `evidence` points at the file that justifies the state. Nothing here is a
// guess: a market moves to `active` only when a measurement file says so.
//
// `atlasCluster` is a second, narrower measurement taken on 2026-09-23. Every
// market was run against the same seed, numbeo.com, so `commonKeywordsTop` is
// comparable between them: it is the largest number of keywords any competitor
// shares with that seed in that country, which stands in for how developed the
// cost of living and relocation cluster is there. The spread is wide and is
// the reason it is recorded: N in fr-FR and N in en-GB against N in
// ja-JP and 10 in zh-Hant-TW.
//
// `surfaceDemand`, added a day later, is the correction to it, and the
// correction matters more than the original measurement.
//
// A market does not have demand. A market has demand for a surface. Asked
// about Areas, Pulse and Stay in their own languages about their own capital
// cities, all four of the markets `atlasCluster` called thin turned out to
// have real demand: share houses in Tokyo is N a month and events in
// Tokyo today is N at difficulty N; events today in Warsaw is N and
// rooms to rent there N at difficulty N; the Amsterdam weekend hub is
// N; restaurant recommendations in Taipei is N at difficulty N. Japan
// and Taiwan are Areas and Stay markets that are not cost of living markets,
// and judging them on a cost of living seed answered a question nobody had
// asked.
//
// Nothing in the code had to change for this, which is worth saying plainly:
// the market gate is already per family, so the high and medium priority
// families are already enumerated in every researched market. What was wrong
// was the conclusion written next to the data, and a wrong conclusion in a
// file people read is its own kind of bug.
//
// `atlasCluster` therefore stays exactly as it was measured, and it means
// what it always meant and nothing more: how developed the cost of living
// cluster is. It does not change any market state on its own, and it must not
// be read as proof that a market is empty. The seed is one English language site, so a
// low figure can mean the cluster is served by sites that seed does not
// resemble, in a language it does not publish in. What it does mean is that
// ja-JP, zh-Hant-TW, pl-PL and nl-NL have not yet been shown to have demand
// for the cost of living families, and enumerating those there on the
// strength of the eSIM research alone would be an assumption rather than a
// measurement.
//
// That paragraph said "for these families" until 2026-09-24 and was read, by
// the person who wrote it, as being about the markets. It was not. All four
// of those markets carry real Areas, Pulse and Stay demand, which the probe
// the next day measured. The sentence is narrowed here rather than deleted,
// because the mistake is more instructive than the correction.
export const MARKETS = {
  'en-US': {
    language: 'en', region: 'US', hreflang: 'en-US', name: 'English (United States)',
    state: 'active', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'en-us', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'en-GB': {
    language: 'en', region: 'GB', hreflang: 'en-GB', name: 'English (United Kingdom)',
    state: 'active', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'en-gb', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-by-market-2026-09-24.json', note: 'coworking carries N cost per click, the highest measured anywhere', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'de-DE': {
    language: 'de', region: 'DE', hreflang: 'de-DE', name: 'German (Germany)',
    state: 'active', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'de-de', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'ja-JP': {
    language: 'ja', region: 'JP', hreflang: 'ja-JP', name: 'Japanese (Japan)',
    state: 'research', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'ja-jp', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-by-market-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    nativeProbe: { file: 'data/atlas/probes/ahrefs-thin-markets-2026-09-23.json', found: 'demand, on a different intent', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'zh-Hant-TW': {
    language: 'zh-Hant', region: 'TW', hreflang: 'zh-Hant-TW', name: 'Chinese, traditional (Taiwan)',
    state: 'research', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'zh-Hant-tw', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-by-market-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    nativeProbe: { file: 'data/atlas/probes/ahrefs-thin-markets-2026-09-23.json', found: 'nothing', head: 'five of ten phrasings returned no row, the rest almost nothing (figures in seo-data)' },
  },
  'it-IT': {
    language: 'it', region: 'IT', hreflang: 'it-IT', name: 'Italian (Italy)',
    state: 'research', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'it-it', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-by-market-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'es-ES': {
    language: 'es', region: 'ES', hreflang: 'es-ES', name: 'Spanish (Spain)',
    state: 'research', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'es-es', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'fr-FR': {
    language: 'fr', region: 'FR', hreflang: 'fr-FR', name: 'French (France)',
    state: 'research', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'fr-fr', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-by-market-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'nl-NL': {
    language: 'nl', region: 'NL', hreflang: 'nl-NL', name: 'Dutch (Netherlands)',
    state: 'research', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'nl-nl', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-by-market-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    nativeProbe: { file: 'data/atlas/probes/ahrefs-thin-markets-2026-09-23.json', found: 'demand, country bound', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'pl-PL': {
    language: 'pl', region: 'PL', hreflang: 'pl-PL', name: 'Polish (Poland)',
    state: 'research', primary: true,
    evidence: { file: 'data/keyword-research.json', market: 'pl-pl', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-by-market-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    nativeProbe: { file: 'data/atlas/probes/ahrefs-thin-markets-2026-09-23.json', found: 'demand, country bound', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'pt-BR': {
    language: 'pt', region: 'BR', hreflang: 'pt-BR', name: 'Portuguese (Brazil)',
    state: 'research', primary: true,
    evidence: { file: 'data/keyword-expansion-markets.json', market: 'pt-br', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    atlasCluster: { file: 'data/atlas/competitors/markets-2026-09-23.json', seed: 'numbeo.com', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    surfaceDemand: { file: 'data/atlas/probes/surfaces-by-market-2026-09-24.json', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    note: 'Measured with the local vocabulary, including chip and chip internacional, not with translated English terms.',
  },
  'ko-KR': {
    language: 'ko', region: 'KR', hreflang: 'ko-KR', name: 'Korean (South Korea)',
    state: 'evaluate',
    evidence: { file: 'data/keyword-research.json', market: 'ko-kr', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'tr-TR': {
    language: 'tr', region: 'TR', hreflang: 'tr-TR', name: 'Turkish (Turkey)',
    state: 'evaluate',
    evidence: { file: 'data/keyword-research.json', market: 'tr-tr', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'id-ID': {
    language: 'id', region: 'ID', hreflang: 'id-ID', name: 'Indonesian (Indonesia)',
    state: 'evaluate',
    evidence: { file: 'data/keyword-research.json', market: 'id-id', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'ru-RU': {
    language: 'ru', region: 'RU', hreflang: 'ru-RU', name: 'Russian (Russia)',
    state: 'evaluate',
    evidence: { file: 'data/keyword-research.json', market: 'ru-ru', verdict: 'build', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'ar-AE': {
    language: 'ar', region: 'AE', hreflang: 'ar-AE', name: 'Arabic (United Arab Emirates)',
    state: 'evaluate',
    evidence: { file: 'data/keyword-research.json', market: 'ar-ae', verdict: 'skip', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
    note: 'The connectivity sweep found almost no volume. It is kept for evaluation because the verticals outside connectivity were never measured here.',
  },
  'ar-SA': {
    language: 'ar', region: 'SA', hreflang: 'ar-SA', name: 'Arabic (Saudi Arabia)',
    state: 'evaluate',
    evidence: { file: 'data/keyword-research.json', market: 'ar-sa', verdict: 'skip', withheld: 'figures withheld: commercial research, see seo-data data-research/atlas-raw/code-originals-2026-12-17' },
  },
  'ro-RO': {
    language: 'ro', region: 'RO', hreflang: 'ro-RO', name: 'Romanian (Romania)',
    state: 'excluded',
    reason: 'Romanian is out of the Atlas programme by instruction. The existing Romanian eSIM pages are untouched; no Atlas candidate is enumerated for it.',
  },
};

export const marketIds = () => Object.keys(MARKETS);
export const marketsInState = (...states) => marketIds().filter((m) => states.includes(MARKETS[m].state));

// Markets that may carry candidates. `excluded` never does. `evaluate` is not
// enumerated until its research pass promotes it to `research`.
export const enumerableMarkets = () => marketsInState('active', 'research');
export const publishableMarkets = () => marketsInState('active');

// Languages present in the enumerable set, in a stable order. Families whose
// content varies only by language collapse to one page per language.
export function enumerableLanguages() {
  const seen = [];
  for (const m of enumerableMarkets()) {
    const l = MARKETS[m].language;
    if (!seen.includes(l)) seen.push(l);
  }
  return seen;
}

// Languages of the markets that are already active. A low priority family is
// enumerated only here, and earns further languages by producing measured
// demand rather than by being cheap to generate.
export function activeLanguages() {
  const seen = [];
  for (const m of publishableMarkets()) {
    const l = MARKETS[m].language;
    if (!seen.includes(l)) seen.push(l);
  }
  return seen;
}

// The market that owns a language page: the first enumerable market with that
// language, which is also the market whose measurement decides it.
export function ownerMarket(language) {
  return enumerableMarkets().find((m) => MARKETS[m].language === language) || null;
}

export function assertMarket(id) {
  if (!MARKETS[id]) throw new Error('unknown market: ' + id);
  if (MARKETS[id].state === 'excluded') throw new Error('market is excluded from Atlas: ' + id);
  return MARKETS[id];
}
