// The <title> and meta description of the Atlas crawl directory, /{lang}/atlas/.
//
// ONE SOURCE FOR TWO RENDERERS. The directory is rendered by app/[lang]/atlas/page.jsx on
// Vercel and exported as a page model by scripts/atlas/export-cloudflare.mjs for the R2
// Worker. Both used to write the literal 'Livdar Atlas' for the title AND the description,
// so every language served a description that said nothing about the page. Both now read
// this map, so the two copies cannot drift apart again.
//
// WHAT THE STRINGS MAY CLAIM. Only what the directory really is: a list of the published
// Atlas pages in that language, grouped by the URL section they sit under. The topics named
// are the ones every served language publishes today (cost of living, tools, rankings,
// public holidays); a language that lacks a section (Japanese has no salaries) is never
// told it has one. No eSIM, no weather promotion, no figures.
//
// LENGTHS. Latin-script titles stay at or under 60 characters and descriptions between 120
// and 155. Japanese is measured differently: a full-width character takes roughly twice the
// width of a Latin one in a result snippet, so its description is kept between 60 and 100
// characters, which fills the same space. tests/atlas-directory-head.test.mjs pins both.

export const DIRECTORY_HEAD = Object.freeze({
  en: {
    title: 'Livdar Atlas: directory of city and country guides',
    description:
      'All published Livdar Atlas guides in English, grouped by topic: cost of living, calculators, rankings and public holidays for travel and relocation.',
  },
  de: {
    title: 'Livdar Atlas: Verzeichnis der Stadt- und Länderseiten',
    description:
      'Alle veröffentlichten Seiten von Livdar Atlas auf Deutsch, nach Thema: Lebenshaltungskosten, Rechner, Ranglisten und Feiertage für Reise und Umzug.',
  },
  es: {
    title: 'Livdar Atlas: directorio de guías de ciudades y países',
    description:
      'Todas las guías publicadas de Livdar Atlas en español, por tema: coste de vida, herramientas, clasificaciones y días festivos para viajar o mudarse.',
  },
  fr: {
    title: 'Livdar Atlas : répertoire des guides villes et pays',
    description:
      "Tous les guides Livdar Atlas publiés en français, par thème : coût de la vie, outils, classements et jours fériés, pour voyager ou s'installer.",
  },
  it: {
    title: 'Livdar Atlas: elenco delle guide su città e paesi',
    description:
      'Tutte le guide Livdar Atlas pubblicate in italiano, per tema: costo della vita, strumenti, classifiche e giorni festivi per viaggiare o trasferirsi.',
  },
  ja: {
    title: 'Livdar Atlas：都市と国のガイド一覧',
    description:
      'Livdar Atlasで公開中の日本語ガイドをテーマ別にまとめた一覧です。生活費、ツール、ランキング、祝日など、旅行や海外移住の計画に役立つページを掲載しています。',
  },
  nl: {
    title: 'Livdar Atlas: overzicht van stads- en landengidsen',
    description:
      'Alle gepubliceerde gidsen van Livdar Atlas in het Nederlands, per onderwerp: levenskosten, tools, ranglijsten en feestdagen voor reizen en verhuizen.',
  },
  pl: {
    title: 'Livdar Atlas: katalog przewodników po miastach i krajach',
    description:
      'Wszystkie opublikowane przewodniki Livdar Atlas po polsku, według tematu: koszty życia, kalkulatory, rankingi i dni wolne na podróż i przeprowadzkę.',
  },
  pt: {
    title: 'Livdar Atlas: diretório de guias de cidades e países',
    description:
      'Todos os guias Livdar Atlas publicados em português, por tema: custo de vida, ferramentas, rankings e feriados, para viajar ou mudar de país.',
  },
});

/** Title and description for the directory in `lang`, falling back to English. */
export function directoryHead(lang) {
  return DIRECTORY_HEAD[lang] || DIRECTORY_HEAD.en;
}
