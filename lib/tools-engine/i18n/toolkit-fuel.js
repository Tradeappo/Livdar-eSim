// Localized versions of the published Road Trip Fuel Cost Calculator
// (/en/toolkit/road-trip-fuel-cost-calculator/, components/toolkit/tools/FuelTool.jsx).
//
// Markets and slugs follow the measured demand in the private SEO register:
// DE "spritkostenrechner" and PL "kalkulator paliwa", the two largest
// non-English exact keywords for this tool. Same calculation, same data (EU
// Weekly Oil Bulletin, dated), same page structure; only the language, the
// number format and the starting country change. Routed on previews only
// until the owner approves (APPROVED_LOCALIZATIONS in edge-paths.js).

import fuel from '../../toolkit/data/fuel-prices.json' with { type: 'json' };
import { tripCost } from '../../toolkit/calc/fuel.js';

export const FUEL_EN_SLUG = 'road-trip-fuel-cost-calculator';

const nf = (locale, d = 0) => (v) => new Intl.NumberFormat(locale, { maximumFractionDigits: d, minimumFractionDigits: 0 }).format(v);
const money = (locale, cur = 'EUR', d) => (v) => new Intl.NumberFormat(locale, { style: 'currency', currency: cur, ...(d === undefined ? {} : { minimumFractionDigits: d, maximumFractionDigits: d }) }).format(v);
const date = (locale, iso) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));

function de() {
  const L = 'de-DE', n1 = nf(L, 1), n0 = nf(L), m = money(L), m3 = money(L, 'EUR', 3), d = date(L, fuel.asOf);
  const petrol = fuel.countries.DE.petrol95, diesel = fuel.countries.DE.diesel;
  const a = tripCost({ distance: 300, consumption: 6.5, price: petrol, roundTrip: true, people: 2 });
  const b = tripCost({ distance: 450, consumption: 5.2, price: diesel, people: 1, extras: 20 });
  return {
    slug: 'spritkostenrechner',
    name: 'Spritkostenrechner',
    line: 'Spritkosten und Kosten pro Person',
    title: 'Spritkostenrechner: Fahrtkosten mit EU-Spritpreisen | LIVDAR',
    description: 'Berechnen Sie die Spritkosten einer Fahrt aus Strecke, Verbrauch und Preis. Starten Sie mit dem Durchschnittspreis eines EU-Landes aus dem offiziellen Oil Bulletin.',
    h1: 'Spritkostenrechner',
    intro: 'Strecke, Verbrauch und Spritpreis eingeben: Sie sehen die Spritmenge, die Kosten, die Kosten pro Person und pro 100 km.',
    answer: 'Spritkosten = Strecke x Verbrauch / 100 x Preis pro Liter. Eine Fahrt von 500 km mit 6,5 Litern auf 100 km bei 1,80 € pro Liter braucht 32,5 Liter und kostet 58,50 €.',
    lead: 'Für EU-Länder können Sie mit dem offiziellen nationalen Durchschnittspreis beginnen und ihn durch den Preis an der Zapfsäule ersetzen.',
    method: [
      'Die Spritmenge ist die Strecke mal der Verbrauch (Liter pro 100 km) geteilt durch 100. Die Kosten sind diese Menge mal der Preis pro Liter.',
      'Meilen, Meilen pro Gallone (US und britisch) und Preise pro Gallone werden mit den exakten Definitionen umgerechnet: 1 Meile = 1,609344 km, 1 US-Gallone = 3,785411784 Liter, 1 britische Gallone = 4,54609 Liter.',
      'Elektroautos rechnen mit kWh pro 100 km und einem Preis pro kWh in derselben Formel.',
      'Maut, Parken und Fähren, die Sie eingeben, kommen zur Summe hinzu, die dann durch die Zahl der Mitfahrenden geteilt wird.',
    ],
    limits: [
      'Die EU-Preise sind nationale Durchschnittspreise mit Steuern aus dem Weekly Oil Bulletin der Europäischen Kommission für eine Woche. Es sind keine Live-Preise; an Autobahntankstellen ist es oft teurer.',
      'Der tatsächliche Verbrauch hängt von Tempo, Beladung, Strecke und Klimaanlage ab. Schnelles Fahren auf der Autobahn kann deutlich mehr verbrauchen als der Normwert.',
      'Die Strecke wird nicht berechnet: Übernehmen Sie die Entfernung aus Ihrem Routenplaner.',
      'Steuerliche Fahrtkosten (Entfernungspauschale, Kilometerpauschale) berechnet der Rechner nicht.',
    ],
    faq: [
      { q: 'Wie berechne ich die Spritkosten für eine Fahrt?', a: 'Strecke in km mal Verbrauch in Litern pro 100 km, geteilt durch 100, ergibt die Liter. Diese mal den Preis pro Liter ergibt die Kosten.' },
      { q: 'Sind die Spritpreise aktuell?', a: `Nein. Es sind die nationalen Durchschnittspreise, die die Europäische Kommission für eine Woche veröffentlicht hat (Woche vom ${d}). Ersetzen Sie den Preis durch den an der Zapfsäule.` },
      { q: 'Wie rechne ich mpg in Liter pro 100 km um?', a: 'Für US-mpg: 235,215 geteilt durch mpg. Für britische mpg: 282,481 geteilt durch mpg. Der Rechner macht das, wenn Sie die Einheit wählen.' },
    ],
    sources: [{ name: 'Europäische Kommission, Weekly Oil Bulletin, Preise mit Steuern (© Europäische Union, CC BY 4.0)', url: fuel.url }],
    data: 'Berechnung in Ihrem Browser. EU-Durchschnittspreise mit Datum, mit der Seite gespeichert.',
    examples: [
      { id: 'de-petrol', title: '300 km hin und zurück, zwei Personen', input: `300 km einfach, 6,5 l/100 km, Benzin zum deutschen Durchschnittspreis von ${m3(petrol)} pro Liter (Oil Bulletin, ${d}).`, result: `${n1(a.quantity)} Liter für ${n0(a.km)} km, ${m(a.total)} Sprit, ${m(a.perPerson)} pro Person.` },
      { id: 'de-diesel', title: 'Diesel mit Maut, allein', input: `450 km, 5,2 l/100 km, Diesel zum deutschen Durchschnittspreis von ${m3(diesel)} pro Liter, 20 € Maut.`, result: `${n1(b.quantity)} Liter, ${m(b.fuelCost)} Sprit plus 20 € Maut, ${m(b.total)} insgesamt.` },
    ],
    ui: {
      allTools: 'Alle Tools', continueIn: 'Weiter in LIVDAR', shortAnswer: 'Die kurze Antwort', examples: 'Rechenbeispiele', input: 'Eingabe', result: 'Ergebnis',
      howItWorks: 'So wird gerechnet', limits: 'Grenzen und Annahmen', faq: 'Fragen', sources: 'Quellen und Prüfung', reviewed: 'Regeln und Quellen geprüft am', related: 'Weitere Tools', languages: 'Sprachen',
      previewHold: 'Vorschau: wartet auf Freigabe. Nicht indexiert und nicht verlinkt.', tools: 'Tools',
    },
    tool: {
      fuel: 'Kraftstoff', fuels: { petrol95: 'Benzin', diesel: 'Diesel', lpg: 'Autogas (LPG)', electric: 'Strom' },
      distance: 'Strecke einfach', consumption: 'Verbrauch', priceIn: 'Durchschnittspreis in', ownPrice: 'Eigener Preis',
      pricePerKwh: 'Preis pro kWh', pricePerGallon: 'Preis pro Gallone', pricePerLitre: 'Preis pro Liter', people: 'Mitfahrende', extras: 'Maut und Parken', round: 'Hin und zurück',
      unitsAndCurrency: 'Einheiten und Währung', units: 'Einheiten', metric: 'km, Liter', imperial: 'Meilen, Gallonen', gallon: 'Gallone', usGallon: 'US-Gallone', ukGallon: 'Britische Gallone', currency: 'Währung',
      hint: (dd) => `Durchschnittspreise: Weekly Oil Bulletin der Europäischen Kommission, Woche vom ${dd}. © Europäische Union, CC BY 4.0; umgerechnet in EUR pro Liter.`,
      resultTitle: 'Spritkosten', check: 'Bitte prüfen Sie die markierten Werte.', total: 'Gesamt', roundTrip: ', hin und zurück', perPersonLine: 'pro Person',
      fuelWord: 'Sprit', electricityWord: 'Strom', tollsWord: 'Maut und Parken', perPerson: 'Pro Person', fuelUsed: 'Spritmenge', energyUsed: 'Energiebedarf', per100km: 'Pro 100 km', per100mi: 'Pro 100 Meilen',
      explain: (country, kind, dd) => `Preis: nationaler Durchschnitt in ${country} für ${kind === 'diesel' ? 'Diesel' : kind === 'lpg' ? 'Autogas (LPG)' : 'Super E5 (95)'} mit Steuern, Woche vom ${dd}, aus dem Weekly Oil Bulletin der Europäischen Kommission (© Europäische Union, CC BY 4.0), umgerechnet von EUR pro 1.000 Liter in EUR pro Liter. Kein Live-Preis.`,
      noPrice: (kind) => `Das Bulletin hat für dieses Land keinen Preis für ${kind === 'lpg' ? 'Autogas' : kind === 'diesel' ? 'Diesel' : 'Benzin'}. Geben Sie Ihren eigenen Preis ein.`,
      err: { required: '{label}: bitte ausfüllen.', number: '{label}: bitte eine Zahl eingeben.', whole: '{label}: bitte eine ganze Zahl eingeben.', min: '{label}: mindestens {n}.', max: '{label}: höchstens {n}.' },
    },
    locale: L, defaults: { country: 'DE', currency: 'EUR' },
  };
}

function pl() {
  const L = 'pl-PL', n1 = nf(L, 1), n0 = nf(L), m = money(L), m3 = money(L, 'EUR', 3), d = date(L, fuel.asOf);
  const petrol = fuel.countries.PL.petrol95, lpg = fuel.countries.PL.lpg;
  const a = tripCost({ distance: 300, consumption: 6.5, price: petrol, roundTrip: true, people: 2 });
  const b = tripCost({ distance: 400, consumption: 9, price: lpg, people: 1, extras: 15 });
  return {
    slug: 'kalkulator-paliwa',
    name: 'Kalkulator paliwa',
    line: 'Koszt paliwa i koszt na osobę',
    title: 'Kalkulator paliwa: koszt przejazdu z cenami paliw w UE | LIVDAR',
    description: 'Oblicz koszt paliwa na trasę z odległości, spalania i ceny. Możesz zacząć od średniej ceny w dowolnym kraju UE z oficjalnego biuletynu Oil Bulletin.',
    h1: 'Kalkulator paliwa',
    intro: 'Wpisz odległość, spalanie i cenę paliwa: zobaczysz ilość paliwa, koszt, koszt na osobę i na 100 km.',
    answer: 'Koszt paliwa = odległość x spalanie / 100 x cena za litr. Trasa 500 km autem, które spala 6,5 litra na 100 km, przy cenie 6,00 zł za litr wymaga 32,5 litra i kosztuje 195 zł.',
    lead: 'Dla krajów UE możesz zacząć od oficjalnej średniej ceny krajowej i zamienić ją na cenę z dystrybutora.',
    method: [
      'Ilość paliwa to odległość razy spalanie (litry na 100 km) podzielone przez 100. Koszt to ta ilość razy cena za litr.',
      'Mile, mile na galon (amerykański i brytyjski) i ceny za galon są przeliczane według dokładnych definicji: 1 mila = 1,609344 km, 1 galon amerykański = 3,785411784 litra, 1 galon brytyjski = 4,54609 litra.',
      'Dla aut elektrycznych liczy się kWh na 100 km i cenę za kWh w tym samym wzorze.',
      'Opłaty za autostrady, parkingi i promy, które wpiszesz, są dodawane do sumy, która jest potem dzielona przez liczbę osób.',
    ],
    limits: [
      'Ceny z UE to średnie krajowe z podatkami z biuletynu Weekly Oil Bulletin Komisji Europejskiej z jednego tygodnia. To nie są ceny na żywo; na stacjach przy autostradach bywa drożej.',
      'Ceny z biuletynu są w euro. Aby liczyć w złotych, wpisz cenę z dystrybutora i wybierz PLN w ustawieniach waluty.',
      'Rzeczywiste spalanie zależy od prędkości, obciążenia, trasy i klimatyzacji. Szybka jazda autostradą może zużyć wyraźnie więcej niż wartość katalogowa.',
      'Kalkulator nie liczy odległości: wpisz dystans z planera trasy.',
    ],
    faq: [
      { q: 'Jak obliczyć koszt paliwa na trasę?', a: 'Pomnóż odległość w km przez spalanie w litrach na 100 km i podziel przez 100, aby dostać litry. Litry pomnóż przez cenę za litr.' },
      { q: 'Czy ceny paliw są aktualne?', a: `Nie. To średnie krajowe opublikowane przez Komisję Europejską za jeden tydzień (tydzień z ${d}). Zmień cenę na tę z dystrybutora.` },
      { q: 'Jak przeliczyć mpg na litry na 100 km?', a: 'Dla mpg amerykańskich: 235,215 podzielone przez mpg. Dla mpg brytyjskich: 282,481 podzielone przez mpg. Kalkulator robi to po wybraniu jednostki.' },
    ],
    sources: [{ name: 'Komisja Europejska, Weekly Oil Bulletin, ceny z podatkami (© Unia Europejska, CC BY 4.0)', url: fuel.url }],
    data: 'Obliczenia w Twojej przeglądarce. Średnie ceny w UE z datą, zapisane razem ze stroną.',
    examples: [
      { id: 'pl-petrol', title: '300 km w obie strony, dwie osoby', input: `300 km w jedną stronę, 6,5 l/100 km, benzyna po średniej cenie w Polsce ${m3(petrol)} za litr (Oil Bulletin, ${d}).`, result: `${n1(a.quantity)} litra na ${n0(a.km)} km, ${m(a.total)} za paliwo, ${m(a.perPerson)} na osobę.` },
      { id: 'pl-lpg', title: 'LPG z opłatą za autostradę, jedna osoba', input: `400 km, 9 l/100 km, LPG po średniej cenie w Polsce ${m3(lpg)} za litr, 15 € za autostradę.`, result: `${n1(b.quantity)} litra, ${m(b.fuelCost)} za paliwo plus 15 € opłat, razem ${m(b.total)}.` },
    ],
    ui: {
      allTools: 'Wszystkie narzędzia', continueIn: 'Kontynuuj w LIVDAR', shortAnswer: 'Krótka odpowiedź', examples: 'Przykłady obliczeń', input: 'Dane', result: 'Wynik',
      howItWorks: 'Jak to działa', limits: 'Ograniczenia i założenia', faq: 'Pytania', sources: 'Źródła i weryfikacja', reviewed: 'Zasady i źródła sprawdzone', related: 'Inne narzędzia', languages: 'Języki',
      previewHold: 'Podgląd: czeka na zatwierdzenie. Nieindeksowany i bez linków.', tools: 'Narzędzia',
    },
    tool: {
      fuel: 'Paliwo', fuels: { petrol95: 'Benzyna', diesel: 'Diesel', lpg: 'LPG', electric: 'Prąd' },
      distance: 'Odległość w jedną stronę', consumption: 'Spalanie', priceIn: 'Średnia cena w', ownPrice: 'Własna cena',
      pricePerKwh: 'Cena za kWh', pricePerGallon: 'Cena za galon', pricePerLitre: 'Cena za litr', people: 'Liczba osób', extras: 'Autostrady i parkingi', round: 'W obie strony',
      unitsAndCurrency: 'Jednostki i waluta', units: 'Jednostki', metric: 'km, litry', imperial: 'mile, galony', gallon: 'Galon', usGallon: 'Galon amerykański', ukGallon: 'Galon brytyjski', currency: 'Waluta',
      hint: (dd) => `Średnie ceny: Weekly Oil Bulletin Komisji Europejskiej, tydzień z ${dd}. © Unia Europejska, CC BY 4.0; przeliczone na EUR za litr.`,
      resultTitle: 'Koszt paliwa', check: 'Sprawdź zaznaczone wartości.', total: 'Razem', roundTrip: ', w obie strony', perPersonLine: 'na osobę',
      fuelWord: 'paliwo', electricityWord: 'prąd', tollsWord: 'autostrady i parkingi', perPerson: 'Na osobę', fuelUsed: 'Zużyte paliwo', energyUsed: 'Zużyta energia', per100km: 'Na 100 km', per100mi: 'Na 100 mil',
      explain: (country, kind, dd) => `Cena: średnia krajowa (${country}) dla ${kind === 'diesel' ? 'oleju napędowego' : kind === 'lpg' ? 'LPG' : 'benzyny Euro-super 95'} z podatkami, tydzień z ${dd}, z biuletynu Weekly Oil Bulletin Komisji Europejskiej (© Unia Europejska, CC BY 4.0), przeliczona z EUR za 1000 litrów na EUR za litr. To nie jest cena na żywo.`,
      noPrice: (kind) => `Biuletyn nie podaje ceny ${kind === 'lpg' ? 'LPG' : kind === 'diesel' ? 'oleju napędowego' : 'benzyny'} dla tego kraju. Wpisz własną cenę.`,
      err: { required: '{label}: uzupełnij to pole.', number: '{label}: wpisz liczbę.', whole: '{label}: wpisz liczbę całkowitą.', min: '{label}: co najmniej {n}.', max: '{label}: najwyżej {n}.' },
    },
    locale: L, defaults: { country: 'PL', currency: 'EUR' },
  };
}

export const FUEL_L10N = { de: de(), pl: pl() };
