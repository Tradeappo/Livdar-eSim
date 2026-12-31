// Deutsche Texte für die Atlas-Seiten.
//
// Jeder Satz ist hier auf Deutsch geschrieben und nicht aus dem Englischen
// übersetzt. Die Zahlen kommen aus dem Datenspeicher, die Satzauswahl richtet
// sich nach den Daten, und der lange Gedankenstrich kommt nirgends vor.

// The country as the first word of a snippet.
const CAP = (x) => x.charAt(0).toUpperCase() + x.slice(1);

const PACK = {
  language: 'de',
  sections: {
    'cost-of-living': 'Lebenshaltungskosten',
    'salaries': 'Gehälter',
    'tools': 'Rechner',
    'rankings': 'Ranglisten',
    'best-time': 'Beste Reisezeit',
    'city-weather': 'Wetter nach Monaten',
    'where-to-stay': 'Stadtteile',
    'rent-increase': 'Mietpreisentwicklung',
    'sport': 'Sport',
    'holidays': 'Feiertage',
  },
  ui: {
    home: 'Livdar',
    atAGlance: 'Auf einen Blick',
    sources: 'Quellen',
    questions: 'Fragen',
    related: 'Weitere Seiten',
    method: 'Wie gemessen wurde',
    measure: 'Kennzahl',
    value: 'Wert',
    unit: 'Einheit',
    year: 'Jahr',
    source: 'Quelle',
    country: 'Land',
    rank: 'Platz',
    crumbs: 'Brotkrumen',
    volume: 'Volumen',
    distance: 'Entfernung',
    estimate: 'Schätzung',
    updated: (d) => 'Geprüft am ' + d,
    notAQuote: 'Das sind gemessene Werte und kein Angebot.',
  },
  units: {
    'index-eu27-100': 'Index, EU-Durchschnitt = 100',
    'ratio-us-1': 'Verhältnis, USA = 1',
    'eur-month': 'Euro im Monat',
    percent: 'Prozent',
  },
  basket: {
    A01: 'Tatsächlicher Individualverbrauch (Waren und Dienstleistungen, die Haushalte nutzen, unabhängig davon, wer zahlt)',
    A0101: 'Lebensmittel und alkoholfreie Getränke',
    A0102: 'Alkohol und Tabak',
    A0103: 'Kleidung und Schuhe',
    A0104: 'Wohnen, Wasser und Energie',
    A0105: 'Möbel und Haushaltsgeräte',
    A0106: 'Gesundheit',
    A0107: 'Verkehr',
    A0108: 'Information und Kommunikation (Geräte, Telefon, Internet)',
    A0109: 'Freizeit, Sport und Kultur',
    A0110: 'Bildung',
    A0111: 'Restaurants und Unterkünfte',
    A0112: 'Sonstige Waren und Dienstleistungen',
    GDP: 'Preisniveau der Gesamtwirtschaft',
    PRICE_LEVEL: 'Preisniveau der Gesamtwirtschaft',
  },
  salary: {
    grossMonthly: 'Durchschnittliches Bruttogehalt im Monat',
    netMonthly: 'Durchschnittliches Nettogehalt im Monat',
    minimumWageMonthly: 'Gesetzlicher Mindestlohn im Monat',
    taxWedge: 'Abzüge für Steuern und Sozialbeiträge',
  },
  // The page about the United States, seen from Germany on the World Bank ratio.
  colReference: ({ home, value, short, pct, year }) => {
    const gap = Math.abs(pct) + ' Prozent ' + (pct > 0 ? 'mehr' : 'weniger');
    return {
      answer: 'Die Vereinigten Staaten sind der Bezugspunkt dieser Skala, ihr Preisniveau ist also 1, gemessen für ' + year + '. ' + home + ' liegt auf derselben Skala bei ' + value + ': Waren und Dienstleistungen kosten dort etwa ' + gap + ' als in den Vereinigten Staaten.',
      description: 'Preisniveau der USA, gemessen statt geschätzt: ' + home + ' liegt auf der Skala der Weltbank (USA = 1) für ' + year + ' bei ' + short + ', die Preise liegen dort also rund ' + Math.abs(pct) + ' Prozent ' + (pct > 0 ? 'höher' : 'niedriger') + '.',
    };
  },
  col: {
    heading: ({ kwHeading }) => kwHeading,
    // The gap to the reference basket is the answer a searcher is after.
    gap: (g) => (g.pct === 0 ? (g.ref === 'eu' ? "im EU-Schnitt" : "so teuer wie die USA")
      : Math.abs(g.pct) + (g.ref === 'eu' ? (g.pct > 0 ? " % über dem EU-Schnitt" : " % unter dem EU-Schnitt") : (g.pct > 0 ? " % teurer als die USA" : " % günstiger als die USA"))),
    title: (h, g) => {
      if (!g) return h;
      const short = h + ': ' + PACK.col.gap(g);
      const long = short + ' (' + g.year + ')';
      return long.length <= 62 ? long : short;
    },
    h1: (h) => h,
    description: ({ c, value, year, ref, pct }) => CAP(c) + ': Preise ' + PACK.col.gap({ ref, pct }) + ' (' + year + '). Preisniveau ' + value + (ref === 'eu' ? ' bei EU = 100, laut Eurostat, mit zwölf Warengruppen und Quelle.' : ' bei USA = 1, laut Weltbank, mit Vergleich zu anderen Ländern.'),
    answerIndex: ({ c, value, diff, year }) => diff === 0
      ? c + ' liegt genau im Durchschnitt der Europäischen Union: Das Preisniveau beträgt ' + value + ', der Durchschnitt liegt bei 100, gemessen für ' + year + '.'
      : c + ': Die Preise liegen ' + Math.abs(diff) + ' Prozent ' + (diff > 0 ? 'über' : 'unter') + ' dem Durchschnitt der Europäischen Union. Das Preisniveau beträgt ' + value + ', der Durchschnitt 100, von Eurostat gemessen für ' + year + '.',
    answerRatio: ({ c, value, pct, year }) => c + ': Die Preise liegen rund ' + Math.abs(pct) + ' Prozent ' + (pct > 0 ? 'über' : 'unter') + ' denen der Vereinigten Staaten. Das Preisniveau beträgt ' + value + ', das der Vereinigten Staaten 1, berechnet aus Daten der Weltbank für ' + year + '.',
    extremes: ({ cheap, dear }) => 'Innerhalb des Warenkorbs ist die Spanne größer, als die Gesamtzahl vermuten lässt. Am teuersten ist die Gruppe ' + dear.label + ' mit ' + dear.value + ', am günstigsten ' + cheap.label + ' mit ' + cheap.value + '.',
    inflation: ({ c, pct, year, drift }) => Math.abs(pct) < 1
      ? c + ': Die Preise blieben im Jahr bis ' + year + ' mit ' + pct + ' Prozent nahezu unverändert.'
      : c + ': Die Preise stiegen im Jahr bis ' + year + ' um ' + pct + (drift === false ? ' Prozent.' : ' Prozent, die Werte oben haben sich seit der Erhebung also leicht verschoben.'),
    deflation: ({ c, pct, year }) => c + ': Die Preise fielen im Jahr bis ' + year + ' um ' + Math.abs(pct) + ' Prozent, was ungewöhnlich ist und beim Lesen der Gesamtzahl berücksichtigt werden sollte.',
    noInflation: ({ c }) => 'Für ' + c + ' gibt es in dieser Quelle keine jährliche Inflationsreihe. Wie weit sich der Wert seit der Erhebung verschoben hat, lässt sich hier also nicht sagen.',
    coverage: {
      'full-basket': 'Für dieses Land werden zwölf Warengruppen veröffentlicht, die Aufschlüsselung unten ist also gemessen und nicht aus der Gesamtzahl abgeleitet.',
      'headline-only': 'Für dieses Land wird nur das Gesamtpreisniveau veröffentlicht. Die Aufschlüsselung in zwölf Gruppen gibt es für die Mitgliedstaaten der Europäischen Union und für dieses Land nicht, und nichts hier füllt diese Lücke mit einer Schätzung.',
      'ratio-only': 'Dieses Land wird über das Verhältnis der Weltbank erfasst und nicht über den europäischen Preisniveauindex. Das ist ein gröberes Maß auf einer anderen Skala und lässt sich mit einem Wert auf dem europäischen Index nicht vergleichen.',
    },
    rank: ({ c, rank, of }) => c + ' liegt auf Platz ' + rank + ' der ' + of + ' Länder, die diese Quelle auf derselben Skala misst, und damit in der ' + (rank * 2 <= of ? 'günstigeren' : 'teureren') + ' Hälfte dieser Gruppe.',
    neighbours: ({ cheaper, cheaperValue, dearer, dearerValue, rank, of }) => 'Auf derselben Skala liegt es zwischen ' + cheaper + ' mit ' + cheaperValue + ' und ' + dearer + ' mit ' + dearerValue + '. Das ist die Gesellschaft, in die Platz ' + rank + ' von ' + of + ' es tatsächlich stellt.',
    neighboursCheapest: ({ dearer, dearerValue, of }) => 'Nichts auf dieser Skala ist günstiger. Das nächste Land darüber ist ' + dearer + ' mit ' + dearerValue + ', von ' + of + ' gleich gemessenen Ländern.',
    neighboursDearest: ({ cheaper, cheaperValue, of }) => 'Nichts auf dieser Skala ist teurer. Das nächste Land darunter ist ' + cheaper + ' mit ' + cheaperValue + ', von ' + of + ' gleich gemessenen Ländern.',
    caution: 'Ein Preisniveau ist kein Budget. Es vergleicht einen genormten Warenkorb zwischen Ländern und weiß nichts davon, was Sie verdienen, wie weit Hauptstadt und Kleinstadt auseinanderliegen oder was ein Zuziehender für Miete zahlt im Unterschied zu einem langjährigen Mieter. Lesen Sie es als Ausgangspunkt für einen Vergleich und nicht als Zahl, mit der sich planen lässt.',
    comparableWith: (n) => 'Direkt vergleichbar mit ' + n + ' weiteren Ländern auf derselben Skala.',
    faq: ({ c, value, unit, year }) => [
      { q: c + ': ist das Leben dort teuer?', a: 'Gemessen an der Bezugsgröße dieser Zahl liegt das Preisniveau bei ' + value + ' für ' + year + '. Mehr lässt sich hier ehrlich nicht sagen, denn ein Preisniveau beschreibt einen Warenkorb und nicht Ihr Leben.' },
      { q: 'Aus welchem Jahr stammt der Wert?', a: 'Er beschreibt das Jahr ' + year + ', das jüngste Jahr in der Quelle, als wir sie zuletzt gelesen haben. Preisniveaus erscheinen jährlich, und das letzte Jahr kann noch revidiert werden: Es ist ein Wert für ' + year + ', nicht für heute.' },
      { q: 'Kann ich das mit einem anderen Land vergleichen?', a: 'Nur mit Ländern auf derselben Skala. Dieser Wert ist als ' + unit + ' angegeben, ein Land auf der anderen Skala ist damit ohne eine Umrechnung, die niemand gemessen hat, nicht vergleichbar.' },
    ],
  },
  salaryPage: {
    heading: ({ kwHeading }) => kwHeading,
    // With the figures the title states the year and the measured net and
    // gross pay, the same formatted values the description and the first
    // paragraph use, and no longer names the minimum wage. Without them it
    // falls back to the descriptive form of #96.
    title: (h, { year, net, gross, minimum = false } = {}) => {
      const figures = [net && net + ' € netto', gross && gross + ' € brutto'].filter(Boolean);
      // A heading that already carries a year of its own keeps the plain form.
      if (year && figures.length && !/\b(19|20)\d\d\b/.test(h)) return h + ' ' + year + ': ' + figures.join(', ');
      return h + (minimum ? ': brutto, netto und Mindestlohn' : ': brutto und netto');
    },
    h1: (h) => h,
    description: ({ c, net, year, minimum = false }) => 'Was ' + c + ' zahlt, aus der amtlichen europäischen Verdienststatistik: netto im Schnitt ' + net + ' Euro im Monat für ' + year + ', daneben brutto' + (minimum ? ' und der gesetzliche Mindestlohn' : '') + '.',
    answer: ({ c, net, gross, year }) => c + ': Das Durchschnittsgehalt beträgt ' + gross + ' Euro im Monat brutto und ' + net + ' Euro netto, gemessen für ' + year + '. Beide Werte beschreiben eine alleinstehende Person ohne Kinder mit Durchschnittsverdienst, denn genau diesen Fall veröffentlicht die Quelle.',
    answerNetOnly: ({ c, net, year }) => c + ': Das durchschnittliche Nettogehalt beträgt ' + net + ' Euro im Monat, gemessen für ' + year + '.',
    wedge: ({ c, pct }) => c + ': Steuern und Sozialbeiträge nehmen rund ' + pct + ' Prozent des Bruttolohns, das ist die Differenz zwischen den beiden Werten oben und kein Satz, der jemandem berechnet wird.',
    minimumWage: ({ value, year }) => 'Der gesetzliche Mindestlohn liegt bei ' + value + ' Euro im Monat für ' + year + '.',
    noMinimumWage: ({ c }) => c + ' hat keinen gesetzlich festgelegten Mindestlohn. Lohnuntergrenzen werden dort je Branche in Tarifverträgen vereinbart, eine einzelne nationale Zahl gibt es also nicht.',
    rank: ({ c, rank, of, median }) => c + ' steht beim Nettoverdienst auf Platz ' + rank + ' von ' + of + ' Ländern der Reihe, das mittlere Land liegt bei ' + median + ' Euro im Monat.',
    purchasingPower: ({ c, level, unit, year }) => 'Ein Lohn sagt erst neben den Preisen etwas. Dieselbe Quelle setzt das Preisniveau in ' + c + ' für ' + year + ' auf ' + level + ' (' + unit + '), ein Gehalt, das im Vergleich zu den Nachbarn hoch oder niedrig wirkt, muss es neben den Kosten des Warenkorbs also nicht sein.',
    neighbours: ({ c, above, aboveValue, below, belowValue }) => 'Auf derselben Reihe liegt ' + c + ' zwischen ' + above + ' mit ' + aboveValue + ' und ' + below + ' mit ' + belowValue + '. Das sagt ein Rang allein nicht.',
    neighboursEnd: ({ c, other, otherValue, end }) => end === 'top' ? c + ' steht auf dieser Reihe ganz oben, direkt darunter ' + other + ' mit ' + otherValue + '.' : c + ' steht auf dieser Reihe ganz unten, direkt darüber ' + other + ' mit ' + otherValue + '.',
    vsMedian: ({ c, pct, above, median, of }) => 'Damit liegt ' + c + ' rund ' + pct + ' Prozent ' + (above ? 'über' : 'unter') + ' dem Median dieser ' + of + ' Länder, der bei ' + median + ' im Monat liegt.',
    caution: 'Ein Durchschnitt ist kein typisches Gehalt. Er wird von Spitzenverdienern nach oben gezogen, sagt nichts über einen bestimmten Beruf und ist nur zusammen mit den Lebenshaltungskosten aussagekräftig.',
    faq: ({ c, net, year }) => [
      { q: 'Ist das vor oder nach Steuern?', a: 'Beides steht auf der Seite. Brutto ist vor Steuern und Sozialbeiträgen, netto danach, und die Differenz ist der Abzugswert auf dieser Seite.' },
      { q: 'Verdient dort also jeder ' + net + ' Euro im Monat?', a: 'Nein. Das ist der Durchschnitt für eine alleinstehende Person mit Durchschnittsverdienst im Jahr ' + year + '. Was jemand tatsächlich verdient, hängt von Beruf, Branche, Region und Arbeitgeber ab, und nichts davon schlüsselt diese Reihe auf.' },
    ],
  },
  ranking: {
    title: (name, n) => name + ': ' + n + ' im Preisvergleich',
    h1: (name) => name,
    description: ({ name, top, n, year }) => name + ': ' + top + '. Preisniveaus von Eurostat für ' + n + ' Länder im Jahr ' + year + ', EU-Durchschnitt = 100.',
    answer: ({ first, firstValue, n, year, unit }) => 'An der Spitze dieser Liste steht ' + first + ' mit ' + firstValue + ', von ' + n + ' Ländern, die für ' + year + ' auf derselben Skala gemessen wurden (Eurostat). Die Kennzahl ist ein Preisniveau, angegeben als ' + unit + '.',
    method: ({ measure, unit, n, claims }) => 'Sortiert wird nach einer einzigen Kennzahl, ' + measure + ', angegeben als ' + unit + ', und die Liste erfasst ' + n + ' der rund ' + claims + ' Länder, die der Titel beansprucht. Nichts wird vermischt: Eine Liste aus zwei Preismaßen auf zwei Skalen würde zwei verschiedene Dinge sortieren und Währungsregime nach oben spülen statt günstige Länder.',
    caution: 'Ein Preisniveau sind nicht die Lebenshaltungskosten eines Menschen. Es vergleicht einen genormten Warenkorb zwischen Ländern und weiß nichts davon, was Sie verdienen, wo im Land Sie wohnen oder was Sie tatsächlich kaufen.',
    faq: ({ n, unit }) => [
      { q: 'Warum fehlen einige Länder?', a: 'Weil sie nicht auf dieser Skala gemessen werden. ' + n + ' Länder tragen einen Wert für diese Kennzahl, und ein Land von der anderen Skala hinzuzunehmen würde die Sortierung zerstören statt sie zu erweitern.' },
      { q: 'Was bedeutet die Zahl?', a: 'Sie ist ein Preisniveau, angegeben als ' + unit + '. Ein Land beim doppelten Wert eines anderen ist für denselben genormten Warenkorb ungefähr doppelt so teuer.' },
    ],
  },
  tool: {
    title: (name) => name + ': auf gemessenen Daten',
    h1: (name) => name,
    description: ({ name, sources }) => name + ' von Livdar, gerechnet auf ' + sources + ' statt auf Nutzerangaben, mit allen Eingaben und Annahmen offen.',
    // Snippets for tools whose generic one would promise too much (see toolModel).
    // The two country filters: what the form asks for and what it searches.
    filter: {
      title: ({ name, n }) => name + ': ' + n + ' Länder nach Preis und Klima',
      description: ({ n, src }) => 'Preisniveau und gewünschte Zahl milder Monate wählen und sehen, welche von ' + n + ' Ländern passen: Preise von ' + src + ', Klimamittel der NASA.',
      intro: ({ n, src }) => 'Wählen Sie das höchste Preisniveau und wie viele angenehme Monate im Jahr es sein sollen. Das Werkzeug nennt, welche von ' + n + ' Ländern passen, nach Preisniveaus von ' + src + ' und Klimamitteln von NASA POWER, mit dem mittleren Nettolohn, wo Eurostat ihn veröffentlicht.',
    },
    meta: {
      // The page compares price levels of two countries for an amount. It is not
      // a business-travel expense calculator (Verpflegungspauschalen, Kilometer).
      'travel-budget': {
        title: () => 'Urlaubsbudget-Rechner: Was Ihr Reisegeld im Zielland kauft (Schätzung)',
        description: ({ year }) => 'Für den Urlaub, keine Dienstreise-Abrechnung: was ein Betrag in einem anderen Land kauft, geschätzt aus den Eurostat-Preisniveaus' + (year ? ' ' + year : '') + '.',
      },
      // Price data exists for countries only, not for cities, and the page has
      // no inputs: a table of national price levels and one worked example.
      'city-comparison': {
        title: () => 'Städtevergleich: nationale Preisniveaus, keine Stadtpreise',
        description: ({ year }) => 'Livdar hat keine Preisdaten für Städte. Diese Seite zeigt stattdessen nationale Preisniveaus (Eurostat' + (year ? ', ' + year : '') + ') und einen Ländervergleich als Rechenbeispiel.',
      },
    },
    intro: ({ name, sources }) => name + ' rechnet hier auf ' + sources + '. Die Eingaben stehen offen, die Annahmen sind aufgeschrieben, und das Ergebnis ist eine Spanne statt einer einzelnen Zahl, wo die zugrunde liegenden Daten nur eine Spanne hergeben.',
    method: ({ sources }) => 'Die Methode ist weder geheim noch ein Modell, dem man glauben muss. Der Rechner liest die veröffentlichten Werte aus ' + sources + ', wendet die auf der Seite beschriebene Rechnung an und zeigt zu jedem Wert das Jahr, sodass wer dem Ergebnis widerspricht, genau sieht, welcher Zahl er widerspricht.',
    exampleCompare: ({ a, b, pct, year }) => 'Rechenbeispiel: ' + a + ' gegen ' + b + '. Derselbe genormte Warenkorb kostet im ersten Land rund ' + Math.abs(pct) + ' Prozent ' + (pct > 0 ? 'mehr' : 'weniger') + ', nach den Werten für ' + year + '.',
    exampleSalary: ({ c, gross, net, pct, year }) => 'Rechenbeispiel: ' + c + ' im Jahr ' + year + '. Von ' + gross + ' Euro brutto im Monat bleiben nach Steuern und Beiträgen ' + net + ' Euro, eine Differenz von ' + pct + ' Prozent.',
    exampleRange: ({ low, high }) => 'Rechenbeispiel: eine Dreizimmerwohnung über fünfhundert Kilometer liegt zwischen ' + low + ' und ' + high + ' Euro, und der Rechner nennt die Annahmen hinter jedem Ende dieser Spanne.',
    exampleMatch: ({ total, kept }) => 'Rechenbeispiel: von ' + total + ' Ländern im Bestand liegen ' + kept + ' unter dem Preisniveau des EU-Durchschnitts. Genau solche Filter wendet der Abgleich an, und er gibt nie ein Land zurück, das die Quelle nicht erfasst.',
    refresh: ({ sources, year }) => 'Die Werte hinter diesem Rechner beschreiben das Jahr ' + year + ' und ändern sich, wenn ' + sources + ' neu veröffentlicht, nicht wenn diese Seite bearbeitet wird. Deshalb steht das Jahr neben jedem Wert und nicht im Kleingedruckten: ein Rechner, dessen Daten ein Jahr alt sind und der das sagt, ist nützlicher als einer, der aktuell aussieht und es nicht ist.',
    inputs: 'Was abgefragt wird',
    covers: ({ n }) => 'Erfasst werden ' + n + ' Länder, genau der Bestand der Quelle und kein Land mehr.',
    coversLeft: ({ n, left }) => 'Erfasst werden ' + n + ' Länder und Gebiete. Für ' + left + ' weitere gibt es keinen verlässlichen Wert, sie fehlen deshalb.',
    limits: 'Was der Rechner nicht macht',
    limitsText: 'Er erfindet keinen Wert für ein Land, das die Quelle nicht erfasst, er rechnet nicht zwischen zwei Maßen um, die nie auf derselben Skala gemessen wurden, und er gibt eine Schätzung nicht als Angebot aus.',
    faq: ({ name, sources }) => [
      { q: 'Woher kommen die Zahlen?', a: name + ' rechnet auf ' + sources + '. Jeder verwendete Wert nennt die Institution, die ihn veröffentlicht hat, und das Jahr, das er beschreibt.' },
      { q: 'Ist das Ergebnis ein Angebot?', a: 'Nein. Es ist eine Schätzung aus veröffentlichten Statistiken, und sie nennt welche und für welches Jahr. Verbindlich wird es erst bei dem, der Ihnen etwas berechnet.' },
    ],
  },
  bestTime: {
    h1From: ({ c }) => 'Beste Reisezeit für ' + c,
    title: (h, months) => (months ? h + ': ' + months : h),
    h1: (h) => h,
    description: ({ c, months, cities }) => 'Beste Reisezeit für ' + c + ': ' + months + ' schneiden über ' + cities + ' Städte am besten ab, mit den Monatswerten und den Orten, an denen das Land sich selbst widerspricht.',
    answer: ({ c, to, months, cities, period }) => 'Die besten Reisemonate für ' + c + ' sind ' + months + ', nach dem mittleren Wetter von ' + period + ' in ' + cities + ' Städten (NASA POWER). Das ist ein Durchschnitt tatsächlicher Orte, denn eine Zahl für das ganze Land gibt es nicht.',
    answerOneCity: ({ c, city, months, period }) => 'Für ' + c + ' liegen Klimamittel nur aus einer Stadt vor, aus ' + city + '. Auf den Werten von ' + period + ' sind dort ' + months + ' die besten Monate. Das gilt für ' + city + ' und nicht ohne Weiteres für das ganze Land.',
    unanimous: ({ month, cities }) => 'Alle ' + cities + ' Städte zählen ' + month + ' zu ihren eigenen besten Monaten. Das ist selten: hier stimmt die Antwort überall im Land.',
    agreement: ({ month, pct, cities }) => pct + ' Prozent der ' + cities + ' Städte führen ' + month + ' unter ihren eigenen besten vier Monaten. Die übrigen nicht, und genau daran zeigt sich, dass ein Land kein einziges Klima hat.',
    divided: ({ c, month, spread, warm, cool }) => 'Am weitesten auseinander liegt ' + month + ': zwischen den Städten liegen ' + spread + ' Punkte, ' + warm + ' steht am besten da und ' + cool + ' am schlechtesten, im selben Monat. Eine einzige beste Reisezeit für ' + c + ' verdeckt diesen Abstand und wäre für einen Teil des Landes schlicht falsch.',
    notDivided: ({ c }) => 'Die Städte in ' + c + ' liegen das ganze Jahr über dicht beieinander. Eine Antwort für das gesamte Land ist hier also keine Vereinfachung, sondern korrekt.',
    worst: ({ months, reason }) => 'Zu meiden sind ' + months + '. Ausschlaggebend ist ' + reason + '.',
    numbers: ({ month, temp, rain, lowCity, low, highCity, high }) => 'Die Zahlen dahinter: ' + month + ' liegt im Mittel der Städte bei ' + temp + ' Grad, von ' + lowCity + ' mit ' + low + ' bis ' + highCity + ' mit ' + high + ', bei rund ' + rain + ' mm Niederschlag.',
    numbersOneCity: ({ month, city, temp, rain }) => 'Die Zahlen dahinter: ' + month + ' liegt in ' + city + ' im Mittel bei ' + temp + ' Grad, bei rund ' + rain + ' mm Niederschlag.',
    reasons: { cold: 'die Kälte', hot: 'die Hitze', rain: 'der Regen', humidity: 'die Luftfeuchtigkeit', 'nothing much': 'nichts Bestimmtes' },
    manyCities: ({ n }) => 'allen ' + n + ' Städten des Landes in unseren Daten, jede zählt gleich viel',
    method: ({ period, cityList }) => 'Jeder Monat wird nach Mitteltemperatur, Niederschlag und Luftfeuchtigkeit bewertet, auf Grundlage der Zwanzigjahresmittel des Anbieters für ' + period + '. Gemessen wurde in ' + cityList + '. Die Komfortbereiche und die Abzüge stehen fest und sind offengelegt, damit nachvollziehbar bleibt, an welcher Stelle man der Rangfolge widerspricht.',
    notTypicalDay: 'Die Quelle veröffentlicht ein Monatsmittel und getrennt davon den höchsten und den tiefsten Wert aus zwanzig Jahren. Diese Extremwerte sind weder ein typischer Nachmittag noch eine typische Nacht und werden hier auch nicht als solche ausgegeben. Diese Seite nennt keine übliche Tageshöchsttemperatur, weil die Quelle sie nicht hergibt.',
    caution: 'Klimamittel sind keine Vorhersage. Sie beschreiben den Durchschnitt aus zwanzig Jahren, und ein einzelnes Jahr kann deutlich davon abweichen. Sie beschreiben zudem eine Modellzelle von rund fünfzig Kilometern statt einer Wetterstation, weshalb eine Küstenstadt und das Meer davor denselben Wert teilen.',
    table: { best: 'Beste Monate', month: 'Monat', score: 'Punktzahl', temp: 'Mitteltemperatur', rain: 'Niederschlag', spread: 'Spanne zwischen den Städten' },
    faq: ({ c, months, period, cities, worst }) => [
      { q: 'Wann ist die beste Reisezeit für ' + c + '?', a: months + ', gerechnet auf den Mitteln von ' + period + ' über ' + cities + ' Städte. Die Monatswerte stehen auf dieser Seite, die Rangfolge lässt sich also nachrechnen.' },
      { q: 'Welcher Monat ist der ungünstigste?', a: worst + ' schneidet über dieselben Städte am schlechtesten ab. Das ist ein Durchschnitt: wo die Städte auseinanderliegen, gibt es auch im schlechtesten Monat angenehme Orte.' },
      { q: 'Ist das eine Wettervorhersage?', a: 'Nein. Es sind Zwanzigjahresmittel für ' + period + '. Sie sagen, wie ein Monat üblicherweise war, nicht wie er sein wird, und ein einzelnes Jahr kann stark abweichen.' },
    ],
  },
  toolTables: {
    rentCaption: 'Was ein Monatseinkommen für die Miete übrig lässt',
    rentIncome: 'Monatseinkommen',
    rentAt30: 'Bei 30 Prozent',
    rentAt35: 'Bei 35 Prozent',
    exampleRent: ({ income, at30, at35 }) => 'Bei ' + income + ' im Monat, in welcher Währung auch immer Sie bezahlt werden, lässt die Dreißig-Prozent-Regel ' + at30 + ' für die Miete und die Grenze von fünfunddreißig Prozent ' + at35 + '. Beides ist in jedem Land derselbe Anteil, und darum wird keine Währung genannt.',
    stayCaption: ({ city }) => 'Die Viertel von ' + city + ', nach Entfernung zur Mitte',
    exampleStay: ({ city, count, central, km }) => city + ' liegt hier als ' + count + ' Viertel vor, ' + central + ' davon innerhalb von ' + km + ' km um die Mitte, und das Werkzeug ordnet sie nach dieser Entfernung oder nach der Entfernung zu dem Viertel, das Sie als Anker nennen.',
  },
  areas: {
    h1: ({ city }) => 'Stadtteile in ' + city,
    title: ({ city }) => 'Stadtteile in ' + city + ': Lage und Entfernung zur Mitte',
    description: ({ city, count, central, km, top }) => city + ': ' + count + ' Stadtteile nach Entfernung vom Zentrum: ' + top + '. ' + central + ' liegen innerhalb von ' + km + ' km. Jeweils mit Himmelsrichtung und Einwohnern.',
    answer: ({ city, count, central, km, nearest, nearestKm, span, farthest }) => 'Diese Seite nennt ' + count + ' Stadtteile von ' + city + ', und ' + central + ' davon liegen innerhalb von ' + km + ' km um das Zentrum. Am nächsten ist ' + nearest + ' mit ' + nearestKm + ' km, am weitesten entfernt ' + farthest + ' mit ' + span + ' km.',
    centralList: ({ names, km }) => 'Innerhalb von ' + km + ' km um das Zentrum, höchstens etwa eine Stunde zu Fuß: ' + names + '.',
    outerList: ({ names, from, to }) => 'Weiter draußen, ' + (from === to ? 'etwa ' + from : 'zwischen ' + from + ' und ' + to) + ' km vom Zentrum: ' + names + '.',
    biggest: ({ name, people }) => 'Der größte nach Einwohnerzahl ist ' + name + ' mit rund ' + people + ' Menschen.',
    leaning: ({ compass, n, count }) => n + ' der ' + count + ' Stadtteile liegen vom Zentrum aus im ' + compass + '.',
    compass: { north: 'Norden', 'north east': 'Nordosten', east: 'Osten', 'south east': 'Südosten', south: 'Süden', 'south west': 'Südwesten', west: 'Westen', 'north west': 'Nordwesten' },
    method: ({ city, count, maxKm }) => 'Jeder Ort hier steht bei GeoNames unterhalb der Stadtebene, liegt höchstens ' + maxKm + ' km vom Zentrum entfernt und gehört nach seinem Verwaltungscode zu ' + city + '. Das trifft auf ' + count + ' zu; Nachbarstädte sind nicht dabei. Das Zentrum ist der Punkt, den GeoNames für die Stadt angibt, gemessen wird Luftlinie.',
    caution: 'Hier steht, wo die Stadtteile liegen, nicht welcher besser ist. Die Erfassung unterhalb der Stadtebene fällt von Land zu Land unterschiedlich aus, es können also Stadtteile fehlen. Zu Miete, Lärm und Sicherheit gibt es in diesem Programm bisher keine gemessenen Daten, und nichts davon wird hier angedeutet.',
    table: { district: 'Stadtteil', distance: 'Entfernung zur Mitte', direction: 'Richtung', population: 'Einwohner', unknown: 'nicht erfasst' },
    facts: { districts: 'Erfasste Stadtteile', central: 'Nah am Zentrum', span: 'Am weitesten draußen', largest: 'Größter nach Einwohnern' },
    faq: ({ city, count, central, km, nearest, nearestKm, none }) => [
      { q: 'Welcher Stadtteil von ' + city + ' liegt am zentralsten?', a: nearest + ' liegt mit ' + nearestKm + ' km vom Mittelpunkt am nächsten von den ' + count + ' hier genannten Stadtteilen' + (none ? '; einen näheren verzeichnet die Quelle nicht.' : '.') + ' ' + central + ' liegen innerhalb von ' + km + ' km. Alle Entfernungen stehen in der Tabelle.' },
      { q: 'Sagt die Seite, welcher Stadtteil der beste ist?', a: 'Nein. Sie sagt, wo jeder liegt und wie groß er ist. Darüber, welcher besser ist, entscheiden Miete, Lärm und Sicherheit, und dafür gibt es hier bisher keine gemessene Quelle.' },
      { q: 'Sind das alle Stadtteile von ' + city + '?', a: 'Nicht zwingend. Die Orte stammen aus einem weltweiten Ortsverzeichnis, dessen Erfassung unterhalb der Stadtebene je nach Land unterschiedlich dicht ist. Genannt wird, was eine Quelle hergibt.' },
    ],
  },
  rent: {
    h1: ({ c, year }) => 'Mietpreisentwicklung in ' + c + ' ' + year,
    title: ({ c, year }) => 'Mietpreisentwicklung in ' + c + ' ' + year + ': der Index und sein Platz',
    description: ({ c, change, above, year }) => 'Die gezahlten Mieten in ' + c + ' stiegen im Jahr bis ' + year + ' um ' + change + ' Prozent und liegen ' + above + ' Prozent über dem Stand von 2015, mit sechsunddreißig Ländern daneben.',
    answer: ({ c, change, above, year }) => 'Die gezahlten Mieten in ' + c + ' sind im Jahr bis ' + year + ' um ' + change + ' Prozent gestiegen. Im selben Index liegen sie damit ' + above + ' Prozent über dem Niveau von 2015, das die Basis der Reihe ist.',
    rank: ({ c, rank, of, faster, slower }) => 'Damit steht ' + c + ' auf Platz ' + rank + ' von ' + of + ' Ländern dieser Reihe, gezählt vom schnellsten. ' + faster + ' stieg schneller, ' + slower + ' langsamer.',
    extremes: ({ fastest, fastestPct, slowest, slowestPct, median, medianPct }) => 'Am schnellsten stieg ' + fastest + ' mit ' + fastestPct + ' Prozent, was eine Inflationszahl und keine Wohnungszahl ist und als Ausreißer gelesen werden sollte. Am langsamsten ' + slowest + ' mit ' + slowestPct + ', und in der Mitte liegt ' + median + ' mit ' + medianPct + '.',
    method: ({ c, year }) => 'Die Zahlen sind der harmonisierte Verbraucherpreisindex für tatsächliche Mietzahlungen, veröffentlicht für ' + c + ' mit 2015 als 100 und abgelesen zu ' + year + '. Gemessen werden die Mieten, die Haushalte tatsächlich zahlen, laufende Mietverhältnisse eingeschlossen, und es ist in jedem Land der Tabelle dieselbe Definition.',
    caution: 'Das ist eine Bewegung und kein Preis. Eurostat veröffentlicht für keines dieser Länder ein Mietniveau in Euro, und der stattdessen vorhandene Wohnungspreisindex fasst Miete mit Wasser und Energie zusammen und lässt sich nicht trennen, also sagt hier nichts, was eine Wohnung kostet. Unterhalb des Landes steht hier ebenfalls nichts: eine nationale Zahl sagt wenig über eine Stadt, und Angebotsmieten auf einem Portal sind geforderte und nicht gezahlte Preise.',
    table: { country: 'Land', change: 'Veränderung im Jahr', index: 'Index, 2015 = 100', year: 'Jahr' },
    facts: { change: 'Veränderung im Jahr', above: 'Über dem Stand von 2015', rank: 'Platz, schnellster zuerst', source: 'Reihe' },
    faq: ({ c, change, above, rank, of, year }) => [
      { q: 'Wie stark sind die Mieten in ' + c + ' gestiegen?', a: 'Um ' + change + ' Prozent im Jahr bis ' + year + ', im harmonisierten Mietindex. Über den gesamten Zeitraum seit 2015 sind sie ' + above + ' Prozent höher.' },
      { q: 'Ist das viel?', a: 'Es ist Platz ' + rank + ' von ' + of + ' Ländern, gezählt vom schnellsten, und die Rangliste in der Tabelle antwortet darauf besser als die Zahl allein. Die Hälfte der Länder bewegte sich stärker als der Mittelwert, die andere schwächer.' },
      { q: 'Was kostet Miete dort tatsächlich?', a: 'Das kann diese Seite nicht sagen. Die veröffentlichte Reihe ist ein Index der Mietentwicklung und kein Niveau in Euro, und ein vergleichbares Niveau existiert für diese Länder nicht. Eine erfundene Zahl wäre das Einzige, was weniger wert wäre als diese Lücke.' },
    ],
  },
  sport: {
    activity: { running: 'Laufen', cycling: 'Radfahren', hiking: 'Wandern', swimming: 'Schwimmen' },
    h1: ({ activity, city }) => activity + ' in ' + city,
    title: ({ activity, city }) => activity + ' in ' + city + ': in welchen Monaten das Wetter es zulässt',
    description: ({ activity, city, good, low, high }) => activity + ' in ' + city + ', Monat für Monat: ' + good + ' von zwölf liegen im Band von ' + low + ' bis ' + high + ' Grad, das diese Seite verwendet, mit Mitteltemperatur, Regen und Wind hinter jedem einzelnen.',
    answer: ({ activity, city, good, low, high, season }) => 'Von den zwölf Monaten, die über zwanzig Jahre in ' + city + ' gemessen wurden, liegen ' + good + ' im Band von ' + low + ' bis ' + high + ' Grad, das hier für ' + activity + ' gilt. Die längste zusammenhängende Strecke davon ist ' + season + '.',
    noneAnswer: ({ activity, city, low, high, hottest, hottestC }) => 'Kein Monat in ' + city + ' liegt im Band von ' + low + ' bis ' + high + ' Grad, das diese Seite für ' + activity + ' verwendet. Das Mittel erreicht ' + hottestC + ' Grad im ' + hottest + ', und das ist das Problem und nicht der Regen.',
    why: {
      running: ({ hardAbove }) => 'Das Band liegt tief, weil Laufen eigene Wärme erzeugt: über einem Mittel von ' + hardAbove + ' Grad wird aus einer leichten Stunde auch in trockener Luft eine harte, und derselbe Monat ist zum Gehen angenehm.',
      cycling: ({ hardAbove, windAbove }) => 'Das Band liegt höher als beim Laufen, weil der Fahrtwind kühlt, und Wind ist das Einzige, was auf dem Rad mehr kostet als zu Fuss: über ' + windAbove + ' Metern pro Sekunde im Mittel fährt man die Hälfte der Zeit gegen ihn. Hitze wird jenseits von ' + hardAbove + ' Grad zum Thema.',
      hiking: ({ hardAbove }) => 'Das Band ist weit, weil Gehen wenig Wärme erzeugt und ein langer Tag draussen vor allem davon lebt, nicht in das Schlimmste zu geraten. Jenseits von ' + hardAbove + ' Grad sind Schatten und mitgenommenes Wasser nicht mehr freiwillig.',
      swimming: ({ low }) => 'Das Band betrifft nur die Luft: unter einem Monatsmittel von ' + low + ' Grad ist das Herauskommen der unangenehme Teil. Entscheiden würde eigentlich die Wassertemperatur, und die steht in dieser Quelle nicht.',
    },
    hottest: ({ month, c }) => 'Der wärmste Monat ist der ' + month + ', mit einem Mittel von ' + c + ' Grad.',
    coldest: ({ month, c }) => 'Der kälteste ist der ' + month + ', mit ' + c + '.',
    wettest: ({ month, mm, driest, driestMm }) => 'Am meisten regnet es im ' + month + ', etwa ' + mm + ' mm im Monat, am wenigsten im ' + driest + ' mit ' + driestMm + ' mm.',
    windiest: ({ month, ms }) => 'Der windigste Monat ist der ' + month + ', im Mittel ' + ms + ' Meter pro Sekunde.',
    windyMonths: ({ names, above }) => 'Über ' + above + ' Metern pro Sekunde, wo der Gegenwind über die Strecke entscheidet: ' + names + '.',
    method: ({ city, period, low, high }) => 'Die Zahlen sind Monatsmittel für ' + city + ' über ' + period + ', gelesen aus einer Zelle einer Satellitenreanalyse. Das Band von ' + low + ' bis ' + high + ' Grad ist eine genannte Konvention und keine Messung, und es ist das einzige Urteil auf dieser Seite.',
    caution: 'Diese Seite sagt wann und nicht wo. Sie nennt keine Strecke, keinen Weg, kein Becken, kein Studio und keinen Verein, weil der Datensatz dafür hier nicht gebaut ist. Wassertemperatur, Steigung und Untergrund stehen in dieser Quelle ebenfalls nicht, ein angenehmer Monat betrifft also die Luft und sonst nichts.',
    table: { month: 'Monat', temp: 'Mitteltemperatur', rain: 'Regen', wind: 'Wind', fit: 'Im Band', yes: 'ja', no: 'nein' },
    facts: { good: 'Monate im Band', season: 'Längste Strecke', hottest: 'Wärmster Monat', band: 'Verwendetes Band' },
    faq: ({ activity, city, good, season, low, high }) => [
      { q: 'Wann ist die beste Zeit für ' + activity + ' in ' + city + '?', a: good > 0 ? 'Die längste angenehme Strecke ist ' + season + ', auf dem Band von ' + low + ' bis ' + high + ' Grad, das diese Seite nennt. Die Tabelle zeigt jeden Monat, ein anderes Band lässt sich also daraus ablesen.' : 'Kein Monat liegt im hier verwendeten Band. Die Tabelle zeigt jeden Monat, damit der am wenigsten schlechte bewusst gewählt werden kann.' },
      { q: 'Nennt die Seite Strecken?', a: 'Nein. Sie sagt, welche Monate angenehm sind, und nichts darüber, wohin. Strecken, Wege und Becken brauchen einen Datensatz, den dieses Programm nicht bauen konnte, und eine erfundene Streckenliste wäre schlechter als keine.' },
      { q: 'Woher kommen die Temperaturen?', a: 'Aus monatlichen Klimanormalen von NASA POWER, gemittelt über zwanzig Jahre und an einer Gitterzelle für die Stadt gelesen. Es sind Mittel für den ganzen Tag und Monat, keine Tageshöchstwerte.' },
    ],
  },
  holidays: {
    h1: ({ c, year }) => c + ': Feiertage ' + year,
    title: ({ c, year }) => c + ': Feiertage ' + year + ', und wo sie jeweils gelten',
    description: ({ c, year, n, everywhere }) => 'Die ' + n + ' Feiertage in ' + c + ' für ' + year + ', ' + (everywhere === n ? 'alle' : 'davon ' + everywhere) + ' im ganzen Land, jeweils mit Datum, Wochentag und Geltungsbereich.',
    answer: ({ c, year, everywhere, regional }) => c + ' hat ' + year + ' ' + everywhere + ' Feiertage, die im ganzen Land gelten, und weitere ' + regional + ', die nur in bestimmten Regionen gelten. Der Unterschied zählt: die zweite Gruppe ist für den Großteil des Landes ein normaler Arbeitstag.',
    onlyEverywhere: ({ c, year, everywhere }) => c + ' hat ' + year + ' ' + everywhere + ' Feiertage, und jeder einzelne gilt im ganzen Land. Regionale Zusatztage gibt es nicht.',
    weekend: ({ year, lost, everywhere, names }) => 'Von diesen ' + everywhere + ' fallen ' + lost + ' im Jahr ' + year + ' auf einen Samstag oder Sonntag: ' + names + '. Ob es dafür einen Ersatztag gibt, hängt vom Recht des Landes und vom Vertrag ab.',
    weekendOne: ({ year, everywhere, names }) => 'Von diesen ' + everywhere + ' fällt einer ' + year + ' auf ein Wochenende, ' + names + '. Ob es dafür einen Ersatztag gibt, hängt vom Recht des Landes und vom Vertrag ab.',
    noWeekend: ({ year }) => 'Kein einziger fällt ' + year + ' auf ein Wochenende, besser wird dieser Kalender nicht.',
    longWeekend: ({ n, names }) => n + ' liegen auf einem Montag oder Freitag und ergeben ein langes Wochenende, ohne dass ein Urlaubstag dafür draufgeht: ' + names + '.',
    longWeekendOne: ({ names }) => 'Einer liegt auf einem Montag oder Freitag und ergibt ein langes Wochenende, ohne dass ein Urlaubstag dafür draufgeht: ' + names + '.',
    noLongWeekend: () => 'Keiner liegt auf einem Montag oder Freitag, keiner ergibt also von allein ein langes Wochenende.',
    regionalList: ({ n, regions, names }) => 'Die ' + n + ' regionalen Tage gelten zusammen in ' + regions + ' Regionen, darunter ' + names + '. Ob einer davon gilt, hängt davon ab, wo im Land man ist, und nicht davon, bei wem man arbeitet.',
    busiest: ({ month, n }) => 'Im Monat ' + month + ' liegen ' + n + ' davon, mehr als in jedem anderen Monat des Jahres.',
    nextYear: ({ year }) => 'Dieselbe Quelle führt ' + year + ' bereits, die Termine des nächsten Jahres stehen also fest und sind nicht geschätzt.',
    methodOfficial: ({ authority }) => 'Die Termine stammen direkt aus dem amtlichen Text: ' + authority + '. Die Namen stehen in dieser Sprache, wo sie vorliegen, sonst auf Englisch.',
    officialDay: ({ authority }) => 'Ein Tag, den die Zusammenstellung noch nicht führt, wurde auf dieser Seite aus dem amtlichen Text ergänzt: ' + authority + '.',
    method: ({ c }) => 'Die Termine stammen aus einer offen lizenzierten Zusammenstellung amtlicher nationaler Veröffentlichungen. Gezählt wird ein Tag nur, wenn er ein gesetzlicher Feiertag ist: ein Tag, den ein Arbeitgeber freiwillig gewähren kann, zählt nicht. Die Namen stehen in dieser Sprache, wo die Quelle sie führt, sonst auf Englisch. Ob ein Tag überall gilt, wird daran abgelesen, ob die Quelle ihm eine Region zuordnet, und nicht daran, welches Parlament ihn beschlossen hat, denn in ' + c + ' wie in mehreren Ländern hier fallen beide Antworten auseinander.',
    caution: 'Ein Feiertag heißt nicht, dass alles geschlossen hat, und er ist nicht in jedem Vertrag dasselbe wie ein freier Tag. Termine, die mehr als ein oder zwei Jahre voraus liegen, können sich noch verschieben, weil einige davon jedes Jahr per Verordnung festgelegt werden.',
    table: { date: 'Datum', day: 'Wochentag', name: 'Feiertag', where: 'Gilt in', everywhere: 'ganzes Land' },
    days: { monday: 'Montag', tuesday: 'Dienstag', wednesday: 'Mittwoch', thursday: 'Donnerstag', friday: 'Freitag', saturday: 'Samstag', sunday: 'Sonntag' },
    months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    facts: { everywhere: 'Überall gültig', regional: 'Nur regional', weekend: 'Am Wochenende', longWeekend: 'Ergeben ein langes Wochenende' },
    regionH1: ({ r, year }) => r + ': Feiertage ' + year,
    regionTitle: ({ r, year }) => r + ': Feiertage ' + year + ', und wie viele mehr als landesweit',
    regionDescription: ({ r, year, applies, extra }) => 'Die ' + applies + ' Feiertage, die ' + year + ' in ' + r + ' gelten, ' + (extra ? 'davon ' + extra + ' mehr als landesweit' : 'dieselben wie landesweit') + ', jeweils mit Datum und Wochentag.',
    regionAnswer: ({ r, year, applies, countryDays, extra, names }) => extra
      ? 'In ' + r + ' gelten ' + year + ' ' + applies + ' Feiertage, also ' + extra + ' mehr als die ' + countryDays + ', die landesweit gelten. Die zusätzlichen sind ' + names + '.'
      : 'In ' + r + ' gelten ' + year + ' dieselben ' + applies + ' Feiertage wie im Rest des Landes, ohne eigene Zusatztage.',
    regionRank: ({ r, rank, of, most, mostDays, fewest, fewestDays }) => 'Von den ' + of + ' Regionen steht ' + r + ' an ' + rank + '. Stelle. Am meisten hat ' + most + ' mit ' + mostDays + ', am wenigsten ' + fewest + ' mit ' + fewestDays + '.',
    regionSameAs: ({ names }) => 'Genau dieselbe Liste gilt in ' + names + '. Ein Umzug dorthin ändert am Kalender also nichts.',
    regionUnique: ({ r }) => 'Keine andere Region des Landes hat genau diese Liste, ' + r + ' steht mit dieser Kombination also allein.',
    regionStretch: ({ days, from, to }) => 'Die längste Strecke ohne einen dauert ' + days + ' Tage, vom Feiertag ' + from + ' bis zum nächsten ' + to + '. Das ist der Teil des Jahres, in dem sich Urlaub lohnt, statt auf einen freien Tag zu warten.',
    regionEmptyMonths: ({ n, names, nForm }) => (n === 1 ? 'Ein Monat hat überhaupt keinen: ' + names + '.' : n + ' Monate haben überhaupt keinen: ' + names + '.'),
    regionInsideOne: () => 'Ein weiterer Tag gilt nur an einem einzelnen Ort innerhalb der Region und nicht in der ganzen Region, er ist hier deshalb nicht mitgezählt.',
    regionInside: ({ n }) => n + ' weitere Tage gelten nur an einzelnen Orten innerhalb der Region und nicht in der ganzen Region, sie sind hier deshalb nicht mitgezählt.',
    regionFaq: ({ r, year, applies, extra }) => [
      { q: 'Wie viele Feiertage hat ' + r + ' ' + year + '?', a: applies + ' insgesamt' + (extra ? ', also ' + extra + ' mehr als landesweit' : ', genauso viele wie landesweit') + '. Die Liste mit Datum steht auf dieser Seite.' },
      { q: 'Warum weicht das von der landesweiten Liste ab?', a: 'Weil nicht alle Tage landesweit gesetzt werden. Einen Teil setzt die Region, und welche gelten, hängt davon ab, wo man ist, und nicht davon, bei wem man arbeitet.' },
    ],
    faq: ({ c, year, everywhere, regional }) => [
      { q: 'Wie viele Feiertage hat ' + c + ' ' + year + '?', a: everywhere + ' gelten im ganzen Land' + (regional ? ', weitere ' + regional + ' nur in einzelnen Regionen' : '') + '. Die Liste mit Datum steht auf dieser Seite, die Zahl lässt sich also nachzählen.' },
      { q: 'Haben an allen die Geschäfte zu?', a: 'Das ist eine andere Frage, und diese Seite beantwortet sie nicht. Öffnungszeiten an Feiertagen werden regional und nach Branche geregelt, und dafür gibt es hier keine gemessene Quelle.' },
      { q: 'Können sich die Termine ändern?', a: 'Die festen nicht. Die beweglichen hängen an Ostern und sind so sicher wie der Kalender, und einige wenige werden jedes Jahr per Verordnung gesetzt. Deshalb nennt diese Seite das Jahr, das sie beschreibt.' },
    ],
  },

  // Das Wetter einer Stadt, Monat für Monat. Die Quelle liefert ein Monatsmittel
  // und getrennt davon Extremwerte aus zwanzig Jahren, deshalb nennt diese Seite
  // Monatsmittel und niemals eine übliche Tageshöchsttemperatur.
  cityWeather: {
    h1: ({ city }) => 'Wetter in ' + city + ', Monat für Monat',
    title: ({ city }) => 'Wetter in ' + city + ': Monatsmittel im Jahresverlauf',
    description: ({ city, warm, warmT, cool, coolT }) => city + ' übers Jahr: ' + warm + ' im Mittel ' + warmT + ' Grad, ' + cool + ' ' + coolT + '. Zwanzigjahresmittel, alle zwölf Monate mit Niederschlag.',
    answer: ({ city, period, warm, warmT, cool, coolT, swing }) => 'Nach den Mitteln für ' + period + ' ist ' + warm + ' der wärmste Monat in ' + city + ' mit ' + warmT + ' Grad und ' + cool + ' der kälteste mit ' + coolT + ' Grad, eine Spanne von ' + swing + ' Grad über das Jahr. Das sind Monatsmittel für die Modellzelle, in der die Stadt liegt, keine Messwerte einer Station in der Stadt.',
    rain: ({ city, wet, wetMm, dry, dryMm, year }) => 'Am meisten Regen fällt im ' + wet + ', rund ' + wetMm + ' mm, am wenigsten im ' + dry + ' mit etwa ' + dryMm + ' mm. Übers ganze Jahr kommt die Zelle über ' + city + ' auf ungefähr ' + year + ' mm.',
    mild: ({ months, lo, hi }) => 'Zwischen ' + lo + ' und ' + hi + ' Grad im Mittel liegen ' + months + '. Dieser Bereich ist die Definition dieser Seite von mild und steht hier, damit man ihr widersprechen kann, statt sie raten zu müssen.',
    mildNone: ({ city, lo, hi }) => 'Kein Monat in ' + city + ' liegt im Mittel zwischen ' + lo + ' und ' + hi + ' Grad, das Jahr durchläuft also nie das, was diese Seite mild nennt.',
    humid: ({ city, rhMonth, rh, windMonth, wind }) => 'Am feuchtesten ist der ' + rhMonth + ' mit ' + rh + ' Prozent, am windigsten der ' + windMonth + ' mit ' + wind + ' Metern pro Sekunde. Beides sind Monatsmittel aus derselben Zwanzigjahresreihe wie die Temperaturen.',
    method: ({ city, period, lat, lon }) => 'Alle Werte stammen aus einer einzigen NASA-POWER-Gitterzelle bei ' + lat + ', ' + lon + ', die ' + city + ' abdeckt, aus der Klimatologie für ' + period + '. Eine Zelle, ein Zeitraum, ein Anbieter für jeden Monat, und genau das macht die zwölf Zeilen untereinander vergleichbar.',
    season: ({ months, share }) => 'Der Niederschlag verteilt sich ungleich: ' + share + ' Prozent der Jahressumme fallen auf ' + months + '.',
    freeze: ({ n, months }) => (n === 1 ? 'Ein Monat liegt im Mittel unter null Grad: ' : n + ' Monate liegen im Mittel unter null Grad: ') + months + '.',
    heat: ({ n, months }) => (n === 1 ? 'Ein Monat liegt im Mittel bei 28 Grad oder darüber: ' : n + ' Monate liegen im Mittel bei 28 Grad oder darüber: ') + months + '.',
    table: { month: 'Monat', temp: 'Mitteltemperatur', rain: 'Niederschlag', humidity: 'Luftfeuchtigkeit' },
    facts: { warmest: 'Wärmster Monat', coldest: 'Kältester Monat', wettest: 'Nassester Monat', driest: 'Trockenster Monat' },
    faq: ({ city, warm, cool, wet, period }) => [
      { q: 'Welcher ist der wärmste Monat in ' + city + '?', a: warm + ', nach den Monatsmitteln für ' + period + '.' },
      { q: 'Welcher ist der kälteste Monat in ' + city + '?', a: cool + ', aus derselben Zwanzigjahresreihe.' },
      { q: 'Wann regnet es in ' + city + ' am meisten?', a: 'Im ' + wet + ' liegt die höchste Monatssumme der Mittel für ' + period + '.' },
    ],
  },
};

export default PACK;
