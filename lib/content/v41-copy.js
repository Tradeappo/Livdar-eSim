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
// notAvailable / notifyText / notifyMe are the plan modal: it used to say the
// plan "isn't available for purchase yet" and that visitors would hear "when it
// can be purchased", a launch promise for a retired product.

import { ui } from './ui.js';

// The V41 artifact's own footer (rendered by the locale home pages and the eSIM hubs, see
// lib/v41-source.js depromoteV41Footer) now carries the same quiet legacy link as the site
// footer, under the key footerLegacyEsim below. Its label is taken from ui() rather than
// written again here, so the two footers cannot drift apart. The V41 runtime rewrites every
// data-i18n element from its I18N table, so the key has to be in this table or the link
// would be rewritten back on load; the runtime patch gives every switcher language the
// English label and de / ro their own.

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
      footerLegacyEsim: ui('en').legacyEsim,
      under10: 'Samples under €10',
      shopByDestination: 'Browse by destination',
      buyThree: 'The eSIM archive in three steps',
      step2Title: 'Compare sample plans',
      step3Title: 'Read the coverage notes',
      step3Text: NOT_SOLD.en,
      buyEsim: 'Check availability',
      notAvailable: 'eSIM plans are not sold.',
      notifyText: 'The eSIM offer is retired: no plans are sold and nothing is paid here. The plans shown are illustrative samples.',
      notifyMe: 'Note my destination',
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
      footerLegacyEsim: ui('de').legacyEsim,
      under10: 'Beispiele unter €10',
      shopByDestination: 'Nach Reiseziel',
      buyThree: 'Das eSIM-Archiv in drei Schritten',
      step2Title: 'Beispieltarife vergleichen',
      step3Title: 'Hinweise zur Abdeckung lesen',
      step3Text: NOT_SOLD.de,
      buyEsim: 'Verfügbarkeit prüfen',
      notAvailable: 'eSIM-Tarife werden nicht verkauft.',
      notifyText: 'Das eSIM-Angebot ist eingestellt: Hier werden keine Tarife verkauft und nichts bezahlt. Die gezeigten Tarife sind Beispiele.',
      notifyMe: 'Reiseziel vermerken',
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
      footerLegacyEsim: ui('ro').legacyEsim,
      under10: 'Exemple sub €10',
      shopByDestination: 'Alege după destinație',
      buyThree: 'Arhiva eSIM în trei pași',
      step2Title: 'Compară planurile de exemplu',
      step3Title: 'Citește notele de acoperire',
      step3Text: NOT_SOLD.ro,
      buyEsim: 'Verifică disponibilitatea',
      notAvailable: 'Planurile eSIM nu se vând.',
      notifyText: 'Oferta eSIM a fost retrasă: aici nu se vând planuri și nu se plătește nimic. Planurile afișate sunt exemple.',
      notifyMe: 'Notează destinația',
    },
    final: {
      getOnlineMinutes: 'Arhiva eSIM (serviciu retras): nu se vând planuri.',
      quickSecure: NOT_SOLD.ro,
    },
    priceOption: 'Exemple sub €{n}',
  },
};

// The sample cards on the home pages. They are illustrations: no provider, no price, no
// counter and no ranking. Every card and its detail drawer carry `sampleLabel`, and
// `samplesIntro` stands above the first card. The other keys are the artifact's own and
// replace wording that ranks plans or points at a price. The served runtime reads the same
// table (English for the switcher languages without their own text). lib/v41-source.js
// applySampleCopy puts it in the server markup.
export const V41_SAMPLE_COPY = {
  en: {
    i18n: {
      sampleLabel: 'Sample, not an offer',
      samplesIntro: 'These cards are samples from the retired eSIM reference. Nothing is sold here.',
      popular: 'All',
      step2Text: 'See data, validity and network at a glance.',
    },
    final: {
      sortPopular: 'Default order',
      filtersSub: 'Narrow the samples by region, data, duration and network.',
      seeDataDuration: 'See data and duration.',
    },
  },
  de: {
    i18n: {
      sampleLabel: 'Beispiel, kein Angebot',
      samplesIntro: 'Diese Karten sind Beispiele aus dem eingestellten eSIM-Archiv. Hier wird nichts verkauft.',
      popular: 'Alle',
      step2Text: 'Daten, Laufzeit und Netz auf einen Blick.',
    },
    final: {
      sortPopular: 'Standardreihenfolge',
      filtersSub: 'Beispiele nach Region, Daten, Laufzeit und Netz eingrenzen.',
      seeDataDuration: 'Daten und Laufzeit ansehen.',
    },
  },
  ro: {
    i18n: {
      sampleLabel: 'Exemplu, nu o ofertă',
      samplesIntro: 'Aceste carduri sunt exemple din arhiva eSIM retrasă. Aici nu se vinde nimic.',
      popular: 'Toate',
      step2Text: 'Vezi datele, valabilitatea și rețeaua dintr-o privire.',
    },
    final: {
      sortPopular: 'Ordine implicită',
      filtersSub: 'Restrânge exemplele după regiune, date, durată și rețea.',
      seeDataDuration: 'Vezi datele și durata.',
    },
  },
};

// eSIM hub only (/en/esim/, /de/esim/, /ro/esim/). The hubs render the same V41
// marketplace as the home page, so they still read like a plan shop: a "23 plans
// shown" counter, "Search or browse plans instantly", 5G / unlimited plan
// filters and a step that tells visitors to compare plans and prices. On the
// hubs that wording is replaced and the element's runtime key is dropped, so the
// V41 runtime cannot write the plan wording back; the home page is unchanged.
// The text is written per market, so /de/ and /ro/ no longer ship it in English.
// `keyed` maps the artifact's data-i18n / data-final-i18n keys to the hub text;
// `fiveGHint` replaces the unkeyed "Choose faster plans when possible." hint of
// the advisor's 5G switch (two copies). `estimateTitle` titles the data
// advisor's result (the runtime's "Recommended plan"), `recommend` / `dataLabel`
// relabel its button and the trip card's "eSIM data" field, and `tripStats`
// labels the trip card's stat row, whose data badge said "eSIM" (A-JK1). The
// filter sheet is not rendered on the hub (A-JK2), so it has no hub text.
export const V41_RETIRED_HUB_COPY = {
  en: {
    keyed: {
      'data-i18n': {
        step1Text: 'Find your country or region.',
        step2Title: 'Open the destination page',
        step2Text: 'Networks, calling code and practical notes per country.',
        compare: 'Open',
        regionMultiCountryPlans: 'Several countries',
        recommend: 'Estimate',
        dataLabel: 'Mobile data',
      },
      'data-final-i18n': {
        seeDataDuration: 'Networks and practical notes per country.',
        chooseRightPlan: 'Estimate how much mobile data a trip may use.',
      },
    },
    fiveGHint: 'Assume 5G where the network offers it.',
    estimateTitle: 'Estimated mobile data',
    tripStats: { days: 'days', budget: 'budget', data: 'mobile data' },
  },
  de: {
    keyed: {
      'data-i18n': {
        step1Text: 'Finde dein Land oder deine Region.',
        step2Title: 'Seite des Reiseziels öffnen',
        step2Text: 'Netze, Vorwahl und praktische Hinweise pro Land.',
        compare: 'Öffnen',
        regionMultiCountryPlans: 'Mehrere Länder',
        recommend: 'Schätzen',
        dataLabel: 'Mobile Daten',
      },
      'data-final-i18n': {
        seeDataDuration: 'Netze und praktische Hinweise pro Land.',
        chooseRightPlan: 'Schätze, wie viel mobiles Datenvolumen eine Reise braucht.',
      },
    },
    fiveGHint: 'Mit 5G rechnen, wo das Netz es anbietet.',
    estimateTitle: 'Geschätztes mobiles Datenvolumen',
    tripStats: { days: 'Tage', budget: 'Budget', data: 'mobile Daten' },
  },
  ro: {
    keyed: {
      'data-i18n': {
        step1Text: 'Găsește țara sau regiunea ta.',
        step2Title: 'Deschide pagina destinației',
        step2Text: 'Rețele, prefix telefonic și note practice pentru fiecare țară.',
        compare: 'Deschide',
        regionMultiCountryPlans: 'Mai multe țări',
        recommend: 'Estimează',
        dataLabel: 'Date mobile',
      },
      'data-final-i18n': {
        seeDataDuration: 'Rețele și note practice pentru fiecare țară.',
        chooseRightPlan: 'Estimează câte date mobile poate folosi o călătorie.',
      },
    },
    fiveGHint: 'Ia în calcul 5G acolo unde rețeaua îl oferă.',
    estimateTitle: 'Volum estimat de date mobile',
    tripStats: { days: 'zile', budget: 'buget', data: 'date mobile' },
  },
};
