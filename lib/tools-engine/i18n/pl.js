// Polish versions of the engine tools with measured Polish demand (PL).

export const assumptions = {
  'Gross pay before tax and deductions. The hours and paid weeks are yours, not a legal default.': 'Wynagrodzenie brutto przed podatkiem i potrąceniami. Godziny i płatne tygodnie to Twoje dane, nie wartości ustawowe.',
  'Straight-line distance, not road distance or travel time.': 'Odległość w linii prostej, nie odległość drogowa ani czas podróży.',
  'Airports with scheduled service and an IATA code (OurAirports, large and medium).': 'Lotniska z regularnymi lotami i kodem IATA (OurAirports, duże i średnie).',
  'Great-circle distance on a sphere of radius 6371.0088 km: the shortest path over the Earth, not a flight route or a road.': 'Odległość po ortodromie na kuli o promieniu 6371,0088 km: najkrótsza droga po powierzchni Ziemi, nie trasa lotu ani droga.',
};
export const patterns = [
  [/^Air time at (\d+(?:\.\d+)?) km\/h plus (\d+) minutes for taxi, climb and approach: an illustration, not a schedule\.$/, (m) => `Czas lotu przy ${m[1]} km/h plus ${m[2]} minut na kołowanie, wznoszenie i podejście: ilustracja, nie rozkład lotów.`],
];

export const tools = {
  'salary-converter': {
    slug: 'kalkulator-stawki-godzinowej', name: 'Kalkulator stawki godzinowej', line: 'Godzina, miesiąc i rok brutto',
    title: 'Kalkulator stawki godzinowej: brutto za godzinę, miesiąc i rok | LIVDAR',
    description: 'Przelicz wynagrodzenie brutto między stawką godzinową, dzienną, tygodniową, miesięczną i roczną, według własnych godzin i płatnych tygodni.',
    h1: 'Kalkulator stawki godzinowej i wynagrodzenia rocznego', intro: 'Wpisz kwotę i wybierz, za jaki okres jest; resztę policzymy.',
    labels: { amount: 'Wynagrodzenie brutto', period: 'Za', hoursPerWeek: 'Godziny w tygodniu', paidWeeks: 'Płatne tygodnie w roku', daysPerWeek: 'Dni pracy w tygodniu', currency: 'Waluta' },
    options: { period: { hour: 'Godzinę', day: 'Dzień', week: 'Tydzień', month: 'Miesiąc', year: 'Rok' } },
    out: { annual: 'Rocznie', monthly: 'Miesięcznie', weekly: 'Tygodniowo', daily: 'Dziennie', hourly: 'Za godzinę' },
    answer: 'Roczne wynagrodzenie brutto to stawka godzinowa razy godziny w tygodniu razy płatne tygodnie w roku. Przy 40 godzinach i 52 tygodniach to 2080 godzin, więc 40 zł za godzinę daje 83 200 zł rocznie.',
    method: ['Każdy okres przeliczamy przez kwotę roczną: godziny w tygodniu razy płatne tygodnie dają godziny w roku.', 'Miesiąc to jedna dwunasta roku, więc krótsze i dłuższe miesiące mają tę samą płacę.', 'Płatny urlop liczy się jako płatne tygodnie: jeśli urlop jest płatny, zostaw 52.'],
    limits: ['Tylko brutto. Podatek i składki nie są odejmowane; zależą od kraju i od Ciebie.', 'Nadgodziny, premie i dodatki nie są wliczone.'],
    examples: { '25h': '25 za godzinę, 40 godzin, 52 tygodnie' },
  },
  'nearest-airport-finder': {
    slug: 'najblizsze-lotnisko', name: 'Najbliższe lotnisko', line: 'Lotniska najbliżej danego miejsca',
    title: 'Najbliższe lotnisko: lotniska blisko dowolnego miasta | LIVDAR',
    description: 'Znajdź najbliższe lotniska dla dowolnego miasta lub swojej lokalizacji, z odległością w linii prostej do każdego. 3244 lotniska z regularnymi lotami.',
    h1: 'Wyszukiwarka najbliższego lotniska', intro: 'Wpisz miasto albo użyj swojej lokalizacji, aby zobaczyć najbliższe lotniska.',
    labels: { place: 'W pobliżu', k: 'Ile lotnisk' }, placeholders: { place: 'Miasto, lotnisko lub Twoja lokalizacja' },
    cols: { iata: 'Kod', name: 'Lotnisko', country: 'Kraj', km: 'Odległość' },
    answer: 'Najbliższe lotnisko to to z najkrótszą odległością w linii prostej. Nie zawsze jest najlepsze do wylotu: dojazd drogą i koleją, oferta połączeń i cena liczą się tak samo jak odległość.',
    method: ['Sprawdzamy wszystkie lotniska z listy, nie tylko w tym samym kraju, więc wynik jest poprawny przy granicach.', 'Odległości to odległości po ortodromie od wybranego miejsca do współrzędnych każdego lotniska, na kuli o promieniu 6371,0088 km.', 'Lista to zbiór OurAirports ograniczony do lotnisk z regularnymi lotami, kodem IATA i dużych lub średnich: 3244 lotniska.'],
    limits: ['Odległość w linii prostej, nie drogowa ani czas dojazdu.', 'Lotnisko z regularnymi lotami może nie mieć połączenia tam, dokąd chcesz lecieć; sprawdź u przewoźnika.', 'Małe lotniska, lądowiska dla śmigłowców i bazy wojskowe nie są uwzględnione.', 'Twoja lokalizacja, jeśli ją udostępnisz, jest używana tylko w tej przeglądarce i nigdzie nie jest wysyłana.'],
    examples: { barcelona: 'Najbliższe lotniska dla Barcelony' },
  },
  'flight-distance-calculator': {
    slug: 'kalkulator-czasu-lotu', name: 'Kalkulator odległości i czasu lotu', line: 'Między lotniskami lub miastami',
    title: 'Kalkulator czasu lotu i odległości między lotniskami | LIVDAR',
    description: 'Wybierz dwa lotniska lub miasta i sprawdź odległość po ortodromie w km, milach i milach morskich oraz orientacyjny czas lotu.',
    h1: 'Kalkulator odległości i czasu lotu', intro: 'Wybierz dwa lotniska lub miasta, aby zobaczyć odległość w linii prostej nad Ziemią.',
    labels: { origin: 'Skąd', destination: 'Dokąd', speed: 'Średnia prędkość', buffer: 'Kołowanie, wznoszenie i podejście' },
    placeholders: { origin: 'Miasto lub kod lotniska', destination: 'Miasto lub kod lotniska' },
    out: { km: 'Odległość po ortodromie', miles: 'Mile', nauticalMiles: 'Mile morskie', duration: 'Orientacyjny czas lotu', bearing: 'Kurs początkowy' },
    answer: 'Odległość lotu podaje się zwykle jako odległość po ortodromie: najkrótszą drogę po powierzchni Ziemi. Prawdziwe trasy są dłuższe z powodu dróg lotniczych, pogody i przestrzeni powietrznej, a czas lotu zależy od samolotu i wiatru.',
    method: ['Odległość to odległość po ortodromie (wzór haversine) na kuli o średnim promieniu Ziemi 6371,0088 km, między współrzędnymi dwóch lotnisk lub centrów miast.', 'Mila lądowa to 1,609344 km, mila morska 1,852 km.', 'Czas lotu to odległość podzielona przez wybraną średnią prędkość (domyślnie 800 km/h) plus stały czas na kołowanie, wznoszenie i podejście (domyślnie 30 minut). Oba można zmienić w Więcej opcji.', 'Współrzędne lotnisk pochodzą z OurAirports, współrzędne miast to centra miast z GeoNames.'],
    limits: ['To nie jest dystans faktycznie przelatywany ani rozkład: prawdziwe trasy biegną drogami lotniczymi i omijają strefy zamknięte.', 'Czas lotu nie uwzględnia wiatru, międzylądowań ani typu samolotu. Prawdziwe czasy podaje rozkład przewoźnika.', 'Lista obejmuje lotniska z regularnymi lotami i kodem IATA (duże i średnie) oraz miasta od 150 000 mieszkańców.'],
    examples: { 'jfk-lhr': 'Nowy Jork JFK do Londynu Heathrow', 'lax-syd': 'Los Angeles do Sydney' },
  },
};
