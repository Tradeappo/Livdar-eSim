// Accuracy overrides for the purchase-flow copy in the supplied V41 artifact.
//
// The eSIM product is retired (PR #58): LIVDAR sells no plans. The V41 visual
// source still says "Buy in three steps", "Shop by destination", "Continue to
// checkout", "Buy eSIM" and promotes an "Under €10" price filter. The artifact
// file stays untouched as the visual source of truth; these strings replace the
// wording at render time (server markup) and in the served runtime (its I18N
// and final-language tables), so the browser does not put the old text back.
//
// en, de and ro are the served markets. The runtime applies the English
// wording to every other switcher language (see lib/v41-source.js). Keys are
// the artifact's own data-i18n and data-final-i18n keys. shopByDestination repeats the artifact's own de/ro
// runtime wording (which makes no purchase claim) so the server markup no longer
// ships the English "Shop by destination" before the runtime runs.

const NOT_SOLD = {
  en: 'No plans are sold and nothing is paid here.',
  de: 'Hier werden keine Tarife verkauft und nichts bezahlt.',
  ro: 'Aici nu se vând planuri și nu se plătește nimic.',
};

export const V41_RETIRED_COPY = {
  en: {
    i18n: {
      navShop: 'Explore',
      footerShop: 'Explore',
      under10: 'Samples under €10',
      shopByDestination: 'Browse by destination',
      buyThree: 'The eSIM archive in three steps',
      step2Title: 'Compare sample plans',
      step3Title: 'Read the coverage notes',
      step3Text: NOT_SOLD.en,
      buyEsim: 'Check availability',
    },
    final: {
      getOnlineMinutes: 'Retired eSIM reference: no plans are sold.',
      quickSecure: NOT_SOLD.en,
    },
    priceOption: 'Samples under €{n}',
  },
  de: {
    i18n: {
      navShop: 'Entdecken',
      footerShop: 'Entdecken',
      under10: 'Beispiele unter €10',
      shopByDestination: 'Nach Reiseziel',
      buyThree: 'Das eSIM-Archiv in drei Schritten',
      step2Title: 'Beispieltarife vergleichen',
      step3Title: 'Hinweise zur Abdeckung lesen',
      step3Text: NOT_SOLD.de,
      buyEsim: 'Verfügbarkeit prüfen',
    },
    final: {
      getOnlineMinutes: 'Archiv des eingestellten eSIM-Angebots: Es werden keine Tarife verkauft.',
      quickSecure: NOT_SOLD.de,
    },
    priceOption: 'Beispiele unter €{n}',
  },
  ro: {
    i18n: {
      navShop: 'Explorează',
      footerShop: 'Explorează',
      under10: 'Exemple sub €10',
      shopByDestination: 'Alege după destinație',
      buyThree: 'Arhiva eSIM în trei pași',
      step2Title: 'Compară planurile de exemplu',
      step3Title: 'Citește notele de acoperire',
      step3Text: NOT_SOLD.ro,
      buyEsim: 'Verifică disponibilitatea',
    },
    final: {
      getOnlineMinutes: 'Arhiva eSIM (serviciu retras): nu se vând planuri.',
      quickSecure: NOT_SOLD.ro,
    },
    priceOption: 'Exemple sub €{n}',
  },
};
