// Localized pages of the home volume family, only for tools with measured
// local demand (seo-data). Keyed by language, then by English slug.
// The unit select keeps the English default (cm) and its presets, so the
// list defaults and the presets of every unit are not overridden here.

const n10 = (word) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`i${i + 1}`, `${word} ${i + 1}`]));

export const HOME_L10N = {
  de: {
    'cubic-meter-calculator': {
      slug: 'kubikmeter-rechner', name: 'Kubikmeter-Rechner', line: 'Volumen von Kartons in m³, ft³ und Litern',
      defaults: { unit: 'cm' },
      title: 'Kubikmeter berechnen: Rechner für Kartons und Paletten | LIVDAR',
      description: 'Berechnen Sie Kubikmeter aus Länge, Breite und Höhe in cm, m, Zoll oder Fuß: Volumen von Umzugskartons, Paletten und Möbeln in m³, Litern und ft³, mit Containeranteil.',
      h1: 'Kubikmeter-Rechner für Kartons, Paletten und Möbel',
      intro: 'Messen Sie Ihre Kartons, Kisten, Paletten oder Möbel und legen Sie für jede Größe eine Zeile an. Wenn Sie stattdessen einen ganzen Haushalt nach Möbelart schätzen wollen, nutzen Sie den Umzugsvolumen-Rechner.',
      labels: { unit: 'Gemessen in', items: 'Kartons oder Gegenstände' },
      options: { unit: { cm: 'Zentimeter (cm)', m: 'Meter (m)', in: 'Zoll (in)', ft: 'Fuß (ft)' } },
      items: { items: { label: 'Gegenstand', length: 'Länge', width: 'Breite', height: 'Höhe', qty: 'Anzahl' } },
      itemOptions: { items: { label: n10('Gegenstand') } },
      terms: n10('Gegenstand'),
      out: { total: 'Volumen gesamt', ft3: 'Kubikfuß', litres: 'Liter', yd3: 'Kubikyard', count: 'Kartons oder Gegenstände', container20: 'Anteil an einem 20-Fuß-Container (typisch 33,2 m³)', container40: 'Anteil an einem 40-Fuß-Container (typisch 67,7 m³)', containers20: '20-Fuß-Container nach Volumen' },
      cols: { label: 'Gegenstand', qty: 'Anzahl', each: 'Je Stück', m3: 'm³ gesamt', ft3: 'ft³ gesamt' },
      answer: 'Multiplizieren Sie Länge x Breite x Höhe in Metern und das Ergebnis mit der Anzahl. 20 Kartons von 60 x 40 x 40 cm sind 20 x 0,096 = 1,92 m³; kommen zwei beladene Europaletten von 120 x 80 x 100 cm (zusammen 1,92 m³) dazu, sind es 3,84 m³. Das sind 3.840 Liter oder 135,61 ft³ und 11,57 % eines 20-Fuß-Containers. Ein Kubikmeter sind 1.000 Liter oder 35,31 ft³.',
      method: [
        'Volumen je Zeile = Länge x Breite x Höhe x Anzahl, vorher in Meter umgerechnet (1 cm = 0,01 m, 1 in = 0,0254 m, 1 ft = 0,3048 m exakt).',
        '1 m³ = 1.000 Liter = 35,3147 ft³ = 1,30795 yd³; 1 ft³ = 0,0283168 m³.',
        'Containeranteil = m³ gesamt / Innenvolumen, mit den häufig genannten typischen Innenvolumen von 33,2 m³ für einen 20-Fuß- und 67,7 m³ für einen 40-Fuß-Standardcontainer. Container nach Volumen = Gesamtvolumen geteilt durch 33,2, aufgerundet.',
      ],
      limits: [
        'Das Innenvolumen von Containern schwankt je nach Hersteller und Modell, und Kartons füllen nie jede Lücke: Das tatsächlich ladbare Volumen ist kleiner, lesen Sie den Anteil also als Mindestwert.',
        'Messen Sie die Außenmaße jedes Kartons, Griffe und Wölbungen eingeschlossen. Möbel und andere runde oder unregelmäßige Gegenstände zählen als der Quader um sie herum. Fracht wird oft nach Volumengewicht abgerechnet; das berechnet dieser Rechner nicht.',
      ],
      examples: { 'boxes-crates': '20 Kartons und 2 Europaletten in Zentimetern', 'moving-boxes-inches': '25 US-Umzugskartons von 18 x 18 x 16 Zoll', 'pallets-metres': '10 Paletten von 1,2 x 0,8 x 1,5 m' },
    },
  },
  pt: {
    'cubic-meter-calculator': {
      slug: 'calculadora-metro-cubico', name: 'Calculadora de Metro Cúbico', line: 'Volume de caixas em m³, ft³ e litros',
      defaults: { unit: 'cm' },
      title: 'Calculadora de Metro Cúbico: Volume de Caixas e Paletes | LIVDAR',
      description: 'Calcule o metro cúbico de caixas, paletes e móveis pelo comprimento, largura e altura em cm, m, polegadas ou pés: total em m³, litros e ft³ e ocupação do contêiner.',
      h1: 'Como calcular o metro cúbico de caixas, paletes e móveis',
      intro: 'Meça suas caixas, engradados, paletes ou móveis e adicione uma linha para cada tamanho. Para estimar a casa inteira por tipo de móvel, use a calculadora de volume de mudança.',
      labels: { unit: 'Medido em', items: 'Caixas ou objetos' },
      options: { unit: { cm: 'centímetros (cm)', m: 'metros (m)', in: 'polegadas (in)', ft: 'pés (ft)' } },
      items: { items: { label: 'Objeto', length: 'Comprimento', width: 'Largura', height: 'Altura', qty: 'Quantidade' } },
      itemOptions: { items: { label: n10('Objeto') } },
      terms: n10('Objeto'),
      out: { total: 'Volume total', ft3: 'Pés cúbicos', litres: 'Litros', yd3: 'Jardas cúbicas', count: 'Caixas ou objetos', container20: 'Ocupação de um contêiner de 20 pés (33,2 m³ típicos)', container40: 'Ocupação de um contêiner de 40 pés (67,7 m³ típicos)', containers20: 'Contêineres de 20 pés pelo volume' },
      cols: { label: 'Objeto', qty: 'Quantidade', each: 'Cada um', m3: 'Total em m³', ft3: 'Total em ft³' },
      answer: 'Para calcular o metro cúbico, multiplique comprimento x largura x altura em metros e depois pela quantidade. 20 caixas de 60 x 40 x 40 cm dão 20 x 0,096 = 1,92 m³; somando dois paletes carregados de 120 x 80 x 100 cm (1,92 m³ no total), chega-se a 3,84 m³. Isso equivale a 3.840 litros ou 135,61 ft³ e a 11,57% de um contêiner de 20 pés. Um metro cúbico tem 1.000 litros, ou 35,31 ft³.',
      method: [
        'Volume de cada linha = comprimento x largura x altura x quantidade, com as medidas convertidas antes para metros (1 cm = 0,01 m, 1 in = 0,0254 m, 1 ft = 0,3048 m exatos).',
        '1 m³ = 1.000 litros = 35,3147 ft³ = 1,30795 yd³; 1 ft³ = 0,0283168 m³.',
        'Ocupação do contêiner = m³ total / volume interno, com os volumes internos típicos mais citados de 33,2 m³ para o contêiner padrão de 20 pés e 67,7 m³ para o de 40 pés. Contêineres pelo volume = total dividido por 33,2, arredondado para cima.',
      ],
      limits: [
        'O volume interno muda conforme o fabricante e o modelo do contêiner, e as caixas nunca preenchem todos os vãos: o volume que dá para carregar de verdade é menor, então considere a ocupação um mínimo.',
        'Meça as dimensões externas de cada caixa, incluindo alças e partes salientes. Móveis e outros objetos redondos ou irregulares contam como a caixa que os envolve. O frete costuma ser cobrado pelo peso cubado, que esta ferramenta não calcula.',
      ],
      examples: { 'boxes-crates': '20 caixas e 2 paletes em centímetros', 'moving-boxes-inches': '25 caixas de mudança americanas de 18 x 18 x 16 polegadas', 'pallets-metres': '10 paletes de 1,2 x 0,8 x 1,5 m' },
    },
  },
  es: {
    'cubic-meter-calculator': {
      slug: 'calculadora-metro-cubico', name: 'Calculadora de Metros Cúbicos', line: 'Volumen de cajas en m³, ft³ y litros',
      defaults: { unit: 'cm' },
      title: 'Calcular Metros Cúbicos de Cajas, Palés y Muebles | LIVDAR',
      description: 'Calcula los metros cúbicos de cajas, palés y muebles con el largo, el ancho y el alto en cm, m, pulgadas o pies: total en m³, litros y ft³ y ocupación del contenedor.',
      h1: 'Calculadora de metros cúbicos (m³)',
      intro: 'Mide tus cajas, bultos, palés o muebles y añade una fila por cada tamaño. Si prefieres estimar una vivienda entera por tipo de mueble, usa la calculadora de volumen de mudanza.',
      labels: { unit: 'Medido en', items: 'Cajas u objetos' },
      options: { unit: { cm: 'centímetros (cm)', m: 'metros (m)', in: 'pulgadas (in)', ft: 'pies (ft)' } },
      items: { items: { label: 'Objeto', length: 'Largo', width: 'Ancho', height: 'Alto', qty: 'Cantidad' } },
      itemOptions: { items: { label: n10('Objeto') } },
      terms: n10('Objeto'),
      out: { total: 'Volumen total', ft3: 'Pies cúbicos', litres: 'Litros', yd3: 'Yardas cúbicas', count: 'Cajas u objetos', container20: 'Ocupación de un contenedor de 20 pies (33,2 m³ típicos)', container40: 'Ocupación de un contenedor de 40 pies (67,7 m³ típicos)', containers20: 'Contenedores de 20 pies por volumen' },
      cols: { label: 'Objeto', qty: 'Cantidad', each: 'Cada uno', m3: 'm³ en total', ft3: 'ft³ en total' },
      answer: 'Multiplica largo x ancho x alto en metros y después por el número de unidades. 20 cajas de 60 x 40 x 40 cm son 20 x 0,096 = 1,92 m³; si añades dos europalés cargados de 120 x 80 x 100 cm (1,92 m³ entre los dos), el total es 3,84 m³, es decir, 3840 litros o 135,61 ft³ y el 11,57% de un contenedor de 20 pies. Un metro cúbico son 1000 litros o 35,31 ft³.',
      method: [
        'Volumen de cada fila = largo x ancho x alto x cantidad, pasando antes las medidas a metros (1 cm = 0,01 m, 1 in = 0,0254 m, 1 ft = 0,3048 m exactos).',
        '1 m³ = 1000 litros = 35,3147 ft³ = 1,30795 yd³; 1 ft³ = 0,0283168 m³.',
        'Ocupación del contenedor = m³ totales / volumen interior, con los volúmenes interiores típicos que se suelen citar: 33,2 m³ para un contenedor estándar de 20 pies y 67,7 m³ para uno de 40 pies. Contenedores por volumen = total dividido entre 33,2, redondeado hacia arriba.',
      ],
      limits: [
        'El volumen interior varía según el fabricante y el modelo, y las cajas nunca llenan todos los huecos: el volumen que de verdad se puede cargar es menor, así que toma la ocupación como un mínimo.',
        'Mide las dimensiones exteriores de cada caja, con asas y salientes incluidos. Los muebles y otros objetos redondos o irregulares cuentan como la caja que los envuelve. El transporte se suele cobrar por peso volumétrico, que esta herramienta no calcula.',
      ],
      examples: { 'boxes-crates': '20 cajas y 2 palés en centímetros', 'moving-boxes-inches': '25 cajas de mudanza estadounidenses de 18 x 18 x 16 pulgadas', 'pallets-metres': '10 palés de 1,2 x 0,8 x 1,5 m' },
    },
  },
  it: {
    'cubic-meter-calculator': {
      slug: 'calcolo-metri-cubi', name: 'Calcolo Metri Cubi', line: 'Volume di scatole in m³, ft³ e litri',
      defaults: { unit: 'cm' },
      title: 'Calcolo Metri Cubi di Scatole, Pallet e Mobili | LIVDAR',
      description: 'Calcola i metri cubi di scatole, pallet e mobili da lunghezza, larghezza e altezza in cm, m, pollici o piedi: totale in m³, litri e ft³ e quanto occupa un container.',
      h1: 'Calcolatore di metri cubi per scatole, pallet e mobili',
      intro: 'Misura scatole, casse, pallet o mobili e aggiungi una riga per ogni misura. Per stimare invece un\'intera casa in base al tipo di mobili, usa il calcolatore del volume del trasloco.',
      labels: { unit: 'Misurato in', items: 'Scatole o oggetti' },
      options: { unit: { cm: 'centimetri (cm)', m: 'metri (m)', in: 'pollici (in)', ft: 'piedi (ft)' } },
      items: { items: { label: 'Oggetto', length: 'Lunghezza', width: 'Larghezza', height: 'Altezza', qty: 'Quantità' } },
      itemOptions: { items: { label: n10('Oggetto') } },
      terms: n10('Oggetto'),
      out: { total: 'Volume totale', ft3: 'Piedi cubi', litres: 'Litri', yd3: 'Iarde cubiche', count: 'Scatole o oggetti', container20: 'Quota di un container da 20 piedi (33,2 m³ tipici)', container40: 'Quota di un container da 40 piedi (67,7 m³ tipici)', containers20: 'Container da 20 piedi necessari (in base al volume)' },
      cols: { label: 'Oggetto', qty: 'Quantità', each: 'Ciascuno', m3: 'm³ totali', ft3: 'ft³ totali' },
      answer: 'Moltiplica lunghezza x larghezza x altezza in metri e poi per il numero di pezzi. 20 scatole da 60 x 40 x 40 cm fanno 20 x 0,096 = 1,92 m³; aggiungendo due europallet carichi da 120 x 80 x 100 cm (1,92 m³ in tutto) si arriva a 3,84 m³, cioè 3840 litri o 135,61 ft³, l\'11,57% di un container da 20 piedi. Un metro cubo corrisponde a 1000 litri o 35,31 ft³.',
      method: [
        'Volume di ogni riga = lunghezza x larghezza x altezza x quantità, dopo aver convertito le misure in metri (1 cm = 0,01 m, 1 in = 0,0254 m, 1 ft = 0,3048 m esatti).',
        '1 m³ = 1000 litri = 35,3147 ft³ = 1,30795 yd³; 1 ft³ = 0,0283168 m³.',
        'Quota del container = m³ totali / volume interno, con i volumi interni tipici citati più spesso: 33,2 m³ per un container standard da 20 piedi e 67,7 m³ per uno da 40 piedi. Container in base al volume = totale diviso 33,2, arrotondato per eccesso.',
      ],
      limits: [
        'Il volume interno cambia secondo il costruttore e il modello, e le scatole non riempiono mai tutti gli spazi: il volume caricabile davvero è minore, quindi considera la quota un minimo.',
        'Misura le dimensioni esterne di ogni scatola, maniglie e sporgenze comprese. Mobili e altri oggetti tondi o irregolari contano come la scatola che li contiene. Il trasporto si paga spesso in base al peso volumetrico, che questo strumento non calcola.',
      ],
      examples: { 'boxes-crates': '20 scatole e 2 pallet in centimetri', 'moving-boxes-inches': '25 scatoloni da trasloco americani da 18 x 18 x 16 pollici', 'pallets-metres': '10 pallet da 1,2 x 0,8 x 1,5 m' },
    },
  },
  pl: {
    'cubic-meter-calculator': {
      slug: 'kalkulator-metrow-szesciennych', name: 'Kalkulator metrów sześciennych', line: 'Objętość kartonów w m³, ft³ i litrach',
      defaults: { unit: 'cm' },
      title: 'Kalkulator metrów sześciennych: kartony, palety, meble | LIVDAR',
      description: 'Oblicz metry sześcienne kartonów, palet i mebli z długości, szerokości i wysokości w cm, m, calach lub stopach: suma w m³, litrach i ft³ oraz zajętość kontenera.',
      h1: 'Jak obliczyć metry sześcienne (m³)',
      intro: 'Zmierz kartony, skrzynie, palety lub meble i dodaj wiersz dla każdego rozmiaru. Jeśli chcesz oszacować całe mieszkanie według rodzaju mebli, skorzystaj z kalkulatora objętości przeprowadzki.',
      labels: { unit: 'Wymiary w', items: 'Kartony lub przedmioty' },
      options: { unit: { cm: 'centymetrach (cm)', m: 'metrach (m)', in: 'calach (in)', ft: 'stopach (ft)' } },
      items: { items: { label: 'Przedmiot', length: 'Długość', width: 'Szerokość', height: 'Wysokość', qty: 'Liczba sztuk' } },
      itemOptions: { items: { label: n10('Przedmiot') } },
      terms: n10('Przedmiot'),
      out: { total: 'Objętość łączna', ft3: 'Stopy sześcienne', litres: 'Litry', yd3: 'Jardy sześcienne', count: 'Kartony lub przedmioty', container20: 'Zajętość kontenera 20-stopowego (typowo 33,2 m³)', container40: 'Zajętość kontenera 40-stopowego (typowo 67,7 m³)', containers20: 'Kontenery 20-stopowe według objętości' },
      cols: { label: 'Przedmiot', qty: 'Sztuk', each: 'Jedna sztuka', m3: 'Razem m³', ft3: 'Razem ft³' },
      answer: 'Pomnóż długość x szerokość x wysokość w metrach, a wynik przez liczbę sztuk. 20 kartonów 60 x 40 x 40 cm to 20 x 0,096 = 1,92 m³; z dwiema załadowanymi europaletami 120 x 80 x 100 cm (razem 1,92 m³) wychodzi 3,84 m³, czyli 3840 litrów lub 135,61 ft³ i 11,57% kontenera 20-stopowego. Metr sześcienny to 1000 litrów, czyli 35,31 ft³.',
      method: [
        'Objętość wiersza = długość x szerokość x wysokość x liczba sztuk, po przeliczeniu wymiarów na metry (1 cm = 0,01 m, 1 in = 0,0254 m, 1 ft = 0,3048 m dokładnie).',
        '1 m³ = 1000 litrów = 35,3147 ft³ = 1,30795 yd³; 1 ft³ = 0,0283168 m³.',
        'Zajętość kontenera = łączne m³ / objętość wewnętrzna, przy najczęściej podawanych typowych objętościach wewnętrznych: 33,2 m³ dla standardowego kontenera 20-stopowego i 67,7 m³ dla 40-stopowego. Kontenery według objętości = suma podzielona przez 33,2, zaokrąglona w górę.',
      ],
      limits: [
        'Objętość wewnętrzna kontenera zależy od producenta i modelu, a kartony nigdy nie wypełniają wszystkich luk: objętość, którą da się naprawdę załadować, jest mniejsza, więc traktuj zajętość jako minimum.',
        'Mierz zewnętrzne wymiary każdego kartonu, łącznie z uchwytami i wybrzuszeniami. Meble i inne okrągłe lub nieregularne przedmioty liczą się jako prostopadłościan, w którym się mieszczą. Przewoźnicy często liczą cenę według wagi gabarytowej, której to narzędzie nie oblicza.',
      ],
      examples: { 'boxes-crates': '20 kartonów i 2 palety w centymetrach', 'moving-boxes-inches': '25 amerykańskich kartonów do przeprowadzki 18 x 18 x 16 cali', 'pallets-metres': '10 palet 1,2 x 0,8 x 1,5 m' },
    },
  },
};

// What the engine says at run time for these tools. The language packs read
// assumptions from their own `assumptions` map, so the family adds its
// entries there (new keys only; nothing in a pack is replaced).
export const HOME_ASSUMPTIONS = {
  de: {
    'Outer dimensions multiplied as rectangular boxes; round or irregular items are counted as the box around them.': 'Außenmaße als Quader multipliziert; runde oder unregelmäßige Gegenstände zählen als der Quader um sie herum.',
    'Container shares use the typical internal volume of a 20 ft and a 40 ft standard container; the space you can really fill is smaller.': 'Die Containeranteile beziehen sich auf das typische Innenvolumen eines 20-Fuß- und eines 40-Fuß-Standardcontainers; der Raum, den Sie wirklich füllen können, ist kleiner.',
  },
  pt: {
    'Outer dimensions multiplied as rectangular boxes; round or irregular items are counted as the box around them.': 'Dimensões externas multiplicadas como caixas retangulares; objetos redondos ou irregulares contam como a caixa que os envolve.',
    'Container shares use the typical internal volume of a 20 ft and a 40 ft standard container; the space you can really fill is smaller.': 'A ocupação usa o volume interno típico de um contêiner padrão de 20 e de 40 pés; o espaço que dá para preencher de verdade é menor.',
  },
  es: {
    'Outer dimensions multiplied as rectangular boxes; round or irregular items are counted as the box around them.': 'Medidas exteriores multiplicadas como cajas rectangulares; los objetos redondos o irregulares cuentan como la caja que los envuelve.',
    'Container shares use the typical internal volume of a 20 ft and a 40 ft standard container; the space you can really fill is smaller.': 'La ocupación usa el volumen interior típico de un contenedor estándar de 20 y de 40 pies; el espacio que de verdad se puede llenar es menor.',
  },
  it: {
    'Outer dimensions multiplied as rectangular boxes; round or irregular items are counted as the box around them.': 'Dimensioni esterne moltiplicate come scatole rettangolari; gli oggetti tondi o irregolari contano come la scatola che li contiene.',
    'Container shares use the typical internal volume of a 20 ft and a 40 ft standard container; the space you can really fill is smaller.': 'Le quote usano il volume interno tipico di un container standard da 20 e da 40 piedi; lo spazio che si riesce davvero a riempire è minore.',
  },
  pl: {
    'Outer dimensions multiplied as rectangular boxes; round or irregular items are counted as the box around them.': 'Wymiary zewnętrzne mnożone jak dla prostopadłościanu; okrągłe lub nieregularne przedmioty liczą się jako prostopadłościan, w którym się mieszczą.',
    'Container shares use the typical internal volume of a 20 ft and a 40 ft standard container; the space you can really fill is smaller.': 'Zajętość liczona względem typowej objętości wewnętrznej standardowego kontenera 20- i 40-stopowego; miejsce, które da się naprawdę wypełnić, jest mniejsze.',
  },
};
