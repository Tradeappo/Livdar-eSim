// Localized versions of the published Road Trip Fuel Cost Calculator
// (/en/toolkit/road-trip-fuel-cost-calculator/, components/toolkit/tools/FuelTool.jsx).
//
// Markets and slugs follow the measured demand in the private SEO register:
// DE "spritkostenrechner", PL "kalkulator paliwa", BR "calculadora de
// combustível", HU "üzemanyag kalkulátor" and RO "calculator combustibil", the
// non-English exact keywords measured for this tool. Same calculation, same
// data (EU Weekly Oil Bulletin, dated), same page structure; only the language,
// the number format, the starting country and, for Brazil, the consumption
// unit (km/l) change. Brazil is not in the bulletin: the Brazilian page starts
// from a price marked as an example and asks for the pump price. Routed on previews only
// until the owner approves (APPROVED_LOCALIZATIONS in edge-paths.js).

import fuel from '../../toolkit/data/fuel-prices.json' with { type: 'json' };
import { tripCost } from '../../toolkit/calc/fuel.js';
import { localeRules } from './locales.js';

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
      'Maut, Parken und Fähren, die Sie eingeben, kommen zur Summe hinzu; die Summe wird dann gleichmäßig auf alle Personen verteilt, die sich die Kosten teilen.',
    ],
    limits: [
      'Die EU-Preise sind nationale Durchschnittspreise mit Steuern aus dem Weekly Oil Bulletin der Europäischen Kommission für eine Woche. Es sind keine Live-Preise; an Autobahntankstellen ist es oft teurer.',
      'Der tatsächliche Verbrauch hängt von Tempo, Beladung, Strecke und Klimaanlage ab. Schnelles Fahren auf der Autobahn kann deutlich mehr verbrauchen als der Normwert.',
      'Die Strecke wird nicht berechnet: Übernehmen Sie die Entfernung aus Ihrem Routenplaner.',
      'Steuerliche Fahrtkosten (Entfernungspauschale, Kilometerpauschale) berechnet der Rechner nicht.',
    ],
    faq: [
      { q: 'Wie berechne ich die Spritkosten für eine Fahrt?', a: 'Strecke in km mal Verbrauch in Litern pro 100 km, geteilt durch 100, ergibt die Liter. Diese Menge mal der Preis pro Liter ergibt die Kosten.' },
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
      pricePerKwh: 'Preis pro kWh', pricePerGallon: 'Preis pro Gallone', pricePerLitre: 'Preis pro Liter', people: 'Personen, die sich die Kosten teilen', extras: 'Maut und Parken', round: 'Hin und zurück',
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

function pt() {
  const L = 'pt-BR', n1 = nf(L, 1), n0 = nf(L), brl = money(L, 'BRL'), d = date(L, fuel.asOf);
  // Example price, stated as such on the page: Brazil is not in the EU bulletin.
  const EX = 6;
  const a = tripCost({ distance: 430, consumption: 12, consumptionUnit: 'kmpl', price: EX, roundTrip: true, people: 2 });
  const b = tripCost({ distance: 600, consumption: 10, consumptionUnit: 'kmpl', price: EX, people: 1, extras: 45 });
  return {
    slug: 'calculadora-de-combustivel',
    name: 'Calculadora de combustível',
    line: 'Gasto com combustível e custo por pessoa',
    title: 'Calculadora de combustível: quanto custa a viagem | LIVDAR',
    description: 'Calcule o gasto com combustível de uma viagem pela distância, pelo consumo em km/l e pelo preço do litro. Divida o custo e some pedágios.',
    h1: 'Calculadora de combustível',
    intro: 'Digite a distância, o consumo do carro e o preço do litro: veja quantos litros vai gastar, o custo total, por pessoa e a cada 100 km.',
    answer: 'Gasto com combustível = distância / consumo (km/l) x preço do litro. Uma viagem de 500 km com um carro que faz 12 km/l, a R$ 6,00 o litro (preço de exemplo), usa 41,7 litros e custa R$ 250,00.',
    lead: 'O preço inicial é um exemplo: troque pelo preço da bomba. Para países da União Europeia, você também pode começar pela média oficial do país.',
    method: [
      'Com o consumo em km/l, os litros são a distância dividida pelo consumo. Com o consumo em litros por 100 km, são a distância vezes o consumo dividido por 100. O custo é esse volume vezes o preço do litro.',
      'Milhas, milhas por galão (americano e britânico) e preços por galão são convertidos pelas definições exatas: 1 milha = 1,609344 km, 1 galão americano = 3,785411784 litros, 1 galão britânico = 4,54609 litros.',
      'Para carro elétrico, use kWh a cada 100 km e o preço do kWh na mesma fórmula.',
      'Pedágios e estacionamento que você digitar entram no total, que depois é dividido pelo número de pessoas.',
    ],
    limits: [
      'A calculadora não tem preços do Brasil: o valor inicial é só um exemplo. Use o preço da bomba do posto onde vai abastecer.',
      'Carro flex: use o consumo e o preço do combustível que vai abastecer, gasolina ou etanol. O consumo com etanol costuma ser menor em km/l.',
      'O consumo real depende da velocidade, da carga, do trajeto e do ar-condicionado. Na estrada em alta velocidade o carro pode gastar bem mais que o valor do manual.',
      'A calculadora não calcula a distância: use a do seu aplicativo de rotas.',
    ],
    faq: [
      { q: 'Como calcular o gasto de combustível de uma viagem?', a: 'Divida a distância em km pelo consumo do carro em km/l para ter os litros. Multiplique os litros pelo preço do litro.' },
      { q: 'Os preços de combustível estão atualizados?', a: `A calculadora não traz preços do Brasil; digite o preço da bomba. Para países da União Europeia, há a média nacional publicada pela Comissão Europeia para uma semana (semana de ${d}), que não é um preço em tempo real.` },
      { q: 'Como converter km/l em litros por 100 km?', a: 'Divida 100 pelo valor em km/l: 12 km/l equivalem a 8,3 litros por 100 km. A calculadora aceita as duas unidades.' },
    ],
    sources: [{ name: 'Comissão Europeia, Weekly Oil Bulletin, preços com impostos (© União Europeia, CC BY 4.0)', url: fuel.url }],
    data: 'Cálculo feito no seu navegador. Médias da União Europeia com data, salvas junto com a página.',
    examples: [
      { id: 'pt-round', title: 'Ida e volta de 430 km, duas pessoas', input: `430 km só ida, ida e volta, carro que faz 12 km/l, R$ 6,00 por litro (preço de exemplo).`, result: `${n1(a.quantity)} litros para ${n0(a.km)} km, ${brl(a.total)} de combustível, ${brl(a.perPerson)} por pessoa.` },
      { id: 'pt-toll', title: 'Viagem com pedágio, sozinho', input: `600 km, 10 km/l, R$ 6,00 por litro (preço de exemplo), R$ 45,00 de pedágio.`, result: `${n1(b.quantity)} litros, ${brl(b.fuelCost)} de combustível mais R$ 45,00 de pedágio, ${brl(b.total)} no total.` },
    ],
    ui: {
      allTools: 'Todas as ferramentas', continueIn: 'Continue no LIVDAR', shortAnswer: 'A resposta curta', examples: 'Exemplos resolvidos', input: 'Dados', result: 'Resultado',
      howItWorks: 'Como é calculado', limits: 'Limites e premissas', faq: 'Perguntas', sources: 'Fontes e revisão', reviewed: 'Regras e fontes revisadas em', related: 'Ferramentas relacionadas', languages: 'Idiomas',
      previewHold: 'Prévia: aguardando aprovação. Não indexada e sem links.', tools: 'Ferramentas',
    },
    tool: {
      fuel: 'Combustível', fuels: { petrol95: 'Gasolina ou etanol', diesel: 'Diesel', lpg: 'GLP', electric: 'Elétrico' },
      distance: 'Distância só ida', consumption: 'Consumo', priceIn: 'Preço médio em', ownPrice: 'Meu preço',
      pricePerKwh: 'Preço do kWh', pricePerGallon: 'Preço do galão', pricePerLitre: 'Preço do litro', people: 'Pessoas dividindo', extras: 'Pedágio e estacionamento', round: 'Ida e volta',
      unitsAndCurrency: 'Unidades e moeda', units: 'Unidades', metric: 'km, litros por 100 km', kmpl: 'km, km/l', imperial: 'milhas, galões', gallon: 'Galão', usGallon: 'Galão americano', ukGallon: 'Galão britânico', currency: 'Moeda',
      hint: (dd) => `Preço inicial: valor de exemplo, troque pelo preço da bomba. Médias oficiais só para países da União Europeia: Weekly Oil Bulletin da Comissão Europeia, semana de ${dd} (© União Europeia, CC BY 4.0), em EUR por litro.`,
      resultTitle: 'Gasto com combustível', check: 'Confira os valores marcados acima.', total: 'Total', roundTrip: ', ida e volta', perPersonLine: 'por pessoa',
      fuelWord: 'combustível', electricityWord: 'energia', tollsWord: 'pedágio e estacionamento', perPerson: 'Por pessoa', fuelUsed: 'Combustível usado', energyUsed: 'Energia usada', per100km: 'A cada 100 km', per100mi: 'A cada 100 milhas',
      explain: (country, kind, dd) => `Preço: média nacional (${country}) de ${kind === 'diesel' ? 'diesel' : kind === 'lpg' ? 'GLP' : 'gasolina Euro-super 95'} com impostos, semana de ${dd}, do Weekly Oil Bulletin da Comissão Europeia (© União Europeia, CC BY 4.0), convertida de EUR por 1.000 litros para EUR por litro. Não é um preço em tempo real.`,
      noPrice: (kind) => `O boletim não tem preço de ${kind === 'lpg' ? 'GLP' : kind === 'diesel' ? 'diesel' : 'gasolina'} para este país. Digite o seu preço.`,
      err: { required: '{label}: preencha este campo.', number: '{label}: digite um número.', whole: '{label}: digite um número inteiro.', min: '{label}: no mínimo {n}.', max: '{label}: no máximo {n}.' },
    },
    hub: { title: 'Calculadoras grátis para viagem e mudança | LIVDAR', description: 'Calculadoras gratuitas do LIVDAR para viagem, mudança e trabalho. Na hora, no navegador, sem cadastro.', h1: 'Calculadoras para viagem, mudança e trabalho', intro: 'Ferramentas rápidas e gratuitas. Tudo é calculado no seu navegador.' },
    locale: L, defaults: { country: '', currency: 'BRL', units: 'kmpl', consumption: '12', price: '6.00' },
  };
}

function hu() {
  const L = 'hu-HU', n1 = nf(L, 1), n0 = nf(L), m = money(L), m3 = money(L, 'EUR', 3), d = date(L, fuel.asOf);
  const petrol = fuel.countries.HU.petrol95, diesel = fuel.countries.HU.diesel;
  const a = tripCost({ distance: 230, consumption: 6.5, price: petrol, roundTrip: true, people: 2 });
  const b = tripCost({ distance: 450, consumption: 5.5, price: diesel, people: 1, extras: 20 });
  return {
    slug: 'uzemanyag-kalkulator',
    name: 'Üzemanyag kalkulátor',
    line: 'Üzemanyagköltség és költség fejenként',
    title: 'Üzemanyag kalkulátor: az út költsége uniós árakkal | LIVDAR',
    description: 'Számolja ki egy út üzemanyagköltségét a távolságból, a fogyasztásból és az árból. Kezdhet egy uniós ország hivatalos átlagárával az Oil Bulletinből.',
    h1: 'Üzemanyag kalkulátor',
    intro: 'Adja meg a távolságot, a fogyasztást és az üzemanyag árát: látja a szükséges mennyiséget, a költséget, a fejenkénti és a 100 km-re jutó költséget.',
    answer: 'Üzemanyagköltség = távolság x fogyasztás / 100 x literár. Egy 500 km-es út 6,5 literes 100 km-enkénti fogyasztással és 1,80 eurós literárral 32,5 liter, a költség 58,50 €.',
    lead: 'Uniós országoknál a hivatalos országos átlagárral is kezdhet, majd átírhatja a kútnál látott árra.',
    method: [
      'Az üzemanyag mennyisége a távolság szorozva a fogyasztással (liter 100 km-en), osztva 100-zal. A költség ez a mennyiség szorozva a literárral.',
      'A mérföldet, a mérföld per gallont (amerikai és angol) és a gallononkénti árat a pontos definíciókkal váltja át: 1 mérföld = 1,609344 km, 1 amerikai gallon = 3,785411784 liter, 1 angol gallon = 4,54609 liter.',
      'Elektromos autónál ugyanez a képlet kWh per 100 km-rel és kWh-áron.',
      'A megadott útdíj, parkolás és komp hozzáadódik az összeghez, amelyet a kalkulátor elosztja az utasok számával.',
    ],
    limits: [
      'Az uniós árak az Európai Bizottság Weekly Oil Bulletin kiadványának egy heti, adókat tartalmazó országos átlagárai. Nem élő árak; az autópálya menti kutaknál gyakran drágább.',
      'A bulletin árai euróban vannak. Forintban számoláshoz írja be a kútnál látott árat, és válassza a HUF pénznemet.',
      'A valós fogyasztás a sebességtől, a terheléstől, az útvonaltól és a klímától függ. Gyors autópályás haladásnál jóval több lehet a gyári értéknél.',
      'A kalkulátor nem számol távolságot: vegye át az útvonaltervezőből.',
    ],
    faq: [
      { q: 'Hogyan számolom ki egy út üzemanyagköltségét?', a: 'A távolságot (km) szorozza meg a fogyasztással (liter 100 km-en), és ossza el 100-zal: ez a liter. Ezt szorozza meg a literárral.' },
      { q: 'Naprakészek az üzemanyagárak?', a: `Nem. Az Európai Bizottság által egy hétre közzétett országos átlagárak (${d} hete). Írja át a kútnál látott árra.` },
      { q: 'Hogyan váltom át az mpg-t liter per 100 km-re?', a: 'Amerikai mpg esetén 235,215 osztva az mpg-vel, angol mpg esetén 282,481 osztva az mpg-vel. A kalkulátor ezt elvégzi, ha kiválasztja a mértékegységet.' },
    ],
    sources: [{ name: 'Európai Bizottság, Weekly Oil Bulletin, adókat tartalmazó árak (© Európai Unió, CC BY 4.0)', url: fuel.url }],
    data: 'A számítás a böngészőjében történik. Dátummal ellátott uniós átlagárak, az oldallal együtt tárolva.',
    examples: [
      { id: 'hu-petrol', title: '230 km oda-vissza, két fő', input: `230 km egy irányba, 6,5 l/100 km, benzin a magyar átlagáron, ${m3(petrol)} literenként (Oil Bulletin, ${d}).`, result: `${n1(a.quantity)} liter ${n0(a.km)} km-re, ${m(a.total)} üzemanyag, fejenként ${m(a.perPerson)}.` },
      { id: 'hu-diesel', title: 'Dízel útdíjjal, egyedül', input: `450 km, 5,5 l/100 km, dízel a magyar átlagáron, ${m3(diesel)} literenként, ${m(20)} útdíj.`, result: `${n1(b.quantity)} liter, ${m(b.fuelCost)} üzemanyag és ${m(20)} útdíj, összesen ${m(b.total)}.` },
    ],
    ui: {
      allTools: 'Összes eszköz', continueIn: 'Folytatás a LIVDAR-ban', shortAnswer: 'A rövid válasz', examples: 'Kidolgozott példák', input: 'Adatok', result: 'Eredmény',
      howItWorks: 'Így számol', limits: 'Korlátok és feltételezések', faq: 'Kérdések', sources: 'Források és ellenőrzés', reviewed: 'Szabályok és források ellenőrizve:', related: 'További eszközök', languages: 'Nyelvek',
      previewHold: 'Előnézet: jóváhagyásra vár. Nincs indexelve és nincs belinkelve.', tools: 'Eszközök',
    },
    tool: {
      fuel: 'Üzemanyag', fuels: { petrol95: 'Benzin', diesel: 'Dízel', lpg: 'Autógáz (LPG)', electric: 'Elektromos' },
      distance: 'Távolság egy irányba', consumption: 'Fogyasztás', priceIn: 'Átlagár itt:', ownPrice: 'Saját ár',
      pricePerKwh: 'kWh-ár', pricePerGallon: 'Gallonár', pricePerLitre: 'Literár', people: 'Utasok száma', extras: 'Útdíj és parkolás', round: 'Oda-vissza',
      unitsAndCurrency: 'Mértékegységek és pénznem', units: 'Mértékegységek', metric: 'km, liter', imperial: 'mérföld, gallon', gallon: 'Gallon', usGallon: 'Amerikai gallon', ukGallon: 'Angol gallon', currency: 'Pénznem',
      hint: (dd) => `Átlagárak: az Európai Bizottság Weekly Oil Bulletin kiadványa, ${dd} hete. © Európai Unió, CC BY 4.0; euró per literre átszámítva.`,
      resultTitle: 'Üzemanyagköltség', check: 'Ellenőrizze a megjelölt értékeket.', total: 'Összesen', roundTrip: ', oda-vissza', perPersonLine: 'fejenként',
      fuelWord: 'üzemanyag', electricityWord: 'áram', tollsWord: 'útdíj és parkolás', perPerson: 'Fejenként', fuelUsed: 'Felhasznált üzemanyag', energyUsed: 'Felhasznált energia', per100km: '100 km-enként', per100mi: '100 mérföldenként',
      explain: (country, kind, dd) => `Ár: ${country} országos átlagára (${kind === 'diesel' ? 'dízel' : kind === 'lpg' ? 'autógáz' : 'Euro-super 95 benzin'}), adókkal, ${dd} hete, az Európai Bizottság Weekly Oil Bulletin kiadványából (© Európai Unió, CC BY 4.0), 1000 literenkénti euróból literenkénti euróra átszámítva. Nem élő ár.`,
      noPrice: (kind) => `A bulletinben nincs ${kind === 'lpg' ? 'autógáz' : kind === 'diesel' ? 'dízel' : 'benzin'}ár ehhez az országhoz. Adja meg a saját árát.`,
      err: { required: '{label}: kérjük, töltse ki.', number: '{label}: számot adjon meg.', whole: '{label}: egész számot adjon meg.', min: '{label}: legalább {n}.', max: '{label}: legfeljebb {n}.' },
    },
    hub: { title: 'Ingyenes kalkulátorok utazáshoz és költözéshez | LIVDAR', description: 'A LIVDAR ingyenes kalkulátorai utazáshoz, költözéshez és munkához. Azonnal, a böngészőben, regisztráció nélkül.', h1: 'Kalkulátorok utazáshoz, költözéshez és munkához', intro: 'Gyors, ingyenes eszközök. Minden a böngészőjében számolódik.' },
    locale: L, defaults: { country: 'HU', currency: 'EUR' },
  };
}

function ro() {
  const L = 'ro-RO', n1 = nf(L, 1), n0 = nf(L), m = money(L), m3 = money(L, 'EUR', 3), d = date(L, fuel.asOf);
  const petrol = fuel.countries.RO.petrol95, diesel = fuel.countries.RO.diesel;
  const a = tripCost({ distance: 170, consumption: 6.5, price: petrol, roundTrip: true, people: 2 });
  const b = tripCost({ distance: 450, consumption: 5.5, price: diesel, people: 1, extras: 15 });
  return {
    slug: 'calculator-combustibil',
    name: 'Calculator combustibil',
    line: 'Costul combustibilului și costul de persoană',
    title: 'Calculator combustibil: costul drumului cu prețuri din UE | LIVDAR',
    description: 'Calculează costul combustibilului pentru un drum din distanță, consum și preț. Poți porni de la prețul mediu oficial al unei țări din UE, din Oil Bulletin.',
    h1: 'Calculator combustibil',
    intro: 'Introdu distanța, consumul și prețul combustibilului: vezi câți litri folosești, costul total, costul de persoană și la 100 km.',
    answer: 'Cost combustibil = distanță x consum / 100 x preț pe litru. Un drum de 500 km cu un consum de 6,5 litri la 100 km și un preț de 1,80 € pe litru folosește 32,5 litri și costă 58,50 €.',
    lead: 'Pentru țările din UE poți porni de la prețul mediu național oficial și îl poți înlocui cu prețul de la pompă.',
    method: [
      'Cantitatea de combustibil este distanța înmulțită cu consumul (litri la 100 km) și împărțită la 100. Costul este această cantitate înmulțită cu prețul pe litru.',
      'Milele, milele pe galon (american și britanic) și prețurile pe galon sunt convertite după definițiile exacte: 1 milă = 1,609344 km, 1 galon american = 3,785411784 litri, 1 galon britanic = 4,54609 litri.',
      'Pentru mașini electrice, aceeași formulă folosește kWh la 100 km și prețul pe kWh.',
      'Taxele de drum, parcarea și feribotul pe care le introduci se adaugă la total, care apoi se împarte la numărul de persoane.',
    ],
    limits: [
      'Prețurile din UE sunt medii naționale cu taxe, din Weekly Oil Bulletin al Comisiei Europene, pentru o singură săptămână. Nu sunt prețuri în timp real; pe autostradă poate fi mai scump.',
      'Prețurile din buletin sunt în euro. Pentru a calcula în lei, introdu prețul de la pompă și alege RON la monedă.',
      'Consumul real depinde de viteză, încărcătură, traseu și aerul condiționat. La viteză mare pe autostradă poate fi mult peste valoarea din fișa tehnică.',
      'Calculatorul nu calculează distanța: folosește distanța din aplicația de rute.',
    ],
    faq: [
      { q: 'Cum calculez costul combustibilului pentru un drum?', a: 'Înmulțește distanța în km cu consumul în litri la 100 km și împarte la 100: obții litrii. Înmulțește litrii cu prețul pe litru.' },
      { q: 'Sunt actuale prețurile la carburanți?', a: `Nu. Sunt mediile naționale publicate de Comisia Europeană pentru o săptămână (săptămâna din ${d}). Înlocuiește prețul cu cel de la pompă.` },
      { q: 'Cum transform mpg în litri la 100 km?', a: 'Pentru mpg americane: 235,215 împărțit la mpg. Pentru mpg britanice: 282,481 împărțit la mpg. Calculatorul face asta când alegi unitatea.' },
    ],
    sources: [{ name: 'Comisia Europeană, Weekly Oil Bulletin, prețuri cu taxe (© Uniunea Europeană, CC BY 4.0)', url: fuel.url }],
    data: 'Calculul se face în browserul tău. Prețuri medii din UE, cu dată, salvate împreună cu pagina.',
    examples: [
      { id: 'ro-petrol', title: '170 km dus-întors, două persoane', input: `170 km dus, 6,5 l/100 km, benzină la prețul mediu din România, ${m3(petrol)} pe litru (Oil Bulletin, ${d}).`, result: `${n1(a.quantity)} litri pentru ${n0(a.km)} km, ${m(a.total)} combustibil, ${m(a.perPerson)} de persoană.` },
      { id: 'ro-diesel', title: 'Motorină cu taxă de drum, o persoană', input: `450 km, 5,5 l/100 km, motorină la prețul mediu din România, ${m3(diesel)} pe litru, ${m(15)} taxe de drum.`, result: `${n1(b.quantity)} litri, ${m(b.fuelCost)} combustibil plus ${m(15)} taxe, în total ${m(b.total)}.` },
    ],
    ui: {
      allTools: 'Toate instrumentele', continueIn: 'Continuă în LIVDAR', shortAnswer: 'Răspunsul pe scurt', examples: 'Exemple rezolvate', input: 'Date', result: 'Rezultat',
      howItWorks: 'Cum se calculează', limits: 'Limite și ipoteze', faq: 'Întrebări', sources: 'Surse și verificare', reviewed: 'Reguli și surse verificate la', related: 'Alte instrumente', languages: 'Limbi',
      previewHold: 'Previzualizare: așteaptă aprobarea. Neindexată și fără linkuri.', tools: 'Instrumente',
    },
    tool: {
      fuel: 'Combustibil', fuels: { petrol95: 'Benzină', diesel: 'Motorină', lpg: 'GPL', electric: 'Electric' },
      distance: 'Distanța dus', consumption: 'Consum', priceIn: 'Preț mediu în', ownPrice: 'Prețul meu',
      pricePerKwh: 'Preț pe kWh', pricePerGallon: 'Preț pe galon', pricePerLitre: 'Preț pe litru', people: 'Persoane care împart', extras: 'Taxe de drum și parcare', round: 'Dus-întors',
      unitsAndCurrency: 'Unități și monedă', units: 'Unități', metric: 'km, litri', imperial: 'mile, galoane', gallon: 'Galon', usGallon: 'Galon american', ukGallon: 'Galon britanic', currency: 'Monedă',
      hint: (dd) => `Prețuri medii: Weekly Oil Bulletin al Comisiei Europene, săptămâna din ${dd}. © Uniunea Europeană, CC BY 4.0; convertite în EUR pe litru.`,
      resultTitle: 'Costul combustibilului', check: 'Verifică valorile marcate mai sus.', total: 'Total', roundTrip: ', dus-întors', perPersonLine: 'de persoană',
      fuelWord: 'combustibil', electricityWord: 'energie electrică', tollsWord: 'taxe de drum și parcare', perPerson: 'De persoană', fuelUsed: 'Combustibil folosit', energyUsed: 'Energie folosită', per100km: 'La 100 km', per100mi: 'La 100 de mile',
      explain: (country, kind, dd) => `Preț: media națională (${country}) pentru ${kind === 'diesel' ? 'motorină' : kind === 'lpg' ? 'GPL' : 'benzină Euro-super 95'}, cu taxe, săptămâna din ${dd}, din Weekly Oil Bulletin al Comisiei Europene (© Uniunea Europeană, CC BY 4.0), convertită din EUR la 1.000 de litri în EUR pe litru. Nu este un preț în timp real.`,
      noPrice: (kind) => `Buletinul nu are preț pentru ${kind === 'lpg' ? 'GPL' : kind === 'diesel' ? 'motorină' : 'benzină'} în această țară. Introdu prețul tău.`,
      err: { required: '{label}: completează câmpul.', number: '{label}: introdu un număr.', whole: '{label}: introdu un număr întreg.', min: '{label}: cel puțin {n}.', max: '{label}: cel mult {n}.' },
    },
    hub: { title: 'Calculatoare gratuite pentru călătorii și mutare | LIVDAR', description: 'Calculatoarele gratuite LIVDAR pentru călătorii, mutare și muncă. Imediat, în browser, fără cont.', h1: 'Calculatoare pentru călătorii, mutare și muncă', intro: 'Instrumente rapide și gratuite. Totul se calculează în browserul tău.' },
    locale: L, defaults: { country: 'RO', currency: 'EUR' },
  };
}

function fr() {
  const L = 'fr-FR', n1 = nf(L, 1), n0 = nf(L), m = money(L), m3 = money(L, 'EUR', 3), d = date(L, fuel.asOf);
  const petrol = fuel.countries.FR.petrol95, diesel = fuel.countries.FR.diesel;
  const a = tripCost({ distance: 465, consumption: 6.5, price: petrol, roundTrip: true, people: 2 });
  const b = tripCost({ distance: 780, consumption: 5.2, price: diesel, people: 1, extras: 60 });
  return {
    slug: 'calcul-essence-trajet',
    name: 'Calcul essence trajet',
    line: 'Coût du carburant et coût par personne',
    title: 'Calcul essence trajet : coût du carburant avec les prix UE | LIVDAR',
    description: 'Calculez le coût en carburant d\'un trajet à partir de la distance, de la consommation et du prix. Partez du prix moyen officiel d\'un pays de l\'UE.',
    h1: 'Calcul du coût de l\'essence d\'un trajet',
    intro: 'Saisissez la distance, la consommation et le prix du carburant : vous obtenez la quantité, le coût, le coût par personne et pour 100 km.',
    answer: 'Coût du carburant = distance x consommation / 100 x prix au litre. Un trajet de 500 km à 6,5 litres aux 100 km avec un litre à 1,80 € consomme 32,5 litres et coûte 58,50 €.',
    lead: 'Pour les pays de l\'UE, vous pouvez partir du prix moyen national officiel, puis le remplacer par le prix affiché à la pompe.',
    method: [
      'La quantité de carburant est la distance multipliée par la consommation (litres aux 100 km), divisée par 100. Le coût est cette quantité multipliée par le prix au litre.',
      'Les miles, les miles par gallon (américain et britannique) et les prix au gallon sont convertis avec les définitions exactes : 1 mile = 1,609344 km, 1 gallon américain = 3,785411784 litres, 1 gallon britannique = 4,54609 litres.',
      'Pour une voiture électrique, le calcul utilise des kWh aux 100 km et un prix par kWh dans la même formule.',
      'Les péages, le stationnement et les ferries que vous saisissez s\'ajoutent au total, qui est ensuite divisé par le nombre de passagers.',
    ],
    limits: [
      'Les prix UE sont des moyennes nationales, taxes comprises, publiées par la Commission européenne dans le Weekly Oil Bulletin pour une semaine. Ce ne sont pas des prix en temps réel ; sur autoroute, le carburant est souvent plus cher.',
      'La consommation réelle dépend de la vitesse, de la charge, du parcours et de la climatisation. À 130 km/h sur autoroute, elle peut dépasser nettement la valeur homologuée.',
      'La distance n\'est pas calculée : reprenez celle de votre calculateur d\'itinéraire.',
      'Le calculateur ne calcule pas les frais kilométriques fiscaux (barème kilométrique).',
    ],
    faq: [
      { q: 'Comment calculer le coût de l\'essence pour un trajet ?', a: 'Multipliez la distance en km par la consommation en litres aux 100 km et divisez par 100 : vous obtenez les litres. Multipliez-les par le prix au litre pour obtenir le coût.' },
      { q: 'Les prix du carburant sont-ils à jour ?', a: `Non. Ce sont les moyennes nationales publiées par la Commission européenne pour une semaine (semaine du ${d}). Remplacez le prix par celui de la pompe.` },
      { q: 'Comment convertir des mpg en litres aux 100 km ?', a: 'Pour des mpg américains : 235,215 divisé par les mpg. Pour des mpg britanniques : 282,481 divisé par les mpg. Le calculateur le fait si vous choisissez l\'unité.' },
    ],
    sources: [{ name: 'Commission européenne, Weekly Oil Bulletin, prix taxes comprises (© Union européenne, CC BY 4.0)', url: fuel.url }],
    data: 'Calcul effectué dans votre navigateur. Prix moyens UE datés, enregistrés avec la page.',
    examples: [
      { id: 'fr-petrol', title: 'Paris-Lyon aller-retour, deux personnes', input: `465 km aller, 6,5 l/100 km, essence au prix moyen français de ${m3(petrol)} le litre (Oil Bulletin, ${d}).`, result: `${n1(a.quantity)} litres pour ${n0(a.km)} km, ${m(a.total)} de carburant, ${m(a.perPerson)} par personne.` },
      { id: 'fr-diesel', title: 'Gazole avec péages, seul', input: `780 km, 5,2 l/100 km, gazole au prix moyen français de ${m3(diesel)} le litre, 60 € de péages.`, result: `${n1(b.quantity)} litres, ${m(b.fuelCost)} de carburant plus 60 € de péages, ${m(b.total)} au total.` },
    ],
    ui: {
      allTools: 'Tous les outils', continueIn: 'Continuer sur LIVDAR', shortAnswer: 'La réponse courte', examples: 'Exemples de calcul', input: 'Saisie', result: 'Résultat',
      howItWorks: 'Comment est fait le calcul', limits: 'Limites et hypothèses', faq: 'Questions', sources: 'Sources et vérification', reviewed: 'Règles et sources vérifiées le', related: 'Autres outils', languages: 'Langues',
      previewHold: 'Aperçu : en attente de validation. Non indexé et sans liens.', tools: 'Outils',
    },
    tool: {
      fuel: 'Carburant', fuels: { petrol95: 'Essence', diesel: 'Gazole', lpg: 'GPL', electric: 'Électrique' },
      distance: 'Distance aller', consumption: 'Consommation', priceIn: 'Prix moyen du pays', ownPrice: 'Mon prix',
      pricePerKwh: 'Prix par kWh', pricePerGallon: 'Prix au gallon', pricePerLitre: 'Prix au litre', people: 'Personnes qui partagent les frais', extras: 'Péages et stationnement', round: 'Aller-retour',
      unitsAndCurrency: 'Unités et devise', units: 'Unités', metric: 'km, litres', imperial: 'miles, gallons', gallon: 'Gallon', usGallon: 'Gallon américain', ukGallon: 'Gallon britannique', currency: 'Devise',
      hint: (dd) => `Prix moyens : Weekly Oil Bulletin de la Commission européenne, semaine du ${dd}. © Union européenne, CC BY 4.0 ; convertis en EUR par litre.`,
      resultTitle: 'Coût du carburant', check: 'Vérifiez les valeurs signalées ci-dessus.', total: 'Total', roundTrip: ', aller-retour', perPersonLine: 'par personne',
      fuelWord: 'carburant', electricityWord: 'électricité', tollsWord: 'péages et stationnement', perPerson: 'Par personne', fuelUsed: 'Carburant consommé', energyUsed: 'Énergie consommée', per100km: 'Aux 100 km', per100mi: 'Aux 100 miles',
      explain: (country, kind, dd) => `Prix : moyenne nationale (${country}) pour ${kind === 'diesel' ? 'le gazole' : kind === 'lpg' ? 'le GPL' : 'le SP95'}, taxes comprises, semaine du ${dd}, d'après le Weekly Oil Bulletin de la Commission européenne. Remplacez-le par le prix à la pompe.`,
      noPrice: (kind) => `Le bulletin ne donne pas de prix pour ${kind === 'lpg' ? 'le GPL' : kind === 'diesel' ? 'le gazole' : 'l\'essence'} dans ce pays. Saisissez votre prix.`,
      err: { required: '{label} : à remplir.', number: '{label} : saisissez un nombre.', whole: '{label} : saisissez un nombre entier.', min: '{label} : au moins {n}.', max: '{label} : au plus {n}.' },
    },
    locale: L, defaults: { country: 'FR', currency: 'EUR' },
  };
}

function ja() {
  // Japan is not in the EU bulletin: like the Brazilian page, the Japanese page
  // starts from a price marked as an example, in the page currency, with
  // consumption in km/L, the unit on Japanese fuel economy labels.
  const L = 'ja-JP', cur = localeRules('ja').currency, n1 = nf(L, 1), n0 = nf(L), yen = money(L, cur), d = date(L, fuel.asOf);
  const EX = 170, TOLL = 8000;
  const a = tripCost({ distance: 250, consumption: 15, consumptionUnit: 'kmpl', price: EX, roundTrip: true, people: 2 });
  const b = tripCost({ distance: 400, consumption: 12, consumptionUnit: 'kmpl', price: EX, people: 1, extras: TOLL });
  const c = tripCost({ distance: 500, consumption: 15, consumptionUnit: 'kmpl', price: EX });
  return {
    slug: 'gasorin-dai-keisan',
    name: 'ガソリン代計算',
    line: 'ドライブのガソリン代と1人あたりの費用',
    title: 'ガソリン代計算: 距離と燃費からドライブの費用を計算 | LIVDAR',
    description: '走行距離、燃費（km/L）、1リットルあたりの価格から、ドライブや帰省のガソリン代を計算します。高速料金や駐車場代を足して、人数で割った1人あたりの費用もわかります。',
    h1: 'ガソリン代計算ツール',
    intro: '距離、燃費、ガソリン価格を入力すると、必要なガソリンの量、費用の合計、1人あたりと100 kmあたりの費用がわかります。',
    answer: `ガソリン代 = 距離 ÷ 燃費（km/L） × 1リットルあたりの価格。燃費${n0(15)} km/Lの車で${n0(c.km)} km走る場合、1リットル${yen(EX)}（例の価格）なら必要なガソリンは${n1(c.quantity)}リットルで、ガソリン代は${yen(c.total)}です。`,
    lead: '最初に入っている価格は例です。給油するガソリンスタンドの価格に置き換えてください。EU諸国については、公式の全国平均価格から始めることもできます。',
    method: [
      '燃費がkm/Lの場合、必要なリットル数は距離 ÷ 燃費です。L/100 kmの場合は距離 × 燃費 ÷ 100です。費用はその量 × 1リットルあたりの価格です。',
      'マイル、マイル毎ガロン（米国式と英国式）、ガロンあたりの価格は、正確な定義で換算します。1マイル = 1.609344 km、1米ガロン = 3.785411784リットル、1英ガロン = 4.54609リットルです。',
      '電気自動車は、100 kmあたりのkWhと1 kWhあたりの価格で同じ式を使います。',
      '入力した高速料金や駐車場代は合計に加え、その合計を人数で割ります。',
    ],
    limits: [
      'この計算ツールには日本のガソリン価格のデータはありません。最初の価格は例にすぎないので、実際に給油する店の価格を入力してください。',
      '実際の燃費は、速度、荷物、道路状況、エアコンの使用によって変わり、カタログ燃費より悪くなることがあります。',
      '距離は計算しません。ルート検索アプリなどで調べた距離を入力してください。',
      '高速料金も計算しません。料金検索で調べた金額を入力してください。',
    ],
    faq: [
      { q: 'ドライブのガソリン代はどう計算しますか？', a: '走行距離（km）を車の燃費（km/L）で割ると、必要なリットル数がわかります。それに1リットルあたりの価格を掛けるとガソリン代になります。' },
      { q: 'ガソリン価格は最新のものですか？', a: `この計算ツールには日本の価格はありません。ガソリンスタンドの価格を入力してください。EU諸国については、欧州委員会が1週間分として公表した全国平均価格（${d}の週）を使えますが、リアルタイムの価格ではありません。` },
      { q: 'km/LとL/100 kmはどう換算しますか？', a: `100をkm/Lの値で割ります。15 km/Lは約${n1(100 / 15)} L/100 kmです。計算ツールはどちらの単位でも使えます。` },
    ],
    sources: [{ name: '欧州委員会 Weekly Oil Bulletin、税込価格（© European Union, CC BY 4.0）', url: fuel.url }],
    data: 'お使いのブラウザで計算します。EUの平均価格は日付つきで、ページと一緒に保存されています。',
    examples: [
      { id: 'ja-round', title: '片道250 kmを往復、2人で割り勘', input: `片道250 km、往復、燃費15 km/L、1リットル${yen(EX)}（例の価格）。`, result: `${n0(a.km)} kmで${n1(a.quantity)}リットル、ガソリン代${yen(a.total)}、1人あたり${yen(a.perPerson)}。` },
      { id: 'ja-toll', title: '高速料金を含めて1人で', input: `400 km、燃費12 km/L、1リットル${yen(EX)}（例の価格）、高速料金と駐車場代${yen(TOLL)}。`, result: `${n1(b.quantity)}リットル、ガソリン代${yen(b.fuelCost)}と高速料金など${yen(TOLL)}で、合計${yen(b.total)}。` },
    ],
    ui: {
      allTools: 'すべてのツール', continueIn: 'LIVDARで続ける', shortAnswer: '簡単な答え', examples: '計算例', input: '入力', result: '結果',
      howItWorks: '計算方法', limits: '制限と前提', faq: 'よくある質問', sources: '出典と確認', reviewed: '規則と出典の確認日', related: '関連ツール', languages: '言語',
      previewHold: 'プレビュー: 承認待ちです。インデックスされず、リンクもされていません。', tools: 'ツール',
    },
    tool: {
      fuel: '燃料', fuels: { petrol95: 'ガソリン', diesel: '軽油（ディーゼル）', lpg: 'LPガス', electric: '電気' },
      distance: '片道の距離', consumption: '燃費', priceIn: '平均価格を使う国', ownPrice: '自分で価格を入力',
      pricePerKwh: '1 kWhあたりの価格', pricePerGallon: '1ガロンあたりの価格', pricePerLitre: '1リットルあたりの価格', people: '割り勘の人数', extras: '高速料金と駐車場代', round: '往復',
      unitsAndCurrency: '単位と通貨', units: '単位', metric: 'km、L/100 km', kmpl: 'km、km/L', imperial: 'マイル、ガロン', gallon: 'ガロン', usGallon: '米ガロン', ukGallon: '英ガロン', currency: '通貨',
      hint: (dd) => `最初の価格は例です。給油する店の価格に置き換えてください。公式の平均価格はEU諸国のみです: 欧州委員会 Weekly Oil Bulletin、${dd}の週（© European Union, CC BY 4.0）、1リットルあたりのユーロ。`,
      resultTitle: 'ガソリン代', check: '印のついた上の値を確認してください。', total: '合計', roundTrip: '（往復）', perPersonLine: '（1人あたり）',
      fuelWord: 'ガソリン代', electricityWord: '電気代', tollsWord: '高速料金と駐車場代', perPerson: '1人あたり', fuelUsed: '燃料の量', energyUsed: '電力量', per100km: '100 kmあたり', per100mi: '100マイルあたり',
      explain: (country, kind, dd) => `価格: ${country}の${kind === 'diesel' ? '軽油' : kind === 'lpg' ? 'LPガス' : 'ガソリン（Euro-super 95）'}の全国平均（税込）、${dd}の週。欧州委員会 Weekly Oil Bulletin（© European Union, CC BY 4.0）の1,000リットルあたりのユーロを、1リットルあたりのユーロに換算したものです。リアルタイムの価格ではありません。`,
      noPrice: (kind) => `この国については、公表データに${kind === 'lpg' ? 'LPガス' : kind === 'diesel' ? '軽油' : 'ガソリン'}の価格がありません。価格を入力してください。`,
      err: { required: '{label}を入力してください。', number: '{label}には数値を入力してください。', whole: '{label}には整数を入力してください。', min: '{label}は{n}以上にしてください。', max: '{label}は{n}以下にしてください。' },
    },
    locale: L, defaults: { country: '', currency: cur, units: 'kmpl', consumption: '15', price: String(EX) },
  };
}

export const FUEL_L10N = { de: de(), pl: pl(), pt: pt(), hu: hu(), ro: ro(), fr: fr(), ja: ja() };

// The language of one fuel page in a form the server page can pass to the
// tool in the browser (strings only), so the published calculator never
// downloads the other languages. Texts that take a value become templates:
// {dd} for the bulletin week, {country} for the country name, one per fuel.
const KINDS = ['petrol95', 'diesel', 'lpg', 'electric'];
export function fuelClientL10n(lang) {
  const p = FUEL_L10N[lang];
  if (!p) return null;
  const { hint, explain, noPrice, ...rest } = p.tool;
  const tool = {
    ...rest,
    hint: hint('{dd}'),
    explain: Object.fromEntries(KINDS.map((k) => [k, explain('{country}', k, '{dd}')])),
    noPrice: Object.fromEntries(KINDS.map((k) => [k, noPrice(k)])),
  };
  return { slug: p.slug, locale: p.locale, defaults: p.defaults, tool };
}
