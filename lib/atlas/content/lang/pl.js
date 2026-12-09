// Polskie teksty stron Atlasu.
//
// Każde zdanie zostało napisane po polsku, a nie przetłumaczone z angielskiego.
// Liczby pochodzą z magazynu danych, wybór zdania zależy od danych, a długiej
// pauzy nie ma tu nigdzie.

export default {
  language: 'pl',
  sections: {
    'cost-of-living': 'Koszty życia',
    'salaries': 'Wynagrodzenia',
    'tools': 'Kalkulatory',
    'rankings': 'Rankingi',
    'best-time': 'Kiedy jechać',
    'city-weather': 'Klimat miesiąc po miesiącu',
    'where-to-stay': 'Dzielnice miasta',
    'rent-increase': 'Wzrost czynszu',
    'sport': 'Sport',
    'holidays': 'Dni wolne od pracy',
  },
  ui: {
    home: 'Livdar',
    atAGlance: 'W skrócie',
    sources: 'Źródła',
    questions: 'Pytania',
    related: 'Powiązane strony',
    method: 'Jak to zmierzono',
    measure: 'Wskaźnik',
    value: 'Wartość',
    unit: 'Jednostka',
    year: 'Rok',
    source: 'Źródło',
    country: 'Kraj',
    rank: 'Miejsce',
    crumbs: 'Ścieżka nawigacji',
    volume: 'Objętość',
    distance: 'Odległość',
    estimate: 'Szacunek',
    updated: (d) => 'Sprawdzono ' + d,
    notAQuote: 'To są wartości zmierzone, a nie wycena.',
  },
  units: {
    'index-eu27-100': 'indeks, średnia UE = 100',
    'ratio-us-1': 'stosunek, Stany Zjednoczone = 1',
    'eur-month': 'euro miesięcznie',
    percent: 'procent',
  },
  basket: {
    A01: 'Wszystko, co kupuje gospodarstwo domowe',
    A0101: 'Żywność i napoje bezalkoholowe',
    A0102: 'Alkohol i tytoń',
    A0103: 'Odzież i obuwie',
    A0104: 'Mieszkanie, woda i energia',
    A0105: 'Meble i wyposażenie domu',
    A0106: 'Zdrowie',
    A0107: 'Transport',
    A0108: 'Telefon i internet',
    A0109: 'Rekreacja i kultura',
    A0110: 'Edukacja',
    A0111: 'Restauracje i hotele',
    A0112: 'Pozostałe towary i usługi',
    GDP: 'Poziom cen w całej gospodarce',
    PRICE_LEVEL: 'Poziom cen w całej gospodarce',
  },
  salary: {
    grossMonthly: 'Przeciętne wynagrodzenie brutto miesięcznie',
    netMonthly: 'Przeciętne wynagrodzenie netto miesięcznie',
    minimumWageMonthly: 'Ustawowa płaca minimalna miesięcznie',
    taxWedge: 'Podatki i składki',
  },
  // Optional, and only in the packs that have it: answer-led cost of living
  // snippets for the pages listed in COL_ANSWER_SNIPPETS (lib/atlas/atlas-model.js).
  colAnswer: {
    // The home market the answer-led titles compare with. A Polish reader
    // asking whether life somewhere is expensive means compared with Poland.
    home: { iso2: 'PL' },
    // Answer-led title for the pages listed in COL_ANSWER_SNIPPETS: the
    // difference to Poland on the same Eurostat price level index and year,
    // computed by the model (colVsHome). No comparable value, or a heading
    // this cannot read the place from, gives null and the regular title.
    title: (h, { vsHome } = {}) => {
      const m = /^Koszty życia ((?:w|we|na) .+)$/.exec(h);
      if (!m || !vsHome || typeof vsHome.pct !== 'number') return null;
      const p = vsHome.pct;
      const gap = p === 0 ? 'Ceny jak w Polsce' : 'O ' + Math.abs(p) + '% ' + (p > 0 ? 'drożej' : 'taniej') + ' niż w Polsce';
      const short = 'Czy życie ' + m[1] + ' jest drogie? ' + gap;
      const long = short + ' (' + vsHome.year + ')';
      return long.length <= 70 ? long : short;
    },
  },
  col: {
    heading: ({ kwHeading }) => kwHeading,
    title: (h) => h + ': co naprawdę mówi poziom cen',
    h1: (h) => h,
    description: ({ c, value, year }) => ((x) => x.charAt(0).toUpperCase() + x.slice(1))(c) + ': ile kosztuje tam życie, zmierzone a nie oszacowane: poziom cen wynosi ' + value + ' za rok ' + year + ', z podziałem na kategorie i źródłem przy każdej liczbie.',
    answerIndex: ({ c, value, diff, year }) => diff === 0
      ? c + ' leży dokładnie na średniej Unii Europejskiej: poziom cen wynosi ' + value + ', gdy średnia to 100, pomiar za rok ' + year + '.'
      : c + ' ma poziom cen ' + value + ', gdy średnia Unii Europejskiej wynosi 100, pomiar za rok ' + year + '. Koszyk zakupów kosztuje tam około ' + Math.abs(diff) + ' procent ' + (diff > 0 ? 'więcej' : 'mniej') + ' niż ten sam koszyk w całej Unii.',
    answerRatio: ({ c, value, pct, year }) => c + ' ma poziom cen ' + value + ' wobec Stanów Zjednoczonych na poziomie 1, pomiar za rok ' + year + '. Towary i usługi kosztują tam mniej więcej ' + Math.abs(pct) + ' procent ' + (pct > 0 ? 'więcej' : 'mniej') + ' niż w Stanach Zjednoczonych.',
    extremes: ({ cheap, dear }) => 'Wewnątrz koszyka rozpiętość jest większa, niż sugeruje liczba ogólna. Najdroższa kategoria to ' + dear.label + ' z wynikiem ' + dear.value + ', najtańsza to ' + cheap.label + ' z wynikiem ' + cheap.value + '.',
    inflation: ({ c, pct, year }) => Math.abs(pct) < 1
      ? c + ': ceny w roku do ' + year + ' praktycznie stały w miejscu, zmiana wyniosła ' + pct + ' procent.'
      : c + ': ceny wzrosły o ' + pct + ' procent w roku do ' + year + ', więc liczby powyżej zdążyły się nieco przesunąć od chwili pomiaru.',
    deflation: ({ c, pct, year }) => c + ': ceny spadły o ' + Math.abs(pct) + ' procent w roku do ' + year + ', co zdarza się rzadko i warto czytać to razem z liczbą ogólną.',
    noInflation: ({ c }) => 'W tym źródle nie ma rocznej serii inflacji dla kraju ' + c + ', więc stąd nie da się powiedzieć, jak bardzo wartość przesunęła się od pomiaru.',
    coverage: {
      'full-basket': 'Dla tego kraju publikowanych jest dwanaście kategorii wydatków, więc podział poniżej jest zmierzony, a nie wyprowadzony z liczby ogólnej.',
      'headline-only': 'Dla tego kraju publikowany jest tylko ogólny poziom cen. Podział na dwanaście kategorii istnieje dla państw członkowskich Unii Europejskiej, a dla tego kraju nie, i nic tutaj nie wypełnia tej luki szacunkiem.',
      'ratio-only': 'Ten kraj wchodzi przez stosunek Banku Światowego, a nie przez europejski indeks poziomu cen. To miara zgrubniejsza, w innej skali, i nie porównuje się jej z wartością podaną w indeksie europejskim.',
    },
    rank: ({ c, rank, of }) => c + ' zajmuje miejsce ' + rank + ' wśród ' + of + ' krajów mierzonych przez to źródło w tej samej skali, czyli w ' + (rank * 2 <= of ? 'tańszej' : 'droższej') + ' połowie tej grupy.',
    neighbours: ({ cheaper, cheaperValue, dearer, dearerValue, rank, of }) => 'Na tej samej skali kraj mieści się między państwami ' + cheaper + ' z wynikiem ' + cheaperValue + ' i ' + dearer + ' z wynikiem ' + dearerValue + '. To realne towarzystwo, które kryje się za miejscem ' + rank + ' na ' + of + '.',
    neighboursCheapest: ({ dearer, dearerValue, of }) => 'Nic zmierzonego na tej skali nie jest tańsze. Kolejne państwo to ' + dearer + ' z wynikiem ' + dearerValue + ', spośród ' + of + ' mierzonych tak samo.',
    neighboursDearest: ({ cheaper, cheaperValue, of }) => 'Nic zmierzonego na tej skali nie jest droższe. Poprzednie państwo to ' + cheaper + ' z wynikiem ' + cheaperValue + ', spośród ' + of + ' mierzonych tak samo.',
    caution: 'Poziom cen to nie budżet. Porównuje ustandaryzowany koszyk między krajami i nic nie wie o tym, ile zarabiasz, jak daleko stolicy do małego miasta ani ile za wynajem płaci ktoś, kto właśnie przyjechał, wobec kogoś, kto mieszka tam od lat. Czytaj to jako punkt wyjścia do porównania, a nie jako liczbę, na której da się oprzeć plan.',
    comparableWith: (n) => 'Bezpośrednio porównywalne z ' + n + ' innymi krajami mierzonymi w tej samej skali.',
    faq: ({ c, value, unit, year }) => [
      { q: c + ': czy życie jest tam drogie?', a: 'Wobec punktu odniesienia tej liczby poziom cen wynosi ' + value + ' za rok ' + year + '. Tyle ta strona może powiedzieć uczciwie, bo poziom cen opisuje koszyk, a nie twoje życie.' },
      { q: 'Z którego roku jest ta liczba?', a: 'To wartość zebrana za rok ' + year + '. Statystyki poziomu cen są roczne i zawsze przychodzą z opóźnieniem, więc to ostatnia opublikowana wartość, a nie liczba na dziś.' },
      { q: 'Czy mogę to porównać z innym krajem?', a: 'Tylko z krajami mierzonymi w tej samej skali. Ta wartość podana jest w jednostce ' + unit + ', a kraj z drugiej skali nie porównuje się z nią bez przeliczenia, którego nikt nie zmierzył.' },
    ],
  },
  salaryPage: {
    heading: ({ kwHeading }) => kwHeading,
    title: (h, { minimum = false } = {}) => h + (minimum ? ': brutto, netto i płaca minimalna' : ': brutto i netto'),
    h1: (h) => h,
    description: ({ c, net, year, minimum = false }) => c + ': ile się tu zarabia, według oficjalnej europejskiej statystyki wynagrodzeń, średnio ' + net + ' euro netto miesięcznie za rok ' + year + ', obok kwoty brutto' + (minimum ? ' i ustawowego minimum' : '') + '.',
    answer: ({ c, net, gross, year }) => c + ' płaci średnio ' + gross + ' euro miesięcznie brutto i ' + net + ' euro netto, pomiar za rok ' + year + '. Obie liczby opisują osobę samotną bez dzieci o przeciętnym wynagrodzeniu, bo taki właśnie przypadek publikuje źródło.',
    answerNetOnly: ({ c, net, year }) => c + ' płaci średnio ' + net + ' euro netto miesięcznie, pomiar za rok ' + year + '.',
    wedge: ({ c, pct }) => c + ' zabiera około ' + pct + ' procent wynagrodzenia brutto w podatkach i składkach, co jest różnicą między dwiema liczbami powyżej, a nie stawką naliczaną komukolwiek.',
    minimumWage: ({ value, year }) => 'Ustawowa płaca minimalna wynosi ' + value + ' euro miesięcznie za rok ' + year + '.',
    noMinimumWage: ({ c }) => c + ' nie ma płacy minimalnej ustalonej ustawą. Progi wynagrodzeń ustala się tam branża po branży w układach zbiorowych, więc nie ma jednej krajowej liczby do podania.',
    rank: ({ c, rank, of, median }) => c + ' zajmuje miejsce ' + rank + ' na ' + of + ' krajów w tej serii pod względem wynagrodzenia netto, a kraj ze środka stawki ma ' + median + ' euro miesięcznie.',
    purchasingPower: ({ c, level, unit, year }) => 'Płaca mówi coś dopiero obok cen. To samo źródło stawia poziom cen dla kraju ' + c + ' na ' + level + ' (' + unit + ') za rok ' + year + ', więc wynagrodzenie, które wobec sąsiadów wygląda na wysokie albo niskie, wcale takie być nie musi, gdy postawić obok koszt koszyka.',
    neighbours: ({ c, above, aboveValue, below, belowValue }) => 'W tym samym szeregu ' + c + ' mieści się między krajem, jakim jest ' + above + ', z wynikiem ' + aboveValue + ', a krajem, jakim jest ' + below + ', z wynikiem ' + belowValue + '. Sama pozycja tego nie mówi.',
    neighboursEnd: ({ c, other, otherValue, end }) => end === 'top' ? c + ' stoi na czele tego szeregu, a tuż pod nim kraj, jakim jest ' + other + ', z wynikiem ' + otherValue + '.' : c + ' zamyka ten szereg, a tuż nad nim kraj, jakim jest ' + other + ', z wynikiem ' + otherValue + '.',
    vsMedian: ({ c, pct, above, median, of }) => 'To stawia kraj, jakim jest ' + c + ', około ' + pct + ' procent ' + (above ? 'powyżej' : 'poniżej') + ' mediany tych ' + of + ' krajów, która wynosi ' + median + ' miesięcznie.',
    caution: 'Średnia to nie typowa pensja. Ciągną ją w górę najwyższe zarobki, nie mówi nic o konkretnym zawodzie i ma sens tylko czytana obok kosztów życia.',
    faq: ({ c, net, year }) => [
      { q: 'Czy to przed opodatkowaniem, czy po?', a: 'Są obie liczby. Brutto jest przed podatkiem dochodowym i składkami, netto po nich, a różnica między nimi to wartość obciążeń podana na tej stronie.' },
      { q: 'Czy każdy zarabia tam ' + net + ' euro miesięcznie?', a: 'Nie. To średnia dla osoby samotnej o przeciętnym wynagrodzeniu w roku ' + year + '. Ile zarabia konkretna osoba, zależy od zawodu, branży, regionu i pracodawcy, a ta seria niczego z tego nie rozdziela.' },
    ],
  },
  ranking: {
    title: (name) => name + ': lista oparta na pomiarze',
    h1: (name) => name,
    description: ({ name, n, unit, year }) => name + ', uszeregowane według jednego wskaźnika dla ' + n + ' krajów za rok ' + year + '. Przy każdej wartości podana jest jednostka i instytucja.',
    answer: ({ first, firstValue, n, year, unit }) => 'Na czele tej listy stoi ' + first + ' z wynikiem ' + firstValue + ', spośród ' + n + ' krajów mierzonych w tej samej skali za rok ' + year + '. Wskaźnikiem jest poziom cen podany w jednostce ' + unit + '.',
    method: ({ measure, unit, n, claims }) => 'Lista szereguje według jednego wskaźnika, ' + measure + ', podanego w jednostce ' + unit + ', i obejmuje ' + n + ' z około ' + claims + ' krajów, do których pretenduje tytuł. Nic nie jest mieszane: lista łącząca dwie miary cen w dwóch skalach szeregowałaby dwie różne rzeczy i wypychała na górę reżimy kursowe zamiast tanich krajów.',
    caution: 'Poziom cen to nie koszt życia konkretnej osoby. Porównuje ustandaryzowany koszyk między krajami i nic nie wie o tym, ile zarabiasz, gdzie w kraju mieszkasz ani co naprawdę kupujesz.',
    faq: ({ n, unit }) => [
      { q: 'Dlaczego brakuje niektórych krajów?', a: 'Bo nie są mierzone w tej skali. ' + n + ' krajów ma wartość tego wskaźnika, a dodanie kraju z drugiej skali zepsułoby porządek, zamiast go poszerzyć.' },
      { q: 'Co oznacza ta liczba?', a: 'To poziom cen podany w jednostce ' + unit + '. Kraj z wynikiem dwa razy wyższym od innego jest mniej więcej dwa razy droższy dla tego samego ustandaryzowanego koszyka.' },
    ],
  },
  tool: {
    title: (name) => name + ': na zmierzonych danych',
    h1: (name) => name,
    description: ({ name, sources }) => name + ' od Livdar, liczony na danych ' + sources + ', a nie na zgłoszeniach użytkowników, z wszystkimi danymi wejściowymi i założeniami na wierzchu.',
    // No tool needs its own snippet in this language yet (see toolModel).
    meta: {},
    intro: ({ name, sources }) => 'Obliczenia opierają się tutaj na danych ' + sources + '. Dane wejściowe są widoczne, założenia są spisane, a wynik jest przedziałem zamiast jednej liczby wszędzie tam, gdzie dane źródłowe pozwalają tylko na przedział.',
    method: ({ sources }) => 'Metoda nie jest tajemnicą ani modelem, w który trzeba uwierzyć. Narzędzie czyta opublikowane wartości z danych ' + sources + ', stosuje rachunek opisany na stronie i pokazuje rok każdej użytej wartości, żeby ten, kto nie zgadza się z wynikiem, widział dokładnie, z którą liczbą się nie zgadza.',
    exampleCompare: ({ a, b, pct, year }) => 'Przykład na liczbach: ' + a + ' wobec kraju ' + b + '. Ten sam ustandaryzowany koszyk kosztuje w pierwszym około ' + Math.abs(pct) + ' procent ' + (pct > 0 ? 'więcej' : 'mniej') + ', według danych za ' + year + '.',
    exampleSalary: ({ c, gross, net, pct, year }) => 'Przykład na liczbach: ' + c + ' w roku ' + year + '. Z ' + gross + ' euro brutto miesięcznie po podatkach i składkach zostaje ' + net + ' euro, czyli różnica ' + pct + ' procent.',
    exampleRange: ({ low, high }) => 'Przykład na liczbach: przeprowadzka trzypokojowego mieszkania na pięćset kilometrów wychodzi między ' + low + ' a ' + high + ' euro, a narzędzie podaje założenia stojące za każdym końcem tego przedziału.',
    exampleMatch: ({ total, kept }) => 'Przykład na liczbach: spośród ' + total + ' krajów w zbiorze ' + kept + ' mieści się poniżej średniego poziomu cen Unii Europejskiej. Takie właśnie filtry stosuje dobieracz i nigdy nie zwraca kraju, którego źródło nie obejmuje.',
    refresh: ({ sources, year }) => 'Liczby stojące za tym narzędziem opisują rok ' + year + ' i zmieniają się wtedy, gdy publikuje je ' + sources + ', a nie wtedy, gdy ktoś edytuje tę stronę. Dlatego rok stoi obok każdej wartości, a nie w przypisie: narzędzie z rocznymi danymi, które o tym mówi, jest bardziej użyteczne niż takie, które wygląda na aktualne, a nie jest.',
    inputs: 'O co pyta',
    covers: ({ n }) => 'Obejmuje ' + n + ' krajów, czyli dokładnie tyle, ile mierzy źródło, i ani jednego więcej.',
    limits: 'Czego nie robi',
    limitsText: 'Nie wymyśla wartości dla kraju, którego źródło nie obejmuje, nie przelicza między dwiema miarami, których nigdy nie zmierzono w tej samej skali, i nie podaje szacunku jako wyceny.',
    faq: ({ name, sources }) => [
      { q: 'Skąd pochodzą liczby?', a: 'Obliczenia opierają się na danych ' + sources + '. Każda użyta wartość niesie ze sobą instytucję, która ją opublikowała, i rok, którego dotyczy.' },
      { q: 'Czy wynik to wycena?', a: 'Nie. To szacunek z opublikowanych statystyk, i jest napisane, z których i za który rok. Wiążące jest dopiero to, co poda ten, kto wystawi rachunek.' },
    ],
  },
  bestTime: {
    h1From: ({ to }) => 'Kiedy jechać ' + to,
    title: (h) => h + ': miesiące mierzone miasto po mieście',
    h1: (h) => h,
    description: ({ to, months, cities }) => 'Kiedy jechać ' + to + ': najwyższe noty mają ' + months + ', liczone na ' + cities + ' zmierzonych miastach. W środku wartości dla każdego miesiąca.',
    answer: ({ months, cities, period }) => 'Odpowiedź liczona jest z ' + cities + ' zmierzonych miast, a najlepiej wypadają ' + months + ', na podstawie dwudziestoletnich norm z lat ' + period + '. To średnia z rzeczywistych miejsc, a nie liczba dla całego kraju, bo takiej liczby nie ma.',
    answerOneCity: ({ city, months, period }) => 'Normy klimatyczne są tu dostępne tylko dla jednego miasta, dla miejscowości ' + city + ', a na danych z lat ' + period + ' najlepsze miesiące to ' + months + '. Odpowiedź dotyczy tego miasta, a niekoniecznie reszty kraju.',
    unanimous: ({ month, cities }) => 'Wszystkie miasta w liczbie ' + cities + ' zaliczają ' + month + ' do swoich najlepszych miesięcy. To rzadkie: tutaj odpowiedź jest prawdziwa w całym kraju.',
    agreement: ({ month, pct, cities }) => 'Odsetek ' + pct + ' procent spośród ' + cities + ' zmierzonych miast umieszcza ' + month + ' w swojej najlepszej czwórce. Pozostałe nie, i to pierwszy sygnał, że kraj nie ma jednego klimatu.',
    divided: ({ month, spread, warm, cool }) => 'Największa rozbieżność wypada ' + month + ': zmierzone miasta dzieli ' + spread + ' punktów, najlepiej wypada ' + warm + ', najgorzej ' + cool + ', w tym samym miesiącu. Jedna najlepsza pora dla całego kraju zaciera tę różnicę, a dla części kraju byłaby po prostu błędna.',
    notDivided: () => 'Zmierzone miasta trzymają się blisko siebie przez cały rok, więc jedna odpowiedź dla całego kraju jest tu poprawna, a nie uproszczona.',
    worst: ({ months, reason }) => 'Miesiące, których lepiej unikać, to ' + months + ', a decyduje o tym ' + reason + '.',
    numbers: ({ month, temp, rain, lowCity, low, highCity, high }) => 'Liczby, które za tym stoją: ' + month + ' to średnio ' + temp + ' stopni w zmierzonych miastach, od miejscowości ' + lowCity + ' z wynikiem ' + low + ' do miejscowości ' + highCity + ' z wynikiem ' + high + ', przy opadach rzędu ' + rain + ' mm.',
    numbersOneCity: ({ month, city, temp, rain }) => 'Liczby, które za tym stoją: ' + month + ' to w miejscowości ' + city + ' średnio ' + temp + ' stopni, przy opadach rzędu ' + rain + ' mm.',
    reasons: { cold: 'zimno', hot: 'upał', rain: 'deszcz', humidity: 'wilgotność', 'nothing much': 'nic szczególnego' },
    method: ({ period, cityList }) => 'Każdy miesiąc jest oceniany na podstawie średniej temperatury, opadów i wilgotności, z dwudziestoletnich norm publikowanych przez dostawcę dla lat ' + period + '. Wzięte miasta to ' + cityList + '. Progi komfortu i punkty ujemne są stałe i jawne, więc czytelnik, który nie zgadza się z kolejnością, widzi dokładnie, z czym się nie zgadza.',
    notTypicalDay: 'Źródło podaje średnią miesięczną oraz, osobno, najwyższą i najniższą wartość z dwudziestu lat. Te skrajności to ani typowe popołudnie, ani typowa noc, i nie są tu tak przedstawiane. Ta strona nie podaje zwykłej temperatury maksymalnej w dzień, bo źródło na to nie pozwala.',
    caution: 'Normy to nie prognoza. Opisują średnią z dwudziestu lat, a pojedynczy rok potrafi odbiegać od niej znacznie. Opisują też komórkę modelu o boku około pięćdziesięciu kilometrów, a nie stację meteorologiczną, więc nadmorskie miasto i morze przed nim mają tę samą wartość.',
    table: { best: 'Najlepsze miesiące', month: 'Miesiąc', score: 'Punkty', temp: 'Średnia temperatura', rain: 'Opady', spread: 'Rozpiętość między miastami' },
    faq: ({ to, months, period, cities, worst }) => [
      { q: 'Kiedy najlepiej jechać ' + to + '?', a: months + ', na normach z lat ' + period + ' uśrednionych po ' + cities + ' zmierzonych miastach. Wartości miesięczne są na tej stronie, więc kolejność można sprawdzić.' },
      { q: 'Którego miesiąca unikać?', a: worst + ' wypada najgorzej na tych samych miastach. To średnia: w kraju, którego miasta się różnią, nawet wtedy są miejsca przyjemne.' },
      { q: 'Czy to prognoza?', a: 'Nie. To dwudziestoletnie normy dla lat ' + period + '. Mówią, jaki miesiąc zwykle bywał, a nie jaki będzie, i pojedynczy rok może się mocno różnić.' },
    ],
  },
  toolTables: {
    rentCaption: 'Co miesięczny dochód zostawia na czynsz',
    rentIncome: 'Dochód miesięczny',
    rentAt30: 'Przy 30 procentach',
    rentAt35: 'Przy 35 procentach',
    exampleRent: ({ income, at30, at35 }) => 'Przy ' + income + ' na miesiąc, w jakiejkolwiek walucie dostajesz wypłatę, reguła trzydziestu procent zostawia ' + at30 + ' na czynsz, a granica trzydziestu pięciu zostawia ' + at35 + '. Oba są tym samym udziałem w każdym kraju, i dlatego nie podaje się tu waluty.',
    stayCaption: ({ city }) => 'Dzielnice ' + city + ', według odległości od środka',
    exampleStay: ({ city, count, central, km }) => 'Miasto ' + city + ' ma tu ' + count + ' dzielnic, z czego ' + central + ' w promieniu ' + km + ' km od środka, a narzędzie układa je według tej odległości albo według odległości od tej, którą wskażesz jako punkt odniesienia.',
  },
  areas: {
    h1: ({ city }) => 'Dzielnice w mieście ' + city,
    title: ({ city }) => 'Dzielnice w mieście ' + city + ': gdzie leżą i jak daleko od centrum',
    description: ({ city, count, central }) => 'Dzielnice i sąsiednie miejscowości, które ta strona potrafi nazwać w mieście ' + city + ': jest ich ' + count + ', z czego ' + central + ' blisko centrum, każda z odległością i kierunkiem.',
    answer: ({ city, count, central, km, nearest, span, farthest }) => 'Ta strona dzieli miasto ' + city + ' na ' + count + ' dzielnic i przyległych miejsc, a ' + central + ' z nich leży bliżej niż ' + km + ' km od centrum. Najbliżej jest ' + nearest + '. Lista sięga ' + span + ' km, aż po ' + farthest + '.',
    centralList: ({ names, km }) => 'W promieniu ' + km + ' km od centrum: ' + names + '. Stamtąd do śródmieścia dochodzi się pieszo.',
    outerList: ({ names, from, to }) => 'Dalej, między ' + from + ' a ' + to + ' km, leżą ' + names + '. W zamian za dojazd dają zwykle przestrzeń, czasem cenę, choć za tą stroną nie stoją żadne dane o cenach.',
    biggest: ({ name, people }) => 'Najludniejsza jest ' + name + ', z około ' + people + ' mieszkańcami.',
    leaning: ({ compass, n, count }) => 'Lista przechyla się na ' + compass + ': ' + n + ' z ' + count + ' miejsc leży po tej stronie centrum. To mówi, w którą stronę rosło miasto, a nie w którą ma iść przyjezdny.',
    compass: { north: 'północ', 'north east': 'północny wschód', east: 'wschód', 'south east': 'południowy wschód', south: 'południe', 'south west': 'południowy zachód', west: 'zachód', 'north west': 'północny zachód' },
    method: ({ city, count, maxKm }) => 'Każde miejsce to obszar zamieszkany zapisany poniżej poziomu miasta, przypisany do miasta ' + city + ', jeśli leży nie dalej niż ' + maxKm + ' km od centrum. Warunek spełnia ' + count + ' miejsc. Kolejność wyznacza odległość od centrum i nic poza tym.',
    caution: 'Ta strona mówi, gdzie leżą dzielnice, a nie która jest lepsza. Nie jest też spisem granic administracyjnych: pokrycie poniżej poziomu miasta bywa różne w różnych krajach, więc jakiejś dzielnicy może zabraknąć. O czynszu, hałasie i bezpieczeństwie ten program nie ma jeszcze żadnego pomiaru i nic tutaj tego nie sugeruje.',
    table: { district: 'Dzielnica', distance: 'Odległość od centrum', direction: 'Kierunek', population: 'Mieszkańcy', unknown: 'brak danych' },
    facts: { districts: 'Nazwane dzielnice', central: 'Blisko centrum', span: 'Najdalej', largest: 'Najludniejsza' },
    faq: ({ city, count, central, km, nearest }) => [
      { q: 'Która dzielnica miasta ' + city + ' leży najbliżej centrum?', a: nearest + ' leży najbliżej spośród ' + count + ' wymienionych tu miejsc, a ' + central + ' mieści się w promieniu ' + km + ' km. Wszystkie odległości są w tabeli, więc kolejność da się sprawdzić.' },
      { q: 'Czy ta strona mówi, w której dzielnicy się zatrzymać?', a: 'Nie. Mówi, gdzie leży każda i jak jest duża. O tym, która jest lepsza, decydowałyby czynsz, hałas i bezpieczeństwo, a na żadne z trojga ten program nie ma jeszcze zmierzonego źródła.' },
      { q: 'Czy to wszystkie dzielnice miasta ' + city + '?', a: 'Niekoniecznie. Miejsca pochodzą ze światowego wykazu, którego pokrycie poniżej poziomu miasta różni się między krajami. Wymienione jest to, za czym stoi źródło.' },
    ],
  },
  rent: {
    h1: ({ c, year }) => 'Wzrost czynszów: ' + c + ', ' + year,
    title: ({ c, year }) => 'Wzrost czynszów: ' + c + ', ' + year + ' i miejsce w zestawieniu',
    description: ({ c, change, above, year }) => 'Płacone czynsze w kraju ' + c + ' wzrosły o ' + change + ' procent w roku do ' + year + ' i są o ' + above + ' procent powyżej poziomu z 2015 roku, obok trzydziestu sześciu krajów.',
    answer: ({ c, change, above, year }) => 'Płacone czynsze w kraju ' + c + ' wzrosły o ' + change + ' procent w roku do ' + year + '. W tym samym indeksie stoją teraz o ' + above + ' procent wyżej niż w 2015 roku, który jest bazą tej serii.',
    rank: ({ c, rank, of, faster, slower }) => 'To daje krajowi ' + c + ' miejsce ' + rank + ' na ' + of + ' krajów objętych serią, licząc od najszybszego wzrostu. Szybciej rosło w kraju ' + faster + ', wolniej w kraju ' + slower + '.',
    extremes: ({ fastest, fastestPct, slowest, slowestPct, median, medianPct }) => 'Najszybciej rosło w kraju ' + fastest + ', o ' + fastestPct + ' procent, co jest liczbą o inflacji ogólnej, a nie o mieszkaniach, i należy ją czytać jako wartość odstającą. Najwolniej w kraju ' + slowest + ', o ' + slowestPct + ', a w środku stoi ' + median + ' z ' + medianPct + '.',
    method: ({ c, year }) => 'Liczby to zharmonizowany indeks cen konsumpcyjnych dla faktycznych czynszów mieszkaniowych, publikowany dla kraju ' + c + ' z rokiem 2015 równym 100 i odczytany na ' + year + '. Mierzy czynsze, które gospodarstwa domowe naprawdę płacą, wraz z trwającymi umowami, i jest to ta sama definicja w każdym kraju w tabeli.',
    caution: 'To jest ruch, a nie cena. Eurostat nie publikuje dla żadnego z tych krajów poziomu czynszu w euro, a istniejący zamiast tego indeks cen mieszkaniowych łączy czynsz z wodą i energią i nie da się go rozdzielić, więc nic tutaj nie mówi, ile kosztuje mieszkanie. Nie ma tu też niczego poniżej kraju: liczba krajowa mało mówi o jednym mieście, a czynsze z ogłoszeń na portalu to ceny oczekiwane, a nie płacone.',
    table: { country: 'Kraj', change: 'Zmiana w roku', index: 'Indeks, 2015 = 100', year: 'Rok' },
    facts: { change: 'Zmiana w roku', above: 'Powyżej poziomu z 2015', rank: 'Miejsce, od najszybszego', source: 'Seria' },
    faq: ({ c, change, above, rank, of, year }) => [
      { q: 'O ile wzrosły czynsze w kraju ' + c + '?', a: 'O ' + change + ' procent w roku do ' + year + ', w zharmonizowanym indeksie czynszów. Od 2015 roku wzrost narastająco wynosi ' + above + ' procent.' },
      { q: 'Czy to dużo?', a: 'To miejsce ' + rank + ' na ' + of + ' krajów licząc od najszybszego wzrostu, a zestawienie w tabeli odpowiada na to lepiej niż sama liczba. Połowa krajów ruszyła się mocniej niż środkowy, a połowa słabiej.' },
      { q: 'Ile faktycznie kosztuje tam wynajem?', a: 'Tego ta strona nie potrafi powiedzieć. Opublikowana seria to indeks tego, jak czynsze się zmieniały, a nie poziom w euro, i dla tych krajów porównywalnego poziomu nie ma. Liczba wymyślona po to, żeby zakryć tę lukę, byłaby jedyną rzeczą wartą mniej niż sama luka.' },
    ],
  },
  sport: {
    activity: { running: 'Bieganie', cycling: 'Rower', hiking: 'Piesze wycieczki', swimming: 'Pływanie' },
    h1: ({ activity, city }) => activity + ' w mieście ' + city,
    title: ({ activity, city }) => activity + ' w mieście ' + city + ': w których miesiącach pogoda na to pozwala',
    description: ({ activity, city, good, low, high }) => activity + ' w mieście ' + city + ', miesiąc po miesiącu: ' + good + ' z dwunastu mieści się w przedziale od ' + low + ' do ' + high + ' stopni, którego używa ta strona, wraz ze średnią temperaturą, deszczem i wiatrem dla każdego z nich.',
    answer: ({ activity, city, good, low, high, season }) => 'Z dwunastu miesięcy mierzonych przez dwadzieścia lat w mieście ' + city + ' w przedziale od ' + low + ' do ' + high + ' stopni mieści się ' + good + '. Najdłuższa ciągła seria to ' + season + '.',
    noneAnswer: ({ activity, city, low, high, hottest, hottestC }) => 'Żaden miesiąc w mieście ' + city + ' nie mieści się w przedziale od ' + low + ' do ' + high + ' stopni, którego używa ta strona. Średnia dochodzi do ' + hottestC + ' stopni w ' + hottest + ', i to jest problem, a nie deszcz.',
    why: {
      running: ({ hardAbove }) => 'Przedział leży nisko, bo bieganie samo wytwarza ciepło: powyżej średniej ' + hardAbove + ' stopni łatwa godzina staje się ciężka nawet w suchym powietrzu, a ten sam miesiąc jest wygodny na spacer.',
      cycling: ({ hardAbove, windAbove }) => 'Przedział leży wyżej niż przy bieganiu, bo pęd powietrza chłodzi, a wiatr to jedyna rzecz, która na rowerze kosztuje więcej: powyżej ' + windAbove + ' metrów na sekundę średnio połowę drogi jedzie się pod niego. Upał staje się problemem powyżej ' + hardAbove + ' stopni.',
      hiking: ({ hardAbove }) => 'Przedział jest szeroki, bo chodzenie wytwarza niewiele ciepła, a długi dzień na zewnątrz polega głównie na tym, żeby nie trafić w najgorszą porę. Powyżej ' + hardAbove + ' stopni cień i zabrana woda przestają być opcjonalne.',
      swimming: ({ low }) => 'Przedział dotyczy tylko powietrza: poniżej średniej miesięcznej ' + low + ' stopni nieprzyjemne jest wyjście z wody. Naprawdę decydowałaby temperatura wody, a tego w tym źródle nie ma.',
    },
    hottest: ({ month, c }) => 'Najcieplejszy miesiąc to ' + month + ', ze średnią ' + c + ' stopni.',
    coldest: ({ month, c }) => 'Najzimniejszy to ' + month + ', z ' + c + '.',
    wettest: ({ month, mm, driest, driestMm }) => 'Najwięcej deszczu pada w ' + month + ', około ' + mm + ' mm w miesiącu, a najmniej w ' + driest + ', ' + driestMm + ' mm.',
    windiest: ({ month, ms }) => 'Najbardziej wietrzny miesiąc to ' + month + ', średnio ' + ms + ' metrów na sekundę.',
    windyMonths: ({ names, above }) => 'Powyżej ' + above + ' metrów na sekundę, czyli tam, gdzie wiatr w twarz decyduje o trasie: ' + names + '.',
    method: ({ city, period, low, high }) => 'Liczby to średnie miesięczne dla miasta ' + city + ' z okresu ' + period + ', odczytane z jednej komórki reanalizy satelitarnej. Przedział od ' + low + ' do ' + high + ' stopni jest podaną umową, a nie pomiarem, i jest jedynym sądem na tej stronie.',
    caution: 'Ta strona mówi kiedy, a nie gdzie. Nie podaje żadnej trasy, szlaku, pływalni, siłowni ani klubu, bo zbiór danych, który je zawiera, nie jest tu zbudowany. W tym źródle nie ma też temperatury wody, przewyższeń ani nawierzchni, więc wygodny miesiąc dotyczy powietrza i niczego więcej.',
    table: { month: 'Miesiąc', temp: 'Średnia temperatura', rain: 'Deszcz', wind: 'Wiatr', fit: 'W przedziale', yes: 'tak', no: 'nie' },
    facts: { good: 'Miesiące w przedziale', season: 'Najdłuższa seria', hottest: 'Najcieplejszy miesiąc', band: 'Użyty przedział' },
    faq: ({ activity, city, good, season, low, high }) => [
      { q: 'Kiedy jest najlepszy czas na to, co opisuje ta strona, w mieście ' + city + '?', a: good > 0 ? 'Najdłuższa wygodna seria to ' + season + ', przy przedziale od ' + low + ' do ' + high + ' stopni podanym na tej stronie. Tabela pokazuje każdy miesiąc, więc można z niej odczytać inny przedział.' : 'Żaden miesiąc nie mieści się w użytym tu przedziale. Tabela pokazuje każdy miesiąc, żeby najmniej zły dało się wybrać świadomie.' },
      { q: 'Czy są tu trasy?', a: 'Nie. Strona mówi, które miesiące są wygodne, i nic o tym, gdzie. Trasy, szlaki i pływalnie wymagają zbioru danych, którego ten program nie zdołał zbudować, a wymyślona lista byłaby warta mniej niż nic.' },
      { q: 'Skąd pochodzą temperatury?', a: 'Z miesięcznych norm klimatycznych publikowanych przez NASA POWER, uśrednionych z dwudziestu lat i odczytanych w jednej komórce dla miasta. To średnie z całej doby i całego miesiąca, a nie maksima z popołudnia.' },
    ],
  },
  holidays: {
    // Polish counts in three: one takes the singular, two three and four take
    // the plural, and five and above take the singular again. Writing one
    // form and hoping produced `3 wypada` where it has to be `3 wypadają`.
    nForm: (n, one, few, many) => {
      const last = n % 10; const teen = n % 100;
      if (n === 1) return one;
      if (last >= 2 && last <= 4 && !(teen >= 12 && teen <= 14)) return few;
      return many;
    },
    h1: ({ c, year }) => c + ': dni wolne od pracy ' + year,
    title: ({ c, year }) => c + ': dni wolne od pracy ' + year + ' i zasięg każdego z nich',
    description: ({ c, year, n, everywhere }) => 'Dni wolne od pracy w kraju, jakim jest ' + c + ', w roku ' + year + ': jest ich ' + n + ', z czego ' + everywhere + ' obowiązuje w całym kraju, każdy z datą, dniem tygodnia i zasięgiem.',
    answer: ({ c, year, everywhere, regional }) => c + ' ma w ' + year + ' roku ' + everywhere + ' dni wolnych obowiązujących w całym kraju i kolejne ' + regional + ', które obowiązują tylko w wybranych regionach. Ta różnica ma znaczenie: dla większości kraju ta druga grupa to zwykły dzień roboczy.',
    onlyEverywhere: ({ c, year, everywhere }) => c + ' ma w ' + year + ' roku ' + everywhere + ' dni wolnych od pracy i każdy z nich obowiązuje w całym kraju, bez dodatkowych dni regionalnych.',
    weekend: ({ year, lost, everywhere, names, nForm }) => 'Z tych ' + everywhere + ' dni ' + lost + ' ' + nForm(lost, 'wypada', 'wypadają', 'wypada') + ' w ' + year + ' roku w sobotę lub niedzielę: ' + names + '. Nikt na nich nie zyskuje, a większość krajów zebranych tutaj nie przenosi ich na poniedziałek.',
    noWeekend: ({ year }) => 'Żaden nie wypada w ' + year + ' roku w weekend, lepiej ten kalendarz już nie wygląda.',
    weekendOne: ({ year, everywhere, names }) => 'Z tych ' + everywhere + ' dni jeden wypada w ' + year + ' roku w weekend, ' + names + ', i nikt na nim nie zyskuje.',
    longWeekend: ({ n, names, nForm }) => n + ' ' + nForm(n, 'wypada', 'wypadają', 'wypada') + ' w poniedziałek lub piątek i ' + nForm(n, 'daje', 'dają', 'daje') + ' długi weekend bez brania urlopu: ' + names + '.',
    longWeekendOne: ({ names }) => 'Jeden wypada w poniedziałek lub piątek i daje długi weekend bez brania urlopu: ' + names + '.',
    noLongWeekend: () => 'Żaden nie wypada w poniedziałek ani w piątek, więc sam z siebie nie tworzy długiego weekendu.',
    regionalList: ({ n, regions, names, nForm }) => 'Dni regionalnych ' + nForm(n, 'jest', 'są', 'jest') + ' ' + n + ' i obowiązują łącznie w ' + regions + ' regionach, a wśród nich ' + names + '. To, czy któryś obowiązuje, zależy od tego, w którym miejscu kraju się jest, a nie od tego, u kogo się pracuje.',
    busiest: ({ month, n }) => 'W miesiącu, jakim jest ' + month + ', wypada ich ' + n + ', więcej niż w jakimkolwiek innym miesiącu roku.',
    nextYear: ({ year }) => 'To samo źródło obejmuje już rok ' + year + ', więc daty przyszłoroczne są znane, a nie szacowane.',
    method: ({ c }) => 'Daty pochodzą z otwarcie licencjonowanego zestawienia oficjalnych publikacji krajowych. Dzień liczy się tylko wtedy, gdy jest ustawowo wolny: dzień, który pracodawca może dać dobrowolnie, się nie liczy. Nazwy są w tym języku tam, gdzie źródło je ma, a poza tym po angielsku. To, czy dzień obowiązuje wszędzie, odczytuje się z tego, czy źródło przypisuje mu region, a nie z tego, który parlament go uchwalił, bo w kraju, jakim jest ' + c + ', podobnie jak w kilku innych zebranych tutaj, te dwie odpowiedzi się rozchodzą.',
    caution: 'Dzień wolny od pracy nie znaczy, że wszystko jest zamknięte, i nie w każdej umowie znaczy to samo co dzień urlopu. Daty odleglejsze niż rok czy dwa mogą się jeszcze przesunąć, bo część z nich ustala się co roku rozporządzeniem.',
    table: { date: 'Data', day: 'Dzień', name: 'Święto', where: 'Gdzie obowiązuje', everywhere: 'cały kraj' },
    days: { monday: 'poniedziałek', tuesday: 'wtorek', wednesday: 'środa', thursday: 'czwartek', friday: 'piątek', saturday: 'sobota', sunday: 'niedziela' },
    months: ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'],
    facts: { everywhere: 'W całym kraju', regional: 'Tylko regionalne', weekend: 'W weekend', longWeekend: 'Dają długi weekend' },
    regionH1: ({ r, year }) => r + ': dni wolne od pracy ' + year,
    regionTitle: ({ r, year }) => r + ': dni wolne od pracy ' + year + ' i ile więcej niż w reszcie kraju',
    regionDescription: ({ r, year, applies, extra }) => 'Dni wolne obowiązujące w regionie, jakim jest ' + r + ', w ' + year + ' roku: jest ich ' + applies + ', ' + (extra ? 'czyli o ' + extra + ' więcej niż w reszcie kraju' : 'tyle samo co w reszcie kraju') + ', każdy z datą i dniem tygodnia.',
    regionAnswer: ({ r, year, applies, countryDays, extra, names }) => extra
      ? 'W regionie, jakim jest ' + r + ', obowiązuje w ' + year + ' roku ' + applies + ' dni wolnych, czyli o ' + extra + ' więcej niż ' + countryDays + ' obowiązujących w całym kraju. Te dodatkowe to ' + names + '.'
      : 'W regionie, jakim jest ' + r + ', obowiązuje w ' + year + ' roku tyle samo dni wolnych co w reszcie kraju, czyli ' + applies + ', bez własnych dni dodatkowych.',
    regionRank: ({ r, rank, of, most, mostDays, fewest, fewestDays }) => 'Wśród ' + of + ' regionów ' + r + ' zajmuje ' + rank + ' miejsce. Najwięcej ma ' + most + ', bo ' + mostDays + ', a najmniej ' + fewest + ', bo ' + fewestDays + '.',
    regionSameAs: ({ names }) => 'Dokładnie ta sama lista obowiązuje w regionach, jakimi są ' + names + ', więc przeprowadzka między nimi niczego w kalendarzu nie zmienia.',
    regionUnique: ({ r }) => 'Żaden inny region kraju nie ma dokładnie takiej listy, więc ' + r + ' jest z tym zestawem sam.',
    regionStretch: ({ days, from, to }) => 'Najdłuższy odcinek bez żadnego trwa ' + days + ' dni, od dnia wolnego ' + from + ' do następnego ' + to + '. To ta część roku, w której lepiej wziąć urlop, niż czekać na dzień wolny.',
    regionEmptyMonths: ({ n, names, nForm }) => (n === 1 ? 'Jeden miesiąc nie ma żadnego: ' + names + '.' : n + ' ' + nForm(n, 'miesiąc', 'miesiące', 'miesięcy') + ' nie ma żadnego: ' + names + '.'),
    regionInside: ({ n }) => 'Kolejne ' + n + ' dni obowiązuje tylko w pojedynczych miejscowościach wewnątrz regionu, a nie w całym regionie, więc nie są tu liczone.',
    regionFaq: ({ r, year, applies, extra }) => [
      { q: 'Ile dni wolnych od pracy ma region, jakim jest ' + r + ', w ' + year + ' roku?', a: applies + ' łącznie' + (extra ? ', czyli o ' + extra + ' więcej niż w reszcie kraju' : ', tyle samo co w reszcie kraju') + '. Lista z datami jest na tej stronie.' },
      { q: 'Dlaczego to nie zgadza się z listą krajową?', a: 'Bo nie wszystkie dni ustala się na poziomie kraju. Część ustala region, a to, które obowiązują, zależy od tego, gdzie się jest, a nie u kogo się pracuje.' },
    ],
    faq: ({ c, year, everywhere, regional }) => [
      { q: 'Ile dni wolnych od pracy ma ' + c + ' w ' + year + ' roku?', a: everywhere + ' obowiązuje w całym kraju' + (regional ? ', a kolejne ' + regional + ' tylko w wybranych regionach' : '') + '. Lista z datami jest na tej stronie, więc liczbę da się sprawdzić.' },
      { q: 'Czy sklepy są zamknięte we wszystkie?', a: 'To osobne pytanie i ta strona na nie nie odpowiada. Godziny otwarcia w dni wolne ustala się lokalnie i branżowo, a na to nie ma tu zmierzonego źródła.' },
      { q: 'Czy te daty mogą się zmienić?', a: 'Stałe nie. Ruchome idą za Wielkanocą i są tak pewne jak kalendarz, a kilka ustala się co roku rozporządzeniem. Dlatego ta strona podaje rok, o którym mówi.' },
    ],
  },

  // Klimat miasta, miesiąc po miesiącu. Źródło podaje średnią miesięczną i
  // osobno wartości skrajne z dwudziestu lat, dlatego ta strona podaje średnie
  // miesięczne i nigdy typowego maksimum popołudniowego.
  cityWeather: {
    h1: ({ city }) => 'Klimat: ' + city + ', miesiąc po miesiącu',
    title: ({ city }) => 'Klimat: ' + city + ' miesiąc po miesiącu, średnie z 20 lat',
    description: ({ city, warm, warmT, cool, coolT }) => city + ' przez cały rok: ' + warm + ' to średnio ' + warmT + ' stopni, ' + cool + ' ' + coolT + '. Dwudziestoletnie średnie, dwanaście miesięcy z opadami.',
    answer: ({ city, period, warm, warmT, cool, coolT, swing }) => 'Według norm z lat ' + period + ' najcieplejszym miesiącem w mieście ' + city + ' jest ' + warm + ' ze średnią ' + warmT + ' stopni, a najchłodniejszym ' + cool + ' z ' + coolT + ', co daje rozpiętość ' + swing + ' stopni w skali roku. To średnie miesięczne dla komórki modelu, w której leży miasto, a nie odczyty stacji w samym mieście.',
    rain: ({ city, wet, wetMm, dry, dryMm, year }) => 'Najwięcej opadów przynosi ' + wet + ', około ' + wetMm + ' mm, najmniej ' + dry + ' z mniej więcej ' + dryMm + ' mm. W całym roku komórka nad miastem ' + city + ' zbiera około ' + year + ' mm.',
    mild: ({ months, lo, hi }) => 'Miesiące, których średnia mieści się między ' + lo + ' a ' + hi + ' stopniami, to ' + months + '. Ten przedział to przyjęta tutaj definicja łagodnego miesiąca, zapisana po to, żeby można się było z nią nie zgodzić, zamiast jej się domyślać.',
    mildNone: ({ city, lo, hi }) => 'Żaden miesiąc w mieście ' + city + ' nie ma średniej między ' + lo + ' a ' + hi + ' stopniami, więc rok nigdy nie przechodzi przez to, co ta strona nazywa łagodnym.',
    humid: ({ city, rhMonth, rh, windMonth, wind }) => 'Wilgotność osiąga szczyt w miesiącu ' + rhMonth + ' i wynosi ' + rh + ' procent, a najbardziej wietrzny jest ' + windMonth + ' z prędkością ' + wind + ' metrów na sekundę. Obie wielkości to średnie miesięczne z tej samej dwudziestoletniej serii co temperatury.',
    method: ({ city, period, lat, lon }) => 'Wszystkie liczby pochodzą z jednej komórki siatki NASA POWER o współrzędnych ' + lat + ', ' + lon + ', obejmującej miasto ' + city + ', z klimatologii za lata ' + period + '. Jedna komórka, jeden okres i jeden dostawca dla każdego miesiąca, i właśnie to sprawia, że dwanaście wierszy daje się ze sobą porównywać.',
    season: ({ months, share }) => 'Opady nie rozkładają się równo: ' + share + ' procent rocznej sumy przypada na ' + months + '.',
    freeze: ({ n, months }) => (n === 1 ? 'Jeden miesiąc ma średnią poniżej zera: ' : n + ' miesiące lub więcej mają średnią poniżej zera: ') + months + '.',
    heat: ({ n, months }) => (n === 1 ? 'Jeden miesiąc ma średnią 28 stopni lub wyżej: ' : n + ' miesiące lub więcej mają średnią 28 stopni lub wyżej: ') + months + '.',
    table: { month: 'Miesiąc', temp: 'Średnia temperatura', rain: 'Opady', humidity: 'Wilgotność' },
    facts: { warmest: 'Najcieplejszy miesiąc', coldest: 'Najchłodniejszy miesiąc', wettest: 'Najbardziej deszczowy miesiąc', driest: 'Najsuchszy miesiąc' },
    faq: ({ city, warm, cool, wet, period }) => [
      { q: 'Który miesiąc jest najcieplejszy w mieście ' + city + '?', a: warm + ', według średnich miesięcznych za lata ' + period + '.' },
      { q: 'Który miesiąc jest najchłodniejszy w mieście ' + city + '?', a: cool + ', z tej samej dwudziestoletniej serii.' },
      { q: 'Kiedy w mieście ' + city + ' pada najwięcej?', a: wet + ' ma najwyższą sumę miesięczną w normach za lata ' + period + '.' },
    ],
  },
};
