
export const MARKET_STATES = ['active', 'research', 'evaluate', 'excluded'];

export const MARKETS = {
  'en-US': {
    language: 'en', region: 'US', hreflang: 'en-US', name: 'English (United States)',
    state: 'active', primary: true,
  },
  'en-GB': {
    language: 'en', region: 'GB', hreflang: 'en-GB', name: 'English (United Kingdom)',
    state: 'active', primary: true,
  },
  'de-DE': {
    language: 'de', region: 'DE', hreflang: 'de-DE', name: 'German (Germany)',
    state: 'active', primary: true,
  },
  'ja-JP': {
    language: 'ja', region: 'JP', hreflang: 'ja-JP', name: 'Japanese (Japan)',
    state: 'research', primary: true,
  },
  'zh-Hant-TW': {
    language: 'zh-Hant', region: 'TW', hreflang: 'zh-Hant-TW', name: 'Chinese, traditional (Taiwan)',
    state: 'research', primary: true,
  },
  'it-IT': {
    language: 'it', region: 'IT', hreflang: 'it-IT', name: 'Italian (Italy)',
    state: 'research', primary: true,
  },
  'es-ES': {
    language: 'es', region: 'ES', hreflang: 'es-ES', name: 'Spanish (Spain)',
    state: 'research', primary: true,
  },
  'fr-FR': {
    language: 'fr', region: 'FR', hreflang: 'fr-FR', name: 'French (France)',
    state: 'research', primary: true,
  },
  'nl-NL': {
    language: 'nl', region: 'NL', hreflang: 'nl-NL', name: 'Dutch (Netherlands)',
    state: 'research', primary: true,
  },
  'pl-PL': {
    language: 'pl', region: 'PL', hreflang: 'pl-PL', name: 'Polish (Poland)',
    state: 'research', primary: true,
  },
  'pt-BR': {
    language: 'pt', region: 'BR', hreflang: 'pt-BR', name: 'Portuguese (Brazil)',
    state: 'research', primary: true,
  },
  'ko-KR': {
    language: 'ko', region: 'KR', hreflang: 'ko-KR', name: 'Korean (South Korea)',
    state: 'evaluate',
  },
  'tr-TR': {
    language: 'tr', region: 'TR', hreflang: 'tr-TR', name: 'Turkish (Turkey)',
    state: 'evaluate',
  },
  'id-ID': {
    language: 'id', region: 'ID', hreflang: 'id-ID', name: 'Indonesian (Indonesia)',
    state: 'evaluate',
  },
  'ru-RU': {
    language: 'ru', region: 'RU', hreflang: 'ru-RU', name: 'Russian (Russia)',
    state: 'evaluate',
  },
  'ar-AE': {
    language: 'ar', region: 'AE', hreflang: 'ar-AE', name: 'Arabic (United Arab Emirates)',
    state: 'evaluate',
  },
  'ar-SA': {
    language: 'ar', region: 'SA', hreflang: 'ar-SA', name: 'Arabic (Saudi Arabia)',
    state: 'evaluate',
  },
  'ro-RO': {
    language: 'ro', region: 'RO', hreflang: 'ro-RO', name: 'Romanian (Romania)',
    state: 'excluded',
    reason: 'Romanian is out of the Atlas programme by instruction. The existing Romanian eSIM pages are untouched; no Atlas candidate is enumerated for it.',
  },
};

export const marketIds = () => Object.keys(MARKETS);
export const marketsInState = (...states) => marketIds().filter((m) => states.includes(MARKETS[m].state));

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

export function activeLanguages() {
  const seen = [];
  for (const m of publishableMarkets()) {
    const l = MARKETS[m].language;
    if (!seen.includes(l)) seen.push(l);
  }
  return seen;
}

export function ownerMarket(language) {
  return enumerableMarkets().find((m) => MARKETS[m].language === language) || null;
}

export function assertMarket(id) {
  if (!MARKETS[id]) throw new Error('unknown market: ' + id);
  if (MARKETS[id].state === 'excluded') throw new Error('market is excluded from Atlas: ' + id);
  return MARKETS[id];
}
