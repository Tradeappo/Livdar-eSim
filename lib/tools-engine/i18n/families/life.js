// Localized pages of life tools (a cat's age, jeans sizes), only for tools
// with measured local demand (seo-data). Keyed by language, then by English
// slug, in the same shape as the tools of de.js, fr.js and the other packs.
// The jeans page keeps the one brand chart of the English page (HUGO BOSS);
// sources keep their official titles.

const CAT_STAGES_DE = { kitten: 'Kitten', youngAdult: 'Junge erwachsene Katze', matureAdult: 'Reife erwachsene Katze', senior: 'Seniorkatze' };

export const LIFE_L10N = {
  de: {
    'cat-age-calculator': {
      slug: 'katzenjahre-rechner', name: 'Katzenjahre-Rechner', line: 'Katzenjahre in Menschenjahre, mit der Lebensphase',
      title: 'Katzenjahre in Menschenjahre umrechnen: Katzenalter-Rechner | LIVDAR',
      description: 'Rechnen Sie das Alter Ihrer Katze in Menschenjahre um: 10 mit sechs Monaten, 15 mit einem Jahr, 24 mit zwei, dann 4 pro Jahr, mit der Lebensphase bis Senior.',
      h1: 'Katzenjahre in Menschenjahre umrechnen',
      intro: 'Geben Sie das Alter Ihrer Katze in Jahren und Monaten ein.',
      labels: { years: 'Jahre', months: 'Monate' },
      out: { human: 'Menschenjahre', stage: 'Lebensphase', nextBirthday: 'Menschenjahre am nächsten Geburtstag' },
      cols: { age: 'Katzenalter (Jahre)', human: 'Menschenjahre', stage: 'Lebensphase' },
      terms: CAT_STAGES_DE,
      answer: 'Katzen werden schnell erwachsen: Ein 6 Monate altes Kitten ist etwa 10 Menschenjahre alt, eine 1 Jahr alte Katze etwa 15 und eine 2 Jahre alte etwa 24. Danach kommen pro Katzenjahr etwa 4 Menschenjahre hinzu. Eine 5 Jahre alte Katze ist also etwa 36 Menschenjahre alt, nicht 35, wie die alte Regel „mal 7“ sagt, und eine Katze von 3 Jahren und 6 Monaten etwa 30.',
      method: [
        'Erste zwei Lebensjahre, Tabelle von International Cat Care (Katzenalter: Menschenjahre): 1 Monat: 1, 2 Monate: 2, 3 Monate: 4, 4 Monate: 6, 5 Monate: 8, 6 Monate: 10, 7 Monate: 12, 12 Monate: 15, 18 Monate: 21, 24 Monate: 24.',
        'Zwischen zwei Punkten der Tabelle werden die Menschenjahre linear interpoliert (9 Monate sind 12 + 3 x 2 / 5 = 13,2).',
        'Ab zwei Jahren: Menschenjahre = 24 + 4 x (Alter in Jahren - 2), mit den Monaten als Bruchteil des Jahres (6 Monate = 0,5).',
        'Lebensphasen nach den AAHA/AAFP Feline Life Stage Guidelines von 2021, nach vollendeten Jahren: Kitten unter 1 Jahr, junge erwachsene Katze 1 bis 6 Jahre, reife erwachsene Katze 7 bis 10 Jahre, Seniorkatze über 10 Jahre (ab 11).',
      ],
      limits: [
        'Eine verbreitete Faustregel, veröffentlicht von International Cat Care, keine tierärztliche Einschätzung: Rasse, Gesundheit, Gewicht und Wohnungs- oder Freigängerhaltung verändern, wie eine Katze altert.',
        'Die Leitlinien sagen selbst, dass ihre Altersgruppen keine festen Grenzen sind. International Cat Care nutzt stattdessen sechs Phasen (Kitten, Junior, Adult, Mature, Senior, Super Senior), daher heißen die Lebensphasen je nach Quelle anders.',
      ],
      examples: { five: 'Katze, 5 Jahre', kitten: 'Kitten, 6 Monate (10 Menschenjahre)', senior: 'Katze, 14 Jahre 3 Monate' },
    },
    'jeans-size-converter': {
      slug: 'jeansgroessen-umrechnen', name: 'Jeansgrößen umrechnen', line: 'Jeansgrößen W/L in EU-, UK-, französische und italienische Größen',
      title: 'Jeansgröße umrechnen: W/L in EU, UK, US (nach einer Markentabelle) | LIVDAR',
      description: 'Rechnen Sie die Jeansgröße in W und L in EU-, UK-, US-, französische, italienische und Buchstabengrößen um, nach einer Markentabelle, mit Weite und Länge in cm.',
      h1: 'Jeansgröße umrechnen',
      intro: 'Die Größen folgen einer veröffentlichten Markentabelle (HUGO BOSS; bei Herren die Passformserie, in der Ihre W und L stehen); andere Marken können um eine Größe oder mehr abweichen, prüfen Sie daher die Tabelle der Marke, die Sie kaufen. Wählen Sie Damen- oder Herrenjeans und geben Sie die Zahlen für W (Weite) und L (Länge) vom Etikett ein.',
      labels: { gender: 'Jeans für', waist: 'Weite (W)', length: 'Länge (L)' },
      options: { gender: { women: 'Damen', men: 'Herren' } },
      suffixes: { waist: 'Zoll', length: 'Zoll' },
      hints: { waist: 'Die Tabelle reicht von W24 bis W35 für Damen und von W29 bis W44 für Herren.', length: 'Die Tabelle führt Längen von L30 bis L36.' },
      out: { eu: 'EU-Größe laut Tabelle von HUGO BOSS', series: 'Passformserie in der Tabelle', waistCm: 'Bundweite (cm)', inseamCm: 'Innenbeinlänge (cm)', uk: 'UK-Größe', us: 'US-Größe', ukUs: 'UK/US-Hosengröße in dieser Tabelle', fr: 'Französische Größe', it: 'Italienische Größe', letter: 'Buchstabengröße', match: 'Weite in der Tabelle', alsoEu: 'Gleiche W und L in einer anderen Passformserie (EU)' },
      cols: { w: 'Weite (W)', l: 'Länge (L)', letter: 'Buchstabe', eu: 'EU', uk: 'UK', us: 'US', fr: 'Frankreich', it: 'Italien' },
      terms: {
        listed: 'In der Tabelle', twoSizes: 'Unter zwei Größen geführt', between: 'Zwischen zwei Größen der Tabelle',
        regular: 'Normal', short: 'Kurz', long: 'Lang', stocky: 'Untersetzt', extraLong: 'Extra lang',
        lengthNotListed: 'Diese Länge ist für diese Weite nicht geführt: normale Größe angezeigt',
      },
      answer: 'In der hier verwendeten Tabelle von HUGO BOSS entspricht eine Damenjeans W28 L32 der EU-Größe 38, UK 10, US 6, französisch 40 und italienisch 42, also Größe M, mit 71,1 cm Bundweite und 81,3 cm Innenbeinlänge; bei Damen bestimmt die L-Zahl nur die Beinlänge. Herrenjeans W32 L32 sind in der normalen Serie EU 46 (S), doch bei Herren wählt die Länge die Serie: W32 L36 ist EU 90 (extra lang) und W32 L30 ist EU 23 (untersetzt).',
      method: [
        'Bundweite in cm = W x 2,54 und Innenbeinlänge in cm = L x 2,54 (1 Zoll = genau 2,54 cm).',
        'W und L werden in einer Markentabelle nachgeschlagen, den Größentabellen von HUGO BOSS für Damen- und Herrenhosen, die Jeansweiten und -längen neben den EU-, UK-, US-, französischen und italienischen Größen und der Buchstabengröße führen.',
        'Damen: Die vier Passform-Reiter der Tabelle (kurz L30, normal L32, lang L34, extra lang L36) haben dieselben Größen, daher bestimmt nur W die Größe.',
        'Herren: Die Tabelle hat vier Passformserien mit eigenen Größen: normal (L32 bis XL, L34 ab XXL, EU 44 bis 60), lang (L32 bis L36, EU 88 bis 114), untersetzt (L30 und L32, EU 22 bis 28) und extra lang (L36, EU 88 bis 114). Das Tool nimmt die erste Serie in dieser Reihenfolge, die die W mit Ihrer L führt; führt keine sie, zeigt es die normale Größe und weist darauf hin.',
        'Wo die Tabelle eine Weite unter zwei Größen führt (Damen W34, Herren W40) oder eine Weite zwischen zwei geführten Weiten liegt (Herren W37, W39, W41, W43), werden beide Größen angezeigt, etwa 52/54.',
        'Bei Damen sind in dieser Tabelle die französischen Größen die EU-Größe (deutsche Größe) + 2 und die italienischen + 4; bei Herren sind die EU-, französische und italienische Zahl gleich.',
      ],
      limits: [
        'Jeansgrößen sind nicht genormt: Dies ist die Tabelle einer Marke, und andere Marken und Schnitte (Skinny, Straight, Relaxed) können um eine Größe oder mehr abweichen. Prüfen Sie die Tabelle der Marke, die Sie kaufen, wenn es eine gibt.',
        'Manche W/L-Kombinationen für Herren stehen in zwei Serien (W32 L32 ist normal EU 46 und lang EU 90): Das Tool zeigt die erste und nennt die andere EU-Größe. Die Serien richten sich nach dem Körperbau (Größe und Proportionen), daher sagt die Länge allein nicht immer, welche passt.',
        'Die UK/US-Spalte der Herrentabelle (28R, 30L, 32E und so weiter) ist eine Hosengröße und muss nicht der W-Zahl entsprechen; in den USA und im Vereinigten Königreich werden Herrenjeans meist nach W und L verkauft.',
        'W und L sind Angaben auf dem Etikett, keine Körpermaße: Die Bundweite des Kleidungsstücks und die Dehnbarkeit des Denims variieren. Größen außerhalb der Tabelle (Damen unter W24 oder über W35, Herren unter W29 oder über W44, Längen außerhalb von L30 bis L36) werden nicht umgerechnet.',
      ],
      examples: { w28: 'Damen W28 L32', m32: 'Herren W32 L32', m37: 'Herren W37 L34, zwischen zwei Größen' },
    },
  },
};

// What the engines say at run time for these tools that the packs do not
// translate yet (new keys only; nothing in a pack is replaced).
export const LIFE_ASSUMPTIONS = {
  de: {
    'International Cat Care table: linear between its points in the first two years, then 4 human years for each further year.': 'Tabelle von International Cat Care: in den ersten zwei Jahren linear zwischen ihren Punkten, danach 4 Menschenjahre für jedes weitere Jahr.',
    'Life stages of the 2021 AAHA/AAFP Feline Life Stage Guidelines by completed years; the age groupings are not absolutes.': 'Lebensphasen nach den AAHA/AAFP Feline Life Stage Guidelines von 2021, nach vollendeten Jahren; die Altersgruppen sind keine festen Grenzen.',
    'HUGO BOSS size chart; other brands and cuts differ.': 'Größentabelle von HUGO BOSS; andere Marken und Schnitte weichen ab.',
    'This width is not on the chart; the sizes either side are shown.': 'Diese Weite steht nicht in der Tabelle; die Größen darunter und darüber werden angezeigt.',
    'The chart lists this width under two sizes; both are shown.': 'Die Tabelle führt diese Weite unter zwei Größen; beide werden angezeigt.',
    'This width is listed on the chart.': 'Diese Weite steht in der Tabelle.',
  },
};
