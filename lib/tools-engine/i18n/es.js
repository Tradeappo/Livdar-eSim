// Spanish versions of the engine tools with measured Spanish demand (ES, MX).

export const assumptions = {
  'The start date is counted, the end date is not (the usual "days until").': 'Se cuenta la fecha de inicio y no la de fin (el habitual «días hasta»).',
  'Both the start and the end date are counted.': 'Se cuentan la fecha de inicio y la de fin.',
  'Straight-line distance, not road distance or travel time.': 'Distancia en línea recta, no distancia por carretera ni tiempo de viaje.',
  'Airports with scheduled service and an IATA code (OurAirports, large and medium).': 'Aeropuertos con vuelos regulares y código IATA (OurAirports, grandes y medianos).',
};
export const patterns = [];

export const tools = {
  'days-between-dates-calculator': {
    slug: 'calculadora-dias-entre-fechas', name: 'Calculadora de días entre fechas', line: 'Cuenta días, semanas y meses',
    title: 'Calculadora de días entre fechas: cuenta días y semanas | LIVDAR',
    description: 'Calcula los días entre dos fechas, con o sin el último día, y ve el mismo periodo en semanas y en meses y días.',
    h1: 'Calculadora de días entre fechas', intro: 'Elige dos fechas para contar los días entre ellas.',
    labels: { start: 'Fecha de inicio', end: 'Fecha de fin', inclusive: 'Contar también la fecha de fin' },
    out: { days: 'Días', 'weeks,weekRemainder': 'Semanas y días', 'months,monthRemainderDays': 'Meses y días' },
    answer: 'Los días entre dos fechas son la fecha de fin menos la de inicio. Si cuentas el primer y el último día, como en un viaje o una estancia, se suma uno.',
    method: ['Las fechas se cuentan en el calendario, así que el horario de verano y las zonas horarias no cambian el resultado.', 'Los meses se cuentan hacia delante desde la fecha de inicio; un inicio el día 31 pasa al último día de los meses más cortos.'],
    limits: ['Se usa el calendario gregoriano para todas las fechas.'],
    examples: { year: 'Del 1 de enero al 31 de diciembre de 2027, ambos incluidos' },
  },
  'nearest-airport-finder': {
    slug: 'aeropuerto-mas-cercano', name: 'Aeropuerto más cercano', line: 'Los aeropuertos más cercanos a un lugar',
    title: 'Aeropuerto más cercano: aeropuertos cerca de cualquier ciudad | LIVDAR',
    description: 'Encuentra los aeropuertos más cercanos a cualquier ciudad o a donde estás, con la distancia en línea recta a cada uno. 3.244 aeropuertos con vuelos regulares.',
    h1: 'Buscador del aeropuerto más cercano', intro: 'Escribe una ciudad, o usa tu ubicación, para ver los aeropuertos más cercanos.',
    labels: { place: 'Cerca de', k: 'Cuántos aeropuertos' }, placeholders: { place: 'Ciudad, aeropuerto o tu ubicación' },
    cols: { iata: 'Código', name: 'Aeropuerto', country: 'País', km: 'Distancia' },
    answer: 'El aeropuerto más cercano es el de menor distancia en línea recta. No siempre es el mejor para volar: los accesos por carretera y tren, las rutas y el precio cuentan tanto como la distancia.',
    method: ['Se revisan todos los aeropuertos de la lista, no solo los del mismo país, así que el resultado es correcto cerca de las fronteras.', 'Las distancias son de círculo máximo desde el lugar elegido hasta las coordenadas de cada aeropuerto, sobre una esfera de 6371,0088 km de radio.', 'La lista es el conjunto de datos de OurAirports filtrado a aeropuertos con vuelos regulares, código IATA y tamaño grande o mediano: 3.244 aeropuertos.'],
    limits: ['Distancia en línea recta, no distancia por carretera ni tiempo de viaje.', 'Un aeropuerto con vuelos regulares puede no tener vuelo a tu destino; consúltalo con la aerolínea.', 'No se incluyen aeródromos pequeños, helipuertos ni bases militares.', 'Tu ubicación, si la compartes, se usa solo en este navegador y no se envía a ningún sitio.'],
    examples: { barcelona: 'Aeropuertos más cercanos a Barcelona' },
  },
};
