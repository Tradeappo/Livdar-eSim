// Localized questions for engine tool pages, by language and English slug.
// Each list translates the English list in faq.js; no answer adds a fact the
// English one does not hold. Preview only, like every localized page.

export const FAQ_L10N = {
  de: {
    'business-days-calculator': [
      { q: 'Wie viele Arbeitstage hat ein Monat?', a: 'Zählen Sie die Wochentage und ziehen Sie die Feiertage ab, die auf sie fallen. Der Januar 2027 hat 21 Wochentage; wo der 1. Januar ein Feiertag ist, bleiben 20 Arbeitstage.' },
      { q: 'Werden Feiertage automatisch abgezogen?', a: 'Nein. Feiertage unterscheiden sich nach Land und Bundesland, deshalb tragen Sie die geltenden Daten selbst ein. Ein Feiertag an einem Wochenendtag wird nur einmal gezählt, als Wochenendtag.' },
      { q: 'Kann das Wochenende Freitag und Samstag sein?', a: 'Ja. Sie wählen das Wochenende: Die meisten Länder ruhen am Samstag und Sonntag, mehrere Länder im Nahen Osten am Freitag und Samstag. Anfangs- und Enddatum werden beide mitgezählt.' },
    ],
    'rent-increase-calculator': [
      { q: 'Wie berechne ich eine Mieterhöhung?', a: 'Multiplizieren Sie die Miete mit eins plus dem Prozentsatz geteilt durch 100. Eine Erhöhung um 4 % auf 1.200 im Monat sind 48 mehr im Monat oder 576 mehr im Jahr.' },
      { q: 'Um wie viel Prozent steigt meine Miete?', a: 'Teilen Sie die neue Miete durch die aktuelle, ziehen Sie eins ab und multiplizieren Sie mit 100. Eine neue Miete von 1.260 statt 1.200 ist eine Erhöhung um 5 %; mit der Option Neue Miete geben Sie sie direkt ein.' },
      { q: 'Sagt das Tool, ob eine Erhöhung zulässig ist?', a: 'Nein. Ob und um wie viel die Miete steigen darf, hängt von Ihrem Mietvertrag und dem örtlichen Mietrecht ab. Das Tool rechnet nur.' },
    ],
    'flight-distance-calculator': [
      { q: 'Wie weit ist ein Flug von New York JFK nach London Heathrow?', a: 'Etwa 5.540 km oder 3.442 Meilen, als Großkreisentfernung zwischen den beiden Flughäfen. Die tatsächlich geflogene Strecke ist länger, weil Flugzeuge Luftstraßen folgen und Sperrgebiete umfliegen.' },
      { q: 'Was ist eine Großkreisentfernung?', a: 'Der kürzeste Weg zwischen zwei Punkten über die Erdoberfläche. Das Tool berechnet ihn mit der Haversine-Formel auf einer Kugel mit dem mittleren Erdradius von 6.371,0088 km.' },
      { q: 'Wie wird die Flugzeit geschätzt?', a: 'Die Entfernung wird durch eine Durchschnittsgeschwindigkeit geteilt, standardmäßig 800 km/h, und es kommen feste 30 Minuten für Rollen, Steigflug und Anflug hinzu. Für New York nach London ergibt das etwa 7 Stunden 25 Minuten; Wind, Zwischenstopps und Flugzeugtyp bleiben unberücksichtigt.' },
      { q: 'Kann ich von einer Stadt statt von einem Flughafen aus messen?', a: 'Ja. Städte mit mindestens 150.000 Einwohnern sind in der Liste und werden vom Stadtzentrum laut GeoNames gemessen; Flughäfen nutzen ihre Koordinaten aus OurAirports.' },
    ],
    'fuel-range-calculator': [
      { q: 'Wie weit komme ich mit einer Tankfüllung?', a: 'Teilen Sie den nutzbaren Kraftstoff durch den Verbrauch. Mit 35 nutzbaren Litern bei 6,5 l/100 km beträgt die Reichweite etwa 538 km; die eingestellte Reserve rechnet das Tool nicht mit ein.' },
      { q: 'Wie rechne ich mpg in Liter pro 100 km um?', a: 'Teilen Sie 235,21 durch die US-Meilen pro Gallone: 30 mpg sind etwa 7,84 l/100 km. Das Tool rechnet km/l, US-mpg und britische mpg für Sie um, mit 3,785411784 Litern für die US-Gallone und 4,54609 Litern für die britische Gallone.' },
      { q: 'Warum ist meine tatsächliche Reichweite kürzer?', a: 'Der Verbrauch steigt mit Tempo, Kälte, Steigungen und Beladung, daher liegt der Wert auf der Straße oft über dem eingegebenen. Behalten Sie eine Reserve und tanken Sie rechtzeitig.' },
    ],
    'days-between-dates-calculator': [
      { q: 'Wie viele Tage liegen zwischen zwei Daten?', a: 'Ziehen Sie das Anfangsdatum vom Enddatum ab. Vom 1. März bis 31. März sind es 30 Tage; zählt man den ersten und den letzten Tag mit, wie bei einer Reise oder einem Aufenthalt, sind es 31.' },
      { q: 'Soll ich Anfangs- und Enddatum mitzählen?', a: 'Das hängt davon ab, was Sie zählen. Eine Differenz zwischen zwei Daten lässt eines weg; ein Aufenthalt, eine Reise oder eine Miete zählt meist beide. Setzen Sie das Häkchen bei Enddatum mitzählen, um den letzten Tag hinzuzufügen.' },
      { q: 'Ändert die Zeitumstellung das Ergebnis?', a: 'Nein. Das Tool zählt Kalendertage, keine Stunden, daher fügt eine Zeitumstellung oder ein Zeitzonenwechsel nie einen Tag hinzu und nimmt keinen weg.' },
    ],
    'taxi-fare-calculator': [
      { q: 'Wie wird ein Taxipreis berechnet?', a: 'Das Taxameter addiert die Grundgebühr, einen Preis pro Kilometer und, bei langsamem Verkehr, einen Preis pro Minute. Ein Nacht- oder Flughafenzuschlag kommt als Prozentsatz hinzu, und der Fahrpreis liegt nie unter dem Mindestfahrpreis. Das Werkzeug wendet diese Schritte auf den Tarif an, den Sie eingeben.' },
      { q: 'Wo finde ich den örtlichen Taxitarif?', a: 'Er hängt meist im Taxi aus oder wird von der Stadt oder ihrer Taxibehörde veröffentlicht. Das Werkzeug kennt keine örtlichen Tarife, geben Sie also die Werte ein, die dort gelten, wo Sie fahren.' },
      { q: 'Warum kann der echte Fahrpreis von der Schätzung abweichen?', a: 'Echte Taxameter wechseln mit der Geschwindigkeit zwischen Abrechnung nach Strecke und nach Zeit, und die gefahrene Route kann länger sein als geplant. Festpreise zum Flughafen und Fahrdienst-Apps rechnen anders, das Ergebnis ist also eine Schätzung.' },
      { q: 'Ist das Trinkgeld im Fahrpreis enthalten?', a: 'Nur wenn Sie unter Weitere Optionen einen Trinkgeld-Prozentsatz eingeben. Das Trinkgeld wird auf den Fahrpreis nach Zuschlag und Mindestfahrpreis berechnet und in einer eigenen Zeile neben dem Gesamtbetrag gezeigt.' },
    ],
    'nearest-airport-finder': [
      { q: 'Ist der nächste Flughafen immer der beste zum Abfliegen?', a: 'Nein. Das Tool ordnet Flughäfen nur nach der Luftlinie. Straßen und Bahnverbindungen zum Flughafen, die angebotenen Strecken und die Ticketpreise zählen oft mehr, vergleichen Sie also zwei oder drei der nächsten Flughäfen, bevor Sie buchen.' },
      { q: 'Findet es auch Flughäfen im Nachbarland?', a: 'Ja. Jeder Flughafen der Liste wird geprüft, gleich in welchem Land, sodass für eine Stadt nahe der Grenze der nächste Flughafen jenseits der Grenze liegen kann.' },
      { q: 'Welche Flughäfen sind enthalten?', a: 'Flughäfen aus dem Datensatz OurAirports mit Linienverkehr, einem IATA Code und mittlerer oder großer Größe: 3.244 Flughäfen. Kleine Flugplätze, Hubschrauberlandeplätze und Militärbasen fehlen.' },
      { q: 'Wird mein Standort irgendwohin gesendet?', a: 'Nein. Wenn Sie Ihren Standort verwenden, wird er nur in diesem Browser genutzt, um die Entfernungen zu messen, und nirgendwohin gesendet.' },
    ],
    'baggage-size-calculator': [
      { q: 'Wie messe ich die Gesamtmaße eines Gepäckstücks?', a: 'Messen Sie Länge, Breite und Höhe mit Rollen und Griffen und addieren Sie die drei Werte. Ein Koffer von 55 x 40 x 20 cm hat eine Summe der Maße von 115 cm.' },
      { q: 'Gilt die Grenze von 158 cm bei jeder Fluggesellschaft?', a: 'Nein. 158 cm (62 Zoll) als Summe der Maße ist eine häufige Grenze für aufgegebenes Gepäck, aber jede Fluggesellschaft legt ihre eigene fest, oft je nach Tarif und Strecke. Tragen Sie den Wert Ihrer Fluggesellschaft ein.' },
      { q: 'Warum kann ein Handgepäckstück die Boxprüfung nicht bestehen, obwohl es insgesamt klein ist?', a: 'Die Boxprüfung vergleicht Seite für Seite: die längste Seite des Gepäcks mit der längsten Seite der Box, dann die mittleren, dann die kürzesten. Ein Koffer kann insgesamt klein und auf einer Seite trotzdem zu lang für den Messrahmen sein.' },
      { q: 'Prüft der Rechner auch das Gewicht?', a: 'Nein. Er prüft nur die Maße. Gewichtsgrenzen für Hand und aufgegebenes Gepäck legt die Fluggesellschaft fest, sie sind nicht Teil dieses Rechners.' },
    ],
    'square-feet-to-square-meters': [
      { q: 'Wie viele Quadratfuß hat ein Quadratmeter?', a: 'Ein Quadratmeter sind etwa 10,764 Quadratfuß, weil ein Fuß genau 0,3048 m misst und ein Quadratfuß genau 0,09290304 m². Eine Wohnung mit 100 m² hat 1.076,39 sq ft.' },
      { q: 'Was ist ein Tsubo oder ein Pyeong?', a: 'Beides ist die traditionelle Flächeneinheit Japans und Koreas: das Quadrat eines Ken, etwa 3,3058 m². Inserate in Japan und Korea nennen die Größe oft noch in Tsubo oder Pyeong neben den Quadratmetern.' },
      { q: 'Wie wird der Preis pro Quadratmeter berechnet?', a: 'Er teilt die eingegebene Miete oder den eingegebenen Preis durch die Fläche in Quadratmetern, ebenso für Quadratfuß und Tsubo. Er nutzt nur Ihre Zahl und zeigt keinen Marktpreis.' },
    ],
  },
  es: {
    'business-days-calculator': [
      { q: '¿Cuántos días hábiles tiene un mes?', a: 'Cuenta los días de lunes a viernes y resta los festivos que caen en ellos. Enero de 2027 tiene 21 días de lunes a viernes; donde el 1 de enero es festivo, quedan 20 días hábiles.' },
      { q: '¿Se descuentan los festivos automáticamente?', a: 'No. Los festivos cambian según el país y la región, así que añades tú las fechas que correspondan. Un festivo que cae en fin de semana se cuenta una sola vez, como día de fin de semana.' },
      { q: '¿Puede el fin de semana ser viernes y sábado?', a: 'Sí. Tú eliges el fin de semana: la mayoría de los países descansan el sábado y el domingo, y varios de Oriente Medio, el viernes y el sábado. La fecha de inicio y la de fin se incluyen en el recuento.' },
    ],
    'days-between-dates-calculator': [
      { q: '¿Cuántos días hay entre dos fechas?', a: 'Resta la fecha de inicio de la fecha de fin. Del 1 al 31 de marzo hay 30 días; si cuentas el primero y el último, como en un viaje o una estancia, son 31.' },
      { q: '¿Debo contar la fecha de inicio y la de fin?', a: 'Depende de lo que cuentes. La diferencia entre dos fechas deja una fuera; una estancia, un viaje o un alquiler suele contar las dos. Marca Contar también la fecha de fin para sumar el último día.' },
      { q: '¿El cambio de hora afecta al resultado?', a: 'No. La herramienta cuenta días del calendario, no horas, así que un cambio de hora o de huso horario nunca suma ni resta un día.' },
    ],
    'nearest-airport-finder': [
      { q: '¿El aeropuerto más cercano es siempre el mejor para volar?', a: 'No. La herramienta ordena los aeropuertos solo por la distancia en línea recta. Las conexiones por carretera y tren, las rutas que ofrece y el precio de los billetes suelen pesar más, así que compara dos o tres de los aeropuertos más cercanos antes de reservar.' },
      { q: '¿Encuentra aeropuertos en un país vecino?', a: 'Sí. Se revisan todos los aeropuertos de la lista, sea cual sea su país, de modo que para una ciudad cerca de una frontera el aeropuerto más cercano puede estar al otro lado.' },
      { q: '¿Qué aeropuertos incluye?', a: 'Los aeropuertos del conjunto de datos OurAirports con vuelos regulares, código IATA y tamaño mediano o grande: 3244 aeropuertos. Quedan fuera los aeródromos pequeños, los helipuertos y las bases militares.' },
      { q: '¿Se envía mi ubicación a algún sitio?', a: 'No. Si decides usar tu ubicación, se usa solo en este navegador para medir las distancias y no se envía a ningún sitio.' },
    ],
    'baggage-size-calculator': [
      { q: '¿Cómo se mide el tamaño lineal de una maleta?', a: 'Mide el largo, el ancho y el alto con las ruedas y las asas incluidas y suma las tres cifras. Una maleta de 55 x 40 x 20 cm tiene un tamaño lineal de 115 cm.' },
      { q: '¿El límite de 158 cm vale en todas las aerolíneas?', a: 'No. 158 cm (62 pulgadas) lineales es un límite habitual para el equipaje facturado, pero cada aerolínea fija el suyo, que puede depender de la tarifa y de la ruta. Introduce la cifra de tu aerolínea en la herramienta.' },
      { q: '¿Por qué una maleta de cabina puede no pasar la prueba de la caja aunque sea pequeña en total?', a: 'La prueba compara lado a lado: el lado más largo de la maleta con el lado más largo de la caja, luego los medianos y luego los más cortos. Una maleta puede ser pequeña en total y aun así demasiado larga por un lado para el medidor.' },
      { q: '¿La calculadora comprueba el peso?', a: 'No. Solo comprueba las medidas. Los límites de peso del equipaje de cabina y facturado los fija la aerolínea y no forman parte de esta calculadora.' },
    ],
    'tip-calculator': [
      { q: '¿Cómo se calcula la propina?', a: 'Multiplica el importe de la cuenta por el porcentaje de propina y divide entre 100. Una propina del 15% sobre una cuenta de 80 € son 12 €, así que el total es 92 €; entre cuatro personas, cada una paga 23 €.' },
      { q: '¿Cuánta propina se deja en el extranjero?', a: 'Depende del país y del lugar: las costumbres cambian mucho, y en muchos países el servicio ya está incluido en la cuenta. Revisa la cuenta y la costumbre local y escribe el porcentaje que corresponda; la herramienta no da ninguno por supuesto.' },
      { q: '¿Qué hace el redondeo al alza?', a: 'Redondea la parte de cada persona a una unidad entera de la moneda, para que nadie pague con céntimos. Lo que sobra se suma a la propina, y la herramienta muestra el total realmente recaudado.' },
    ],
  },
  pl: {
    'business-days-calculator': [
      { q: 'Ile dni roboczych ma miesiąc?', a: 'Policz dni od poniedziałku do piątku i odejmij święta, które na nie wypadają. Styczeń 2027 ma 21 dni od poniedziałku do piątku; tam, gdzie 1 stycznia jest świętem, zostaje 20 dni roboczych.' },
      { q: 'Czy święta są odejmowane automatycznie?', a: 'Nie. Święta różnią się w zależności od kraju i regionu, więc sam dodajesz daty, które obowiązują. Święto wypadające w dzień weekendu liczy się raz, jako dzień weekendu.' },
      { q: 'Czy weekend może przypadać w piątek i sobotę?', a: 'Tak. Sam wybierasz weekend: w większości krajów wolne są sobota i niedziela, a w kilku krajach Bliskiego Wschodu piątek i sobota. Data początkowa i końcowa są wliczane do wyniku.' },
    ],
    'flight-distance-calculator': [
      { q: 'Jaka jest odległość lotu z Nowego Jorku JFK do Londynu Heathrow?', a: 'Około 5540 km, czyli 3442 mile, jako odległość po ortodromie między dwoma lotniskami. Faktycznie przelatywana trasa jest dłuższa, bo samoloty lecą drogami lotniczymi i omijają strefy zamknięte.' },
      { q: 'Co to jest odległość po ortodromie?', a: 'To najkrótsza droga między dwoma punktami po powierzchni Ziemi. Narzędzie liczy ją wzorem haversine na kuli o średnim promieniu Ziemi 6371,0088 km.' },
      { q: 'Jak szacowany jest czas lotu?', a: 'Odległość dzieli się przez średnią prędkość, domyślnie 800 km/h, i dodaje stałe 30 minut na kołowanie, wznoszenie i podejście. Dla Nowego Jorku do Londynu daje to około 7 godzin 25 minut; wiatr, międzylądowania i typ samolotu nie są brane pod uwagę.' },
      { q: 'Czy mogę mierzyć od miasta zamiast od lotniska?', a: 'Tak. Na liście są miasta liczące co najmniej 150 000 mieszkańców, mierzone od centrum według GeoNames; lotniska mają współrzędne z OurAirports.' },
    ],
    'days-between-dates-calculator': [
      { q: 'Ile dni jest między dwiema datami?', a: 'Odejmij datę początkową od końcowej. Od 1 do 31 marca jest 30 dni; licząc pierwszy i ostatni dzień, jak przy podróży lub pobycie, jest ich 31.' },
      { q: 'Czy liczyć datę początkową i końcową?', a: 'To zależy od tego, co liczysz. Różnica między datami pomija jedną z nich; pobyt, podróż czy wynajem zwykle liczy obie. Zaznacz Licz także dzień końcowy, aby dodać ostatni dzień.' },
      { q: 'Czy zmiana czasu wpływa na wynik?', a: 'Nie. Narzędzie liczy dni kalendarzowe, a nie godziny, więc zmiana czasu lub strefy czasowej nigdy nie dodaje ani nie odejmuje dnia.' },
    ],
    'nearest-airport-finder': [
      { q: 'Czy najbliższe lotnisko jest zawsze najlepsze do wylotu?', a: 'Nie. Narzędzie porządkuje lotniska tylko według odległości w linii prostej. Dojazd drogą i koleją, oferowane trasy i ceny biletów często liczą się bardziej, więc przed rezerwacją porównaj dwa lub trzy najbliższe lotniska.' },
      { q: 'Czy znajduje lotniska w sąsiednim kraju?', a: 'Tak. Sprawdzane jest każde lotnisko z listy, niezależnie od kraju, więc dla miasta przy granicy najbliższe lotnisko może leżeć po drugiej stronie granicy.' },
      { q: 'Jakie lotniska są uwzględnione?', a: 'Lotniska ze zbioru OurAirports z regularnymi lotami, kodem IATA i średniej lub dużej wielkości: 3244 lotniska. Małe lądowiska, lądowiska dla śmigłowców i bazy wojskowe są pominięte.' },
      { q: 'Czy moja lokalizacja jest gdzieś wysyłana?', a: 'Nie. Jeśli zdecydujesz się użyć swojej lokalizacji, jest ona używana tylko w tej przeglądarce do obliczenia odległości i nie jest nigdzie wysyłana.' },
    ],
    'baggage-size-calculator': [
      { q: 'Jak zmierzyć sumę wymiarów bagażu?', a: 'Zmierz długość, szerokość i wysokość razem z kółkami i uchwytami, a potem dodaj trzy liczby. Walizka 55 x 40 x 20 cm ma sumę wymiarów 115 cm.' },
      { q: 'Czy limit 158 cm obowiązuje we wszystkich liniach lotniczych?', a: 'Nie. 158 cm (62 cale) sumy wymiarów to częsty limit dla bagażu rejestrowanego, ale każda linia ustala własny, który może zależeć od taryfy i trasy. Wpisz w narzędziu wartość swojej linii.' },
      { q: 'Dlaczego bagaż podręczny może nie zmieścić się w ramce, choć jest mały w sumie?', a: 'Sprawdzenie ramki porównuje boki po kolei: najdłuższy bok bagażu z najdłuższym bokiem ramki, potem średnie, potem najkrótsze. Walizka może być mała w sumie, a mimo to za długa z jednej strony, by zmieścić się w ramce.' },
      { q: 'Czy kalkulator sprawdza wagę?', a: 'Nie. Sprawdza tylko wymiary. Limity wagi bagażu podręcznego i rejestrowanego ustala linia lotnicza i nie są one częścią tego kalkulatora.' },
    ],
    'tip-calculator': [
      { q: 'Jak obliczyć napiwek?', a: 'Pomnóż kwotę rachunku przez procent napiwku i podziel przez 100. Napiwek 15% od rachunku 80 zł to 12 zł, więc razem 92 zł; przy podziale na cztery osoby każda płaci 23 zł.' },
      { q: 'Ile dać napiwku za granicą?', a: 'To zależy od kraju i miejsca: zwyczaje bardzo się różnią, a w wielu krajach obsługa jest już doliczona do rachunku. Sprawdź rachunek i miejscowy zwyczaj, a potem wpisz właściwy procent; narzędzie żadnego nie zakłada.' },
      { q: 'Co daje zaokrąglenie w górę?', a: 'Zaokrągla kwotę każdej osoby w górę do pełnej jednostki waluty, więc nikt nie płaci drobnymi. Nadwyżka trafia do napiwku, a narzędzie pokazuje kwotę faktycznie zebraną.' },
    ],
  },
  pt: {
    'flight-distance-calculator': [
      { q: 'Qual é a distância de um voo de Nova York JFK a Londres Heathrow?', a: 'Cerca de 5.540 km, ou 3.442 milhas, pela distância ortodrômica entre os dois aeroportos. A rota realmente voada é mais longa, porque os aviões seguem aerovias e evitam espaços aéreos restritos.' },
      { q: 'O que é a distância ortodrômica?', a: 'É o caminho mais curto entre dois pontos sobre a superfície da Terra. A ferramenta calcula com a fórmula de Haversine numa esfera com o raio médio da Terra de 6.371,0088 km.' },
      { q: 'Como é estimado o tempo de voo?', a: 'A distância é dividida por uma velocidade média, 800 km/h por padrão, e somam-se 30 minutos fixos de taxiamento, subida e aproximação. De Nova York a Londres isso dá cerca de 7 horas e 25 minutos; vento, escalas e tipo de avião não entram no cálculo.' },
      { q: 'Posso medir a partir de uma cidade em vez de um aeroporto?', a: 'Sim. Cidades com pelo menos 150.000 habitantes estão na lista, medidas a partir do centro segundo o GeoNames; os aeroportos usam as coordenadas do OurAirports.' },
    ],
    'fuel-range-calculator': [
      { q: 'Quantos quilômetros rodo com um tanque?', a: 'Divida o combustível utilizável pelo consumo. Com 35 litros utilizáveis a 6,5 L/100 km, a autonomia é de cerca de 538 km; a reserva que você define fica fora da conta.' },
      { q: 'Como converto mpg em litros por 100 km?', a: 'Divida 235,21 pelas milhas por galão americanas: 30 mpg são cerca de 7,84 L/100 km. A ferramenta converte km/l, mpg americano e mpg britânico para você, com o galão americano de 3,785411784 litros e o britânico de 4,54609 litros.' },
      { q: 'Por que a autonomia real é menor?', a: 'O consumo aumenta com a velocidade, o frio, as subidas e a carga, então o valor na estrada costuma ser maior que o informado. Mantenha uma reserva e abasteça antes que acabe.' },
    ],
    'days-between-dates-calculator': [
      { q: 'Quantos dias há entre duas datas?', a: 'Subtraia a data inicial da data final. De 1º a 31 de março são 30 dias; contando o primeiro e o último dia, como numa viagem ou estadia, são 31.' },
      { q: 'Devo contar a data inicial e a final?', a: 'Depende do que você conta. A diferença entre duas datas deixa uma de fora; uma estadia, uma viagem ou um aluguel costuma contar as duas. Marque Contar também a data final para somar o último dia.' },
      { q: 'O horário de verão muda a contagem?', a: 'Não. A ferramenta conta dias do calendário, não horas, então uma mudança de horário ou de fuso nunca acrescenta nem tira um dia.' },
    ],
    'nearest-airport-finder': [
      { q: 'O aeroporto mais próximo é sempre o melhor para voar?', a: 'Não. A ferramenta ordena os aeroportos apenas pela distância em linha reta. O acesso por estrada e trem, as rotas oferecidas e o preço das passagens costumam pesar mais, então compare dois ou três dos aeroportos mais próximos antes de comprar.' },
      { q: 'Ela encontra aeroportos em um país vizinho?', a: 'Sim. Todos os aeroportos da lista são verificados, seja qual for o país, então para uma cidade perto da fronteira o aeroporto mais próximo pode ficar do outro lado.' },
      { q: 'Quais aeroportos estão incluídos?', a: 'Os aeroportos do conjunto de dados OurAirports com voos regulares, código IATA e porte médio ou grande: 3.244 aeroportos. Pequenos aeródromos, helipontos e bases militares ficam de fora.' },
      { q: 'Minha localização é enviada para algum lugar?', a: 'Não. Se você decidir usar sua localização, ela é usada apenas neste navegador para medir as distâncias e não é enviada para lugar nenhum.' },
    ],
    'baggage-size-calculator': [
      { q: 'Como medir o tamanho linear de uma mala?', a: 'Meça o comprimento, a largura e a altura com as rodinhas e as alças incluídas e some os três números. Uma mala de 55 x 40 x 20 cm tem tamanho linear de 115 cm.' },
      { q: 'O limite de 158 cm vale para todas as companhias aéreas?', a: 'Não. 158 cm (62 polegadas) lineares é um limite comum para a bagagem despachada, mas cada companhia define o seu, que pode depender da tarifa e da rota. Informe na ferramenta o valor da sua companhia.' },
      { q: 'Por que uma mala de mão pode não passar no teste da caixa mesmo sendo pequena no total?', a: 'O teste compara lado a lado: o lado mais longo da mala com o lado mais longo da caixa, depois os do meio e depois os mais curtos. Uma mala pode ser pequena no total e ainda assim longa demais em um lado para caber no medidor.' },
      { q: 'A calculadora verifica o peso?', a: 'Não. Ela verifica só as medidas. Os limites de peso da bagagem de mão e despachada são definidos pela companhia aérea e não fazem parte desta calculadora.' },
    ],
  },
  ja: {
    'days-between-dates-calculator': [
      { q: '2つの日付の間は何日ですか？', a: '終了日から開始日を引きます。3月1日から3月31日までは30日です。旅行や滞在のように初日と最終日の両方を数えると31日になります。' },
      { q: '開始日と終了日は数えるべきですか？', a: '何を数えるかによります。日付の差は片方を含みませんが、滞在・旅行・レンタルは通常両方を数えます。最終日を加えるには「終了日も数える」にチェックを入れてください。' },
      { q: '夏時間で結果は変わりますか？', a: '変わりません。このツールは時間ではなく暦日を数えるため、時刻の切り替えやタイムゾーンの違いで日数が増減することはありません。' },
    ],
    'nearest-airport-finder': [
      { q: '最寄りの空港がいつも一番便利な空港ですか？', a: 'いいえ。このツールは直線距離だけで空港を並べます。空港までの道路や鉄道の便、就航路線、航空券の価格のほうが大切なことも多いので、予約の前に近い空港を2、3か所比べてください。' },
      { q: '隣の国の空港も見つかりますか？', a: 'はい。国に関係なくリストのすべての空港を確認するため、国境に近い都市では、いちばん近い空港が国境の向こう側になることがあります。' },
      { q: 'どの空港が含まれていますか？', a: 'OurAirports のデータのうち、定期便があり、IATA コードを持つ中規模以上の空港で、3,244 か所です。小さな飛行場、ヘリポート、軍用基地は含まれません。' },
      { q: '現在地はどこかに送信されますか？', a: 'いいえ。現在地を使う場合も、距離を測るためにこのブラウザの中だけで使われ、どこにも送信されません。' },
    ],
    'business-days-calculator': [
      { q: '1か月の営業日は何日ですか？', a: '平日の数を数え、そこから平日にあたる祝日を引きます。2027年1月の平日は21日で、1月1日が祝日なら営業日は20日です。' },
      { q: '祝日は自動で除かれますか？', a: 'いいえ。祝日は国や地域によって異なるため、該当する日付を自分で追加します。週末にあたる祝日は、週末の日として1回だけ数えます。' },
      { q: '週末を金曜日と土曜日にできますか？', a: 'はい。週末は選べます。多くの国では土曜と日曜が休みで、中東のいくつかの国では金曜と土曜が休みです。開始日と終了日はどちらも数えます。' },
    ],
  },
  id: {
    'nearest-airport-finder': [
      { q: 'Apakah bandara terdekat selalu yang terbaik untuk terbang?', a: 'Tidak. Alat ini mengurutkan bandara hanya menurut jarak garis lurus. Akses jalan dan kereta ke bandara, rute yang dilayani, dan harga tiket sering lebih penting, jadi bandingkan dua atau tiga bandara terdekat sebelum memesan.' },
      { q: 'Apakah alat ini menemukan bandara di negara tetangga?', a: 'Ya. Setiap bandara dalam daftar diperiksa, apa pun negaranya, sehingga untuk kota di dekat perbatasan bandara terdekat bisa berada di seberang perbatasan.' },
      { q: 'Bandara mana saja yang termasuk?', a: 'Bandara dari kumpulan data OurAirports yang memiliki penerbangan terjadwal, kode IATA, dan berukuran sedang atau besar: 3.244 bandara. Lapangan terbang kecil, helipad, dan pangkalan militer tidak termasuk.' },
      { q: 'Apakah lokasi saya dikirim ke suatu tempat?', a: 'Tidak. Jika Anda memilih memakai lokasi Anda, lokasi itu hanya dipakai di browser ini untuk mengukur jarak dan tidak dikirim ke mana pun.' },
    ],
  },
  fr: {
    'tip-calculator': [
      { q: 'Comment calculer un pourboire ?', a: 'Multipliez l\'addition par le pourcentage de pourboire et divisez par 100. Un pourboire de 15 % sur une addition de 80 fait 12, soit 92 au total ; à quatre, chacun paie 23.' },
      { q: 'Combien laisser de pourboire à l\'étranger ?', a: 'Cela dépend du pays et de l\'endroit : les usages varient beaucoup et, dans de nombreux pays, le service est déjà compris dans l\'addition. Vérifiez l\'addition et l\'usage local, puis saisissez le pourcentage qui s\'applique ; l\'outil n\'en suppose aucun.' },
      { q: 'À quoi sert l\'arrondi ?', a: 'Il arrondit la part de chacun à l\'unité supérieure de la devise, pour que personne ne paie en pièces. Le surplus va au pourboire, et l\'outil affiche le total réellement collecté.' },
    ],
    'days-between-dates-calculator': [
      { q: 'Combien de jours y a-t-il entre deux dates ?', a: 'Soustrayez la date de début de la date de fin. Du 1er mars au 31 mars, il y a 30 jours ; en comptant le premier et le dernier jour, comme pour un voyage ou un séjour, il y en a 31.' },
      { q: 'Faut-il compter la date de début et la date de fin ?', a: 'Cela dépend de ce que vous comptez. Un écart entre deux dates en laisse une de côté ; un séjour, un voyage ou une location compte en général les deux. Cochez Compter aussi la date de fin pour ajouter le dernier jour.' },
      { q: 'Le changement d\'heure modifie-t-il le résultat ?', a: 'Non. L\'outil compte des jours du calendrier, pas des heures : un changement d\'heure ou de fuseau horaire n\'ajoute ni ne retire jamais un jour.' },
    ],
    'square-feet-to-square-meters': [
      { q: 'Combien de pieds carrés dans un mètre carré ?', a: 'Un mètre carré fait environ 10,764 pieds carrés, car un pied mesure exactement 0,3048 m et un pied carré exactement 0,09290304 m². Un appartement de 100 m² fait 1 076,39 pi².' },
      { q: 'Qu\'est-ce qu\'un tsubo ou un pyeong ?', a: 'Ce sont les deux noms de l\'unité traditionnelle de surface au Japon et en Corée : le carré d\'un ken, environ 3,3058 m². Les annonces au Japon et en Corée donnent souvent encore la surface en tsubo ou en pyeong à côté des mètres carrés.' },
      { q: 'Comment est calculé le prix au mètre carré ?', a: 'Il divise le loyer ou le prix saisi par la surface en mètres carrés ; de même pour les pieds carrés et le tsubo. Il n\'utilise que votre montant et n\'indique pas de prix du marché.' },
    ],
  },
  it: {
    'days-between-dates-calculator': [
      { q: 'Quanti giorni ci sono tra due date?', a: 'Sottrai la data di inizio dalla data di fine. Dal 1° marzo al 31 marzo ci sono 30 giorni; contando sia il primo sia l\'ultimo giorno, come per un viaggio o un soggiorno, sono 31.' },
      { q: 'Devo contare la data di inizio e quella di fine?', a: 'Dipende da cosa conti. La differenza tra due date ne esclude una; un soggiorno, un viaggio o un noleggio di solito le conta entrambe. Spunta Conta anche la data di fine per aggiungere l\'ultimo giorno.' },
      { q: 'L\'ora legale cambia il conteggio?', a: 'No. Lo strumento conta i giorni di calendario, non le ore, quindi un cambio d\'ora o di fuso orario non aggiunge né toglie mai un giorno.' },
    ],
  },
};
