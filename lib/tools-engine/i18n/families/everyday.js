// Localized pages of everyday tools (shopping, kitchen, walking, working days),
// only for tools with measured local demand (seo-data). Keyed by language,
// then by English slug, in the same shape as the tools of de.js, fr.js and the
// other packs. The currency default follows the market (client.js), so it is
// not set here.

const PRICE_UNITS_FR = { g: 'Grammes', kg: 'Kilogrammes', oz: 'Onces (oz)', lb: 'Livres (lb)', ml: 'Millilitres', l: 'Litres', flOz: 'Onces liquides US', gal: 'Gallons US', pc: 'Pièces' };

const INGREDIENTS_PL = { flour: 'Mąka pszenna uniwersalna', breadFlour: 'Mąka chlebowa', sugar: 'Cukier biały', brownSugar: 'Cukier brązowy (ubity)', powderedSugar: 'Cukier puder', butter: 'Masło', oil: 'Olej roślinny', milk: 'Mleko', water: 'Woda', honey: 'Miód', rice: 'Ryż (surowy)', oats: 'Płatki owsiane', cocoa: 'Kakao w proszku', almondFlour: 'Mąka migdałowa', salt: 'Sól kuchenna' };

const INGREDIENTS_FR = { flour: 'Farine de blé (type 45/55)', breadFlour: 'Farine à pain (type 65)', sugar: 'Sucre blanc', brownSugar: 'Sucre roux (tassé)', powderedSugar: 'Sucre glace', butter: 'Beurre (ferme)', oil: 'Huile végétale', milk: 'Lait', water: 'Eau', honey: 'Miel', rice: 'Riz (cru)', oats: 'Flocons d\'avoine', cocoa: 'Cacao en poudre', almondFlour: 'Poudre d\'amande', salt: 'Sel fin' };

export const EVERYDAY_L10N = {
  fr: {
    // "cup en gramme": French readers convert American recipes; the page opens on 1 US cup of flour.
    'grams-to-cups-converter': {
      headline: 'grams',
      slug: 'cup-en-gramme', name: 'Cup en grammes', line: 'Farine, sucre, beurre et plus : cups américaines en grammes et inversement',
      defaults: { ingredient: 'flour', amount: 1, unit: 'usCup' },
      title: 'Cup en grammes : convertir farine, sucre et beurre | LIVDAR',
      description: 'Convertissez les cups en grammes et les grammes en cups : farine, sucre, beurre, riz, flocons d\'avoine et bien d\'autres, avec cuillères à soupe, à café, millilitres et onces.',
      h1: 'Convertir une cup en grammes',
      intro: 'Choisissez l\'ingrédient, saisissez la quantité et l\'unité de la recette, par exemple des cups d\'une recette américaine.',
      labels: { ingredient: 'Ingrédient', amount: 'Quantité', unit: 'Unité' },
      options: {
        ingredient: INGREDIENTS_FR,
        unit: { g: 'grammes', kg: 'kilogrammes', oz: 'onces (oz)', lb: 'livres (lb)', usCup: 'cups américaines (236,6 ml)', metricCup: 'cups métriques (250 ml)', tbsp: 'cuillères à soupe', tsp: 'cuillères à café', ml: 'millilitres', flOz: 'onces liquides US (fl oz)' },
      },
      out: { usCups: 'Cups américaines', grams: 'Grammes', ounces: 'Onces', metricCups: 'Cups métriques (250 ml)', tbsp: 'Cuillères à soupe', tsp: 'Cuillères à café', ml: 'Millilitres' },
      cols: { ingredient: 'Ingrédient', gramsPerCup: 'Grammes par cup américaine', gramsPerTbsp: 'Grammes par cuillère à soupe' },
      terms: INGREDIENTS_FR,
      answer: 'La cup est une mesure de volume : son poids dépend donc de l\'ingrédient. Une cup américaine (236,6 ml) contient environ 125 g de farine, 200 g de sucre, 227 g de beurre ou 237 g d\'eau. 1 cup de farine fait donc environ 125 g, 2 cups 250 g, et une demi-cup de sucre pèse 100 g. La cup métrique de 250 ml, utilisée en Australie et au Canada, contient environ 5 % de plus.',
      method: [
        'Grammes = cups x grammes par cup de l\'ingrédient ; cups = grammes / grammes par cup.',
        'Cup américaine = 236,6 ml, cup métrique = 250 ml, cuillère à soupe US = 14,8 ml, cuillère à café = 4,9 ml ; 1 oz = 28,35 g.',
        'Les poids par cup sont des valeurs courantes, données par les éditeurs de recettes et le ministère de l\'Agriculture des États-Unis (USDA) pour des cups remplies à la cuillère et arasées.',
      ],
      limits: [
        'La farine puisée directement dans le paquet peut peser 20 % de plus que la farine versée à la cuillère : pour la pâtisserie, mieux vaut peser.',
        'Le beurre et les liquides se convertissent presque exactement ; pour les poudres, le poids dépend du tassement dans la cup.',
      ],
      examples: { flour: '250 g de farine en cups', sugar: '1 cup de sucre en grammes', butter: '2 cuillères à soupe de beurre en grammes' },
    },
    'unit-price-calculator': {
      slug: 'calcul-prix-unitaire', name: 'Calcul du prix unitaire', line: 'Quel paquet est le moins cher au kilo, au litre ou à la pièce',
      title: 'Calcul du prix unitaire : prix au kilo, au litre, à la pièce | LIVDAR',
      description: 'Comparez deux ou trois paquets de tailles différentes selon leur prix au kilo, au litre ou à la pièce, et voyez combien le moins cher vous fait économiser.',
      h1: 'Calculer le prix unitaire (prix au kilo ou au litre)',
      intro: 'Saisissez le prix et la quantité de chaque paquet ; laissez le troisième vide pour n\'en comparer que deux.',
      labels: { priceA: 'Paquet 1 : prix', qtyA: 'Paquet 1 : quantité', unitA: 'Paquet 1 : unité', priceB: 'Paquet 2 : prix', qtyB: 'Paquet 2 : quantité', unitB: 'Paquet 2 : unité', priceC: 'Paquet 3 : prix', qtyC: 'Paquet 3 : quantité', unitC: 'Paquet 3 : unité', currency: 'Devise' },
      options: { unitA: PRICE_UNITS_FR, unitB: PRICE_UNITS_FR, unitC: PRICE_UNITS_FR },
      out: { best: 'Le moins cher à l\'unité', bestUnitPrice: 'Son prix unitaire', per: 'Prix unitaire par', savingPct: 'Moins cher que le paquet le plus cher de' },
      cols: { item: 'Paquet', unitPrice: 'Prix unitaire', per: 'Par', per100: 'Pour 100 g ou 100 ml' },
      terms: { a: 'Paquet 1', b: 'Paquet 2', c: 'Paquet 3', tie: 'Même prix unitaire', perKg: 'kilogramme', perL: 'litre', perPiece: 'pièce' },
      answer: 'Le prix unitaire est le prix divisé par la quantité, ramené au kilo, au litre ou à la pièce. Un paquet de 500 g à 2,49 coûte 4,98 le kilo ; un paquet de 1 kg à 4,29 coûte 4,29 le kilo : le grand format est donc environ 14 % moins cher au kilo. Plus grand ne veut pas toujours dire moins cher, les promotions et les lots inversent souvent l\'écart. C\'est pourquoi, dans l\'UE, les magasins doivent afficher le prix à l\'unité de mesure sur l\'étiquette en rayon.',
      method: [
        'Chaque quantité est convertie en grammes, millilitres ou pièces (1 oz = 28,3495 g, 1 lb = 453,592 g, 1 once liquide US = 29,5735 ml, 1 gallon US = 3,78541 l).',
        'Prix unitaire = prix / quantité x 1 000 pour un kilo ou un litre, ou prix / nombre de pièces.',
        'Économie = (prix unitaire le plus élevé - prix unitaire le plus bas) / prix unitaire le plus élevé.',
      ],
      limits: [
        'Les paquets doivent être mesurés de la même façon : poids avec poids, volume avec volume, pièces avec pièces. Pour comparer un liquide vendu au poids avec un liquide vendu au volume, il faut connaître sa densité.',
        'Le poids net égoutté, les produits concentrés et les offres par lot changent ce que vous obtenez vraiment ; dans l\'UE, l\'étiquette en rayon indique le prix unitaire légal.',
      ],
      examples: { pack: '500 g à 2,49 contre 1 kg à 4,29', us: '16 oz à 3,99 contre 2 lb à 6,49', three: 'Trois bouteilles : 0,5 l, 1,5 l et 6 x 0,33 l' },
    },
    'steps-to-miles-converter': {
      headline: 'km',
      slug: 'convertir-pas-en-km', name: 'Pas en km', line: 'Pas en kilomètres et en miles selon votre taille',
      title: 'Convertir des pas en km : combien de pas pour 1 km ? | LIVDAR',
      description: 'Convertissez vos pas en kilomètres selon votre taille ou votre pas mesuré : combien de pas pour 1 km, combien de km font 10 000 pas et le temps de marche.',
      h1: 'Convertir des pas en kilomètres',
      intro: 'Saisissez votre nombre de pas et votre taille, ou votre longueur de pas si vous l\'avez mesurée. Vous obtenez les kilomètres, les miles et le nombre de pas par kilomètre.',
      labels: { steps: 'Pas', unit: 'Taille mesurée en', height: 'Taille', sex: 'Estimer le pas pour', stride: 'Longueur de pas mesurée (0 = estimer selon la taille)' },
      options: { unit: { cm: 'centimètres', in: 'pouces' }, sex: { female: 'Femmes', male: 'Hommes' } },
      out: { miles: 'Miles', km: 'Kilomètres', stepsPerMile: 'Pas dans un mile', stepsPerKm: 'Pas dans un kilomètre', strideCm: 'Longueur de pas (cm)', minutes: 'Temps de marche à allure modérée' },
      answer: 'Un kilomètre représente environ 1 250 à 1 550 pas, selon la longueur du pas. Le pas mesure à peu près 41 % de la taille : une femme de 170 cm fait environ 1 424 pas par kilomètre (pas de 70,2 cm), et 10 000 pas font environ 7,02 km, soit 4,36 miles et une centaine de minutes de marche. Un homme de 180 cm fait environ 1 339 pas par kilomètre et parcourt 7,47 km en 10 000 pas.',
      method: [
        'Longueur de pas = taille x 0,413 (femmes) ou 0,415 (hommes), sauf si vous saisissez un pas mesuré.',
        'Distance en km = pas x longueur de pas ; miles = km / 1,609344.',
        'Temps de marche à environ 100 pas par minute.',
      ],
      limits: [
        'Les longueurs de pas tirées de la taille sont des moyennes ; la course, les côtes et les escaliers changent beaucoup le pas. Faites 10 pas, mesurez la distance et divisez-la par 10 pour obtenir votre propre valeur.',
        'Les podomètres des téléphones et des montres peuvent se tromper de 5 à 10 %.',
      ],
      examples: { 'ten-k': '10 000 pas pour 170 cm', tall: '8 000 pas pour 6 pieds (72 pouces)' },
    },
  },
  pl: {
    // In Polish recipes a szklanka is 250 ml, the tool's metric cup; the page
    // opens on the measured query, 100 g of sugar.
    'grams-to-cups-converter': {
      headline: 'metricCups',
      slug: 'gramy-na-szklanki', name: 'Gramy na szklanki', line: 'Cukier, mąka, masło i więcej: gramy na szklanki i odwrotnie',
      defaults: { ingredient: 'sugar', amount: 100, unit: 'g' },
      title: 'Gramy na szklanki: ile to szklanek cukru, mąki i masła | LIVDAR',
      description: 'Przelicz gramy na szklanki i szklanki na gramy: cukier, mąka, masło, ryż, płatki owsiane i więcej, w szklankach 250 ml, amerykańskich filiżankach (US cup) i łyżkach.',
      h1: 'Ile to szklanek? Gramy na szklanki i szklanki na gramy',
      intro: 'Wybierz produkt, wpisz ilość i jednostkę z przepisu. Szklanka ma tu 250 ml; amerykańska filiżanka (US cup) z przepisów z USA ma 236,6 ml.',
      labels: { ingredient: 'Produkt', amount: 'Ilość', unit: 'Jednostka' },
      options: {
        ingredient: INGREDIENTS_PL,
        unit: { g: 'gramy', kg: 'kilogramy', oz: 'uncje (oz)', lb: 'funty (lb)', usCup: 'filiżanki amerykańskie (US cup, 236,6 ml)', metricCup: 'szklanki (250 ml)', tbsp: 'łyżki', tsp: 'łyżeczki', ml: 'mililitry', flOz: 'amerykańskie uncje płynu (fl oz)' },
      },
      out: { usCups: 'Filiżanki amerykańskie (US cup)', grams: 'Gramy', ounces: 'Uncje', metricCups: 'Szklanki (250 ml)', tbsp: 'Łyżki', tsp: 'Łyżeczki', ml: 'Mililitry' },
      cols: { ingredient: 'Produkt', gramsPerCup: 'Gramy na filiżankę US (236,6 ml)', gramsPerTbsp: 'Gramy na łyżkę' },
      terms: INGREDIENTS_PL,
      answer: 'Szklanka to miara objętości, więc to, ile waży, zależy od produktu. W polskich przepisach szklanka ma 250 ml i mieści około 211 g cukru, 132 g mąki pszennej albo 250 g wody. 100 g cukru to więc 0,47 szklanki, czyli niecałe pół szklanki albo 8 łyżek. Amerykańska filiżanka (US cup, 236,6 ml) jest o około 5% mniejsza: mieści 200 g cukru, 125 g mąki i 227 g masła, więc 100 g cukru to dokładnie pół filiżanki.',
      method: [
        'Gramy = szklanki x gramy na szklankę danego produktu; szklanki = gramy / gramy na szklankę.',
        'Szklanka = 250 ml, amerykańska filiżanka (US cup) = 236,6 ml, łyżka (US) = 14,8 ml, łyżeczka = 4,9 ml; 1 oz = 28,35 g.',
        'Wagi na filiżankę to typowe wartości, jakie podają wydawcy przepisów i Departament Rolnictwa USA (USDA) dla filiżanek napełnianych łyżką i wyrównanych; dla szklanki 250 ml są przeliczane według objętości.',
      ],
      limits: [
        'Mąka nabierana prosto z torebki może ważyć o 20% więcej niż nasypywana łyżką: do pieczenia lepiej ją zważyć.',
        'Masło i płyny przelicza się niemal dokładnie; proszki ważą różnie, zależnie od tego, jak mocno są ubite.',
      ],
      examples: { flour: '250 g mąki w szklankach', sugar: '1 filiżanka amerykańska (US cup) cukru w gramach', butter: '2 łyżki masła w gramach' },
    },
    'steps-to-miles-converter': {
      headline: 'km',
      slug: 'kroki-na-km', name: 'Kroki na kilometry', line: 'Kroki na kilometry i mile według Twojego wzrostu',
      title: 'Kroki na km: ile kilometrów to 10 000 kroków? | LIVDAR',
      description: 'Przelicz kroki na kilometry na podstawie wzrostu lub zmierzonej długości kroku: ile kilometrów to 10 000 kroków, ile kroków ma kilometr i ile trwa marsz.',
      h1: 'Kroki na kilometry: ile km to Twoje kroki',
      intro: 'Wpisz liczbę kroków i swój wzrost albo długość kroku, jeśli ją zmierzyłeś. Wynik pokazuje kilometry, mile i liczbę kroków na kilometr.',
      labels: { steps: 'Kroki', unit: 'Wzrost podany w', height: 'Wzrost', sex: 'Szacuj długość kroku dla', stride: 'Zmierzona długość kroku (0 = oszacuj ze wzrostu)' },
      options: { unit: { cm: 'centymetrach', in: 'calach' }, sex: { female: 'Kobiet', male: 'Mężczyzn' } },
      out: { miles: 'Mile', km: 'Kilometry', stepsPerMile: 'Kroki na milę', stepsPerKm: 'Kroki na kilometr', strideCm: 'Długość kroku (cm)', minutes: 'Czas marszu w umiarkowanym tempie' },
      answer: 'Kilometr to około 1250 do 1550 kroków, zależnie od długości kroku. Krok ma mniej więcej 41% wzrostu, więc kobieta o wzroście 170 cm robi około 1424 kroków na kilometr (krok 70,2 cm), a 10 000 kroków to około 7,02 km, czyli 4,36 mili i około 100 minut marszu. Mężczyzna o wzroście 180 cm przejdzie w 10 000 kroków około 7,47 km.',
      method: [
        'Długość kroku = wzrost x 0,413 (kobiety) lub 0,415 (mężczyźni), chyba że wpiszesz zmierzony krok.',
        'Dystans w km = kroki x długość kroku; mile = km / 1,609344.',
        'Czas marszu przy około 100 krokach na minutę.',
      ],
      limits: [
        'Długość kroku liczona ze wzrostu to średnia; bieg, podejścia i schody mocno ją zmieniają. Przejdź 10 kroków, zmierz odległość i podziel ją przez 10, aby poznać własny krok.',
        'Liczniki kroków w telefonie i zegarku mogą się mylić o 5 do 10%.',
      ],
      examples: { 'ten-k': '10 000 kroków przy wzroście 170 cm', tall: '8000 kroków przy wzroście 6 stóp (72 cale)' },
    },
    'business-days-calculator': {
      slug: 'kalkulator-dni-roboczych', name: 'Kalkulator dni roboczych', line: 'Dni robocze między dwiema datami',
      title: 'Kalkulator dni roboczych: dni robocze między datami | LIVDAR',
      description: 'Policz dni robocze między dwiema datami. Wybierz, które dni są weekendem, i dodaj własne święta, aby odjąć je od liczby dni roboczych w wybranym okresie.',
      h1: 'Kalkulator dni roboczych', intro: 'Wybierz dwie daty; dni weekendu są odejmowane.',
      labels: { start: 'Od', end: 'Do', weekend: 'Dni weekendu', holidays: 'Święta' },
      options: { weekend: { 'sat-sun': 'Sobota i niedziela', 'fri-sat': 'Piątek i sobota', sun: 'Tylko niedziela', fri: 'Tylko piątek' } },
      items: { holidays: { date: 'Święto' } },
      out: { business: 'Dni robocze', weekendDays: 'Dni weekendu', holidayDays: 'Święta w dni robocze', total: 'Dni kalendarzowe' },
      answer: 'Dni robocze to dni kalendarzowe w danym okresie bez dni weekendu i bez świąt, które wypadają w dzień roboczy. Styczeń 2027 ma 21 dni od poniedziałku do piątku; tam, gdzie 1 stycznia jest świętem, zostaje 20 dni roboczych, a jeśli świętem jest też 6 stycznia, 19.',
      method: [
        'Liczy się zarówno data początkowa, jak i końcowa.',
        'Sam wybierasz weekend: w większości krajów wolne są sobota i niedziela, w kilku krajach Bliskiego Wschodu piątek i sobota.',
        'Święta to daty, które dodasz. Święto wypadające w weekend liczy się raz, jako dzień weekendu.',
      ],
      limits: ['Święta ustawowe nie są wpisywane automatycznie: różnią się w zależności od kraju i regionu.'],
      examples: { jan: 'Styczeń 2027, wolne soboty i niedziele' },
    },
  },
  es: {
    'steps-to-miles-converter': {
      headline: 'km',
      slug: 'pasos-a-km', name: 'Pasos a km', line: 'Pasos a kilómetros y millas según tu estatura',
      title: 'Pasos a km: ¿cuántos km son 10.000 pasos? | LIVDAR',
      description: 'Convierte pasos a kilómetros con tu estatura o tu zancada medida: cuántos km son 10.000 pasos, cuántos pasos tiene un kilómetro y cuánto dura la caminata.',
      h1: 'Pasos a kilómetros: cuántos km son tus pasos',
      intro: 'Introduce tus pasos y tu estatura, o la longitud de tu zancada si la has medido. Verás los kilómetros, las millas y cuántos pasos tiene un kilómetro.',
      labels: { steps: 'Pasos', unit: 'Estatura medida en', height: 'Estatura', sex: 'Estimar la zancada para', stride: 'Zancada medida (0 = estimar por la estatura)' },
      options: { unit: { cm: 'centímetros', in: 'pulgadas' }, sex: { female: 'Mujeres', male: 'Hombres' } },
      out: { miles: 'Millas', km: 'Kilómetros', stepsPerMile: 'Pasos en una milla', stepsPerKm: 'Pasos en un kilómetro', strideCm: 'Zancada (cm)', minutes: 'Tiempo caminando a ritmo moderado' },
      answer: 'Un kilómetro son entre unos 1250 y 1550 pasos, según la longitud de la zancada. La zancada mide aproximadamente el 41% de la estatura, así que una mujer de 170 cm da unos 1424 pasos por kilómetro (zancada de 70,2 cm) y 10.000 pasos son unos 7,02 km, es decir, 4,36 millas y unos 100 minutos caminando. Un hombre de 180 cm recorre unos 7,47 km con 10.000 pasos.',
      method: [
        'Zancada = estatura x 0,413 (mujeres) o 0,415 (hombres), salvo que introduzcas una zancada medida.',
        'Distancia en km = pasos x zancada; millas = km / 1,609344.',
        'Tiempo caminando a unos 100 pasos por minuto.',
      ],
      limits: [
        'Las zancadas calculadas por la estatura son promedios; correr, las cuestas y las escaleras cambian mucho la zancada. Camina 10 pasos, mide la distancia y divídela entre 10 para obtener tu propia cifra.',
        'Los pasos que cuentan el móvil y el reloj pueden desviarse entre un 5 y un 10%.',
      ],
      examples: { 'ten-k': '10.000 pasos con 170 cm', tall: '8000 pasos con 6 pies (72 pulgadas)' },
    },
    'business-days-calculator': {
      slug: 'calculadora-dias-habiles', name: 'Calculadora de días hábiles', line: 'Días hábiles entre dos fechas',
      title: 'Calculadora de días hábiles entre dos fechas | LIVDAR',
      description: 'Cuenta los días hábiles entre dos fechas. Elige qué días son fin de semana y añade tus propios festivos para restarlos de los días laborables del periodo.',
      h1: 'Calculadora de días hábiles', intro: 'Elige dos fechas; los fines de semana se descuentan.',
      labels: { start: 'Desde', end: 'Hasta', weekend: 'Fin de semana', holidays: 'Festivos' },
      options: { weekend: { 'sat-sun': 'Sábado y domingo', 'fri-sat': 'Viernes y sábado', sun: 'Solo domingo', fri: 'Solo viernes' } },
      items: { holidays: { date: 'Festivo' } },
      out: { business: 'Días hábiles', weekendDays: 'Días de fin de semana', holidayDays: 'Festivos en días laborables', total: 'Días naturales' },
      answer: 'Los días hábiles son los días naturales de un periodo menos los días de fin de semana y los festivos que caen en día laborable. Enero de 2027 tiene 21 días de lunes a viernes; donde el 1 de enero es festivo quedan 20 días hábiles, y si también lo es el 6 de enero, 19.',
      method: [
        'Se cuentan tanto la fecha de inicio como la de fin.',
        'Tú eliges el fin de semana: la mayoría de los países descansan el sábado y el domingo; varios de Oriente Medio, el viernes y el sábado.',
        'Los festivos son las fechas que añades tú. Un festivo que cae en fin de semana se cuenta una sola vez, como día de fin de semana.',
      ],
      limits: ['Los festivos no se rellenan automáticamente: cambian según el país y la región.'],
      examples: { jan: 'Enero de 2027, sábado y domingo libres' },
    },
  },
  de: {
    'steps-to-miles-converter': {
      headline: 'km',
      slug: 'schritte-in-km', name: 'Schritte in km', line: 'Schritte in Kilometer und Meilen nach Ihrer Körpergröße',
      title: 'Schritte in km umrechnen: Wie viele Schritte sind 1 km? | LIVDAR',
      description: 'Rechnen Sie Schritte in Kilometer um, nach Körpergröße oder Schrittlänge: wie viele Schritte 1 km sind, wie weit 10.000 Schritte reichen und wie lange Sie gehen.',
      h1: 'Schritte in Kilometer umrechnen',
      intro: 'Geben Sie Ihre Schritte und Ihre Körpergröße ein, oder Ihre Schrittlänge, wenn Sie sie gemessen haben. Sie sehen Kilometer, Meilen und wie viele Schritte ein Kilometer ist.',
      labels: { steps: 'Schritte', unit: 'Körpergröße gemessen in', height: 'Körpergröße', sex: 'Schrittlänge schätzen für', stride: 'Gemessene Schrittlänge (0 = aus der Körpergröße schätzen)' },
      options: { unit: { cm: 'Zentimeter', in: 'Zoll' }, sex: { female: 'Frauen', male: 'Männer' } },
      out: { miles: 'Meilen', km: 'Kilometer', stepsPerMile: 'Schritte pro Meile', stepsPerKm: 'Schritte pro Kilometer', strideCm: 'Schrittlänge (cm)', minutes: 'Gehzeit bei mäßigem Tempo' },
      answer: 'Ein Kilometer sind je nach Schrittlänge etwa 1.250 bis 1.550 Schritte. Die Schrittlänge beträgt ungefähr 41 % der Körpergröße: Eine Frau mit 170 cm macht etwa 1.424 Schritte pro Kilometer (Schrittlänge 70,2 cm), und 10.000 Schritte sind rund 7,02 km oder 4,36 Meilen, etwa 100 Minuten Gehen. Ein Mann mit 180 cm braucht rund 1.339 Schritte für einen Kilometer und kommt mit 10.000 Schritten etwa 7,47 km weit.',
      method: [
        'Schrittlänge = Körpergröße x 0,413 (Frauen) oder 0,415 (Männer), außer Sie geben eine gemessene Schrittlänge ein.',
        'Strecke in km = Schritte x Schrittlänge; Meilen = km / 1,609344.',
        'Gehzeit bei etwa 100 Schritten pro Minute.',
      ],
      limits: [
        'Aus der Körpergröße geschätzte Schrittlängen sind Durchschnittswerte; Laufen, Steigungen und Treppen verändern die Schrittlänge stark. Gehen Sie 10 Schritte, messen Sie die Strecke und teilen Sie sie durch 10, um Ihren eigenen Wert zu erhalten.',
        'Schrittzähler in Handy und Uhr können um 5 bis 10 % danebenliegen.',
      ],
      examples: { 'ten-k': '10.000 Schritte bei 170 cm', tall: '8.000 Schritte bei 6 ft (72 Zoll)' },
    },
  },
  it: {
    'steps-to-miles-converter': {
      headline: 'km',
      slug: 'passi-in-km', name: 'Passi in km', line: 'Passi in chilometri e miglia in base alla tua altezza',
      title: 'Passi in km: quanti km sono 10.000 passi? | LIVDAR',
      description: 'Converti i passi in chilometri dalla tua altezza o dal passo misurato: quanti km sono 10.000 passi, quanti passi fanno un chilometro e quanto dura la camminata.',
      h1: 'Passi in chilometri: quanti km sono i tuoi passi',
      intro: 'Inserisci i passi e la tua altezza, oppure la lunghezza del passo se l\'hai misurata. Vedrai i chilometri, le miglia e quanti passi ci sono in un chilometro.',
      labels: { steps: 'Passi', unit: 'Altezza misurata in', height: 'Altezza', sex: 'Stima del passo per', stride: 'Lunghezza del passo misurata (0 = stima dall\'altezza)' },
      options: { unit: { cm: 'centimetri', in: 'pollici' }, sex: { female: 'Donne', male: 'Uomini' } },
      out: { miles: 'Miglia', km: 'Chilometri', stepsPerMile: 'Passi in un miglio', stepsPerKm: 'Passi in un chilometro', strideCm: 'Lunghezza del passo (cm)', minutes: 'Tempo di camminata a passo moderato' },
      answer: 'Un chilometro corrisponde a un numero di passi tra 1250 e 1550 circa, secondo la lunghezza del passo. Il passo misura circa il 41% dell\'altezza: una donna alta 170 cm fa circa 1424 passi al chilometro (passo di 70,2 cm), e 10.000 passi sono circa 7,02 km, cioè 4,36 miglia e circa 100 minuti di camminata. Un uomo alto 180 cm percorre circa 7,47 km con 10.000 passi.',
      method: [
        'Passo = altezza x 0,413 (donne) o 0,415 (uomini), a meno che tu non inserisca un passo misurato.',
        'Distanza in km = passi x lunghezza del passo; miglia = km / 1,609344.',
        'Tempo di camminata a circa 100 passi al minuto.',
      ],
      limits: [
        'Le lunghezze del passo stimate dall\'altezza sono medie; corsa, salite e scale cambiano molto il passo. Fai 10 passi, misura la distanza e dividila per 10 per avere il tuo valore.',
        'I contapassi di telefono e orologio possono sbagliare dal 5 al 10%.',
      ],
      examples: { 'ten-k': '10.000 passi a 170 cm di altezza', tall: '8000 passi a 6 piedi (72 pollici)' },
    },
  },
};

// What the engine says at run time for these tools that the packs do not
// translate yet (new keys only; nothing in a pack is replaced).
export const EVERYDAY_ASSUMPTIONS = {
  pl: {
    'Typical weights per US cup (236.6 ml); a metric cup is 250 ml. Spooned and levelled flour; a scooped cup can weigh 20% more.': 'Typowe wagi na amerykańską filiżankę (US cup, 236,6 ml); szklanka ma 250 ml. Mąka nasypywana łyżką i wyrównana; nabierana prosto z torebki może ważyć o 20% więcej.',
    'Distance = steps times the stride length you entered.': 'Dystans = liczba kroków razy wpisana długość kroku.',
    'Stride estimated from height (0.413 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Długość kroku oszacowana ze wzrostu (0,413 razy wzrost), popularna reguła krokomierzy; zmierz 10 kroków, aby uzyskać dokładniejszą wartość.',
    'Stride estimated from height (0.415 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Długość kroku oszacowana ze wzrostu (0,415 razy wzrost), popularna reguła krokomierzy; zmierz 10 kroków, aby uzyskać dokładniejszą wartość.',
    'Walking time at about 100 steps a minute, a moderate pace.': 'Czas marszu przy około 100 krokach na minutę, w umiarkowanym tempie.',
    'Both the start and the end date are included.': 'Uwzględniono zarówno datę początkową, jak i końcową.',
    'A holiday that falls on a weekend day is counted once, as a weekend day.': 'Święto wypadające w dzień weekendu liczy się raz, jako dzień weekendu.',
  },
  es: {
    'Distance = steps times the stride length you entered.': 'Distancia = pasos por la longitud de zancada que has introducido.',
    'Stride estimated from height (0.413 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Zancada estimada por la estatura (0,413 veces la estatura), una regla habitual de los podómetros; mide 10 pasos para obtener una cifra más precisa.',
    'Stride estimated from height (0.415 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Zancada estimada por la estatura (0,415 veces la estatura), una regla habitual de los podómetros; mide 10 pasos para obtener una cifra más precisa.',
    'Walking time at about 100 steps a minute, a moderate pace.': 'Tiempo caminando a unos 100 pasos por minuto, un ritmo moderado.',
    'Both the start and the end date are included.': 'Se incluyen la fecha de inicio y la de fin.',
    'A holiday that falls on a weekend day is counted once, as a weekend day.': 'Un festivo que cae en fin de semana se cuenta una sola vez, como día de fin de semana.',
  },
  de: {
    'Distance = steps times the stride length you entered.': 'Strecke = Schritte mal die eingegebene Schrittlänge.',
    'Stride estimated from height (0.413 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Schrittlänge aus der Körpergröße geschätzt (0,413 mal Körpergröße), eine übliche Regel für Schrittzähler; messen Sie 10 Schritte für einen genaueren Wert.',
    'Stride estimated from height (0.415 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Schrittlänge aus der Körpergröße geschätzt (0,415 mal Körpergröße), eine übliche Regel für Schrittzähler; messen Sie 10 Schritte für einen genaueren Wert.',
    'Walking time at about 100 steps a minute, a moderate pace.': 'Gehzeit bei etwa 100 Schritten pro Minute, einem mäßigen Tempo.',
  },
  fr: {
    'Distance = steps times the stride length you entered.': 'Distance = nombre de pas multiplié par la longueur de pas saisie.',
    'Stride estimated from height (0.413 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Longueur de pas estimée d\'après la taille (0,413 fois la taille), une règle courante des podomètres ; mesurez 10 pas pour une valeur plus juste.',
    'Stride estimated from height (0.415 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Longueur de pas estimée d\'après la taille (0,415 fois la taille), une règle courante des podomètres ; mesurez 10 pas pour une valeur plus juste.',
    'Walking time at about 100 steps a minute, a moderate pace.': 'Temps de marche à environ 100 pas par minute, une allure modérée.',
  },
  it: {
    'Distance = steps times the stride length you entered.': 'Distanza = passi per la lunghezza del passo inserita.',
    'Stride estimated from height (0.413 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Passo stimato dall\'altezza (0,413 volte l\'altezza), una regola comune dei contapassi; misura 10 passi per un valore più preciso.',
    'Stride estimated from height (0.415 times height), a common pedometer rule; measure 10 steps for a better figure.': 'Passo stimato dall\'altezza (0,415 volte l\'altezza), una regola comune dei contapassi; misura 10 passi per un valore più preciso.',
    'Walking time at about 100 steps a minute, a moderate pace.': 'Tempo di camminata a circa 100 passi al minuto, un passo moderato.',
  },
};
