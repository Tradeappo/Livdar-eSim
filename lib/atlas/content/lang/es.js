// Textos en español para las páginas del Atlas.
//
// Cada frase está escrita en español, no traducida del inglés. Las cifras
// salen del almacén de datos, la elección de frase depende de los datos y la
// raya larga no aparece en ningún sitio.

// A count of countries as a word, as a sentence writes it; a figure beyond
// the table stays a figure.
const COUNT_WORDS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const countWord = (n) => COUNT_WORDS[n] || String(n);

// The country as the first word of a snippet.
const CAP = (x) => x.charAt(0).toUpperCase() + x.slice(1);

const PACK = {
  language: 'es',
  sections: {
    'cost-of-living': 'Coste de vida',
    'salaries': 'Salarios',
    'tools': 'Herramientas',
    'rankings': 'Clasificaciones',
    'best-time': 'Mejor época para viajar',
    'city-weather': 'Clima mes a mes',
    'where-to-stay': 'Zonas',
    'rent-increase': 'Subida del alquiler',
    'sport': 'Deporte',
    'holidays': 'Días festivos',
  },
  ui: {
    home: 'Livdar',
    atAGlance: 'De un vistazo',
    sources: 'Fuentes',
    questions: 'Preguntas',
    related: 'Páginas relacionadas',
    method: 'Cómo se ha medido',
    measure: 'Indicador',
    value: 'Valor',
    unit: 'Unidad',
    year: 'Año',
    source: 'Fuente',
    country: 'País',
    rank: 'Puesto',
    crumbs: 'Ruta de navegación',
    volume: 'Volumen',
    distance: 'Distancia',
    estimate: 'Estimación',
    updated: (d) => 'Comprobado el ' + d,
    notAQuote: 'Son valores medidos, no un presupuesto.',
  },
  units: {
    'index-eu27-100': 'índice, media de la UE = 100',
    'ratio-us-1': 'proporción, Estados Unidos = 1',
    'eur-month': 'euros al mes',
    percent: 'por ciento',
  },
  basket: {
    A01: 'Consumo individual efectivo (bienes y servicios que usan los hogares, pague quien pague)',
    A0101: 'Alimentos y bebidas sin alcohol',
    A0102: 'Alcohol y tabaco',
    A0103: 'Ropa y calzado',
    A0104: 'Vivienda, agua y energía',
    A0105: 'Muebles y equipamiento del hogar',
    A0106: 'Salud',
    A0107: 'Transporte',
    A0108: 'Información y comunicación (dispositivos, teléfono, internet)',
    A0109: 'Ocio, deporte y cultura',
    A0110: 'Educación',
    A0111: 'Restaurantes y alojamiento',
    A0112: 'Otros bienes y servicios',
    GDP: 'Nivel de precios del conjunto de la economía',
    PRICE_LEVEL: 'Nivel de precios del conjunto de la economía',
  },
  salary: {
    grossMonthly: 'Salario bruto medio mensual',
    netMonthly: 'Salario neto medio mensual',
    minimumWageMonthly: 'Salario mínimo legal mensual',
    taxWedge: 'Retenciones fiscales y cotizaciones',
  },
  // The page about the United States, seen from Spain on the World Bank ratio.
  colReference: ({ home, value, short, pct, year }) => ({
    answer: 'Estados Unidos es la referencia de esta escala, así que su nivel de precios es 1, medido para ' + year + '. En la misma escala ' + home + ' está en ' + value + ': los bienes y servicios cuestan allí alrededor de un ' + Math.abs(pct) + ' por ciento ' + (pct > 0 ? 'más' : 'menos') + ' que en Estados Unidos.',
    description: 'Nivel de precios de Estados Unidos, medido y no estimado: ' + home + ' está en ' + short + ' en la escala del Banco Mundial (Estados Unidos = 1) para ' + year + ', un ' + Math.abs(pct) + ' por ciento ' + (pct > 0 ? 'por encima' : 'por debajo') + '.',
  }),
  col: {
    heading: ({ kwHeading }) => kwHeading,
    // The gap to the reference basket is the answer a searcher is after.
    gap: (g) => (g.pct === 0 ? (g.ref === 'eu' ? "en la media UE" : "como EE. UU.")
      : Math.abs(g.pct) + (g.ref === 'eu' ? (g.pct > 0 ? " % por encima de la media UE" : " % por debajo de la media UE") : (g.pct > 0 ? " % más caro que EE. UU." : " % más barato que EE. UU."))),
    title: (h, g) => {
      if (!g) return h;
      const short = h + ': ' + PACK.col.gap(g);
      const long = short + ' (' + g.year + ')';
      return long.length <= 62 ? long : short;
    },
    h1: (h) => h,
    description: ({ c, value, year, ref, pct }) => CAP(c) + ': precios ' + PACK.col.gap({ ref, pct }).replace(/(car|barat)o /, '$1os ') + ' en ' + year + '. Nivel de precios ' + value + (ref === 'eu' ? ' (UE = 100) según Eurostat, con el desglose en doce categorías.' : ' (Estados Unidos = 1) según el Banco Mundial, comparado con otros países.'),
    answerIndex: ({ c, value, diff, year }) => diff === 0
      ? c + ' se sitúa justo en la media de la Unión Europea: su nivel de precios es de ' + value + ' cuando la media vale 100, medido para ' + year + '.'
      : 'En ' + c + ' los precios están un ' + Math.abs(diff) + ' por ciento por ' + (diff > 0 ? 'encima' : 'debajo') + ' de la media de la Unión Europea: el nivel de precios es ' + value + ' cuando la media vale 100, medido por Eurostat para ' + year + '.',
    answerRatio: ({ c, value, pct, year }) => 'En ' + c + ' los precios están alrededor de un ' + Math.abs(pct) + ' por ciento por ' + (pct > 0 ? 'encima' : 'debajo') + ' de los de Estados Unidos: el nivel de precios es ' + value + ' con Estados Unidos en 1, calculado con datos del Banco Mundial para ' + year + '.',
    extremes: ({ cheap, dear }) => 'Dentro de la cesta la distancia es mayor de lo que sugiere la cifra general. La categoría más cara es ' + dear.label + ', con ' + dear.value + ', y la más barata ' + cheap.label + ', con ' + cheap.value + '.',
    inflation: ({ c, pct, year, drift }) => Math.abs(pct) < 1
      ? c + ': los precios se mantuvieron casi planos en el año hasta ' + year + ', con una variación del ' + pct + ' por ciento.'
      : c + ': los precios subieron un ' + pct + ' por ciento en el año hasta ' + year + (drift === false ? '.' : ', así que las cifras de arriba se habrán movido algo desde que se recogieron.'),
    deflation: ({ c, pct, year }) => c + ': los precios bajaron un ' + Math.abs(pct) + ' por ciento en el año hasta ' + year + ', algo poco habitual que conviene leer junto a la cifra general.',
    noInflation: ({ c }) => 'Esta fuente no tiene serie anual de inflación para ' + c + ', así que desde aquí no se puede decir cuánto se ha movido el valor desde que se recogió.',
    coverage: {
      'full-basket': 'Para este país se publican doce categorías de gasto, de modo que el desglose de abajo está medido y no deducido de la cifra general.',
      'headline-only': 'De este país solo se publica el nivel de precios general. El desglose en doce categorías existe para los estados miembros de la Unión Europea y no para este, y aquí nada rellena ese hueco con una estimación.',
      'ratio-only': 'Este país entra por la proporción del Banco Mundial y no por el índice europeo de nivel de precios. Es una medida más gruesa en otra escala y no se puede comparar con una cifra citada en el índice europeo.',
    },
    rank: ({ c, rank, of }) => c + ' ocupa el puesto ' + rank + ' de los ' + of + ' países que esta fuente mide en la misma escala, lo que lo sitúa en la mitad ' + (rank * 2 <= of ? 'más barata' : 'más cara') + ' de ese grupo.',
    neighbours: ({ cheaper, cheaperValue, dearer, dearerValue, rank, of }) => 'En la misma escala queda entre ' + cheaper + ' con ' + cheaperValue + ' y ' + dearer + ' con ' + dearerValue + ', que es la compañía real que supone un puesto ' + rank + ' de ' + of + '.',
    neighboursCheapest: ({ dearer, dearerValue, of }) => 'Nada medido en esta escala es más barato. El siguiente país es ' + dearer + ' con ' + dearerValue + ', de ' + of + ' medidos igual.',
    neighboursDearest: ({ cheaper, cheaperValue, of }) => 'Nada medido en esta escala es más caro. El país anterior es ' + cheaper + ' con ' + cheaperValue + ', de ' + of + ' medidos igual.',
    caution: 'Un nivel de precios no es un presupuesto. Compara una cesta normalizada entre países y no sabe nada de lo que ganas, de la distancia entre la capital y un pueblo, ni de lo que paga de alquiler quien acaba de llegar frente a quien lleva años en el piso. Léelo como punto de partida para comparar y no como una cifra con la que planificar.',
    comparableWith: (n) => 'Directamente comparable con otros ' + n + ' países medidos en la misma escala.',
    faq: ({ c, value, unit, year }) => [
      { q: c + ': ¿es caro vivir allí?', a: 'Frente a la referencia que usa esta cifra, el nivel de precios es de ' + value + ' para ' + year + '. Eso es todo lo que esta página puede decir con honestidad, porque un nivel de precios describe una cesta y no tu vida.' },
      { q: '¿De qué año es la cifra?', a: 'Describe ' + year + ', el año más reciente de la fuente cuando la leímos por última vez. Los niveles de precios son anuales y el último año todavía puede revisarse: léala como una cifra de ' + year + ', no de hoy.' },
      { q: '¿Puedo compararlo con otro país?', a: 'Solo con países medidos en la misma escala. Este valor está dado en ' + unit + ', y un país que esté en la otra escala no se compara con él sin una conversión que nadie ha medido.' },
    ],
  },
  salaryPage: {
    heading: ({ kwHeading }) => kwHeading,
    // Searchers ask for the figure in euros and for the year it describes.
    // The year is the gross and net earnings year. A country with a statutory
    // minimum wage does not get it in the title: it is usually measured a
    // year later than the earnings. `Salario medio Polonia` reads as `Salario
    // medio en Polonia` once the euro and year qualifiers follow it.
    //
    // `noMinimum` is set by atlas-model only for a country that Eurostat lists
    // without a national statutory minimum wage (DK, IT, AT, FI, SE as of
    // 1 July 2026) and that has no minimum wage series in the salary store.
    // Searchers there ask whether there is a minimum wage at all, so title,
    // description, H1, first paragraph and the first questions answer that
    // first, dated and sourced. `noMinimum.agreement` is the local acronym for
    // the sectoral agreements (CCNL in Italy) and is null elsewhere, so no
    // other country is described with an Italian term.
    title: (h, { c, year, noMinimum } = {}) => {
      const tail = c ? ' ' + c : '';
      const head = c && h.endsWith(tail) && !/ en$/i.test(h.slice(0, -tail.length)) ? h.slice(0, -c.length) + 'en ' + c : h;
      if (noMinimum) return head + (year ? ' (' + year + ')' : '') + ' y sin salario mínimo legal';
      return head + ' en euros' + (year ? ' (' + year + ')' : '') + ': bruto y neto';
    },
    h1: (h, { c, noMinimum } = {}) => (noMinimum && c ? 'Salario medio y salario mínimo en ' + c : h),
    description: ({ c, net, gross, year, minimum = false, noMinimum }) => noMinimum && gross
      ? c + ' no tiene salario mínimo legal: los suelos se pactan por sector en convenios' + (noMinimum.agreement ? ' (' + noMinimum.agreement + ')' : '') + '. Salario medio ' + year + ': ' + gross + ' euros brutos y ' + net + ' netos al mes.'
      : c + ': lo que se paga, según la estadística oficial europea de ingresos: ' + net + ' euros netos al mes de media para ' + year + ', junto al bruto' + (minimum ? ' y al mínimo legal' : '') + '.',
    answer: ({ c, net, gross, year, noMinimum }) => noMinimum
      ? c + ' no tiene un salario mínimo fijado por ley: según Eurostat, a ' + noMinimum.month + ' de ' + noMinimum.year + ' era uno de los ' + countWord(noMinimum.count) + ' países de la UE sin salario mínimo nacional, y los suelos salariales se pactan sector por sector en los convenios colectivos' + (noMinimum.agreement ? ' (los ' + noMinimum.agreement + ')' : '') + '. Como referencia, en ' + year + ' una persona sola sin hijos con el salario medio del país cobraba ' + gross + ' euros brutos y ' + net + ' netos al mes, con datos de Eurostat.'
      : c + ' paga de media ' + gross + ' euros al mes en bruto y ' + net + ' en neto, medido para ' + year + '. Las dos cifras describen a una persona sola sin hijos con salario medio, que es el caso que publica la fuente.',
    answerNetOnly: ({ c, net, year }) => c + ' paga de media ' + net + ' euros netos al mes, medido para ' + year + '.',
    wedge: ({ c, pct }) => c + ' se queda alrededor de un ' + pct + ' por ciento del salario bruto en impuestos y cotizaciones, que es la distancia entre las dos cifras de arriba y no un tipo que se cobre a nadie.',
    minimumWage: ({ value, year }) => 'El salario mínimo legal es de ' + value + ' euros al mes para ' + year + '.',
    noMinimumWage: ({ c }) => c + ' no tiene salario mínimo fijado por ley. Allí los suelos salariales se pactan por convenio colectivo en cada sector, así que no hay una cifra nacional única que citar.',
    rank: ({ c, rank, of, median }) => c + ' ocupa el puesto ' + rank + ' de ' + of + ' países de la serie en salario neto, y el país que queda en medio está en ' + median + ' euros al mes.',
    purchasingPower: ({ c, level, unit, year }) => 'Un sueldo solo dice algo al lado de los precios. La misma fuente sitúa el nivel de precios de ' + c + ' en ' + level + ' (' + unit + ') para ' + year + ', así que un salario que parece alto o bajo frente a los vecinos puede dejar de parecerlo cuando se pone al lado el coste de la cesta.',
    neighbours: ({ c, above, aboveValue, below, belowValue }) => 'En la misma serie ' + c + ' queda entre ' + above + ' con ' + aboveValue + ' y ' + below + ' con ' + belowValue + ', que es lo que un puesto por sí solo no dice.',
    neighboursEnd: ({ c, other, otherValue, end }) => end === 'top' ? c + ' encabeza esta serie, con ' + other + ' en ' + otherValue + ' justo por debajo.' : c + ' cierra esta serie, con ' + other + ' en ' + otherValue + ' justo por encima.',
    vsMedian: ({ c, pct, above, median, of }) => 'Eso deja a ' + c + ' alrededor de un ' + pct + ' por ciento ' + (above ? 'por encima' : 'por debajo') + ' de la mediana de estos ' + of + ' países, que es de ' + median + ' al mes.',
    caution: 'Una media no es un salario típico. La estiran hacia arriba los sueldos altos, no dice nada de un oficio concreto y solo tiene sentido leída junto al coste de la vida.',
    faq: ({ c, net, year, noMinimum }) => [
      ...(noMinimum ? [
        { q: '¿Hay salario mínimo en ' + c + '?', a: 'No. Según Eurostat, a ' + noMinimum.day + ' de ' + noMinimum.month + ' de ' + noMinimum.year + ' ' + c + ' era, junto a ' + noMinimum.others + ', uno de los ' + countWord(noMinimum.count) + ' países de la UE sin salario mínimo nacional.' },
        { q: '¿Cómo se fija entonces el sueldo mínimo en ' + c + '?', a: 'En los convenios colectivos ' + (noMinimum.agreement ? 'nacionales de sector (' + noMinimum.agreement + ')' : 'de sector') + ', que fijan sus propios mínimos sector por sector. Por eso no hay una cifra única para todo el país.' },
      ] : []),
      { q: '¿Es antes o después de impuestos?', a: 'Están las dos cifras. El bruto es antes del impuesto sobre la renta y las cotizaciones sociales, el neto después, y la distancia entre ambas es la retención que aparece en esta página.' },
      { q: '¿Cobra todo el mundo ' + net + ' euros al mes?', a: 'No. Es la media de una persona sola con salario medio en ' + year + '. Lo que cobra cada uno depende del oficio, del sector, de la región y de la empresa, y esta serie no separa nada de eso.' },
    ],
  },
  ranking: {
    title: (name, n) => name + ': ' + n + ' por nivel de precios',
    h1: (name) => name,
    description: ({ name, top, n, year }) => name + ': ' + top + '. Niveles de precios de Eurostat de ' + n + ' países para ' + year + ', media de la UE = 100.',
    answer: ({ first, firstValue, n, year, unit }) => 'En cabeza de esta lista está ' + first + ' con ' + firstValue + ', de ' + n + ' países medidos en la misma escala para ' + year + ' por Eurostat. El indicador es un nivel de precios expresado en ' + unit + '.',
    method: ({ measure, unit, n, claims }) => 'La lista se ordena por un solo indicador, ' + measure + ', expresado en ' + unit + ', y cubre ' + n + ' de los aproximadamente ' + claims + ' países que reclama su título. No se mezcla nada: una lista que juntara dos medidas de precios en dos escalas estaría ordenando dos cosas distintas y subiría regímenes cambiarios en lugar de países baratos.',
    caution: 'Un nivel de precios no es el coste de vida de una persona. Compara una cesta normalizada entre países y no sabe nada de lo que ganas, de dónde vives dentro del país ni de lo que compras de verdad.',
    faq: ({ n, unit }) => [
      { q: '¿Por qué faltan algunos países?', a: 'Porque no están medidos en esta escala. ' + n + ' países tienen valor para este indicador, y añadir uno de la otra escala rompería el orden en lugar de ampliarlo.' },
      { q: '¿Qué significa el número?', a: 'Es un nivel de precios expresado en ' + unit + '. Un país con el doble que otro es aproximadamente el doble de caro para la misma cesta normalizada.' },
    ],
  },
  tool: {
    title: (name) => name + ': sobre datos medidos',
    h1: (name) => name,
    description: ({ name, sources }) => name + ' de Livdar, calculado sobre ' + sources + ' y no sobre datos enviados por usuarios, con todas las entradas y los supuestos a la vista.',
    // Snippets for tools whose generic one would promise too much (see toolModel).
    // The two country filters: what the form asks for and what it searches.
    filter: {
      title: ({ name, n }) => name + ': ' + n + ' países por precio y clima',
      description: ({ n, src }) => 'Elige un nivel de precios y cuántos meses templados quieres y mira qué países encajan entre ' + n + ': precios de ' + src + ' y clima medio de la NASA.',
      intro: ({ n, src }) => 'Fija el nivel de precios máximo y cuántos meses agradables al año quieres. La herramienta muestra qué países encajan entre ' + n + ', con niveles de precios de ' + src + ' y clima medio de NASA POWER, y el sueldo neto medio donde Eurostat lo publica.',
    },
    meta: {
      // The page compares what an amount buys in two countries on national price
      // levels (Eurostat index). It is an indicative trip budget, not city prices.
      'travel-budget': {
        title: () => 'Calcular presupuesto de viaje: cuánto rinde tu dinero fuera',
        description: ({ year, unit }) => 'Estimación orientativa para un viaje: lo que compra una cantidad en otro país según los niveles de precios nacionales de ' + (unit === 'ratio-us-1' ? 'Eurostat y Banco Mundial' : 'Eurostat' + (year ? ' ' + year : '')) + ', no precios de ciudades.',
      },
    },
    intro: ({ name, sources }) => 'El cálculo se hace aquí sobre ' + sources + '. Las entradas están a la vista, los supuestos están escritos y el resultado es una horquilla en lugar de un número único siempre que los datos de base solo den para una horquilla.',
    method: ({ sources }) => 'El método no es secreto ni un modelo que haya que creer. La herramienta lee los valores publicados en ' + sources + ', aplica la cuenta que describe la página y muestra el año de cada valor que usa, de modo que quien discrepe del resultado vea exactamente con qué cifra discrepa.',
    exampleCompare: ({ a, b, pct, year }) => 'Ejemplo con cifras: ' + a + ' frente a ' + b + '. La misma cesta normalizada cuesta en el primero alrededor de un ' + Math.abs(pct) + ' por ciento ' + (pct > 0 ? 'más' : 'menos') + ', con los datos de ' + year + '.',
    exampleSalary: ({ c, gross, net, pct, year }) => 'Ejemplo con cifras: ' + c + ' en ' + year + '. De ' + gross + ' euros brutos al mes quedan ' + net + ' euros tras impuestos y cotizaciones, una distancia del ' + pct + ' por ciento.',
    exampleRange: ({ low, high }) => 'Ejemplo con cifras: un piso de tres habitaciones trasladado quinientos kilómetros sale entre ' + low + ' y ' + high + ' euros, y la herramienta dice qué supuestos dan cada extremo.',
    exampleMatch: ({ total, kept }) => 'Ejemplo con cifras: de ' + total + ' países registrados, ' + kept + ' quedan por debajo del nivel de precios medio de la Unión Europea. Ese es el tipo de filtro que aplica el buscador, y nunca devuelve un país que la fuente no cubre.',
    refresh: ({ sources, year }) => 'Las cifras que hay detrás de esta herramienta describen ' + year + ' y cambian cuando publica ' + sources + ', no cuando se edita esta página. Por eso el año aparece junto a cada valor y no en la letra pequeña: una herramienta cuyos datos tienen un año y lo dice es más útil que otra que parece actual y no lo está.',
    inputs: 'Qué pide',
    covers: ({ n }) => 'Cubre ' + n + ' países, exactamente los que mide la fuente y ni uno más.',
    coversLeft: ({ n, left }) => 'Cubre ' + n + ' países y territorios. Para ' + left + ' más no hay una cifra fiable, así que se dejan fuera.',
    limits: 'Qué no hace',
    limitsText: 'No se inventa un valor para un país que la fuente no cubre, no convierte entre dos medidas que nunca se midieron en la misma escala y no presenta una estimación como un presupuesto.',
    faq: ({ name, sources }) => [
      { q: '¿De dónde salen las cifras?', a: 'El cálculo se apoya en ' + sources + '. Cada valor que usa lleva la institución que lo publicó y el año que describe.' },
      { q: '¿El resultado es un presupuesto?', a: 'No. Es una estimación a partir de estadísticas publicadas, y dice cuáles y de qué año. Lo que compromete llega de quien te vaya a cobrar.' },
    ],
  },
  bestTime: {
    h1From: ({ to }) => 'Mejor época para viajar ' + to,
    title: (h, months) => (months ? h + ': ' + months : h),
    h1: (h) => h,
    description: ({ to, months, cities }) => 'Mejor época para viajar ' + to + ': ' + months + ' obtienen la mejor puntuación en ' + cities + ' ciudades, con el detalle mes a mes y los puntos donde el país se contradice.',
    answer: ({ c, to, months, cities, period }) => 'Los mejores meses para viajar ' + to + ' son ' + months + ', según el clima medio de ' + period + ' en ' + cities + ' ciudades (NASA POWER). Es una media de lugares reales, porque no existe una cifra para todo el país.',
    answerOneCity: ({ c, city, months, period }) => 'De ' + c + ' solo hay normales climáticas de una ciudad, ' + city + ', y con los valores de ' + period + ' sus mejores meses son ' + months + '. La respuesta vale para ' + city + ' y no necesariamente para el resto del país.',
    unanimous: ({ month, cities }) => 'Las ' + cities + ' ciudades incluyen ' + month + ' entre sus mejores meses. Es poco frecuente: aquí la respuesta se sostiene en todo el país.',
    agreement: ({ month, pct, cities }) => 'El ' + pct + ' por ciento de las ' + cities + ' ciudades sitúa ' + month + ' entre sus cuatro mejores meses. El resto no, y ahí empieza a verse que un país no tiene un único clima.',
    divided: ({ c, month, spread, warm, cool }) => 'La mayor discrepancia está ' + month + ': ' + spread + ' puntos separan a las ciudades, ' + warm + ' queda primera y ' + cool + ' última, en el mismo mes. Una única mejor época para ' + c + ' tapa esa diferencia y para una parte del país sería una respuesta equivocada.',
    notDivided: () => 'Las ciudades se mantienen cerca entre sí todo el año, así que una sola respuesta para el país es exacta aquí y no una simplificación.',
    worst: ({ months, reason }) => 'Los meses que conviene evitar son ' + months + ', y lo que lo decide es ' + reason + '.',
    numbers: ({ month, temp, rain, lowCity, low, highCity, high }) => 'Las cifras detrás: ' + month + ' promedia ' + temp + ' grados en las ciudades, de ' + lowCity + ' con ' + low + ' a ' + highCity + ' con ' + high + ', y deja unos ' + rain + ' mm de lluvia.',
    numbersOneCity: ({ month, city, temp, rain }) => 'Las cifras detrás: ' + month + ' promedia ' + temp + ' grados en ' + city + ' y deja unos ' + rain + ' mm de lluvia.',
    reasons: { cold: 'el frío', hot: 'el calor', rain: 'la lluvia', humidity: 'la humedad', 'nothing much': 'nada en particular' },
    manyCities: ({ n }) => 'las ' + n + ' del país que hay en nuestros datos, y cada una cuenta lo mismo',
    method: ({ period, cityList }) => 'Cada mes se puntúa por su temperatura media, su precipitación y su humedad, a partir de las normales de veinte años que publica el proveedor para ' + period + '. Las ciudades son ' + cityList + '. Los umbrales de confort y las penalizaciones son fijos y están publicados, de modo que quien no esté de acuerdo con el orden puede ver en qué punto concreto discrepa.',
    notTypicalDay: 'La fuente publica una media mensual y, por separado, el valor más alto y el más bajo registrados en veinte años. Esos extremos no son una tarde ni una noche típicas, y aquí no se presentan como tales. Esta página no dice cuál suele ser la máxima diurna, porque la fuente no permite decirlo.',
    caution: 'Las normales no son una predicción. Describen el promedio de veinte años, y un año concreto puede alejarse bastante. Además describen una celda de modelo de unos cincuenta kilómetros y no una estación meteorológica, por lo que una ciudad costera y el mar que tiene delante comparten la misma cifra.',
    table: { best: 'Mejores meses', month: 'Mes', score: 'Puntuación', temp: 'Temperatura media', rain: 'Precipitación', spread: 'Diferencia entre ciudades' },
    faq: ({ to, months, period, cities, worst }) => [
      { q: '¿Cuál es la mejor época para viajar ' + to + '?', a: months + ', según las normales de ' + period + ' promediadas sobre ' + cities + ' ciudades. El detalle mensual está en esta página, así que el orden se puede comprobar.' },
      { q: '¿Qué mes conviene evitar?', a: worst + ' es el peor sobre las mismas ciudades. Es un promedio: en un país cuyas ciudades difieren, sigue habiendo sitios agradables en ese mes.' },
      { q: '¿Esto es una predicción?', a: 'No. Son normales de veinte años para ' + period + '. Dicen cómo ha sido un mes habitualmente, no cómo será, y un año concreto puede diferir mucho.' },
    ],
  },
  toolTables: {
    rentCaption: 'Lo que unos ingresos mensuales dejan para el alquiler',
    rentIncome: 'Ingresos mensuales',
    rentAt30: 'Al 30 por ciento',
    rentAt35: 'Al 35 por ciento',
    exampleRent: ({ income, at30, at35 }) => 'Con ' + income + ' al mes, en la moneda en la que te paguen, la regla del treinta por ciento deja ' + at30 + ' para el alquiler y el techo del treinta y cinco deja ' + at35 + '. Las dos son la misma proporción en cualquier país, y por eso no se nombra ninguna moneda.',
    stayCaption: ({ city }) => 'Los barrios de ' + city + ', por distancia al centro',
    exampleStay: ({ city, count, central, km }) => city + ' está aquí como ' + count + ' barrios, ' + central + ' de ellos a menos de ' + km + ' km del centro, y la herramienta los ordena por esa distancia o por la distancia al que señales como referencia.',
  },
  areas: {
    h1: ({ city }) => 'Barrios de ' + city,
    title: ({ city }) => 'Barrios de ' + city + ': dónde está cada uno y a qué distancia del centro',
    description: ({ city, count, central, km, top }) => 'Los ' + count + ' barrios de ' + city + ' por distancia al centro: ' + top + '. ' + central + ' quedan a menos de ' + km + ' km. Con orientación y habitantes.',
    answer: ({ city, count, central, km, nearest, nearestKm, span, farthest }) => 'Esta página nombra ' + count + ' barrios de ' + city + ', y ' + central + ' de ellos quedan a menos de ' + km + ' km del centro. El más cercano es ' + nearest + ', a ' + nearestKm + ' km. El más lejano es ' + farthest + ', a ' + span + ' km.',
    centralList: ({ names, km }) => 'A menos de ' + km + ' km del centro, como mucho una hora a pie más o menos: ' + names + '.',
    outerList: ({ names, from, to }) => 'Más lejos, ' + (from === to ? 'a unos ' + from : 'entre ' + from + ' y ' + to) + ' km del centro: ' + names + '.',
    biggest: ({ name, people }) => 'El más poblado es ' + name + ', con unos ' + people + ' habitantes.',
    leaning: ({ compass, n, count }) => n + ' de los ' + count + ' lugares quedan al ' + compass + ' del centro.',
    compass: { north: 'norte', 'north east': 'noreste', east: 'este', 'south east': 'sureste', south: 'sur', 'south west': 'suroeste', west: 'oeste', 'north west': 'noroeste' },
    method: ({ city, count, maxKm }) => 'Cada lugar figura en GeoNames por debajo del nivel de la ciudad, está a menos de ' + maxKm + ' km del centro y pertenece a ' + city + ' según su código administrativo. ' + count + ' lugares cumplen esas condiciones; los municipios vecinos quedan fuera. El centro es el punto que GeoNames da para la ciudad y las distancias son en línea recta.',
    caution: 'Esta página dice dónde están los barrios, no cuál es mejor. La cobertura por debajo del nivel de la ciudad varía de un país a otro, así que pueden faltar barrios. Sobre alquiler, ruido y seguridad este programa todavía no tiene ninguna medición, y aquí no se insinúa ninguna.',
    table: { district: 'Barrio', distance: 'Distancia al centro', direction: 'Orientación', population: 'Habitantes', unknown: 'sin dato' },
    facts: { districts: 'Barrios nombrados', central: 'Cerca del centro', span: 'El más alejado', largest: 'El más poblado' },
    faq: ({ city, count, central, km, nearest, nearestKm, none }) => [
      { q: '¿Qué barrio de ' + city + ' es el más céntrico?', a: nearest + ', a ' + nearestKm + ' km del punto central, es el más cercano de los ' + count + ' barrios nombrados aquí' + (none ? '; la fuente no recoge ninguno más próximo.' : '.') + ' ' + central + ' quedan a menos de ' + km + ' km. Todas las distancias están en la tabla.' },
      { q: '¿Dice esta página en qué barrio alojarse?', a: 'No. Dice dónde está cada uno y qué tamaño tiene. Lo que decidiría cuál es mejor es el alquiler, el ruido y la seguridad, y este programa todavía no tiene una fuente medida para ninguno de los tres.' },
      { q: '¿Son estos todos los barrios de ' + city + '?', a: 'No necesariamente. Los lugares vienen de un repertorio mundial cuya cobertura por debajo del nivel de la ciudad cambia según el país. Aquí se nombra lo que tiene una fuente detrás.' },
    ],
  },
  rent: {
    h1: ({ c, year }) => 'Subida del alquiler en ' + c + ' en ' + year,
    title: ({ c, year }) => 'Subida del alquiler en ' + c + ', ' + year + ': el índice publicado y su puesto',
    description: ({ c, change, above, year }) => 'Los alquileres pagados en ' + c + ' subieron un ' + change + ' por ciento en el año hasta ' + year + ' y están un ' + above + ' por ciento sobre 2015, con los treinta y seis países al lado.',
    answer: ({ c, change, above, year }) => 'Los alquileres pagados en ' + c + ' subieron un ' + change + ' por ciento en el año hasta ' + year + '. En el mismo índice están ahora un ' + above + ' por ciento por encima de donde estaban en 2015, que es la base de la serie.',
    rank: ({ c, rank, of, faster, slower }) => 'Eso deja a ' + c + ' en el puesto ' + rank + ' de los ' + of + ' países que cubre la serie, contando desde la subida más fuerte. ' + faster + ' subió más y ' + slower + ' menos.',
    extremes: ({ fastest, fastestPct, slowest, slowestPct, median, medianPct }) => 'La subida más fuerte es la de ' + fastest + ', un ' + fastestPct + ' por ciento, que es una cifra de inflación general y no de vivienda y se lee como el caso extremo que es. La más baja es ' + slowest + ' con un ' + slowestPct + ', y el país intermedio es ' + median + ' con un ' + medianPct + '.',
    method: ({ c, year }) => 'Las cifras son el índice de precios de consumo armonizado para alquileres efectivos, publicado para ' + c + ' con 2015 como 100 y leído en ' + year + '. Mide los alquileres que los hogares pagan de verdad, contratos en vigor incluidos, y es la misma definición en todos los países de la tabla.',
    caution: 'Esto es un movimiento y no un precio. Eurostat no publica ningún nivel de alquiler en euros para estos países, y el índice de precios de vivienda que existe en su lugar junta alquiler, agua y energía sin poder separarse, así que aquí nada dice lo que cuesta un piso. Aquí tampoco hay nada por debajo del país: una cifra nacional dice poco de una ciudad, y los alquileres anunciados en un portal son precios pedidos y no pagados.',
    table: { country: 'País', change: 'Variación en el año', index: 'Índice, 2015 = 100', year: 'Año' },
    facts: { change: 'Variación en el año', above: 'Por encima del nivel de 2015', rank: 'Puesto, de mayor a menor', source: 'Serie' },
    faq: ({ c, change, above, rank, of, year }) => [
      { q: '¿Cuánto ha subido el alquiler en ' + c + '?', a: 'Un ' + change + ' por ciento en el año hasta ' + year + ', en el índice armonizado de alquileres. Desde 2015 la subida acumulada es de un ' + above + ' por ciento.' },
      { q: '¿Es mucho?', a: 'Es el puesto ' + rank + ' de ' + of + ' países contando desde la subida más fuerte, y la tabla lo responde mejor que la cifra sola. La mitad de los países se movió más que el intermedio y la otra mitad menos.' },
      { q: '¿Cuánto cuesta el alquiler allí?', a: 'Esta página no lo puede decir. La serie publicada es un índice de cómo se han movido los alquileres, no un nivel en euros, y para estos países no existe un nivel comparable. Un número inventado para tapar ese hueco sería lo único que valdría menos que el hueco.' },
    ],
  },
  sport: {
    activity: { running: 'Correr', cycling: 'Ciclismo', hiking: 'Senderismo', swimming: 'Natación' },
    h1: ({ activity, city }) => activity + ' en ' + city,
    title: ({ activity, city }) => activity + ' en ' + city + ': los meses en que el tiempo lo permite',
    description: ({ activity, city, good, low, high }) => activity + ' en ' + city + ', mes a mes: ' + good + ' de los doce caen en la banda de ' + low + ' a ' + high + ' grados que usa esta página, con la temperatura media, la lluvia y el viento detrás de cada uno.',
    answer: ({ activity, city, good, low, high, season }) => 'De los doce meses medidos durante veinte años en ' + city + ', ' + good + ' caen dentro de la banda de ' + low + ' a ' + high + ' grados que aquí se usa. La racha más larga es ' + season + '.',
    noneAnswer: ({ activity, city, low, high, hottest, hottestC }) => 'Ningún mes en ' + city + ' cae dentro de la banda de ' + low + ' a ' + high + ' grados que usa esta página. La media llega a ' + hottestC + ' grados en ' + hottest + ', y ese es el problema y no la lluvia.',
    why: {
      running: ({ hardAbove }) => 'La banda está baja porque correr genera su propio calor: por encima de ' + hardAbove + ' grados de media una hora fácil se vuelve dura incluso con aire seco, y el mismo mes es agradable para andar.',
      cycling: ({ hardAbove, windAbove }) => 'La banda está más alta que a pie porque el aire en movimiento refresca, y el viento es lo único que cuesta más en bicicleta: por encima de ' + windAbove + ' metros por segundo de media se pedalea contra él la mitad del tiempo. El calor pasa a ser el problema a partir de ' + hardAbove + ' grados.',
      hiking: ({ hardAbove }) => 'La banda es ancha porque andar genera poco calor y un día largo fuera consiste sobre todo en no quedar atrapado en lo peor. Pasados ' + hardAbove + ' grados, la sombra y el agua que se lleva encima dejan de ser opcionales.',
      swimming: ({ low }) => 'La banda es solo del aire: por debajo de ' + low + ' grados de media mensual lo desagradable es salir del agua. Lo que de verdad decidiría es la temperatura del agua, y esta fuente no la tiene.',
    },
    hottest: ({ month, c }) => 'El mes más cálido es ' + month + ', con una media de ' + c + ' grados.',
    coldest: ({ month, c }) => 'El más frío es ' + month + ', con ' + c + '.',
    wettest: ({ month, mm, driest, driestMm }) => 'La lluvia es más fuerte en ' + month + ', unos ' + mm + ' mm en el mes, y más floja en ' + driest + ' con ' + driestMm + ' mm.',
    windiest: ({ month, ms }) => 'El mes de más viento es ' + month + ', con una media de ' + ms + ' metros por segundo.',
    windyMonths: ({ names, above }) => 'Por encima de ' + above + ' metros por segundo, que es donde el viento de cara decide la ruta: ' + names + '.',
    method: ({ city, period, low, high }) => 'Las cifras son medias mensuales de ' + city + ' a lo largo de ' + period + ', leídas en una celda de reanálisis por satélite. La banda de ' + low + ' a ' + high + ' grados es una convención declarada y no una medida, y es el único juicio de esta página.',
    caution: 'Esta página dice cuándo, no dónde. No nombra ninguna ruta, sendero, piscina, gimnasio ni club, porque el conjunto de datos que los contiene no está construido aquí. Tampoco hay temperatura del agua, desnivel ni firme en esta fuente, así que un mes agradable es del aire y de nada más.',
    table: { month: 'Mes', temp: 'Temperatura media', rain: 'Lluvia', wind: 'Viento', fit: 'En la banda', yes: 'sí', no: 'no' },
    facts: { good: 'Meses en la banda', season: 'Racha más larga', hottest: 'Mes más cálido', band: 'Banda usada' },
    faq: ({ activity, city, good, season, low, high }) => [
      { q: '¿Cuál es la mejor época para ' + activity.toLowerCase() + ' en ' + city + '?', a: good > 0 ? 'La racha agradable más larga es ' + season + ', sobre la banda de ' + low + ' a ' + high + ' grados que aquí se declara. La tabla da cada mes, así que se puede leer otra banda distinta.' : 'Ningún mes cae en la banda usada aquí. La tabla da cada mes para que el menos malo se elija a propósito.' },
      { q: '¿Aparecen rutas?', a: 'No. Dice qué meses son agradables y nada sobre el sitio. Rutas, senderos y piscinas necesitan un conjunto de datos que este programa no ha podido construir, y una lista inventada sería peor que ninguna.' },
      { q: '¿De dónde salen las temperaturas?', a: 'De normales climáticas mensuales publicadas por NASA POWER, promediadas a lo largo de veinte años y leídas en una celda para la ciudad. Son medias de todo el día y todo el mes, no máximas de la tarde.' },
    ],
  },
  holidays: {
    h1: ({ c, year }) => c + ': días festivos ' + year,
    title: ({ c, year }) => c + ': días festivos ' + year + ', y dónde se aplica cada uno',
    description: ({ c, year, n, everywhere }) => 'Los ' + n + ' días festivos de ' + c + ' en ' + year + ', ' + (everywhere === n ? 'todos' : everywhere + ' de ellos') + ' en todo el país, cada uno con su fecha, el día de la semana en que cae y su ámbito.',
    answer: ({ c, year, everywhere, regional }) => c + ' tiene ' + everywhere + ' días festivos en todo el país en ' + year + ' y otros ' + regional + ' que solo valen en determinadas regiones. La diferencia importa: para la mayor parte del país los segundos son días laborables.',
    onlyEverywhere: ({ c, year, everywhere }) => c + ' tiene ' + everywhere + ' días festivos en ' + year + ' y todos valen en el país entero, sin días regionales añadidos.',
    weekend: ({ year, lost, everywhere, names }) => 'De esos ' + everywhere + ', ' + lost + ' caen en sábado o domingo en ' + year + ': ' + names + '. Que se compense con otro día libre depende de la ley del país y del contrato.',
    weekendOne: ({ year, everywhere, names }) => 'De esos ' + everywhere + ', uno cae en fin de semana en ' + year + ', ' + names + '. Que se compense con otro día libre depende de la ley del país y del contrato.',
    noWeekend: ({ year }) => 'Ninguno cae en fin de semana en ' + year + ', que es lo mejor que puede dar este calendario.',
    longWeekend: ({ n, names }) => n + ' caen en lunes o viernes y dan un puente sin gastar un día de vacaciones: ' + names + '.',
    longWeekendOne: ({ names }) => 'Uno cae en lunes o viernes y da un puente sin gastar un día de vacaciones: ' + names + '.',
    noLongWeekend: () => 'Ninguno cae en lunes o viernes, así que ninguno hace puente por sí solo.',
    regionalList: ({ n, regions, names }) => 'Los ' + n + ' días regionales se reparten entre ' + regions + ' regiones e incluyen ' + names + '. Que alguno se aplique depende del punto del país en que se esté, no de la empresa para la que se trabaje.',
    busiest: ({ month, n }) => 'En ' + month + ' caen ' + n + ' de ellos, más que en ningún otro mes del año.',
    nextYear: ({ year }) => 'La misma fuente ya recoge ' + year + ', de modo que las fechas del año que viene están fijadas y no estimadas.',
    methodOfficial: ({ authority }) => 'Las fechas se han leído en el texto oficial: ' + authority + '. Los nombres van en este idioma cuando existen, y en inglés cuando no.',
    officialDay: ({ authority }) => 'En esta página se ha añadido, a partir del texto oficial, un día que la recopilación todavía no recoge: ' + authority + '.',
    method: ({ c }) => 'Las fechas proceden de una recopilación con licencia abierta de publicaciones oficiales nacionales. Un día se cuenta solo si es festivo: un día que la empresa puede conceder no lo es. Los nombres van en este idioma cuando la fuente los trae, y en inglés cuando no. Si un día vale en todas partes se lee de si la fuente le asigna alguna región, y no del parlamento que lo aprobó, porque en ' + c + ' como en varios países reunidos aquí las dos respuestas no coinciden.',
    caution: 'Un día festivo no significa que todo esté cerrado, y no es lo mismo que un día libre en todos los contratos. Las fechas a más de uno o dos años vista todavía pueden moverse, porque algunas se fijan cada año por decreto.',
    table: { date: 'Fecha', day: 'Día', name: 'Festivo', where: 'Dónde se aplica', everywhere: 'todo el país' },
    days: { monday: 'lunes', tuesday: 'martes', wednesday: 'miércoles', thursday: 'jueves', friday: 'viernes', saturday: 'sábado', sunday: 'domingo' },
    months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    facts: { everywhere: 'En todo el país', regional: 'Solo regionales', weekend: 'En fin de semana', longWeekend: 'Hacen puente' },
    regionH1: ({ r, year }) => r + ': días festivos ' + year,
    regionTitle: ({ r, year }) => r + ': días festivos ' + year + ', y cuántos además de los nacionales',
    regionDescription: ({ r, year, applies, extra }) => 'Los ' + applies + ' días festivos que valen en ' + r + ' en ' + year + ', ' + (extra ? extra + ' de ellos además de los nacionales' : 'los mismos que en todo el país') + ', cada uno con su fecha y el día en que cae.',
    regionAnswer: ({ r, year, applies, countryDays, extra, names }) => extra
      ? r + ' tiene ' + applies + ' días festivos en ' + year + ', o sea ' + extra + ' más que los ' + countryDays + ' que valen en todo el país. Los de más son ' + names + '.'
      : r + ' tiene los mismos ' + applies + ' días festivos que el resto del país en ' + year + ', sin ninguno propio añadido.',
    regionRank: ({ r, rank, of, most, mostDays, fewest, fewestDays }) => 'De las ' + of + ' regiones, ' + r + ' ocupa el puesto ' + rank + '. ' + most + ' tiene la más larga con ' + mostDays + ' y ' + fewest + ' la más corta con ' + fewestDays + '.',
    regionSameAs: ({ names }) => 'Exactamente la misma lista vale en ' + names + ', así que mudarse entre ellas no cambia nada del calendario.',
    regionUnique: ({ r }) => 'Ninguna otra región del país tiene exactamente esta lista, de modo que ' + r + ' es la única con esta combinación.',
    regionStretch: ({ days, from, to }) => 'El tramo más largo sin ninguno dura ' + days + ' días, del festivo ' + from + ' al siguiente ' + to + '. Esa es la parte del año en la que conviene pedir vacaciones en vez de esperar un día libre.',
    regionEmptyMonths: ({ n, names, nForm }) => (n === 1 ? 'Un mes no tiene ninguno: ' + names + '.' : n + ' meses no tienen ninguno: ' + names + '.'),
    regionInsideOne: () => 'Otro día vale solo en una localidad de la región y no en toda ella, así que aquí no se cuenta.',
    regionInside: ({ n }) => 'Otros ' + n + ' días valen solo en localidades concretas de la región y no en toda ella, así que aquí no se cuentan.',
    regionFaq: ({ r, year, applies, extra }) => [
      { q: '¿Cuántos días festivos tiene ' + r + ' en ' + year + '?', a: applies + ' en total' + (extra ? ', o sea ' + extra + ' más que los nacionales' : ', los mismos que en todo el país') + '. La lista con fechas está en esta página.' },
      { q: '¿Por qué no coincide con la lista nacional?', a: 'Porque no todos los días se fijan a nivel nacional. Parte los fija la región, y cuáles valen depende de dónde se esté, no de para quién se trabaje.' },
    ],
    faq: ({ c, year, everywhere, regional }) => [
      { q: '¿Cuántos días festivos tiene ' + c + ' en ' + year + '?', a: everywhere + ' valen en todo el país' + (regional ? ', y otros ' + regional + ' solo en determinadas regiones' : '') + '. La lista con fechas está en esta página, así que la cuenta se puede comprobar.' },
      { q: '¿Cierran las tiendas todos esos días?', a: 'Esa es otra pregunta y esta página no la responde. Los horarios en festivo se deciden por comunidad y por sector, y aquí no hay ninguna fuente medida para eso.' },
      { q: '¿Pueden cambiar estas fechas?', a: 'Las fijas no. Las móviles dependen de la Pascua y son tan seguras como el calendario, y unas pocas se fijan cada año por decreto. Por eso esta página dice de qué año habla.' },
    ],
  },

  // El clima de una ciudad, mes a mes. La fuente publica una media mensual y,
  // por separado, los extremos de veinte años, así que esta página da medias
  // mensuales y nunca una máxima típica de la tarde.
  cityWeather: {
    h1: ({ city }) => 'Clima en ' + city + ', mes a mes',
    title: ({ city }) => 'Clima en ' + city + ' mes a mes: medias de veinte años',
    description: ({ city, warm, warmT, cool, coolT }) => city + ' a lo largo del año: ' + warm + ' promedia ' + warmT + ' grados, ' + cool + ' ' + coolT + '. Medias de veinte años, los doce meses y su precipitación.',
    answer: ({ city, period, warm, warmT, cool, coolT, swing }) => 'Según las normales de ' + period + ', el mes más cálido en ' + city + ' es ' + warm + ' con ' + warmT + ' grados y el más frío ' + cool + ' con ' + coolT + ', una diferencia de ' + swing + ' grados a lo largo del año. Son medias mensuales de la celda del modelo que contiene la ciudad, no lecturas de una estación situada en ella.',
    rain: ({ city, wet, wetMm, dry, dryMm, year }) => 'Llueve más en ' + wet + ', unos ' + wetMm + ' mm, y menos en ' + dry + ', alrededor de ' + dryMm + ' mm. En un año completo la celda sobre ' + city + ' recoge cerca de ' + year + ' mm.',
    mild: ({ months, lo, hi }) => 'Los meses cuya media queda entre ' + lo + ' y ' + hi + ' grados son ' + months + '. Ese rango es la definición de templado que usa esta página, escrita aquí para que se pueda discutir en lugar de adivinarla.',
    mildNone: ({ city, lo, hi }) => 'Ningún mes en ' + city + ' promedia entre ' + lo + ' y ' + hi + ' grados, de modo que el año nunca pasa por lo que esta página llama templado.',
    humid: ({ city, rhMonth, rh, windMonth, wind }) => 'La humedad alcanza su máximo en ' + rhMonth + ' con ' + rh + ' por ciento, y el mes más ventoso es ' + windMonth + ' con ' + wind + ' metros por segundo. Ambas son medias mensuales de la misma serie de veinte años que las temperaturas.',
    method: ({ city, period, lat, lon }) => 'Todas las cifras salen de una única celda de NASA POWER, en ' + lat + ', ' + lon + ', que cubre ' + city + ', sobre la climatología de ' + period + '. Una celda, un periodo y un proveedor para cada mes, que es lo que hace comparables las doce filas entre sí.',
    season: ({ months, share }) => 'La lluvia no se reparte por igual: el ' + share + ' por ciento del total anual cae en ' + months + '.',
    freeze: ({ n, months }) => (n === 1 ? 'Un mes promedia por debajo de cero: ' : n + ' meses promedian por debajo de cero: ') + months + '.',
    heat: ({ n, months }) => (n === 1 ? 'Un mes promedia 28 grados o más: ' : n + ' meses promedian 28 grados o más: ') + months + '.',
    table: { month: 'Mes', temp: 'Temperatura media', rain: 'Precipitación', humidity: 'Humedad' },
    facts: { warmest: 'Mes más cálido', coldest: 'Mes más frío', wettest: 'Mes más lluvioso', driest: 'Mes más seco' },
    faq: ({ city, warm, cool, wet, period }) => [
      { q: '¿Cuál es el mes más cálido en ' + city + '?', a: warm + ', según las medias mensuales de ' + period + '.' },
      { q: '¿Cuál es el mes más frío en ' + city + '?', a: cool + ', en la misma serie de veinte años.' },
      { q: '¿Cuándo llueve más en ' + city + '?', a: wet + ' tiene el total mensual más alto de las normales de ' + period + '.' },
    ],
  },
};

export default PACK;
