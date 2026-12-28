// Hand-written copy for the pilot cities. Every number comes in through the helpers,
// so a sentence cannot disagree with the table: T(m) mean temperature of month m
// (1-12), R(m) its rainfall, SUM([..]) rainfall over months, SHARE([..]) its share of
// the year, YEAR annual rainfall, D(m) hours of daylight on the 15th.
// Portuguese is Brazilian: all three cities are in Brazil.

export const COPY = {
  hyderabad: ({ T, R, SUM, SHARE, YEAR, D }) => ({
    title: 'Hyderabad weather by month: temperature and rainfall',
    description: `Hyderabad averages ${T(5)} °C in May and ${T(12)} °C in December. Monsoon rain runs June to October. Measured station averages, month by month.`,
    lead: `May is the hottest month in Hyderabad, averaging ${T(5)} °C day and night together. December is the coldest at ${T(12)} °C, with January almost level at ${T(1)} °C. Rain is a five-month affair: June to October brings ${SHARE([6, 7, 8, 9, 10])}% of the ${YEAR} mm that falls in a year.`,
    sections: [
      { heading: 'Hot season, then the monsoon', paragraphs: [
        `The city sits more than 500 metres up on the Deccan plateau, far from the sea, so heat builds quickly once winter ends: ${T(2)} °C in February becomes ${T(4)} °C by April. Those are averages over the full 24 hours. Afternoons in April and May are far hotter than the figure suggests.`,
        `The break comes with the south-west monsoon. June is still warm at ${T(6)} °C, but by August the average is down to ${T(8)} °C and the month collects ${R(8)} mm, the most of the year. October stays wet, with ${R(10)} mm, because the retreating monsoon passes over as well.`] },
      { heading: 'When to visit', paragraphs: [
        `November to February is the comfortable stretch: ${T(11)}, ${T(12)}, ${T(1)} and ${T(2)} °C, with only ${SUM([11, 12, 1, 2])} mm of rain across all four months. Golconda Fort and Charminar are outdoor sights, so this matters. Pack a light layer for early mornings in December and January.`,
        `If you can only come in the monsoon, September is a fair compromise: greener, ${T(9)} °C, and drier than August.`] },
    ],
    faq: [
      { q: 'Which is the coldest month in Hyderabad?', a: `December, at ${T(12)} °C on average. January is ${T(1)} °C, so the two feel much the same.` },
      { q: 'What is the temperature in Hyderabad in January?', a: `${T(1)} °C on average across day and night, with ${R(1)} mm of rain in the whole month.` },
      { q: 'Does this page show the temperature right now?', a: 'No. These are 1991 to 2020 averages, useful for choosing dates. For today, check a live forecast from the India Meteorological Department.' },
    ],
  }),
  pune: ({ T, R, SUM, SHARE, YEAR }) => ({
    title: 'Pune weather by month: temperature and rainfall',
    description: `Pune averages ${T(5)} °C in May and ${T(1)} °C in January, with ${YEAR} mm of rain a year, mostly June to October. Measured station averages.`,
    lead: `Pune has two cool months that are hard to separate: January averages ${T(1)} °C and December ${T(12)} °C. May is the hottest at ${T(5)} °C. The station in the city records ${YEAR} mm of rain a year.`,
    sections: [
      { heading: 'Why Pune is drier than the hills beside it', paragraphs: [
        `Pune lies just east of the Western Ghats. The monsoon arrives from the Arabian Sea, drops most of its water on the mountains and reaches the city much lighter. Places such as Lonavala, a short train ride away, get several times more. A rainfall figure for "the Pune area" that averages in the hills will therefore look far too high for the city itself.`,
        `Within the city the monsoon is steady rather than extreme: ${R(6)} mm in June, ${R(7)} mm in July, ${R(8)} mm in August and ${R(9)} mm in September. It also takes the heat away, from ${T(5)} °C in May to ${T(8)} °C in August.`] },
      { heading: 'Picking a month', paragraphs: [
        `For walking around Shaniwar Wada or climbing to Sinhagad with a clear view, choose November to February, when the four months together bring ${SUM([11, 12, 1, 2])} mm. For green hills and waterfalls, choose July or August and accept the rain.`,
        `April and May are the ones to avoid if heat bothers you, at ${T(4)} and ${T(5)} °C averaged over day and night.`] },
    ],
    faq: [
      { q: 'Which is the coldest month in Pune?', a: `January, at ${T(1)} °C. December is ${T(12)} °C, so either can be the colder one in a given year.` },
      { q: 'How much does it rain in Pune?', a: `About ${YEAR} mm a year at the city station, ${SHARE([6, 7, 8, 9, 10])}% of it from June to October.` },
      { q: 'When does the monsoon reach Pune?', a: `Usually during June. The average jumps from ${R(5)} mm in May to ${R(6)} mm in June.` },
    ],
  }),
  singapore: ({ T, R, YEAR, SUM, D }) => ({
    title: 'Singapore weather by month: rain, heat and best time',
    description: `Singapore stays between ${T(1)} and ${T(5)} °C all year. December is the wettest month at ${R(12)} mm, February the driest at ${R(2)} mm.`,
    lead: `Temperature will not help you choose a month in Singapore: the coolest average ${T(1)} °C and the warmest ${T(5)} °C. Rain will. December brings ${R(12)} mm, February ${R(2)} mm.`,
    sections: [
      { heading: 'Rain is what changes', paragraphs: [
        `The north-east monsoon is behind the wet end of the year. November has ${R(11)} mm, December ${R(12)} mm and January ${R(1)} mm, and grey spells can last a day or more. Then the same monsoon turns drier, which is why February has less than half of January's rain.`,
        `From March to October every month lands between ${R(9)} and ${R(10)} mm. In those months rain tends to come as a short, heavy thunderstorm, and the rest of the day stays usable. No month is dry, and the year adds up to ${YEAR} mm.`] },
      { heading: 'What that means for a trip', paragraphs: [
        `February is the easiest month for the Botanic Gardens, the Southern Ridges or anything else outdoors. In November and December keep a museum or a food centre in reserve for each day.`,
        `Being almost on the equator, Singapore gets about ${D(6)} hours of daylight in every month. Light clothes and a compact umbrella cover the whole year. Indoor air conditioning is strong, so carry a thin layer.`] },
    ],
    faq: [
      { q: 'What is the weather like in Singapore in January?', a: `${T(1)} °C on average with ${R(1)} mm of rain. The first weeks can still be very wet, and it usually dries out towards February.` },
      { q: 'What is the hottest month in Singapore?', a: `May, at ${T(5)} °C, but June is ${T(6)} °C and nobody notices the difference.` },
      { q: 'What is the driest month in Singapore?', a: `February, with ${R(2)} mm. Its average temperature is ${T(2)} °C.` },
    ],
  }),
  'santiago-de-chile': ({ T, R, SHARE, YEAR, SUM, D }) => ({
    title: 'Clima en Santiago de Chile mes a mes: temperatura y lluvia',
    description: `En Santiago, enero promedia ${T(1)} °C y julio ${T(7)} °C. Llueven ${YEAR} mm al año, casi todo de mayo a agosto. Medias medidas en estación.`,
    lead: `Santiago tiene las estaciones al revés que el hemisferio norte: enero es el mes más cálido, con ${T(1)} °C de media, y julio el más frío, con ${T(7)} °C. Entre mayo y agosto cae el ${SHARE([5, 6, 7, 8])} % de los ${YEAR} mm de lluvia del año.`,
    sections: [
      { heading: 'Verano seco, invierno gris', paragraphs: [
        `Es un clima mediterráneo de manual. De diciembre a febrero apenas llueve: ${SUM([12, 1, 2])} mm en los tres meses juntos. Las tardes son calurosas, pero la noche refresca mucho, y por eso la media de enero no pasa de ${T(1)} °C.`,
        `Junio es el mes más lluvioso, con ${R(6)} mm. En invierno la cordillera de los Andes encierra el aire frío sobre la ciudad y son frecuentes los días de contaminación. Tras un frente de lluvia el aire se limpia y se ve la nieve en las montañas.`] },
      { heading: 'Qué mes elegir', paragraphs: [
        `Para pasear por la ciudad y visitar viñas, octubre, noviembre y marzo son los más agradables: ${T(10)}, ${T(11)} y ${T(3)} °C. Para esquiar en los centros cercanos, de finales de junio a septiembre.`,
        `La luz también cambia: ${D(12)} horas de sol sobre el horizonte en diciembre y ${D(6)} en junio. En invierno conviene empezar temprano.`] },
    ],
    faq: [
      { q: '¿Qué clima hace en Santiago de Chile en enero?', a: `Pleno verano: ${T(1)} °C de media entre día y noche y prácticamente sin lluvia (${R(1)} mm).` },
      { q: '¿Nieva en Santiago?', a: 'En la ciudad es raro. La nieve se queda en la cordillera, a poca distancia por carretera.' },
      { q: '¿Cuándo llueve más en Santiago?', a: `En junio, con ${R(6)} mm. Le siguen julio, con ${R(7)} mm, y mayo, con ${R(5)} mm.` },
    ],
  }),
  lima: ({ T, R, YEAR, D }) => ({
    title: 'Clima en Lima mes a mes: temperatura, garúa y lluvia',
    description: `Lima promedia ${T(2)} °C en febrero y ${T(8)} °C en agosto. Casi no llueve en todo el año, pero el invierno es gris y húmedo. Medias medidas.`,
    lead: `En Lima llueve unos ${YEAR} mm al año, es decir, casi nada. Aun así, medio año transcurre bajo un cielo gris. Febrero es el mes más cálido, con ${T(2)} °C de media, y agosto el más fresco, con ${T(8)} °C.`,
    sections: [
      { heading: 'Un desierto con niebla', paragraphs: [
        `La corriente de Humboldt enfría el mar frente a la costa. El aire que pasa por encima se carga de humedad sin llegar a formar lluvia, y entre junio y octubre cubre la ciudad una capa de nubes bajas. De ella cae la garúa, una llovizna tan fina que los pluviómetros apenas la registran.`,
        `Por eso los ${T(7)} °C de julio se sienten más fríos de lo que parecen: la humedad es alta y casi no asoma el sol. Muchas casas y alojamientos no tienen calefacción.`] },
      { heading: 'Verano: de diciembre a abril', paragraphs: [
        `El sol vuelve en diciembre (${T(12)} °C) y se queda hasta abril (${T(4)} °C). Es la temporada de playa y la mejor para ver el malecón de Miraflores despejado.`,
        `Si combinas Lima con Cusco, ten en cuenta que van al contrario: el verano soleado de la costa coincide con la época de lluvias en la sierra, y los meses secos de Cusco son los más grises de Lima.`,
        `En los años de El Niño el mar se calienta y estas medias dejan de servir como guía: el verano puede ser bastante más caluroso.`] },
    ],
    faq: [
      { q: '¿Cuánto llueve en Lima al año?', a: `Unos ${YEAR} mm en la estación del aeropuerto. Es una de las capitales más secas del mundo.` },
      { q: '¿Necesito paraguas en Lima?', a: 'No. Para la garúa basta una chaqueta ligera que resista la humedad.' },
      { q: '¿Cuál es el mes más frío en Lima?', a: `Agosto, con ${T(8)} °C de media, seguido de septiembre con ${T(9)} °C.` },
    ],
  }),
  cali: ({ T, R, YEAR, SUM }) => ({
    title: 'Clima en Cali mes a mes: temperatura y lluvias',
    description: `Cali se mantiene entre ${T(11)} y ${T(8)} °C todo el año, con dos épocas de lluvia: abril y mayo, y octubre y noviembre. Medias medidas.`,
    lead: `En Cali no hay invierno ni verano: la media va de ${T(11)} °C en noviembre a ${T(8)} °C en agosto. Lo que cambia es la lluvia, con dos temporadas húmedas y dos secas al año.`,
    sections: [
      { heading: 'Dos temporadas de lluvia', paragraphs: [
        `Abril es el mes más lluvioso, con ${R(4)} mm. Mayo sigue húmedo, con ${R(5)} mm, y luego llega la pausa: julio y agosto suman ${SUM([7, 8])} mm. La segunda temporada ocupa octubre y noviembre, con unos 100 mm cada mes.`,
        `Los aguaceros suelen ser cortos. La media de temperatura casi no se mueve por ellos, aunque una tarde de lluvia se siente fresca.`] },
      { heading: 'Un valle a mil metros de altura', paragraphs: [
        `La ciudad está en el valle del Cauca, a unos mil metros sobre el mar, entre dos cordilleras. Esa altura es la que evita el calor pegajoso de la costa. Por la tarde baja a menudo una brisa de los Farallones que refresca el oeste de la ciudad.`,
        `Los datos son del aeropuerto, en la parte plana y más seca del valle, donde caen ${YEAR} mm al año. El sur, pegado a la montaña, recibe bastante más.`,
        `Para la Feria de Cali, a finales de diciembre, calcula ${T(12)} °C de media y ${R(12)} mm en el mes: ropa ligera y algo para un chaparrón.`] },
    ],
    faq: [
      { q: '¿Qué temperatura hace en Cali?', a: `Unos 24 °C de media todo el año, contando día y noche. Las tardes son más calurosas y las madrugadas, frescas.` },
      { q: '¿Cuáles son los meses más secos en Cali?', a: `Julio (${R(7)} mm) y agosto (${R(8)} mm). Enero y febrero también son relativamente secos.` },
      { q: '¿Cuándo es el invierno en Cali?', a: 'En Colombia se llama invierno a la época de lluvias. En Cali son abril y mayo, y después octubre y noviembre.' },
    ],
  }),
  'mar-del-plata': ({ T, R, YEAR, SUM, D }) => ({
    title: 'Clima en Mar del Plata mes a mes: cuándo ir a la playa',
    description: `Mar del Plata promedia ${T(1)} °C en enero y ${T(7)} °C en julio, con lluvia repartida todo el año. Qué esperar mes a mes, con medias medidas.`,
    lead: `Enero es el mes más cálido en Mar del Plata, con ${T(1)} °C de media, y febrero viene detrás con ${T(2)} °C. En julio la media baja a ${T(7)} °C. No hay una estación seca: ningún mes baja de ${R(7)} mm.`,
    sections: [
      { heading: 'La temporada de playa', paragraphs: [
        `Va de mediados de diciembre a principios de marzo. Una media de ${T(1)} °C deja tardes agradables y noches en las que hace falta un abrigo liviano. El mar es frío comparado con el de Brasil y el viento es parte del paisaje: una carpa o un reparo cambian el día.`,
        `Marzo es buena opción si buscas menos gente. Todavía promedia ${T(3)} °C, casi como diciembre (${T(12)} °C).`] },
      { heading: 'Fuera de temporada', paragraphs: [
        `Abril suele ser el mes con más agua, ${R(4)} mm, y a partir de ahí la temperatura cae rápido: ${T(5)} °C en mayo y ${T(6)} °C en junio. En invierno se viene por la ciudad, los lobos marinos del puerto y la gastronomía, no por la costa.`,
        `La diferencia de luz pesa tanto como la temperatura: ${D(12)} horas de día en diciembre y ${D(6)} en junio.`] },
    ],
    faq: [
      { q: '¿Cuál es el mejor mes para ir a Mar del Plata?', a: `Enero y febrero para la playa (${T(1)} y ${T(2)} °C de media). Marzo si prefieres tranquilidad.` },
      { q: '¿Llueve mucho en verano?', a: `Entre diciembre y febrero caen ${SUM([12, 1, 2])} mm de los ${YEAR} del año. Suelen ser lluvias de paso, pero conviene un plan bajo techo.` },
      { q: '¿Esta página da el pronóstico de hoy?', a: 'No. Son medias de 1991-2020 para elegir fechas. El pronóstico lo publica el Servicio Meteorológico Nacional.' },
    ],
  }),
  iquitos: ({ T, R, YEAR, SUM }) => ({
    title: 'Clima en Iquitos mes a mes: lluvia y nivel del río',
    description: `En Iquitos hace entre ${T(7)} y ${T(10)} °C todo el año y caen ${YEAR} mm de lluvia. Marzo es el mes más lluvioso y agosto el más seco.`,
    lead: `Iquitos recibe ${YEAR} mm de lluvia al año y no tiene mes seco: el que menos, agosto, todavía suma ${R(8)} mm. La temperatura casi no varía, de ${T(7)} °C en julio a ${T(10)} °C en octubre.`,
    sections: [
      { heading: 'Aquí las estaciones las marca el río', paragraphs: [
        `Para organizar un viaje a la selva importa más la altura del Amazonas que el calendario de lluvias. El río sube durante los meses húmedos y suele alcanzar su máximo hacia abril o mayo. Con el bosque inundado se entra en canoa donde en otros meses se camina.`,
        `Hacia agosto y septiembre el nivel baja, aparecen playas de arena y quedan libres más senderos. Hay más caminatas y es mejor momento para pescar.`] },
      { heading: 'Julio: fresco para ser la Amazonía', paragraphs: [
        `Julio es el mes con la media más baja, ${T(7)} °C, y uno de los menos lluviosos, con ${R(7)} mm. De vez en cuando llega desde el sur un frente frío, el friaje, que baja la temperatura durante unos días. Un abrigo ligero no sobra.`,
        `En cualquier mes: ropa de manga larga que seque rápido, impermeable y bolsas estancas para la electrónica. La lluvia cae fuerte y a cualquier hora.`] },
    ],
    faq: [
      { q: '¿Cómo es el tiempo en Iquitos en julio?', a: `${T(7)} °C de media y ${R(7)} mm de lluvia. Es de los meses más llevaderos, con algún friaje.` },
      { q: '¿Cuándo llueve menos en Iquitos?', a: `En agosto, con ${R(8)} mm. De junio a septiembre se juntan los cuatro meses menos lluviosos.` },
      { q: '¿Cuál es el mes más lluvioso?', a: `Marzo, con ${R(3)} mm, seguido de diciembre con ${R(12)} mm.` },
    ],
  }),
  trujillo: ({ T, R, YEAR }) => ({
    title: 'Clima en Trujillo (Perú) mes a mes: temperatura y lluvia',
    description: `Trujillo, en la costa de Perú, promedia ${T(2)} °C en febrero y ${T(9)} °C en septiembre. Apenas llueve: ${YEAR} mm al año. Medias medidas.`,
    lead: `Trujillo presume de eterna primavera y los datos la acompañan: febrero y marzo promedian ${T(2)} °C y septiembre, el mes más fresco, ${T(9)} °C. En todo el año caen unos ${YEAR} mm de lluvia.`,
    sections: [
      { heading: 'Costa desértica junto a un mar frío', paragraphs: [
        `La ciudad está en el desierto costero del norte del Perú. El mar frío suaviza el verano y mantiene nublados muchos días de invierno, sobre todo por la mañana. La sequedad explica que Chan Chan, una ciudad entera de adobe, siga en pie.`,
        `Marzo es el mes con más agua, y son solo ${R(3)} mm. La excepción es El Niño: con el mar muy caliente pueden caer en pocos días lluvias que la ciudad no ve en años, como ocurrió en 2017.`] },
      { heading: 'Cuándo ir', paragraphs: [
        `De enero a marzo para bañarse en Huanchaco, con medias de ${T(1)} a ${T(3)} °C. Para recorrer Chan Chan y las Huacas del Sol y de la Luna sirve cualquier mes; entre junio y octubre hace menos calor al mediodía y sobra con una chaqueta fina al anochecer.`,
        `En diciembre la temperatura ya sube, a ${T(12)} °C, y todavía no ha llegado el pico de visitantes del verano.`] },
    ],
    faq: [
      { q: '¿Qué clima hace en Trujillo en diciembre?', a: `${T(12)} °C de media y casi sin lluvia (${R(12)} mm en el mes). Los días van ganando sol hacia el verano.` },
      { q: '¿Cuál es el mes más caluroso?', a: `Febrero y marzo empatan, con ${T(2)} °C de media.` },
      { q: '¿Es el Trujillo de España o de Venezuela?', a: 'No, estos datos son de Trujillo, en la región La Libertad, Perú.' },
    ],
  }),
  houston: ({ T, R, YEAR, D }) => ({
    title: 'Clima en Houston mes a mes: calor, lluvia y huracanes',
    description: `Houston promedia ${T(8)} °C en agosto y ${T(1)} °C en enero, con ${YEAR} mm de lluvia al año. Cuándo ir y qué meses evitar, con medias medidas.`,
    lead: `En Houston el calor dura mucho: junio, julio y agosto promedian ${T(6)}, ${T(7)} y ${T(8)} °C contando las noches. El invierno es corto, con ${T(1)} °C en enero.`,
    sections: [
      { heading: 'Verano húmedo del golfo', paragraphs: [
        `El golfo de México está a unos 80 kilómetros y manda aire cargado de humedad, así que la sensación térmica supera con claridad al termómetro. Las tormentas de tarde son habituales. Junio es el mes más lluvioso, con ${R(6)} mm.`,
        `La temporada de huracanes del Atlántico va del 1 de junio al 30 de noviembre. No es motivo para descartar el viaje, pero sí para reservar con cancelación entre agosto y octubre.`] },
      { heading: 'Invierno: suave, con sobresaltos', paragraphs: [
        `Enero tiene una media de ${T(1)} °C, que esconde mucha variación. Un día puede ser de manga corta y al siguiente entrar un frente del norte que desploma la temperatura en horas. Viste por capas.`,
        `Los meses más cómodos son marzo y abril (${T(3)} y ${T(4)} °C) y, en otoño, finales de octubre y noviembre (${T(10)} y ${T(11)} °C). Para visitar el centro espacial de la NASA, que es en buena parte interior, vale cualquier época.`] },
    ],
    faq: [
      { q: '¿Qué clima hace en Houston en enero?', a: `${T(1)} °C de media y ${R(1)} mm de lluvia. Es el mes más frío; las heladas son ocasionales.` },
      { q: '¿Cuándo hace más calor en Houston?', a: `En agosto, con ${T(8)} °C de media entre día y noche. Julio queda a una décima.` },
      { q: '¿Llueve todo el año?', a: `Sí. Ningún mes baja de ${R(2)} mm, y el total anual es de ${YEAR} mm.` },
    ],
  }),
  salvador: ({ T, R, SHARE, YEAR, SUM }) => ({
    h1: 'Clima en Salvador de Bahía (Brasil), mes a mes',
    title: 'Clima en Salvador de Bahía (Brasil) mes a mes',
    description: `Salvador de Bahía promedia ${T(2)} °C en febrero y ${T(8)} °C en agosto. Lo que decide el viaje es la lluvia: de abril a julio cae más de la mitad.`,
    lead: `Esta página trata de Salvador, la capital de Bahía, en Brasil, no del país El Salvador. Aquí hace calor siempre, entre ${T(8)} °C en agosto y ${T(2)} °C en febrero, y de abril a julio cae el ${SHARE([4, 5, 6, 7])} % de los ${YEAR} mm del año.`,
    sections: [
      { heading: 'Las lluvias llegan en otoño', paragraphs: [
        `Mayo es el mes más lluvioso, con ${R(5)} mm, y abril le sigue de cerca con ${R(4)} mm. El cambio es brusco: marzo tiene ${R(3)} mm, casi la mitad que abril. En los chaparrones fuertes las calles empinadas del centro histórico se vuelven resbaladizas.`,
        `Entre septiembre y febrero, en cambio, cada mes tiene entre ${R(12)} y ${R(11)} mm y el sol domina.`] },
      { heading: 'Carnaval, playa y meses tranquilos', paragraphs: [
        `El carnaval cae en febrero o a principios de marzo, justo en el pico de calor: ${T(2)} °C de media, y las noches también son cálidas. Hidratación y calzado cómodo importan más que cualquier abrigo.`,
        `Para Pelourinho y las playas con menos gente, prueba de septiembre a noviembre: de ${T(9)} a ${T(11)} °C y lluvia moderada. La brisa del Atlántico hace llevadero el calor junto al mar.`] },
    ],
    faq: [
      { q: '¿Cuál es el mes más lluvioso en Salvador de Bahía?', a: `Mayo, con ${R(5)} mm de media.` },
      { q: '¿Hace frío en Salvador en julio?', a: `No. Julio promedia ${T(7)} °C, aunque es un mes lluvioso, con ${R(7)} mm.` },
      { q: '¿Estos datos sirven para El Salvador?', a: 'No. El Salvador es un país de Centroamérica, con otro clima y otra época de lluvias.' },
    ],
  }),
  'vitoria-da-conquista': ({ T, R, SHARE, YEAR, SUM }) => ({
    title: 'Clima em Vitória da Conquista mês a mês: frio e chuva',
    description: `Vitória da Conquista tem média de ${T(7)} °C em julho e ${T(3)} °C em março. A chuva se concentra de novembro a março. Médias medidas em estação.`,
    lead: `Vitória da Conquista é das cidades mais frias da Bahia: julho tem média de ${T(7)} °C, contando dia e noite. O verão é ameno, com ${T(3)} °C em março, o mês mais quente por um décimo de grau.`,
    sections: [
      { heading: 'A altitude explica o frio', paragraphs: [
        `A estação fica a 874 metros, no planalto que leva o nome da cidade. Salvador, no nível do mar e no mesmo estado, passa o ano inteiro bem mais quente. De junho a agosto as médias são de ${T(6)}, ${T(7)} e ${T(8)} °C, com manhãs de neblina, garoa fina e vento. Casaco é item de verdade, não precaução.`,
        `A chuva do inverno molha pouco: ${SUM([6, 7, 8])} mm nos três meses somados. A sensação de tempo fechado vem mais das nuvens baixas do que da água.`] },
      { heading: 'De novembro a março, a época da chuva', paragraphs: [
        `Esses cinco meses trazem ${SHARE([11, 12, 1, 2, 3])}% dos ${YEAR} mm do ano. Dezembro lidera, com ${R(12)} mm. Fevereiro costuma dar uma trégua, com ${R(2)} mm, antes de março voltar a ${R(3)} mm.`,
        `Setembro é o mês mais seco, com ${R(9)} mm, e já não faz tanto frio: ${T(9)} °C. É uma boa janela para quem vai pegar estrada, já que a neblina na BR-116 é mais comum no inverno.`] },
    ],
    faq: [
      { q: 'Qual é o mês mais frio em Vitória da Conquista?', a: `Julho, com média de ${T(7)} °C. Agosto fica logo atrás, com ${T(8)} °C.` },
      { q: 'Quando chove mais?', a: `Em dezembro, com ${R(12)} mm, seguido de janeiro e novembro, com cerca de ${R(1)} mm cada.` },
      { q: 'Esta página mostra a previsão do tempo de hoje?', a: 'Não. São médias de 1991-2020, úteis para planejar. A previsão diária é publicada pelo INMET.' },
    ],
  }),
  recife: ({ T, R, SHARE, YEAR, SUM }) => ({
    title: 'Clima em Recife mês a mês: chuva, calor e melhor época',
    description: `Recife tem média de ${T(2)} °C em fevereiro e ${T(7)} °C em julho. Chove de março a agosto, com pico de ${R(6)} mm em junho. Médias medidas.`,
    lead: `No Recife a diferença entre o mês mais quente e o mais fresco é de menos de três graus: ${T(2)} °C em fevereiro, ${T(7)} °C em julho. A chuva, sim, muda tudo: ${R(6)} mm em junho contra ${R(11)} mm em novembro.`,
    sections: [
      { heading: 'Seis meses de chuva, seis de sol', paragraphs: [
        `De março a agosto caem ${SHARE([3, 4, 5, 6, 7, 8])}% dos ${YEAR} mm do ano. Maio, junho e julho passam dos 300 mm cada. A cidade é plana, cortada por rios e quase no nível do mar, então a chuva forte junto com maré alta alaga ruas; vale olhar os dois antes de sair.`,
        `De setembro em diante o tempo abre depressa. Outubro, novembro e dezembro somam ${SUM([10, 11, 12])} mm, menos do que um único mês de abril.`] },
      { heading: 'Praia, Carnaval e São João', paragraphs: [
        `Para praia, com ida a Porto de Galinhas ou Olinda, de outubro a janeiro é a aposta mais segura: de ${T(10)} a ${T(1)} °C e pouca chuva.`,
        `O Carnaval pega o fim da época seca: fevereiro tem ${R(2)} mm, em geral em pancadas. Já o São João cai no mês mais chuvoso do ano. A festa acontece mesmo assim, mas leve capa e um calçado que possa molhar.`] },
    ],
    faq: [
      { q: 'Qual é a melhor época para ir ao Recife?', a: `De outubro a janeiro. Novembro é o mês mais seco, com ${R(11)} mm e média de ${T(11)} °C.` },
      { q: 'Quando chove mais no Recife?', a: `Em junho, com ${R(6)} mm. Maio tem ${R(5)} mm e julho ${R(7)} mm.` },
      { q: 'Faz frio no Recife em julho?', a: `Não. A média de julho é ${T(7)} °C, a mais baixa do ano.` },
    ],
  }),
  belem: ({ T, R, YEAR, SHARE, SUM }) => ({
    title: 'Clima em Belém do Pará mês a mês: chuva e temperatura',
    description: `Em Belém a média fica entre ${T(2)} e ${T(11)} °C e chove ${YEAR} mm por ano. Março é o mês mais chuvoso, setembro o mais seco. Médias medidas.`,
    lead: `Belém é uma das capitais mais chuvosas do Brasil, com ${YEAR} mm por ano. Março sozinho traz ${R(3)} mm. A temperatura mal se mexe: ${T(2)} °C em fevereiro, ${T(11)} °C em novembro.`,
    sections: [
      { heading: 'Mais chuva ou menos chuva', paragraphs: [
        `Os paraenses dividem o ano em dois. O inverno amazônico vai de dezembro a maio e concentra ${SHARE([12, 1, 2, 3, 4, 5])}% da chuva. No verão amazônico, de junho a novembro, chove bem menos, mas setembro, o mês mais seco, ainda tem ${R(9)} mm.`,
        `A pancada do meio da tarde é tão regular que muita gente marca compromissos para antes ou depois da chuva. Costuma ser forte e passar rápido. No auge da estação, entre fevereiro e abril, pode durar bem mais.`] },
      { heading: 'Quando planejar a viagem', paragraphs: [
        `De julho a novembro é mais fácil atravessar para a ilha do Combu, ir a Marajó ou pegar praia em Mosqueiro e Salinas. De setembro em diante são também os meses mais quentes, com ${T(9)} °C em setembro e ${T(10)} °C em outubro, e a umidade faz parecer mais.`,
        `O Círio de Nazaré, no segundo domingo de outubro, cai num mês com ${R(10)} mm. A procissão dura a manhã inteira: água, chapéu e roupa leve contam mais do que guarda-chuva.`] },
    ],
    faq: [
      { q: 'Qual é o mês mais chuvoso em Belém?', a: `Março, com ${R(3)} mm. Abril vem em seguida, com ${R(4)} mm.` },
      { q: 'Existe época seca em Belém?', a: `Seca, não. Existe menos chuvosa: de agosto a novembro cada mês fica entre ${R(9)} e ${R(11)} mm.` },
      { q: 'Qual é a temperatura média em Belém?', a: `Cerca de 27 °C o ano todo, contando dia e noite.` },
    ],
  }),
};
