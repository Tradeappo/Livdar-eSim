// Localized questions for engine tool pages, by language and English slug.
// Each list translates the English list in faq.js; no answer adds a fact the
// English one does not hold. Preview only, like every localized page.

export const FAQ_L10N = {
  de: {
    'celsius-to-fahrenheit': [
      { q: 'Wie rechne ich Celsius in Fahrenheit um?', a: 'Multiplizieren Sie den Celsius-Wert mit 9/5 und addieren Sie 32: 20 °C sind 68 °F, 30 °C sind 86 °F. Als Faustregel verdoppeln Sie den Celsius-Wert und addieren 30, das passt zwischen 0 und 30 °C recht gut.' },
      { q: 'Wie rechne ich Fahrenheit in Celsius um?', a: 'Ziehen Sie 32 ab und multiplizieren Sie dann mit 5/9: 86 °F sind 30 °C, 95 °F sind 35 °C. Das Tool rechnet in beide Richtungen und zeigt auch Kelvin, mit K = °C + 273,15; 20 °C sind also 293,15 K.' },
      { q: 'Wie viel Fahrenheit sind 37 °C?', a: '37 °C sind 98,6 °F, 38 °C sind 100,4 °F. Ein Grad Celsius entspricht 9/5, also 1,8 Grad Fahrenheit, deshalb bringt jedes Grad Celsius mehr 1,8 °F mehr.' },
      { q: 'Bei welcher Temperatur zeigen Celsius und Fahrenheit denselben Wert?', a: 'Bei minus 40: minus 40 °C sind minus 40 °F, der einzige Punkt, an dem sich beide Skalen treffen. Unter 0 K liegt nichts, das sind minus 273,15 °C oder minus 459,67 °F.' },
    ],
    'kg-to-lbs': [
      { q: 'Wie rechne ich kg in Pfund um?', a: 'Ein Pfund (lb) ist genau 0,45359237 kg. Teilen Sie die Kilogramm also durch 0,45359237 oder multiplizieren Sie mit etwa 2,2046: 23 kg, ein übliches Freigepäck, sind 50,71 lb, und 70 kg sind 154,32 lb.' },
      { q: 'Wie viel Pfund sind 1 kg?', a: 'Ein Kilogramm sind etwa 2,2046 Pfund (lb) oder 35,27 Unzen, denn ein Pfund ist genau 0,45359237 kg und hat 16 Unzen.' },
      { q: 'Wie rechne ich Pfund in kg um?', a: 'Multiplizieren Sie die Pfund mit 0,45359237: 50 lb sind 22,68 kg. Ein Freigepäck von 23 kg und eines von 50 lb sind also nicht dieselbe Grenze; Airlines legen ihre eigenen fest und runden sie, maßgeblich ist Ihre Buchung.' },
      { q: 'Wie viel Pfund hat ein Stone?', a: 'Ein Stone sind 14 lb oder 6,35 kg, 11 Stone sind also 154 lb oder 69,85 kg. Das Tool zeigt jedes Gewicht auch in Stone und Pfund: 70 kg sind 11 st 0,3 lb.' },
    ],
    'km-to-miles': [
      { q: 'Wie rechne ich km in Meilen um?', a: 'Eine Meile ist genau 1,609344 km. Teilen Sie die Kilometer durch 1,609344 oder multiplizieren Sie mit etwa 0,6214: 100 km sind 62,14 Meilen. Es ist eine reine Umrechnung, aus einer Kartenentfernung wird keine Straßenentfernung.' },
      { q: 'Wie viele Meilen sind 5 km oder 10 km?', a: '5 km sind 3,11 Meilen, 10 km sind 6,21 Meilen. Ein Kilometer sind 0,6214 Meilen; multiplizieren Sie eine Strecke in Kilometern mit diesem Wert, erhalten Sie einen guten Näherungswert.' },
      { q: 'Wie rechne ich Meilen in km um?', a: 'Multiplizieren Sie die Meilen mit 1,609344: 1 Meile sind 1,61 km, 26,2 Meilen sind 42,16 km. Das Ergebnis zeigt die Strecke auch in Metern, Fuß und Yards.' },
      { q: 'Was ist der Unterschied zwischen einer Meile und einer Seemeile?', a: 'Eine Seemeile, auf See und in der Luftfahrt üblich, ist genau 1,852 km und damit länger als die Meile mit 1,609344 km. 100 km sind also 62,14 Meilen, aber 54 Seemeilen.' },
    ],
    'cm-to-inches': [
      { q: 'Wie rechne ich cm in Zoll um?', a: 'Ein Zoll ist genau 2,54 cm. Teilen Sie die Zentimeter durch 2,54: Ein Handgepäckstück mit 55 cm ist 21,65 Zoll lang, und 1 cm sind 0,3937 Zoll.' },
      { q: 'Wie viel cm sind ein Zoll?', a: 'Genau 2,54 cm, nach der internationalen Definition von Yard und Pfund aus dem Jahr 1959. Für Zentimeter multiplizieren Sie die Zoll mit 2,54: 12 Zoll, ein Fuß, sind 30,48 cm.' },
      { q: 'Wie viel sind 175 cm in Fuß und Zoll?', a: '175 cm sind 5 ft 8,9 in, 180 cm sind 5 ft 10,9 in: Das Tool zeigt ganze Fuß und dann die restlichen Zoll auf eine Nachkommastelle. Ein Fuß ist genau 0,3048 m, also sind 6 ft gleich 1,83 m.' },
      { q: 'Kann ich damit Kleider- oder Schuhgrößen umrechnen?', a: 'Nein. Kleider- und Schuhgrößen sind keine Längen, und Marken schneiden unterschiedlich. Das Tool rechnet nur Längen um: einen Koffer, einen Raum, ein Möbelstück oder eine Körpergröße.' },
    ],
    'grams-to-ounces': [
      { q: 'Wie rechne ich Gramm in Unzen um?', a: 'Eine Unze (avoirdupois) ist genau 28,349523125 g. Teilen Sie die Gramm durch 28,3495: 100 g sind 3,53 oz, ein 250-g-Stück Butter sind 8,82 oz.' },
      { q: 'Wie viel Gramm hat eine Unze?', a: 'Eine Unze sind 28,35 g, gerundet aus genau 28,349523125 g. Für Gramm multiplizieren Sie die Unzen mit 28,3495: 4 oz sind 113,4 g, ein 8-oz-Steak wiegt 226,8 g.' },
      { q: 'Wie viele Unzen hat ein Pfund?', a: 'Sechzehn. Ein Pfund (lb) zu 16 oz ist genau 453,59237 g, angezeigt als 453,59 g, und ein Kilogramm sind 35,27 oz.' },
      { q: 'Ist eine Flüssigunze oder eine Feinunze dasselbe wie eine Unze?', a: 'Nein. Eine Flüssigunze misst ein Volumen, kein Gewicht: 1 US-Flüssigunze Wasser wiegt rund 29,6 g, andere Flüssigkeiten weichen ab. Gold, Silber und andere Edelmetalle werden in Feinunzen (Troy-Unzen) zu 31,1035 g gewogen, nicht in den hier verwendeten Unzen.' },
    ],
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
      { q: 'Wie wird ein Taxipreis berechnet?', a: 'Das Taxameter addiert die Grundgebühr, einen Preis pro Kilometer und, bei langsamem Verkehr, einen Preis pro Minute. Ein Nacht- oder Flughafenzuschlag kommt als Prozentsatz hinzu, und der Fahrpreis liegt nie unter dem Mindestfahrpreis. Der Rechner wendet diese Schritte auf den Tarif an, den Sie eingeben.' },
      { q: 'Wo finde ich den örtlichen Taxitarif?', a: 'Er hängt meist im Taxi aus oder wird von der Stadt oder ihrer Taxibehörde veröffentlicht. Der Rechner kennt keine örtlichen Tarife, geben Sie also die Werte ein, die dort gelten, wo Sie fahren.' },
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
      { q: 'Warum kann ein Handgepäckstück an den erlaubten Maßen scheitern, obwohl es insgesamt klein ist?', a: 'Die Prüfung der Handgepäckmaße vergleicht Seite für Seite: die längste Seite des Gepäcks mit der längsten erlaubten Seite, dann die mittleren, dann die kürzesten. Ein Koffer kann insgesamt klein und auf einer Seite trotzdem zu lang für den Messrahmen sein.' },
      { q: 'Prüft der Rechner auch das Gewicht?', a: 'Nein. Er prüft nur die Maße. Gewichtsgrenzen für Hand und aufgegebenes Gepäck legt die Fluggesellschaft fest, sie sind nicht Teil dieses Rechners.' },
    ],
    'square-feet-to-square-meters': [
      { q: 'Wie viele Quadratfuß hat ein Quadratmeter?', a: 'Ein Quadratmeter sind etwa 10,764 Quadratfuß, weil ein Fuß genau 0,3048 m misst und ein Quadratfuß genau 0,09290304 m². Eine Wohnung mit 100 m² hat 1.076,39 sq ft.' },
      { q: 'Was ist ein Tsubo oder ein Pyeong?', a: 'Beides ist die traditionelle Flächeneinheit Japans und Koreas: das Quadrat eines Ken, etwa 3,3058 m². Inserate in Japan und Korea nennen die Größe oft noch in Tsubo oder Pyeong neben den Quadratmetern.' },
      { q: 'Wie wird der Preis pro Quadratmeter berechnet?', a: 'Der Rechner teilt die eingegebene Miete oder den eingegebenen Preis durch die Fläche in Quadratmetern, ebenso für Quadratfuß und Tsubo. Er nutzt nur Ihre Zahl und zeigt keinen Marktpreis.' },
    ],
  },
  es: {
    'celsius-to-fahrenheit': [
      { q: '¿Cómo se pasa de Celsius a Fahrenheit?', a: 'Multiplica los grados Celsius por 9/5 y suma 32: 20 °C son 68 °F y 30 °C son 86 °F. Para una estimación rápida, duplica los grados Celsius y suma 30, una cifra bastante cercana entre 0 y 30 °C.' },
      { q: '¿Cómo se pasa de Fahrenheit a Celsius?', a: 'Resta 32 y después multiplica por 5/9: 86 °F son 30 °C y 95 °F son 35 °C. La herramienta convierte en los dos sentidos y también muestra los kelvin, con K = °C + 273,15, así que 20 °C son 293,15 K.' },
      { q: '¿Cuántos grados Fahrenheit son 37 °C?', a: '37 °C son 98,6 °F y 38 °C son 100,4 °F. Un grado Celsius equivale a 9/5, es decir, 1,8 grados Fahrenheit, así que cada grado Celsius de más suma 1,8 °F.' },
      { q: '¿A qué temperatura coinciden Celsius y Fahrenheit?', a: 'A menos 40: menos 40 °C son menos 40 °F, el único punto en que las dos escalas coinciden. Nada baja de 0 K, que son menos 273,15 °C o menos 459,67 °F.' },
    ],
    'kg-to-lbs': [
      { q: '¿Cómo se pasan kilos a libras?', a: 'Una libra es exactamente 0,45359237 kg, así que divide los kilos entre 0,45359237 o multiplica por unos 2,2046. 23 kg, una franquicia habitual de maleta facturada, son 50,71 lb, y 70 kg son 154,32 lb.' },
      { q: '¿Cuántas libras es 1 kilo?', a: 'Un kilo son unas 2,2046 libras, o 35,27 onzas, porque una libra es exactamente 0,45359237 kg y tiene 16 onzas.' },
      { q: '¿Cómo se pasan libras a kilos?', a: 'Multiplica las libras por 0,45359237: 50 lb son 22,68 kg. Por eso una franquicia de 23 kg y una de 50 lb no son el mismo límite; cada aerolínea fija y redondea la suya, así que revisa tu reserva.' },
      { q: '¿Cuántas libras tiene un stone?', a: 'Un stone son 14 lb, o 6,35 kg, así que 11 stones son 154 lb o 69,85 kg. La herramienta también muestra cualquier peso en stones y libras: 70 kg son 11 st 0,3 lb.' },
    ],
    'km-to-miles': [
      { q: '¿Cómo se pasan kilómetros a millas?', a: 'Una milla es exactamente 1,609344 km, así que divide los kilómetros entre 1,609344 o multiplica por unos 0,6214: 100 km son 62,14 millas. Es una conversión directa: no convierte una distancia en el mapa en una distancia por carretera.' },
      { q: '¿Cuántas millas son 5 km o 10 km?', a: '5 km son 3,11 millas y 10 km son 6,21 millas. Un kilómetro son 0,6214 millas, así que multiplica cualquier distancia en kilómetros por esa cifra para obtener un resultado muy aproximado.' },
      { q: '¿Cómo se pasan millas a kilómetros?', a: 'Multiplica las millas por 1,609344: 1 milla son 1,61 km y 26,2 millas son 42,16 km. El resultado también muestra la distancia en metros, pies y yardas.' },
      { q: '¿Qué diferencia hay entre una milla y una milla náutica?', a: 'Una milla náutica, usada en el mar y en el aire, mide exactamente 1,852 km, más que los 1,609344 km de una milla. Así, 100 km son 62,14 millas, pero 54 millas náuticas.' },
    ],
    'cm-to-inches': [
      { q: '¿Cómo se pasan centímetros a pulgadas?', a: 'Una pulgada es exactamente 2,54 cm, así que divide los centímetros entre 2,54: una maleta de cabina de 55 cm mide 21,65 pulgadas, y 1 cm son 0,3937 pulgadas.' },
      { q: '¿Cuántos centímetros tiene una pulgada?', a: 'Exactamente 2,54 cm, según la definición internacional de la yarda y la libra de 1959. Para pasar pulgadas a centímetros, multiplica por 2,54: 12 pulgadas, un pie, son 30,48 cm.' },
      { q: '¿Cuánto es 175 cm en pies y pulgadas?', a: '175 cm son 5 ft 8,9 in y 180 cm son 5 ft 10,9 in: la herramienta da los pies enteros y luego las pulgadas restantes con un decimal. Un pie mide exactamente 0,3048 m, así que 6 pies son 1,83 m.' },
      { q: '¿Puedo convertir tallas de ropa o de calzado?', a: 'No. Las tallas de ropa y calzado no son longitudes y cada marca talla distinto, así que la herramienta solo convierte longitudes: una maleta, una habitación, un mueble o una estatura.' },
    ],
    'grams-to-ounces': [
      { q: '¿Cuántos gramos tiene una onza?', a: 'Una onza son 28,35 g, redondeados desde exactamente 28,349523125 g. Multiplica las onzas por 28,3495 para obtener gramos: 4 oz son 113,4 g y un filete de 8 oz, 226,8 g.' },
      { q: '¿Cómo se pasan gramos a onzas?', a: 'La onza avoirdupois pesa exactamente 28,349523125 g, así que divide los gramos entre 28,3495: 100 g son 3,53 oz y una barra de mantequilla de 250 g, 8,82 oz.' },
      { q: '¿Cuántas onzas tiene una libra?', a: 'Dieciséis. Una libra de 16 oz pesa exactamente 453,59237 g, que se muestran como 453,59 g, y un kilo son 35,27 oz.' },
      { q: '¿Una onza líquida o una onza troy es lo mismo que una onza?', a: 'No. La onza líquida mide volumen, no peso: 1 fl oz estadounidense de agua pesa unos 29,6 g y otros líquidos pesan distinto. El oro, la plata y otros metales preciosos se pesan en onzas troy de 31,1035 g, no en las onzas que usa esta herramienta.' },
    ],
    'business-days-calculator': [
      { q: '¿Cuántos días hábiles tiene un mes?', a: 'Cuenta los días de lunes a viernes y resta los festivos que caen en ellos. Enero de 2027 tiene 21 días de lunes a viernes; si añades los festivos nacionales de España, el 1 de enero (Año Nuevo) y el 6 de enero (Epifanía del Señor), quedan 19 días hábiles.' },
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
      { q: '¿Cómo se calcula la suma de dimensiones de una maleta?', a: 'Mide el largo, el ancho y el alto con las ruedas y las asas incluidas y suma las tres cifras. Una maleta de 55 x 40 x 20 cm suma 115 cm.' },
      { q: '¿El límite de 158 cm vale en todas las aerolíneas?', a: 'No. 158 cm (62 pulgadas) lineales es un límite habitual para el equipaje facturado, pero cada aerolínea fija el suyo, que puede depender de la tarifa y de la ruta. Introduce la cifra de tu aerolínea en la herramienta.' },
      { q: '¿Por qué una maleta de cabina puede no caber en las medidas máximas aunque sea pequeña en total?', a: 'La comprobación compara lado por lado: el lado más largo de la maleta con el lado más largo permitido, luego los medianos y luego los más cortos. Una maleta puede ser pequeña en total y aun así demasiado larga por un lado para el medidor.' },
      { q: '¿La calculadora comprueba el peso?', a: 'No. Solo comprueba las medidas. Los límites de peso del equipaje de cabina y facturado los fija la aerolínea y no forman parte de esta calculadora.' },
    ],
    'tip-calculator': [
      { q: '¿Cómo se calcula la propina?', a: 'Multiplica el importe de la cuenta por el porcentaje de propina y divide entre 100. Una propina del 10% sobre una cuenta de 80 € son 8 €, así que el total es 88 €; entre cuatro personas, cada una paga 22 €.' },
      { q: '¿Cuánta propina se deja en el extranjero?', a: 'Depende del país y del lugar: las costumbres cambian mucho, y en muchos países el servicio ya está incluido en la cuenta. Revisa la cuenta y la costumbre local y escribe el porcentaje que corresponda; la herramienta no da ninguno por supuesto.' },
      { q: '¿Qué hace el redondeo al alza?', a: 'Redondea la parte de cada persona a una unidad entera de la moneda, para que nadie pague con céntimos. Lo que sobra se suma a la propina, y la herramienta muestra el total realmente recaudado.' },
    ],
  },
  pl: {
    'celsius-to-fahrenheit': [
      { q: 'Jak przeliczyć stopnie Celsjusza na Fahrenheita?', a: 'Pomnóż stopnie Celsjusza przez 9/5 i dodaj 32: 20 °C to 68 °F, a 30 °C to 86 °F. Szybkie przybliżenie to podwojona liczba stopni Celsjusza plus 30, dość dokładne między 0 a 30 °C.' },
      { q: 'Jak przeliczyć stopnie Fahrenheita na Celsjusza?', a: 'Odejmij 32, a potem pomnóż przez 5/9: 86 °F to 30 °C, a 95 °F to 35 °C. Narzędzie przelicza w obie strony i pokazuje też kelwiny, gdzie K = °C + 273,15, więc 20 °C to 293,15 K.' },
      { q: 'Ile to 37 °C w stopniach Fahrenheita?', a: '37 °C to 98,6 °F, a 38 °C to 100,4 °F. Jeden stopień Celsjusza to 9/5, czyli 1,8 stopnia Fahrenheita, więc każdy kolejny stopień Celsjusza dodaje 1,8 °F.' },
      { q: 'W jakiej temperaturze skale Celsjusza i Fahrenheita pokazują to samo?', a: 'Przy minus 40: minus 40 °C to minus 40 °F, jedyny punkt, w którym obie skale się spotykają. Nic nie spada poniżej 0 K, czyli minus 273,15 °C lub minus 459,67 °F.' },
    ],
    'kg-to-lbs': [
      { q: 'Jak przeliczyć kg na funty?', a: 'Funt to dokładnie 0,45359237 kg, więc podziel kilogramy przez 0,45359237 albo pomnóż przez około 2,2046. 23 kg, typowy limit bagażu rejestrowanego, to 50,71 lb, a 70 kg to 154,32 lb.' },
      { q: 'Ile funtów to 1 kg?', a: 'Kilogram to około 2,2046 funta, czyli 35,27 uncji, bo funt to dokładnie 0,45359237 kg i ma 16 uncji.' },
      { q: 'Jak przeliczyć funty na kg?', a: 'Pomnóż funty przez 0,45359237: 50 lb to 22,68 kg. Limit bagażu 23 kg i limit 50 lb to więc nie to samo; linie lotnicze same ustalają i zaokrąglają limity, dlatego sprawdź swoją rezerwację.' },
      { q: 'Ile funtów ma stone?', a: 'Stone to 14 lb, czyli 6,35 kg, więc 11 stone to 154 lb lub 69,85 kg. Narzędzie pokazuje też każdą wagę w stone i funtach: 70 kg to 11 st 0,3 lb.' },
    ],
    'cm-to-inches': [
      { q: 'Jak przeliczyć cm na cale?', a: 'Cal to dokładnie 2,54 cm, więc podziel centymetry przez 2,54: bagaż podręczny 55 cm ma 21,65 cala długości, a 1 cm to 0,3937 cala.' },
      { q: 'Ile centymetrów ma cal?', a: 'Dokładnie 2,54 cm, zgodnie z międzynarodową definicją jarda i funta z 1959 roku. Aby zamienić cale na centymetry, pomnóż przez 2,54: 12 cali, czyli jedna stopa, to 30,48 cm.' },
      { q: 'Ile to 175 cm w stopach i calach?', a: '175 cm to 5 ft 8,9 in, a 180 cm to 5 ft 10,9 in: narzędzie podaje pełne stopy, a potem pozostałe cale z jednym miejscem po przecinku. Stopa to dokładnie 0,3048 m, więc 6 stóp to 1,83 m.' },
      { q: 'Czy mogę przeliczyć rozmiar ubrań lub butów?', a: 'Nie. Rozmiary ubrań i butów to nie długości, a marki szyją różnie, więc narzędzie przelicza tylko długości: walizkę, pokój, mebel albo wzrost.' },
    ],
    'grams-to-ounces': [
      { q: 'Ile gramów ma uncja?', a: 'Uncja to 28,35 g, po zaokrągleniu z dokładnie 28,349523125 g. Pomnóż uncje przez 28,3495, aby otrzymać gramy: 4 oz to 113,4 g, a stek 8 oz to 226,8 g.' },
      { q: 'Jak przeliczyć gramy na uncje?', a: 'Uncja (avoirdupois) waży dokładnie 28,349523125 g, więc podziel gramy przez 28,3495: 100 g to 3,53 oz, a masło 250 g to 8,82 oz.' },
      { q: 'Ile uncji ma funt?', a: 'Szesnaście. Funt o 16 uncjach waży dokładnie 453,59237 g, na ekranie 453,59 g, a kilogram to 35,27 oz.' },
      { q: 'Czy uncja płynu lub uncja trojańska to to samo co uncja?', a: 'Nie. Uncja płynu (fl oz) mierzy objętość, nie wagę: 1 amerykańska fl oz wody waży około 29,6 g, a inne płyny ważą inaczej. Złoto, srebro i inne metale szlachetne waży się w uncjach trojańskich po 31,1035 g, a nie w uncjach z tego przelicznika.' },
    ],
    'business-days-calculator': [
      { q: 'Ile dni roboczych ma miesiąc?', a: 'Policz dni od poniedziałku do piątku i odejmij święta, które na nie wypadają. Styczeń 2027 ma 21 dni od poniedziałku do piątku; po dodaniu świąt ustawowych w Polsce, 1 stycznia (Nowy Rok) i 6 stycznia (Święto Trzech Króli), zostaje 19 dni roboczych.' },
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
      { q: 'Czy liczyć datę początkową i końcową?', a: 'To zależy od tego, co liczysz. Różnica między datami pomija jedną z nich; pobyt, podróż czy wynajem zwykle liczy obie. Zaznacz pole „Licz także dzień końcowy”, aby dodać ostatni dzień.' },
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
    'celsius-to-fahrenheit': [
      { q: 'Como converter Celsius para Fahrenheit?', a: 'Multiplique os graus Celsius por 9/5 e some 32: 20 °C são 68 °F e 30 °C são 86 °F. Para uma estimativa rápida, dobre os graus Celsius e some 30, o que fica próximo entre 0 e 30 °C.' },
      { q: 'Como converter Fahrenheit para Celsius?', a: 'Subtraia 32 e depois multiplique por 5/9: 86 °F são 30 °C e 95 °F são 35 °C. A ferramenta converte nos dois sentidos e também mostra kelvin, com K = °C + 273,15, então 20 °C são 293,15 K.' },
      { q: 'Quanto é 37 °C em Fahrenheit?', a: '37 °C são 98,6 °F e 38 °C são 100,4 °F. Um grau Celsius vale 9/5, ou 1,8 grau Fahrenheit, então cada grau Celsius a mais soma 1,8 °F.' },
      { q: 'Em que temperatura Celsius e Fahrenheit são iguais?', a: 'Em menos 40: menos 40 °C são menos 40 °F, o único ponto em que as duas escalas se encontram. Nada fica abaixo de 0 K, que equivale a menos 273,15 °C ou menos 459,67 °F.' },
    ],
    'kg-to-lbs': [
      { q: 'Como converter kg para libras?', a: 'Uma libra é exatamente 0,45359237 kg, então divida os quilos por 0,45359237 ou multiplique por cerca de 2,2046. 23 kg, uma franquia comum de mala despachada, são 50,71 lb, e 70 kg são 154,32 lb.' },
      { q: 'Quantas libras tem 1 kg?', a: 'Um quilo tem cerca de 2,2046 libras, ou 35,27 onças, porque uma libra é exatamente 0,45359237 kg e tem 16 onças.' },
      { q: 'Como converter libras para kg?', a: 'Multiplique as libras por 0,45359237: 50 lb são 22,68 kg. Por isso, uma franquia de 23 kg e uma de 50 lb não são o mesmo limite; cada companhia aérea define e arredonda a sua, então confira sua reserva.' },
      { q: 'Quantas libras tem um stone?', a: 'Um stone são 14 lb, ou 6,35 kg, então 11 stones são 154 lb ou 69,85 kg. A ferramenta também mostra qualquer peso em stones e libras: 70 kg são 11 st 0,3 lb.' },
    ],
    'km-to-miles': [
      { q: 'Como converter km para milhas?', a: 'Uma milha é exatamente 1,609344 km, então divida os quilômetros por 1,609344 ou multiplique por cerca de 0,6214: 100 km são 62,14 milhas. É uma conversão direta: não transforma uma distância no mapa em distância por estrada.' },
      { q: 'Quantas milhas são 5 km ou 10 km?', a: '5 km são 3,11 milhas e 10 km são 6,21 milhas. Um quilômetro equivale a 0,6214 milha, então multiplique qualquer distância em quilômetros por esse número para ter um resultado bem próximo.' },
      { q: 'Como converter milhas para km?', a: 'Multiplique as milhas por 1,609344: 1 milha são 1,61 km e 26,2 milhas são 42,16 km. O resultado também mostra a distância em metros, pés e jardas.' },
      { q: 'Qual é a diferença entre uma milha e uma milha náutica?', a: 'Uma milha náutica, usada no mar e na aviação, mede exatamente 1,852 km, mais que os 1,609344 km de uma milha. Assim, 100 km são 62,14 milhas, mas 54 milhas náuticas.' },
    ],
    'flight-distance-calculator': [
      { q: 'Qual é a distância de um voo de Nova York JFK a Londres Heathrow?', a: 'Cerca de 5.540 km, ou 3.442 milhas, pela distância ortodrômica entre os dois aeroportos. A rota realmente voada é mais longa, porque os aviões seguem aerovias e evitam espaços aéreos restritos.' },
      { q: 'O que é a distância ortodrômica?', a: 'É o caminho mais curto entre dois pontos sobre a superfície da Terra. A ferramenta calcula com a fórmula de Haversine numa esfera com o raio médio da Terra de 6.371,0088 km.' },
      { q: 'Como é estimado o tempo de voo?', a: 'A distância é dividida por uma velocidade média, 800 km/h por padrão, e somam-se 30 minutos fixos de taxiamento, subida e aproximação. De Nova York a Londres isso dá cerca de 7 horas e 25 minutos; vento, escalas e tipo de avião não entram no cálculo.' },
      { q: 'Posso medir a partir de uma cidade em vez de um aeroporto?', a: 'Sim. Cidades com pelo menos 150.000 habitantes estão na lista, medidas a partir do centro segundo o GeoNames; os aeroportos usam as coordenadas do OurAirports.' },
    ],
    'fuel-range-calculator': [
      { q: 'Quantos quilômetros rodo com um tanque?', a: 'Divida o combustível utilizável pelo consumo. Com 35 litros utilizáveis a 6,5 L/100 km, a autonomia é de cerca de 538 km; a reserva que você define fica fora da conta.' },
      { q: 'Como converto mpg em litros por 100 km?', a: 'Divida 235,21 pelo consumo em milhas por galão americano: 30 mpg são cerca de 7,84 L/100 km. A ferramenta converte km/l, mpg americano e mpg britânico para você, com o galão americano de 3,785411784 litros e o britânico de 4,54609 litros.' },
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
      { q: 'Como calcular a soma das dimensões de uma mala?', a: 'Meça o comprimento, a largura e a altura com as rodinhas e as alças incluídas e some os três números. Uma mala de 55 x 40 x 20 cm tem 115 cm na soma das dimensões.' },
      { q: 'O limite de 158 cm vale para todas as companhias aéreas?', a: 'Não. 158 cm (62 polegadas) na soma das dimensões é um limite comum para a bagagem despachada, mas cada companhia define o seu, que pode depender da tarifa e da rota. Informe na ferramenta o valor da sua companhia.' },
      { q: 'Por que uma mala de mão pode não caber no medidor da companhia mesmo sendo pequena no total?', a: 'O medidor compara lado a lado: o lado mais longo da mala com o lado mais longo permitido, depois os do meio e depois os mais curtos. Uma mala pode ser pequena no total e ainda assim longa demais em um lado para caber no medidor.' },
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
      { q: '1か月の営業日は何日ですか？', a: '平日の数を数え、そこから平日にあたる祝日を引きます。2027年1月の平日は21日で、日本の祝日の1月1日（元日）と1月11日（成人の日）を追加すると、営業日は19日です。' },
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
    'celsius-to-fahrenheit': [
      { q: 'Comment convertir des degrés Celsius en Fahrenheit ?', a: 'Multipliez les degrés Celsius par 9/5 et ajoutez 32 : 20 °C font 68 °F et 30 °C font 86 °F. Pour une estimation rapide, doublez les degrés Celsius et ajoutez 30, ce qui reste proche entre 0 et 30 °C.' },
      { q: 'Comment convertir des degrés Fahrenheit en Celsius ?', a: 'Retirez 32, puis multipliez par 5/9 : 86 °F font 30 °C et 95 °F font 35 °C. L\'outil convertit dans les deux sens et affiche aussi les kelvins, avec K = °C + 273,15 : 20 °C font donc 293,15 K.' },
      { q: 'Combien font 37 °C en Fahrenheit ?', a: '37 °C font 98,6 °F et 38 °C font 100,4 °F. Un degré Celsius vaut 9/5, soit 1,8 degré Fahrenheit : chaque degré Celsius de plus ajoute 1,8 °F.' },
      { q: 'À quelle température les degrés Celsius et Fahrenheit sont-ils égaux ?', a: 'À moins 40 : moins 40 °C font moins 40 °F, le seul point où les deux échelles se rejoignent. Rien ne descend sous 0 K, soit moins 273,15 °C ou moins 459,67 °F.' },
    ],
    'kg-to-lbs': [
      { q: 'Comment convertir des kg en livres ?', a: 'Une livre vaut exactement 0,45359237 kg : divisez les kilogrammes par 0,45359237, ou multipliez par environ 2,2046. 23 kg, une franchise courante pour un bagage en soute, font 50,71 lb, et 70 kg font 154,32 lb.' },
      { q: 'Combien de livres fait 1 kg ?', a: 'Un kilogramme fait environ 2,2046 livres, soit 35,27 onces, car une livre vaut exactement 0,45359237 kg et compte 16 onces.' },
      { q: 'Comment convertir des livres en kg ?', a: 'Multipliez les livres par 0,45359237 : 50 lb font 22,68 kg. Une franchise de 23 kg et une franchise de 50 lb ne sont donc pas la même limite ; chaque compagnie aérienne fixe et arrondit la sienne, vérifiez votre réservation.' },
      { q: 'Combien de livres dans un stone ?', a: 'Un stone vaut 14 lb, soit 6,35 kg : 11 stones font donc 154 lb, ou 69,85 kg. L\'outil affiche aussi tout poids en stones et livres : 70 kg font 11 st 0,3 lb.' },
    ],
    'km-to-miles': [
      { q: 'Comment convertir des km en miles ?', a: 'Un mile vaut exactement 1,609344 km : divisez les kilomètres par 1,609344, ou multipliez par environ 0,6214, donc 100 km font 62,14 miles. C\'est une simple conversion : elle ne transforme pas une distance sur la carte en distance par la route.' },
      { q: 'Combien de miles font 5 km ou 10 km ?', a: '5 km font 3,11 miles et 10 km font 6,21 miles. Un kilomètre vaut 0,6214 mile : multipliez une distance en kilomètres par ce chiffre pour obtenir un résultat très proche.' },
      { q: 'Comment convertir des miles en km ?', a: 'Multipliez les miles par 1,609344 : 1 mile fait 1,61 km et 26,2 miles font 42,16 km. Le résultat donne aussi la distance en mètres, en pieds et en yards.' },
      { q: 'Quelle est la différence entre un mile et un mille marin ?', a: 'Un mille marin, utilisé en mer et dans l\'aviation, vaut exactement 1,852 km, plus que les 1,609344 km d\'un mile. 100 km font donc 62,14 miles, mais 54 milles marins.' },
    ],
    'cm-to-inches': [
      { q: 'Comment convertir des cm en pouces ?', a: 'Un pouce vaut exactement 2,54 cm : divisez les centimètres par 2,54. Un bagage cabine de 55 cm mesure 21,65 pouces, et 1 cm fait 0,3937 pouce.' },
      { q: 'Combien de cm dans un pouce ?', a: 'Exactement 2,54 cm, selon la définition internationale du yard et de la livre de 1959. Pour passer des pouces aux centimètres, multipliez par 2,54 : 12 pouces, soit un pied, font 30,48 cm.' },
      { q: 'Combien font 175 cm en pieds et en pouces ?', a: '175 cm font 5 ft 8,9 in et 180 cm font 5 ft 10,9 in : l\'outil donne les pieds entiers, puis les pouces restants à une décimale. Un pied vaut exactement 0,3048 m, donc 6 pieds font 1,83 m.' },
      { q: 'Peut-on convertir des tailles de vêtements ou de chaussures ?', a: 'Non. Les tailles de vêtements et de chaussures ne sont pas des longueurs et chaque marque taille différemment : l\'outil ne convertit que des longueurs, comme un bagage, une pièce, un meuble ou la taille d\'une personne.' },
    ],
    'grams-to-ounces': [
      { q: 'Comment convertir des grammes en onces ?', a: 'Une once avoirdupois vaut exactement 28,349523125 g : divisez les grammes par 28,3495. 100 g font 3,53 oz et une plaquette de beurre de 250 g fait 8,82 oz.' },
      { q: 'Combien de grammes dans une once ?', a: 'Une once fait 28,35 g, arrondi à partir d\'exactement 28,349523125 g. Pour obtenir des grammes, multipliez les onces par 28,3495 : 4 oz font 113,4 g et un steak de 8 oz pèse 226,8 g.' },
      { q: 'Combien d\'onces dans une livre ?', a: 'Seize. Une livre anglo-saxonne de 16 oz pèse exactement 453,59237 g, affichés 453,59 g, et un kilogramme fait 35,27 oz.' },
      { q: 'Une once liquide ou une once troy, est-ce la même chose qu\'une once ?', a: 'Non. L\'once liquide mesure un volume, pas un poids : 1 fl oz américaine d\'eau pèse environ 29,6 g, et les autres liquides diffèrent. L\'or, l\'argent et les autres métaux précieux se pèsent en onces troy de 31,1035 g, pas avec l\'once utilisée ici.' },
    ],
    'tip-calculator': [
      { q: 'Comment calculer un pourboire ?', a: 'Multipliez l\'addition par le pourcentage de pourboire et divisez par 100. Un pourboire de 15 % sur une addition de 80 fait 12, soit 92 au total ; à quatre, chacun paie 23.' },
      { q: 'Combien laisser de pourboire à l\'étranger ?', a: 'Cela dépend du pays et de l\'endroit : les usages varient beaucoup et, dans de nombreux pays, le service est déjà compris dans l\'addition. Vérifiez l\'addition et l\'usage local, puis saisissez le pourcentage qui s\'applique ; l\'outil n\'en suppose aucun.' },
      { q: 'À quoi sert l\'arrondi ?', a: 'Il arrondit la part de chacun à l\'unité supérieure de la devise, pour que personne ne paie en pièces. Le surplus va au pourboire, et l\'outil affiche le total réellement collecté.' },
    ],
    'days-between-dates-calculator': [
      { q: 'Combien de jours y a-t-il entre deux dates ?', a: 'Soustrayez la date de début de la date de fin. Du 1er mars au 31 mars, il y a 30 jours ; en comptant le premier et le dernier jour, comme pour un voyage ou un séjour, il y en a 31.' },
      { q: 'Faut-il compter la date de début et la date de fin ?', a: 'Cela dépend de ce que vous comptez. Un écart entre deux dates en laisse une de côté ; un séjour, un voyage ou une location compte en général les deux. Cochez « Compter aussi la date de fin » pour ajouter le dernier jour.' },
      { q: 'Le changement d\'heure modifie-t-il le résultat ?', a: 'Non. L\'outil compte des jours du calendrier, pas des heures : un changement d\'heure ou de fuseau horaire n\'ajoute ni ne retire jamais un jour.' },
    ],
    'square-feet-to-square-meters': [
      { q: 'Combien de pieds carrés dans un mètre carré ?', a: 'Un mètre carré fait environ 10,764 pieds carrés, car un pied mesure exactement 0,3048 m et un pied carré exactement 0,09290304 m². Un appartement de 100 m² fait 1\u202f076,39 ft².' },
      { q: 'Qu\'est-ce qu\'un tsubo ou un pyeong ?', a: 'Ce sont les deux noms de l\'unité traditionnelle de surface au Japon et en Corée : le carré d\'un ken, environ 3,3058 m². Les annonces au Japon et en Corée donnent souvent encore la surface en tsubo ou en pyeong à côté des mètres carrés.' },
      { q: 'Comment est calculé le prix au mètre carré ?', a: 'Il divise le loyer ou le prix saisi par la surface en mètres carrés ; de même pour les pieds carrés et le tsubo. Il n\'utilise que votre montant et n\'indique pas de prix du marché.' },
    ],
  },
  it: {
    'celsius-to-fahrenheit': [
      { q: 'Come si convertono i gradi Celsius in Fahrenheit?', a: 'Moltiplica i gradi Celsius per 9/5 e aggiungi 32: 20 °C sono 68 °F e 30 °C sono 86 °F. Per una stima rapida raddoppia i gradi Celsius e aggiungi 30, un valore abbastanza vicino tra 0 e 30 °C.' },
      { q: 'Come si convertono i gradi Fahrenheit in Celsius?', a: 'Sottrai 32 e poi moltiplica per 5/9: 86 °F sono 30 °C e 95 °F sono 35 °C. Lo strumento converte nei due sensi e mostra anche i kelvin, con K = °C + 273,15, quindi 20 °C sono 293,15 K.' },
      { q: 'Quanti gradi Fahrenheit sono 37 °C?', a: '37 °C sono 98,6 °F e 38 °C sono 100,4 °F. Un grado Celsius vale 9/5, cioè 1,8 gradi Fahrenheit, quindi ogni grado Celsius in più aggiunge 1,8 °F.' },
      { q: 'A quale temperatura Celsius e Fahrenheit coincidono?', a: 'A meno 40: meno 40 °C sono meno 40 °F, l\'unico punto in cui le due scale si incontrano. Nulla scende sotto 0 K, cioè meno 273,15 °C o meno 459,67 °F.' },
    ],
    'kg-to-lbs': [
      { q: 'Come si convertono i kg in libbre?', a: 'Una libbra vale esattamente 0,45359237 kg, quindi dividi i chilogrammi per 0,45359237 o moltiplica per circa 2,2046. 23 kg, una franchigia comune per il bagaglio da stiva, sono 50,71 lb e 70 kg sono 154,32 lb.' },
      { q: 'Quante libbre sono 1 kg?', a: 'Un chilogrammo corrisponde a circa 2,2046 libbre, cioè 35,27 once, perché una libbra vale esattamente 0,45359237 kg e ha 16 once.' },
      { q: 'Come si convertono le libbre in kg?', a: 'Moltiplica le libbre per 0,45359237: 50 lb sono 22,68 kg. Una franchigia di 23 kg e una di 50 lb non sono quindi lo stesso limite; ogni compagnia aerea fissa e arrotonda la propria, quindi controlla la tua prenotazione.' },
      { q: 'Quante libbre ci sono in uno stone?', a: 'Uno stone vale 14 lb, cioè 6,35 kg, quindi 11 stone sono 154 lb o 69,85 kg. Lo strumento mostra anche qualsiasi peso in stone e libbre: 70 kg sono 11 st 0,3 lb.' },
    ],
    'km-to-miles': [
      { q: 'Come si convertono i km in miglia?', a: 'Un miglio vale esattamente 1,609344 km, quindi dividi i chilometri per 1,609344 o moltiplica per circa 0,6214: 100 km sono 62,14 miglia. È una semplice conversione: non trasforma una distanza sulla mappa in una distanza stradale.' },
      { q: 'Quante miglia sono 5 km o 10 km?', a: '5 km sono 3,11 miglia e 10 km sono 6,21 miglia. Un chilometro vale 0,6214 miglia, quindi moltiplica qualsiasi distanza in chilometri per questo valore per un risultato molto vicino.' },
      { q: 'Come si convertono le miglia in km?', a: 'Moltiplica le miglia per 1,609344: 1 miglio è 1,61 km e 26,2 miglia sono 42,16 km. Il risultato mostra la distanza anche in metri, piedi e iarde.' },
      { q: 'Che differenza c\'è tra un miglio e un miglio nautico?', a: 'Un miglio nautico, usato in mare e in volo, vale esattamente 1,852 km ed è più lungo di un miglio, che misura 1,609344 km. Così 100 km sono 62,14 miglia ma 54 miglia nautiche.' },
    ],
    'cm-to-inches': [
      { q: 'Come si convertono i cm in pollici?', a: 'Un pollice vale esattamente 2,54 cm, quindi dividi i centimetri per 2,54: un bagaglio a mano da 55 cm è lungo 21,65 pollici e 1 cm è 0,3937 pollici.' },
      { q: 'Quanti cm misura un pollice?', a: 'Esattamente 2,54 cm, secondo la definizione internazionale di iarda e libbra del 1959. Per passare dai pollici ai centimetri moltiplica per 2,54: 12 pollici, cioè un piede, sono 30,48 cm.' },
      { q: 'Quanto sono 175 cm in piedi e pollici?', a: '175 cm sono 5 ft 8,9 in e 180 cm sono 5 ft 10,9 in: lo strumento indica i piedi interi e poi i pollici restanti con un decimale. Un piede vale esattamente 0,3048 m, quindi 6 piedi sono 1,83 m.' },
      { q: 'Posso convertire le taglie di abiti o scarpe?', a: 'No. Le taglie di abiti e scarpe non sono lunghezze e ogni marca ha le sue, quindi lo strumento converte solo lunghezze: una valigia, una stanza, un mobile o un\'altezza.' },
    ],
    'grams-to-ounces': [
      { q: 'Quanti grammi sono un\'oncia?', a: 'Un\'oncia sono 28,35 g, arrotondati da esattamente 28,349523125 g. Moltiplica le once per 28,3495 per ottenere i grammi: 4 once sono 113,4 g e una bistecca da 8 once 226,8 g.' },
      { q: 'Come si convertono i grammi in once?', a: 'L\'oncia avoirdupois pesa esattamente 28,349523125 g, quindi dividi i grammi per 28,3495: 100 g sono 3,53 once e un panetto di burro da 250 g 8,82 once.' },
      { q: 'Quante once ci sono in una libbra?', a: 'Sedici. Una libbra da 16 once pesa esattamente 453,59237 g, mostrati come 453,59 g, e un chilogrammo corrisponde a 35,27 once.' },
      { q: 'L\'oncia fluida o l\'oncia troy sono uguali all\'oncia?', a: 'No. Le once fluide misurano un volume, non un peso: 1 fl oz americana d\'acqua pesa circa 29,6 g e altri liquidi pesano diversamente. Oro, argento e altri metalli preziosi si pesano in once troy da 31,1035 g, non nelle once usate qui.' },
    ],
    'days-between-dates-calculator': [
      { q: 'Quanti giorni ci sono tra due date?', a: 'Sottrai la data di inizio dalla data di fine. Dal 1° marzo al 31 marzo ci sono 30 giorni; contando sia il primo sia l\'ultimo giorno, come per un viaggio o un soggiorno, sono 31.' },
      { q: 'Devo contare la data di inizio e quella di fine?', a: 'Dipende da cosa conti. La differenza tra due date ne esclude una; un soggiorno, un viaggio o un noleggio di solito le conta entrambe. Spunta Conta anche la data di fine per aggiungere l\'ultimo giorno.' },
      { q: 'L\'ora legale cambia il conteggio?', a: 'No. Lo strumento conta i giorni di calendario, non le ore, quindi un cambio d\'ora o di fuso orario non aggiunge né toglie mai un giorno.' },
    ],
  },
};
