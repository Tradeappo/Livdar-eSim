// Localized pages of the measure family (speed, distance and time, lengths,
// floor areas and speed units), only for tools with measured local demand
// (seo-data). Keyed by language, then by English slug, in the shape of the
// tools of de.js, fr.js and it.js. The engines of these tools return no
// assumption lines, except the square footage calculator (MEASURE_ASSUMPTIONS).
// Localized questions of these pages are in faq-l10n.js.

// Row names of the square footage calculator (r1 to r10, AREA_ROWS).
const rows = (word) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`r${i + 1}`, `${word} ${i + 1}`]));

export const MEASURE_L10N = {
  fr: {
    'speed-distance-time-calculator': {
      slug: 'calculateur-vitesse-distance-temps', name: 'Calculateur vitesse, distance, temps', line: 'Trouvez la vitesse, la distance ou le temps de trajet',
      title: 'Calculateur vitesse, distance, temps : km/h et durée | LIVDAR',
      description: 'Calculez la vitesse moyenne, la distance ou le temps de trajet à partir des deux autres valeurs, en km ou en miles, avec la durée du trajet de 5 à 120 km/h.',
      h1: 'Calculateur de vitesse, distance et temps',
      intro: 'Choisissez ce que vous cherchez, puis saisissez les deux valeurs connues.',
      labels: { mode: 'Calculer', unit: 'Unité', distance: 'Distance', speed: 'Vitesse moyenne', hours: 'Temps : heures', minutes: 'Temps : minutes' },
      options: {
        mode: { time: 'Temps de trajet', speed: 'Vitesse moyenne', distance: 'Distance' },
        unit: { km: 'Kilomètres (km, km/h)', mi: 'Miles anglais (mi, mph)' },
      },
      out: { minutes: 'Temps', speed: 'Vitesse moyenne (par heure)', distance: 'Distance', kmh: 'km/h', mph: 'mph' },
      cols: { speed: 'Vitesse (par heure)', minutes: 'Temps pour cette distance' },
      answer: 'La vitesse est la distance divisée par le temps (v = d / t) : le temps est donc la distance divisée par la vitesse, et la distance la vitesse multipliée par le temps. 450 km à 90 km/h de moyenne prennent 450 / 90 = 5 heures ; 2 h 15 min à 120 km/h font 270 km ; parcourir 300 miles en 4 h 30 min revient à une moyenne de 66,7 mph. Un vrai trajet comprend des arrêts, des bouchons et des routes plus lentes : la vitesse moyenne reste en général bien en dessous de la limitation de vitesse.',
      method: [
        'Vitesse = distance / temps ; temps = distance / vitesse ; distance = vitesse x temps.',
        'Les temps sont en heures et minutes (temps en heures = heures + minutes / 60). 1 mile = 1,609344 km.',
        'Le tableau reprend la même distance à 5, 30, 50, 80, 100 et 120 km/h (ou mph), de l\'allure de la marche à celle d\'une voie rapide.',
      ],
      limits: [
        'Une moyenne sur tout le trajet : les pauses, les bouchons, l\'attente aux frontières et les limitations de vitesse ne sont pas prévus ; le calculateur de temps de conduite ajoute les pauses.',
        'Vitesse et distance utilisent une seule unité : les miles avec les mph, les kilomètres avec les km/h.',
      ],
      examples: { time: '450 km à 90 km/h', speed: '300 miles en 4 h 30 min', distance: '2 h 15 min à 120 km/h' },
    },
    'square-feet-to-square-meters': {
      slug: 'convertir-m2-en-pi2', name: 'M² en pi²', line: 'Mètres carrés en pieds carrés, et prix au m² ou au pi²',
      defaults: { unit: 'm2', area: 70 },
      title: 'Convertir m² en pi² (mètres carrés en pieds carrés) | LIVDAR',
      description: 'Convertissez des m² en pieds carrés (pi²) et des pi² en m² pour un logement ou un terrain, avec tsubo, hectares, acres et le loyer ou le prix au m² et au pi².',
      h1: 'Convertir des m² en pieds carrés (pi²)',
      intro: 'Saisissez la surface d\'une annonce en mètres carrés, ou choisissez les pieds carrés pour convertir dans l\'autre sens ; ajoutez le loyer ou le prix si vous le souhaitez.',
      labels: { area: 'Surface', unit: 'Unité', price: 'Loyer ou prix (facultatif)', currency: 'Devise' },
      options: { unit: { ft2: 'Pieds carrés (pi², ft²)', m2: 'Mètres carrés (m²)', tsubo: 'Tsubo ou pyeong', ha: 'Hectare (ha)', acre: 'Acre (ac)' } },
      out: { headline: 'Converti', m2: 'Mètres carrés', ft2: 'Pieds carrés', tsubo: 'Tsubo ou pyeong', ha: 'En hectares', acre: 'En acres', perM2: 'Par m²', perFt2: 'Par pi²', perTsubo: 'Par tsubo' },
      answer: 'Un pied mesure exactement 0,3048 m, donc un pied carré (pi²) vaut exactement 0,09290304 m² : divisez les mètres carrés par 0,0929 pour obtenir des pieds carrés, ou multipliez les pieds carrés par 0,0929 pour obtenir des mètres carrés. Un logement de 70 m² fait 753,47 pi², 100 m² font 1 076,39 pi² et un appartement de 750 pi² mesure 69,68 m². Au Japon et en Corée, la surface se donne aussi en tsubo ou pyeong, environ 3,3058 m² chacun. Pour les terrains, un hectare vaut 10 000 m² et une acre exactement 4 046,8564224 m², donc 1 ha vaut environ 2,471 acres.',
      method: [
        'm² = pi² x 0,09290304 ; pi² = m² / 0,09290304 (1 pied = 0,3048 m exactement, NIST SP 811).',
        'tsubo (pyeong) = m² / (400/121) : le carré d\'un ken, soit 6 shaku de 10/33 m, environ 3,3058 m². ha = m² / 10 000 ; acre = m² / 4 046,8564224 (acre internationale).',
        'Prix au m², au pi² et au tsubo = le loyer ou le prix saisi divisé par la surface dans cette unité.',
      ],
      limits: [
        'Les annonces mesurent la surface de façons différentes (brute ou nette, avec ou sans murs, balcons et parties communes) ; comparez des surfaces mesurées de la même manière.',
        'Le prix par unité de surface divise votre propre montant ; ce n\'est pas un prix du marché.',
      ],
      examples: { 750: 'Appartement de 750 pi²', 100: '100 m² avec un loyer de 1 500', tsubo: 'Surface de 20 tsubo' },
    },
    'feet-to-inches': {
      slug: 'convertir-pouces-en-pieds', name: 'Pouces en pieds', line: 'Pouces en pieds et pouces, et pieds en pouces',
      defaults: { from: 'in', value: 70 },
      title: 'Convertir pouces en pieds (et pieds en pouces) | LIVDAR',
      description: 'Convertissez des pouces en pieds et pouces, et des pieds en pouces, avec mètres et centimètres : taille, plan de pièce, écran et meubles en unités impériales.',
      h1: 'Convertir des pouces en pieds',
      intro: 'Saisissez une longueur en pouces ; choisissez les pieds pour convertir des pieds en pouces.',
      labels: { value: 'Longueur', from: 'De' },
      options: { from: { ft: 'Pieds (ft)', in: 'Pouces (in)', cm: 'Centimètres (cm)', m: 'Mètres (m)' } },
      out: { headline: 'Converti', feetInches: 'Pieds et pouces', in: 'Pouces', ft: 'Pieds', cm: 'Centimètres' }, cols: { from: 'Saisi', to: 'Converti' },
      answer: 'Un pied compte 12 pouces : pour passer des pouces aux pieds, divisez par 12 et gardez le reste en pouces. 70 pouces font 5 pieds 10 pouces, soit 5,83 pieds. Dans l\'autre sens, multipliez les pieds par 12 : 5,5 pieds font 66 pouces. Une pièce de 12 pieds 6 pouces mesure 150 pouces, soit 3,81 m, car un pouce vaut exactement 2,54 cm.',
      method: [
        'pouces = pieds x 12 ; pieds = pouces / 12.',
        'Pieds et pouces : les pieds entiers, puis les pouces restants à une décimale.',
        'Métrique : 1 pouce = 2,54 cm et 1 pied = 30,48 cm exactement.',
      ],
      limits: [
        'Des pieds décimaux (5,5 ft) et des pieds et pouces (5 ft 6 in) sont la même longueur écrite de deux façons ; 5,6 ft ne font pas 5 ft 6 in.',
        'Les dimensions du bois d\'œuvre et des écrans sont nominales : une planche de 2 x 4 mesure 1,5 x 3,5 pouces.',
      ],
      examples: { ft55: '5,5 pieds', in70: '70 pouces', room: 'Pièce de 12,5 pieds' },
    },
  },
  de: {
    'speed-distance-time-calculator': {
      slug: 'geschwindigkeit-berechnen', name: 'Geschwindigkeit berechnen', line: 'Geschwindigkeit, Strecke oder Fahrzeit aus zwei Werten',
      title: 'Geschwindigkeit berechnen: Strecke, Zeit und km/h | LIVDAR',
      description: 'Berechnen Sie die Durchschnittsgeschwindigkeit, die Strecke oder die Fahrzeit aus zwei bekannten Werten, in km oder Meilen, mit Fahrzeiten von 5 bis 120 km/h.',
      h1: 'Geschwindigkeit, Strecke und Zeit berechnen',
      intro: 'Wählen Sie, was Sie berechnen möchten, und geben Sie die beiden bekannten Werte ein.',
      labels: { mode: 'Berechnen', unit: 'Einheit', distance: 'Strecke', speed: 'Durchschnittsgeschwindigkeit', hours: 'Zeit: Stunden', minutes: 'Zeit: Minuten' },
      options: {
        mode: { time: 'Fahrzeit', speed: 'Durchschnittsgeschwindigkeit', distance: 'Strecke' },
        unit: { km: 'Kilometer (km, km/h)', mi: 'Meilen (mi, mph)' },
      },
      out: { minutes: 'Zeit', speed: 'Durchschnittsgeschwindigkeit (pro Stunde)', distance: 'Strecke', kmh: 'km/h', mph: 'mph' },
      cols: { speed: 'Geschwindigkeit (pro Stunde)', minutes: 'Zeit für diese Strecke' },
      answer: 'Geschwindigkeit ist Strecke geteilt durch Zeit (v = s / t); die Zeit ist also Strecke geteilt durch Geschwindigkeit und die Strecke Geschwindigkeit mal Zeit. 450 km mit durchschnittlich 90 km/h dauern 450 / 90 = 5 Stunden; in 2 h 15 min mit 120 km/h legen Sie 270 km zurück; wer 300 Meilen in 4 h 30 min fährt, ist im Schnitt 66,7 mph schnell. Echte Fahrten enthalten Pausen, Verkehr und langsamere Straßen, deshalb liegt der Durchschnitt meist deutlich unter dem Tempolimit.',
      method: [
        'Geschwindigkeit = Strecke / Zeit; Zeit = Strecke / Geschwindigkeit; Strecke = Geschwindigkeit x Zeit.',
        'Zeiten in Stunden und Minuten (Zeit in Stunden = Stunden + Minuten / 60). 1 Meile = 1,609344 km.',
        'Die Tabelle zeigt die Zeit für dieselbe Strecke bei 5, 30, 50, 80, 100 und 120 km/h (oder mph), vom Gehtempo bis zur Schnellstraße.',
      ],
      limits: [
        'Ein Durchschnitt über die ganze Fahrt: Pausen, Verkehr, Wartezeiten an Grenzen und Tempolimits sind nicht eingeplant; der Fahrzeit-Rechner rechnet Pausen ein.',
        'Geschwindigkeit und Strecke nutzen eine Einheit: Meilen mit mph, Kilometer mit km/h.',
      ],
      examples: { time: '450 km mit 90 km/h', speed: '300 Meilen in 4 h 30 min', distance: '2 h 15 min mit 120 km/h' },
    },
    'square-feet-to-square-meters': {
      slug: 'quadratfuss-in-quadratmeter', name: 'Quadratfuß in Quadratmeter', line: 'Sq ft in m² und m² in sq ft, mit Preis pro m²',
      title: 'Quadratfuß in Quadratmeter umrechnen (sq ft in m²) | LIVDAR',
      description: 'Rechnen Sie Quadratfuß (sq ft) in Quadratmeter um und m² in sq ft, für Wohnung, Haus und Grundstück, mit Tsubo, Hektar, Acres und Miete oder Preis pro m².',
      h1: 'Quadratfuß in Quadratmeter umrechnen',
      intro: 'Geben Sie die Fläche aus einem Inserat ein und, wenn Sie möchten, die Miete oder den Kaufpreis.',
      labels: { area: 'Fläche', unit: 'Einheit', price: 'Miete oder Preis (optional)', currency: 'Währung' },
      options: { unit: { ft2: 'Quadratfuß (ft², sq ft)', m2: 'Quadratmeter (m²)', tsubo: 'Tsubo oder Pyeong', ha: 'Hektar (ha)', acre: 'Acre (ac)' } },
      out: { headline: 'Umgerechnet', m2: 'Quadratmeter', ft2: 'Quadratfuß', tsubo: 'Tsubo oder Pyeong', ha: 'Hektar', acre: 'Acre', perM2: 'Pro m²', perFt2: 'Pro ft²', perTsubo: 'Pro Tsubo' },
      answer: 'Ein Fuß ist genau 0,3048 m, ein Quadratfuß also genau 0,09290304 m²: Multiplizieren Sie Quadratfuß mit 0,0929, um Quadratmeter zu erhalten, oder teilen Sie Quadratmeter durch 0,0929, um Quadratfuß zu erhalten. Eine Wohnung mit 750 sq ft hat 69,68 m², und 100 m² sind 1.076,39 sq ft. In Japan und Korea wird die Wohnfläche auch in Tsubo oder Pyeong angegeben, je etwa 3,3058 m². Bei Grundstücken sind ein Hektar 10.000 m² und ein Acre genau 4.046,8564224 m², 1 ha sind also etwa 2,471 Acres.',
      method: [
        'm² = ft² x 0,09290304; ft² = m² / 0,09290304 (1 ft = 0,3048 m exakt, NIST SP 811).',
        'Tsubo (Pyeong) = m² / (400/121): das Quadrat eines Ken, 6 Shaku zu je 10/33 m, etwa 3,3058 m². ha = m² / 10.000; Acre = m² / 4.046,8564224 (internationaler Acre).',
        'Preis pro m², pro ft² und pro Tsubo = die eingegebene Miete oder der eingegebene Preis geteilt durch die Fläche in dieser Einheit.',
      ],
      limits: [
        'Inserate messen Flächen unterschiedlich (brutto oder netto, mit oder ohne Wände, Balkone und Gemeinschaftsflächen); vergleichen Sie nur gleich gemessene Flächen.',
        'Der Preis pro Fläche teilt Ihre eigene Zahl; er ist kein Marktpreis.',
      ],
      examples: { 750: 'Wohnung mit 750 sq ft', 100: '100 m² mit 1.500 Miete', tsubo: 'Fläche von 20 Tsubo' },
    },
  },
  es: {
    'square-footage-calculator': {
      slug: 'calculadora-metros-cuadrados', name: 'Calculadora de metros cuadrados', line: 'Superficie de habitaciones en m² y ft², con el coste',
      defaults: { unit: 'm', priceBasis: 'sqm', areas: [{ label: 'r1', shape: 'rect', a: 4, b: 3.5 }, { label: 'r2', shape: 'rect', a: 2.5, b: 1.2 }] },
      title: 'Calcular metros cuadrados de una habitación o vivienda | LIVDAR',
      description: 'Calcula los metros cuadrados de habitaciones y terrenos con el largo y el ancho, también triángulos, círculos y recortes, en m², ft² y yd², y su coste total.',
      h1: 'Calculadora de metros cuadrados',
      intro: 'Mide cada habitación o parte de ella y añade una fila para cada una. Divide una habitación en L en dos rectángulos.',
      labels: { unit: 'Medido en', areas: 'Superficies', wastePct: 'Margen para cortes y desperdicio', price: 'Precio por unidad de superficie (suelo, pintura, alquiler)', priceBasis: 'El precio es por', currency: 'Moneda' },
      items: { areas: { label: 'Superficie', shape: 'Forma', a: 'Largo, base o diámetro', b: 'Ancho o altura' } },
      itemOptions: { areas: { label: rows('Superficie'), shape: { rect: 'Rectángulo', tri: 'Triángulo', circle: 'Círculo', cut: 'Recorte (restar)' } } },
      options: { unit: { ft: 'pies', m: 'metros', in: 'pulgadas', yd: 'yardas', cm: 'centímetros' }, priceBasis: { sqft: 'pie cuadrado (ft²)', sqm: 'metro cuadrado (m²)' } },
      out: { total: 'Superficie total', ft2: 'Pies cuadrados (ft²)', m2: 'Metros cuadrados (m²)', yd2: 'Yardas cuadradas (yd²)', withWaste: 'Con el margen para desperdicio', cost: 'Coste' },
      cols: { label: 'Superficie', shape: 'Forma', area: 'Tamaño', m2: 'm²', ft2: 'ft²' },
      terms: { ...rows('Superficie'), rect: 'Rectángulo', tri: 'Triángulo', circle: 'Círculo', cut: 'Recorte (restar)' },
      answer: 'Para calcular los metros cuadrados, multiplica el largo por el ancho: una habitación de 4 m x 3,5 m tiene 14 m², y con un pasillo de 2,5 m x 1,2 m el total es de 17 m², o 182,99 ft². Divide una habitación en L en rectángulos y súmalos; un triángulo es base por altura dividido entre 2 y un círculo es 3,1416 por el diámetro al cuadrado dividido entre 4. Un metro cuadrado son 10,764 ft².',
      method: [
        'Rectángulo = largo x ancho; triángulo = base x altura / 2; círculo = π x diámetro² / 4; un recorte es un rectángulo que se resta del total.',
        'Metros cuadrados = unidades cuadradas x (metros por unidad)², con 1 ft = 0,3048 m, 1 in = 0,0254 m y 1 yd = 0,9144 m exactos; 1 ft² = 0,09290304 m² y 1 yd² = 9 ft².',
        'Con el margen = superficie x (1 + margen en %). Coste = precio por m² o por ft² x la superficie con el margen, en esa unidad.',
      ],
      limits: [
        'Mide de pared a pared, a la altura del suelo. La superficie de un anuncio puede seguir otras reglas (por ejemplo, la superficie construida incluye los muros y a veces una parte de las zonas comunes), así que puede diferir de la superficie medida aquí.',
        'El suelo se vende por cajas o rollos: añade del 5 al 10% para la colocación recta y un 15% o más para la colocación en diagonal o en espiga, y redondea a cajas enteras.',
      ],
      examples: { 'two-rooms': 'Una habitación de 12 x 10 ft y un pasillo de 8 x 6 ft', 'l-shape': 'Piso en L en metros, con un recorte y el precio del suelo', round: 'Un patio redondo de 10 ft de diámetro' },
    },
    'cm-to-feet': {
      slug: 'convertidor-de-altura', name: 'Convertidor de altura', line: 'Estatura en cm a pies y pulgadas, y al revés',
      title: 'Convertidor de altura: cm a pies y pulgadas | LIVDAR',
      description: 'Convierte tu estatura en centímetros a pies y pulgadas, o pies a centímetros, para saber cuánto mides en formularios, perfiles, muebles y techos de otro país.',
      h1: 'Convertidor de altura: cm a pies y pulgadas',
      intro: 'Escribe tu estatura en centímetros; elige pies para convertir en sentido contrario.',
      labels: { value: 'Estatura o longitud', from: 'De' },
      options: { from: { cm: 'Centímetros (cm)', ft: 'Pies (ft)', m: 'Metros (m)', in: 'Pulgadas (in)' } },
      out: { headline: 'Convertido', feetInches: 'Pies y pulgadas', cm: 'Centímetros', ft: 'Pies', in: 'Pulgadas' }, cols: { from: 'Introducido', to: 'Convertido' },
      answer: 'Divide los centímetros entre 30,48 para obtener pies, porque un pie mide exactamente 30,48 cm. Si mides 175 cm, mides 5,74 pies, que se escribe 5 ft 8,9 in (5\'9" redondeado). En sentido contrario, multiplica los pies por 30,48 y las pulgadas por 2,54: 6 pies son 182,88 cm y 5 ft 6 in son 167,6 cm.',
      method: [
        'pies = cm / 30,48; cm = pies x 30,48 (1 pie = 12 pulgadas, 1 pulgada = 2,54 cm).',
        'Pies y pulgadas: los pies enteros y después las pulgadas restantes, con un decimal; una estatura de 5 ft 8,9 in se suele decir 5 pies 9.',
        'Los factores son exactos por definición (acuerdo internacional de la yarda y la libra, 1959), según el NIST; solo se redondea la visualización.',
      ],
      limits: [
        'Los formularios de Estados Unidos y el Reino Unido suelen pedir pulgadas enteras: redondea las pulgadas al número entero más cercano.',
        'Las tallas de ropa no son estaturas; cada marca relaciona estatura y talla en su propia tabla.',
      ],
      examples: { h175: '175 cm', h160: '160 cm', ft6: '6 pies', h190: '190 cm', h145: '145 cm', h205: '205 cm' },
    },
  },
  pl: {
    'square-footage-calculator': {
      slug: 'kalkulator-metrow-kwadratowych', name: 'Kalkulator metrów kwadratowych', line: 'Powierzchnia pomieszczeń w m² i ft², z kosztem',
      defaults: { unit: 'm', priceBasis: 'sqm', areas: [{ label: 'r1', shape: 'rect', a: 4, b: 3.5 }, { label: 'r2', shape: 'rect', a: 2.5, b: 1.2 }] },
      title: 'Kalkulator metrów kwadratowych: powierzchnia pokoju | LIVDAR',
      description: 'Oblicz metry kwadratowe pokoi i działek z długości i szerokości, także trójkąty, koła i wycięcia, w m², ft² i yd², z kosztem podłogi, malowania lub najmu.',
      h1: 'Jak obliczyć metry kwadratowe (m²)',
      intro: 'Zmierz każde pomieszczenie lub jego część i dodaj dla niego wiersz. Pokój w kształcie litery L podziel na dwa prostokąty.',
      labels: { unit: 'Wymiary w', areas: 'Powierzchnie', wastePct: 'Zapas na docinki i odpady', price: 'Cena za jednostkę powierzchni (podłoga, farba, najem)', priceBasis: 'Cena za', currency: 'Waluta' },
      items: { areas: { label: 'Powierzchnia', shape: 'Kształt', a: 'Długość, podstawa lub średnica', b: 'Szerokość lub wysokość' } },
      itemOptions: { areas: { label: rows('Powierzchnia'), shape: { rect: 'Prostokąt', tri: 'Trójkąt', circle: 'Koło', cut: 'Wycięcie (odjąć)' } } },
      options: { unit: { ft: 'stopach', m: 'metrach', in: 'calach', yd: 'jardach', cm: 'centymetrach' }, priceBasis: { sqft: 'stopę kwadratową (ft²)', sqm: 'metr kwadratowy (m²)' } },
      out: { total: 'Powierzchnia łączna', ft2: 'Stopy kwadratowe (ft²)', m2: 'Metry kwadratowe (m²)', yd2: 'Jardy kwadratowe (yd²)', withWaste: 'Z zapasem na odpady', cost: 'Koszt' },
      cols: { label: 'Powierzchnia', shape: 'Kształt', area: 'Wymiar', m2: 'm²', ft2: 'ft²' },
      terms: { ...rows('Powierzchnia'), rect: 'Prostokąt', tri: 'Trójkąt', circle: 'Koło', cut: 'Wycięcie (odjąć)' },
      answer: 'Aby obliczyć metry kwadratowe, pomnóż długość przez szerokość: pokój 4 m x 3,5 m ma 14 m², a razem z korytarzem 2,5 m x 1,2 m daje 17 m², czyli 182,99 ft². Pokój w kształcie litery L podziel na prostokąty i zsumuj je; trójkąt to podstawa razy wysokość podzielone przez 2, a koło to 3,1416 razy średnica do kwadratu podzielone przez 4. Metr kwadratowy to 10,764 ft².',
      method: [
        'Prostokąt = długość x szerokość; trójkąt = podstawa x wysokość / 2; koło = π x średnica² / 4; wycięcie to prostokąt odejmowany od sumy.',
        'Metry kwadratowe = jednostki kwadratowe x (metry na jednostkę)², przy 1 ft = 0,3048 m, 1 in = 0,0254 m i 1 yd = 0,9144 m dokładnie; 1 ft² = 0,09290304 m² i 1 yd² = 9 ft².',
        'Z zapasem = powierzchnia x (1 + zapas w %). Koszt = cena za m² lub za ft² x powierzchnia z zapasem, w tej jednostce.',
      ],
      limits: [
        'Mierz od ściany do ściany na poziomie podłogi. Powierzchnia w ogłoszeniu może być liczona według innych zasad (na przykład inaczej dla części pod skosami albo razem z balkonem), więc może różnić się od powierzchni zmierzonej tutaj.',
        'Panele i wykładziny sprzedaje się w paczkach lub rolkach: dolicz 5 do 10% przy układaniu prostym i 15% lub więcej przy układaniu po skosie lub w jodełkę, i zaokrąglij w górę do pełnych paczek.',
      ],
      examples: { 'two-rooms': 'Pokój 12 x 10 ft i korytarz 8 x 6 ft', 'l-shape': 'Mieszkanie w kształcie litery L w metrach, z wycięciem i ceną podłogi', round: 'Okrągły taras o średnicy 10 ft' },
    },
    'dew-point-calculator': {
      slug: 'kalkulator-punktu-rosy', name: 'Kalkulator punktu rosy', line: 'Punkt rosy z wilgotności albo wilgotność z punktu rosy',
      title: 'Kalkulator punktu rosy: punkt rosy i wilgotność | LIVDAR',
      description: 'Oblicz punkt rosy z temperatury i wilgotności względnej albo wilgotność z punktu rosy, w °C lub °F, i sprawdź, jak parne będzie powietrze. Wzór Magnusa.',
      h1: 'Kalkulator punktu rosy',
      intro: 'Wybierz, co znasz, a potem wpisz temperaturę powietrza oraz wilgotność albo punkt rosy.',
      labels: { mode: 'Znam', unit: 'Jednostka', temperature: 'Temperatura powietrza', humidity: 'Wilgotność względna', dew: 'Punkt rosy' },
      options: { mode: { dew: 'Temperaturę i wilgotność', rh: 'Temperaturę i punkt rosy' }, unit: { c: '°C', f: '°F' } },
      out: { dewPoint: 'Punkt rosy', humidity: 'Wilgotność względna', comfort: 'Odczucie', spread: 'Temperatura minus punkt rosy' },
      cols: { humidity: 'Wilgotność (%)', dewPoint: 'Punkt rosy', comfort: 'Odczucie' },
      terms: { dry: 'Sucho', comfortable: 'Komfortowo', pleasant: 'Przyjemnie', sticky: 'Lekko parno', humid: 'Wilgotno', muggy: 'Parno', oppressive: 'Duszno' },
      answer: 'Punkt rosy to temperatura, w której powietrze staje się nasycone parą wodną i powstaje rosa lub mgła. Przy 25 °C i wilgotności względnej 60% wynosi około 16,7 °C. Punkt rosy mówi o komforcie więcej niż wilgotność: poniżej 10 °C (50 °F) powietrze wydaje się suche, od około 16 °C (60 °F) robi się lekko parno, a powyżej 21 °C (70 °F) większości osób jest parno.',
      method: [
        'Wzór Magnusa (Alduchov i Eskridge 1996): γ = ln(RH / 100) + 17,625 T / (243,04 + T); punkt rosy = 243,04 γ / (17,625 - γ), przy T w °C.',
        'Wilgotność względna z punktu rosy Td: RH = 100 x exp(17,625 Td / (243,04 + Td) - 17,625 T / (243,04 + T)).',
        'Przedziały odczucia odpowiadają skali punktu rosy, której używają amerykańscy synoptycy, w drobniejszych krokach.',
      ],
      limits: [
        'Dokładność około 0,1 °C w zakresie od -40 °C do 50 °C; poza nim wynik jest szacunkiem. Nad lodem punkt szronu jest nieco inny.',
        'Komfort to sprawa indywidualna i zależy od wiatru, słońca i wysiłku; przedziały są wskazówką, a nie progiem zdrowotnym.',
      ],
      examples: { summer: '25 °C i 60% wilgotności', tropics: '32 °C i 75% wilgotności', us: '85 °F przy punkcie rosy 70 °F' },
    },
  },
  it: {
    'kmh-to-knots': {
      slug: 'convertire-nodi-in-km-h', name: 'Nodi in km/h', line: 'Nodi in chilometri orari, e km/h in nodi',
      defaults: { from: 'kn' },
      title: 'Convertire nodi in km/h (kn in km/h e km/h in nodi) | LIVDAR',
      description: 'Converti i nodi in km/h e i km/h in nodi: vento dei bollettini meteo marini, vela, kitesurf, traghetti e aerei, con mph, m/s e una tabella di valori vicini.',
      h1: 'Convertire nodi in km/h', intro: 'Inserisci una velocità in nodi, oppure scegli i km/h per convertire nell\'altro senso.',
      labels: { value: 'Velocità', from: 'Da' },
      options: { from: { kmh: 'Chilometri orari (km/h)', kn: 'Nodi (kn)', mph: 'Miglia orarie (mph)', ms: 'Metri al secondo (m/s)' } },
      out: { headline: 'Convertito', kn: 'Nodi', kmh: 'Chilometri orari', mph: 'Miglia orarie', ms: 'Metri al secondo' }, cols: { from: 'Inserito', to: 'Convertito' },
      answer: 'Un nodo è un miglio nautico all\'ora, cioè esattamente 1,852 km/h. Moltiplica i nodi per 1,852: un vento di 15 nodi soffia a 27,8 km/h, un traghetto a 20 nodi viaggia a 37,0 km/h e una raffica di 25 nodi arriva a 46,3 km/h. Nell\'altro senso dividi per 1,852: una brezza di 30 km/h corrisponde a 16,2 nodi e 100 km/h a 54,0 nodi.',
      method: ['km/h = nodi x 1,852; nodi = km/h / 1,852 (1 miglio nautico = 1852 m esatti).', 'mph e m/s usano il miglio internazionale esatto (1609,344 m) e 1 m/s = 3,6 km/h, come riportato dal NIST; solo la visualizzazione è arrotondata.'],
      limits: ['I bollettini danno spesso un vento medio e, a parte, le raffiche; converti ciascun valore separatamente.', 'La velocità di una barca rispetto all\'acqua e quella rispetto al fondo sono diverse quando c\'è corrente.'],
      examples: { breeze: 'Brezza di 30 km/h', ferry: 'Traghetto a 20 nodi', gust: 'Raffica di 25 nodi' },
    },
    'grams-to-ounces': {
      slug: 'convertire-once-in-grammi', name: 'Once in grammi', line: 'Once in grammi e grammi in once',
      defaults: { from: 'oz', value: 4 },
      title: 'Convertire once in grammi (oz in g e grammi in once) | LIVDAR',
      description: 'Converti le once in grammi e i grammi in once per ricette americane, carne, caffè, formaggi e pacchi dall\'estero, con libbre, chilogrammi e una tabella.',
      h1: 'Convertire once in grammi', intro: 'Inserisci un peso in once (oz), oppure scegli i grammi per convertire nell\'altro senso.',
      labels: { value: 'Peso', from: 'Da' },
      options: { from: { g: 'Grammi (g)', oz: 'Once (oz)', kg: 'Chilogrammi (kg)', lb: 'Libbre (lb)' } },
      out: { headline: 'Convertito', g: 'Grammi', oz: 'Once', lb: 'Libbre', kg: 'Chilogrammi' }, cols: { from: 'Inserito', to: 'Convertito' },
      answer: 'L\'oncia avoirdupois, quella delle ricette e delle confezioni americane, pesa esattamente 28,349523125 g. Moltiplica le once per 28,35: 1 oncia sono 28,35 g, 4 once 113,4 g e una bistecca da 8 once 226,8 g. Nell\'altro senso dividi i grammi per 28,35: 100 g sono 3,53 once e un panetto di burro da 250 g 8,82 once. Una libbra ha 16 once, cioè 453,59 g.',
      method: ['g = oz x 28,349523125; oz = g / 28,349523125; 1 lb = 16 oz = 453,59237 g.', 'I fattori sono esatti per definizione (accordo internazionale su iarda e libbra, 1959), come riportato dal NIST; solo la visualizzazione è arrotondata.'],
      limits: ['Le once fluide misurano un volume, non un peso: 1 fl oz americana d\'acqua pesa circa 29,6 g e altri liquidi pesano diversamente. Per i volumi usa il convertitore da litri a galloni.', 'Oro, argento e pietre preziose si pesano in once troy da 31,1035 g, non nelle once usate qui.'],
      examples: { g100: '100 g in once', butter: 'Burro da 250 g', steak: 'Bistecca da 8 once' },
    },
  },
};

// What the square footage engine says at run time, for the languages whose
// main pack does not translate it (new keys only; nothing in a pack is replaced).
export const MEASURE_ASSUMPTIONS = {
  es: {
    'Floor (plan) area: walls, ceilings, sloped roofs and stairs are not measured. Exact conversions: 1 ft = 0.3048 m, 1 in = 2.54 cm, 1 yd = 0.9144 m.': 'Superficie en planta: no se miden paredes, techos, tejados inclinados ni escaleras. Conversiones exactas: 1 ft = 0,3048 m, 1 in = 2,54 cm, 1 yd = 0,9144 m.',
    'Areas marked as cut outs are subtracted from the total.': 'Las superficies marcadas como recorte se restan del total.',
  },
  pl: {
    'Floor (plan) area: walls, ceilings, sloped roofs and stairs are not measured. Exact conversions: 1 ft = 0.3048 m, 1 in = 2.54 cm, 1 yd = 0.9144 m.': 'Powierzchnia rzutu podłogi: ściany, sufity, skosy dachu i schody nie są mierzone. Przeliczenia dokładne: 1 ft = 0,3048 m, 1 in = 2,54 cm, 1 yd = 0,9144 m.',
    'Areas marked as cut outs are subtracted from the total.': 'Powierzchnie oznaczone jako wycięcie są odejmowane od sumy.',
  },
};
