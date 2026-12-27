// Unit names of the converter family in every Toolkit language, written once
// and reused by every generated converter page (see ./convert.js). A name is
// the plural form a reader sees in a unit list ("Pfund", "livres", "funty").
// ja and ko add a romanized slug token after a bar: 'ポンド|pondo'.
//
// Keys are `${dim}.${code}` of UNIT_TABLES (engines/units.js) and of
// TEMPERATURE (families/convert.js); a distance code falls back to length.

export const UNIT_NAMES = {
  de: {
    'length.cm': 'Zentimeter', 'length.in': 'Zoll', 'length.m': 'Meter', 'length.ft': 'Fuß', 'length.mm': 'Millimeter', 'length.yd': 'Yards', 'length.km': 'Kilometer', 'length.mil': 'Mil (Tausendstel Zoll)',
    'distance.mi': 'Meilen', 'distance.nmi': 'Seemeilen',
    'mass.kg': 'Kilogramm', 'mass.lb': 'Pfund', 'mass.st': 'Stone', 'mass.oz': 'Unzen', 'mass.g': 'Gramm', 'mass.t': 'Tonnen', 'mass.tonUs': 'US-Tonnen (short ton)', 'mass.tonUk': 'Britische Tonnen (long ton)', 'mass.dag': 'Dekagramm',
    'volume.l': 'Liter', 'volume.galUs': 'US-Gallonen', 'volume.galUk': 'Britische Gallonen', 'volume.ml': 'Milliliter', 'volume.flozUs': 'US-Flüssigunzen', 'volume.qtUs': 'US-Quarts', 'volume.cupUs': 'US-Cups', 'volume.tbspUs': 'US-Esslöffel', 'volume.tspUs': 'US-Teelöffel', 'volume.pintUs': 'US-Pints', 'volume.m3': 'Kubikmeter', 'volume.cl': 'Zentiliter', 'volume.ft3': 'Kubikfuß', 'volume.yd3': 'Kubikyards', 'volume.in3': 'Kubikzoll', 'volume.hl': 'Hektoliter', 'volume.cm3': 'Kubikzentimeter',
    'area.ha': 'Hektar', 'area.m2': 'Quadratmeter', 'area.acre': 'Acres', 'area.km2': 'Quadratkilometer', 'area.ft2': 'Quadratfuß', 'area.yd2': 'Quadratyards', 'area.mi2': 'Quadratmeilen',
    'speed.kmh': 'Kilometer pro Stunde', 'speed.mph': 'Meilen pro Stunde', 'speed.ms': 'Meter pro Sekunde', 'speed.kn': 'Knoten',
    'power.kw': 'Kilowatt', 'power.w': 'Watt', 'power.hp': 'Englische Pferdestärke', 'power.ps': 'Pferdestärke',
    'torque.nm': 'Newtonmeter', 'torque.lbft': 'Pound-Force-Feet', 'torque.kgfm': 'Kilopondmeter',
    'force.n': 'Newton', 'force.kgf': 'Kilopond', 'force.lbf': 'Pound-Force', 'force.kn': 'Kilonewton',
    'pressure.psi': 'Pfund pro Quadratzoll', 'pressure.bar': 'Bar', 'pressure.kpa': 'Kilopascal', 'pressure.atm': 'Physikalische Atmosphären', 'pressure.mpa': 'Megapascal',
    'temperature.c': 'Grad Celsius', 'temperature.f': 'Grad Fahrenheit', 'temperature.k': 'Kelvin',
    // Batch 27 pair converters.
    'length.dm': 'Dezimeter', 'length.nm': 'Nanometer', 'mass.mg': 'Milligramm', 'volume.bblOil': 'Barrel', 'speed.kms': 'Kilometer pro Sekunde', 'torque.lbfin': 'Pound-Force-Inch', 'pressure.mmhg': 'Millimeter Quecksilbersäule', 'pressure.torr': 'Torr',
  },
  fr: {
    'length.cm': 'Centimètres', 'length.in': 'Pouces', 'length.m': 'Mètres', 'length.ft': 'Pieds', 'length.mm': 'Millimètres', 'length.yd': 'Yards', 'length.km': 'Kilomètres', 'length.mil': 'Mils (millièmes de pouce)',
    'distance.mi': 'Miles', 'distance.nmi': 'Milles marins',
    'mass.kg': 'Kilogrammes', 'mass.lb': 'Livres', 'mass.st': 'Stones', 'mass.oz': 'Onces', 'mass.g': 'Grammes', 'mass.t': 'Tonnes', 'mass.tonUs': 'Tonnes courtes US', 'mass.tonUk': 'Tonnes longues UK', 'mass.dag': 'Décagrammes',
    'volume.l': 'Litres', 'volume.galUs': 'Gallons US', 'volume.galUk': 'Gallons impériaux', 'volume.ml': 'Millilitres', 'volume.flozUs': 'Onces liquides US', 'volume.qtUs': 'Quarts US', 'volume.cupUs': 'Tasses US', 'volume.tbspUs': 'Cuillères à soupe US', 'volume.tspUs': 'Cuillères à café US', 'volume.pintUs': 'Pintes US', 'volume.m3': 'Mètres cubes', 'volume.cl': 'Centilitres', 'volume.ft3': 'Pieds cubes', 'volume.yd3': 'Yards cubes', 'volume.in3': 'Pouces cubes', 'volume.hl': 'Hectolitres', 'volume.cm3': 'Centimètres cubes',
    'area.ha': 'Hectares', 'area.m2': 'Mètres carrés', 'area.acre': 'Acres', 'area.km2': 'Kilomètres carrés', 'area.ft2': 'Pieds carrés', 'area.yd2': 'Yards carrés', 'area.mi2': 'Miles carrés',
    'speed.kmh': 'Kilomètres par heure', 'speed.mph': 'Miles par heure', 'speed.ms': 'Mètres par seconde', 'speed.kn': 'Nœuds',
    'power.kw': 'Kilowatts', 'power.w': 'Watts', 'power.hp': 'Chevaux-vapeur britanniques', 'power.ps': 'Chevaux-vapeur',
    'torque.nm': 'Newtons-mètres', 'torque.lbft': 'Livres-force pied', 'torque.kgfm': 'Kilogrammes-force mètre',
    'force.n': 'Newtons', 'force.kgf': 'Kilogrammes-force', 'force.lbf': 'Livres-force', 'force.kn': 'Kilonewtons',
    'pressure.psi': 'Livres par pouce carré', 'pressure.bar': 'Bars', 'pressure.kpa': 'Kilopascals', 'pressure.atm': 'Atmosphères normales', 'pressure.mpa': 'Mégapascals',
    'temperature.c': 'Degrés Celsius', 'temperature.f': 'Degrés Fahrenheit', 'temperature.k': 'Kelvins',
    // Batch 27 pair converters.
    'length.dm': 'Décimètres', 'length.nm': 'Nanomètres', 'mass.mg': 'Milligrammes', 'volume.bblOil': 'Barils', 'speed.kms': 'Kilomètres par seconde', 'torque.lbfin': 'Livres-force pouce', 'pressure.mmhg': 'Millimètres de mercure', 'pressure.torr': 'Torrs',
  },
  es: {
    'length.cm': 'Centímetros', 'length.in': 'Pulgadas', 'length.m': 'Metros', 'length.ft': 'Pies', 'length.mm': 'Milímetros', 'length.yd': 'Yardas', 'length.km': 'Kilómetros', 'length.mil': 'Milésimas de pulgada',
    'distance.mi': 'Millas', 'distance.nmi': 'Millas náuticas',
    'mass.kg': 'Kilogramos', 'mass.lb': 'Libras', 'mass.st': 'Stones', 'mass.oz': 'Onzas', 'mass.g': 'Gramos', 'mass.t': 'Toneladas', 'mass.tonUs': 'Toneladas cortas estadounidenses', 'mass.tonUk': 'Toneladas largas británicas', 'mass.dag': 'Decagramos',
    'volume.l': 'Litros', 'volume.galUs': 'Galones estadounidenses', 'volume.galUk': 'Galones imperiales', 'volume.ml': 'Mililitros', 'volume.flozUs': 'Onzas líquidas estadounidenses', 'volume.qtUs': 'Cuartos de galón estadounidenses', 'volume.cupUs': 'Tazas estadounidenses', 'volume.tbspUs': 'Cucharadas estadounidenses', 'volume.tspUs': 'Cucharaditas estadounidenses', 'volume.pintUs': 'Pintas estadounidenses', 'volume.m3': 'Metros cúbicos', 'volume.cl': 'Centilitros', 'volume.ft3': 'Pies cúbicos', 'volume.yd3': 'Yardas cúbicas', 'volume.in3': 'Pulgadas cúbicas', 'volume.hl': 'Hectolitros', 'volume.cm3': 'Centímetros cúbicos',
    'area.ha': 'Hectáreas', 'area.m2': 'Metros cuadrados', 'area.acre': 'Acres', 'area.km2': 'Kilómetros cuadrados', 'area.ft2': 'Pies cuadrados', 'area.yd2': 'Yardas cuadradas', 'area.mi2': 'Millas cuadradas',
    'speed.kmh': 'Kilómetros por hora', 'speed.mph': 'Millas por hora', 'speed.ms': 'Metros por segundo', 'speed.kn': 'Nudos',
    'power.kw': 'Kilovatios', 'power.w': 'Vatios', 'power.hp': 'Caballos de fuerza (hp)', 'power.ps': 'Caballos de vapor',
    'torque.nm': 'Newton metros', 'torque.lbft': 'Libras-fuerza pie', 'torque.kgfm': 'Kilogramos-fuerza metro',
    'force.n': 'Newtons', 'force.kgf': 'Kilogramos-fuerza', 'force.lbf': 'Libras-fuerza', 'force.kn': 'Kilonewtons',
    'pressure.psi': 'Libras por pulgada cuadrada', 'pressure.bar': 'Bares', 'pressure.kpa': 'Kilopascales', 'pressure.atm': 'Atmósferas estándar', 'pressure.mpa': 'Megapascales',
    'temperature.c': 'Grados Celsius', 'temperature.f': 'Grados Fahrenheit', 'temperature.k': 'Kelvin',
    // Batch 27 pair converters.
    'length.dm': 'Decímetros', 'length.nm': 'Nanómetros', 'mass.mg': 'Miligramos', 'volume.bblOil': 'Barriles de petróleo', 'speed.kms': 'Kilómetros por segundo', 'torque.lbfin': 'Libras-fuerza pulgada', 'pressure.mmhg': 'Milímetros de mercurio', 'pressure.torr': 'Torr',
  },
  it: {
    'length.cm': 'Centimetri', 'length.in': 'Pollici', 'length.m': 'Metri', 'length.ft': 'Piedi', 'length.mm': 'Millimetri', 'length.yd': 'Iarde', 'length.km': 'Chilometri', 'length.mil': 'Millesimi di pollice',
    'distance.mi': 'Miglia', 'distance.nmi': 'Miglia nautiche',
    'mass.kg': 'Chilogrammi', 'mass.lb': 'Libbre', 'mass.st': 'Stone', 'mass.oz': 'Once', 'mass.g': 'Grammi', 'mass.t': 'Tonnellate', 'mass.tonUs': 'Tonnellate corte US', 'mass.tonUk': 'Tonnellate lunghe UK', 'mass.dag': 'Decagrammi',
    'volume.l': 'Litri', 'volume.galUs': 'Galloni US', 'volume.galUk': 'Galloni imperiali', 'volume.ml': 'Millilitri', 'volume.flozUs': 'Once liquide US', 'volume.qtUs': 'Quarti di gallone US', 'volume.cupUs': 'Tazze US', 'volume.tbspUs': 'Cucchiai US', 'volume.tspUs': 'Cucchiaini US', 'volume.pintUs': 'Pinte US', 'volume.m3': 'Metri cubi', 'volume.cl': 'Centilitri', 'volume.ft3': 'Piedi cubi', 'volume.yd3': 'Iarde cubiche', 'volume.in3': 'Pollici cubi', 'volume.hl': 'Ettolitri', 'volume.cm3': 'Centimetri cubi',
    'area.ha': 'Ettari', 'area.m2': 'Metri quadrati', 'area.acre': 'Acri', 'area.km2': 'Chilometri quadrati', 'area.ft2': 'Piedi quadrati', 'area.yd2': 'Iarde quadrate', 'area.mi2': 'Miglia quadrate',
    'speed.kmh': 'Chilometri orari', 'speed.mph': 'Miglia orarie', 'speed.ms': 'Metri al secondo', 'speed.kn': 'Nodi',
    'power.kw': 'Chilowatt', 'power.w': 'Watt', 'power.hp': 'Cavalli britannici (hp)', 'power.ps': 'Cavalli vapore',
    'torque.nm': 'Newton metro', 'torque.lbft': 'Libbre forza piede', 'torque.kgfm': 'Chilogrammi forza metro',
    'force.n': 'Newton', 'force.kgf': 'Chilogrammi forza', 'force.lbf': 'Libbre forza', 'force.kn': 'Kilonewton',
    'pressure.psi': 'Libbre per pollice quadrato', 'pressure.bar': 'Bar', 'pressure.kpa': 'Kilopascal', 'pressure.atm': 'Atmosfere standard', 'pressure.mpa': 'Megapascal',
    'temperature.c': 'Gradi Celsius', 'temperature.f': 'Gradi Fahrenheit', 'temperature.k': 'Kelvin',
    // Batch 27 pair converters.
    'length.dm': 'Decimetri', 'length.nm': 'Nanometri', 'mass.mg': 'Milligrammi', 'volume.bblOil': 'Barili', 'speed.kms': 'Chilometri al secondo', 'torque.lbfin': 'Libbre forza pollice', 'pressure.mmhg': 'Millimetri di mercurio', 'pressure.torr': 'Torr',
  },
  pt: {
    'length.cm': 'Centímetros', 'length.in': 'Polegadas', 'length.m': 'Metros', 'length.ft': 'Pés', 'length.mm': 'Milímetros', 'length.yd': 'Jardas', 'length.km': 'Quilômetros', 'length.mil': 'Milésimos de polegada',
    'distance.mi': 'Milhas', 'distance.nmi': 'Milhas náuticas',
    'mass.kg': 'Quilos', 'mass.lb': 'Libras', 'mass.st': 'Stones', 'mass.oz': 'Onças', 'mass.g': 'Gramas', 'mass.t': 'Toneladas', 'mass.tonUs': 'Toneladas curtas americanas', 'mass.tonUk': 'Toneladas longas britânicas', 'mass.dag': 'Decagramas',
    'volume.l': 'Litros', 'volume.galUs': 'Galões americanos', 'volume.galUk': 'Galões imperiais', 'volume.ml': 'Mililitros', 'volume.flozUs': 'Onças líquidas americanas', 'volume.qtUs': 'Quartos americanos', 'volume.cupUs': 'Xícaras americanas', 'volume.tbspUs': 'Colheres de sopa americanas', 'volume.tspUs': 'Colheres de chá americanas', 'volume.pintUs': 'Pintas americanas', 'volume.m3': 'Metros cúbicos', 'volume.cl': 'Centilitros', 'volume.ft3': 'Pés cúbicos', 'volume.yd3': 'Jardas cúbicas', 'volume.in3': 'Polegadas cúbicas', 'volume.hl': 'Hectolitros', 'volume.cm3': 'Centímetros cúbicos',
    'area.ha': 'Hectares', 'area.m2': 'Metros quadrados', 'area.acre': 'Acres', 'area.km2': 'Quilômetros quadrados', 'area.ft2': 'Pés quadrados', 'area.yd2': 'Jardas quadradas', 'area.mi2': 'Milhas quadradas',
    'speed.kmh': 'Quilômetros por hora', 'speed.mph': 'Milhas por hora', 'speed.ms': 'Metros por segundo', 'speed.kn': 'Nós',
    'power.kw': 'Quilowatts', 'power.w': 'Watts', 'power.hp': 'Cavalos-força (hp)', 'power.ps': 'Cavalos-vapor',
    'torque.nm': 'Newton-metros', 'torque.lbft': 'Libras-força pé', 'torque.kgfm': 'Quilogramas-força metro',
    'force.n': 'Newtons', 'force.kgf': 'Quilogramas-força', 'force.lbf': 'Libras-força', 'force.kn': 'Quilonewtons',
    'pressure.psi': 'Libras por polegada quadrada', 'pressure.bar': 'Bares', 'pressure.kpa': 'Quilopascals', 'pressure.atm': 'Atmosferas padrão', 'pressure.mpa': 'Megapascals',
    'temperature.c': 'Graus Celsius', 'temperature.f': 'Graus Fahrenheit', 'temperature.k': 'Kelvin',
    // Batch 27 pair converters.
    'length.dm': 'Decímetros', 'length.nm': 'Nanômetros', 'mass.mg': 'Miligramas', 'volume.bblOil': 'Barris', 'speed.kms': 'Quilômetros por segundo', 'torque.lbfin': 'Libras-força polegada', 'pressure.mmhg': 'Milímetros de mercúrio', 'pressure.torr': 'Torr',
  },
  pl: {
    'length.cm': 'Centymetry', 'length.in': 'Cale', 'length.m': 'Metry', 'length.ft': 'Stopy', 'length.mm': 'Milimetry', 'length.yd': 'Jardy', 'length.km': 'Kilometry', 'length.mil': 'Tysięczne cala (mil)',
    'distance.mi': 'Mile lądowe', 'distance.nmi': 'Mile morskie',
    'mass.kg': 'Kilogramy', 'mass.lb': 'Funty', 'mass.st': 'Stone', 'mass.oz': 'Uncje', 'mass.g': 'Gramy', 'mass.t': 'Tony', 'mass.tonUs': 'Tony amerykańskie (krótkie)', 'mass.tonUk': 'Tony brytyjskie (długie)', 'mass.dag': 'Dekagramy',
    'volume.l': 'Litry', 'volume.galUs': 'Galony amerykańskie', 'volume.galUk': 'Galony brytyjskie', 'volume.ml': 'Mililitry', 'volume.flozUs': 'Amerykańskie uncje płynu', 'volume.qtUs': 'Kwarty amerykańskie', 'volume.cupUs': 'Filiżanki amerykańskie', 'volume.tbspUs': 'Łyżki amerykańskie', 'volume.tspUs': 'Łyżeczki amerykańskie', 'volume.pintUs': 'Pinty amerykańskie', 'volume.m3': 'Metry sześcienne', 'volume.cl': 'Centylitry', 'volume.ft3': 'Stopy sześcienne', 'volume.yd3': 'Jardy sześcienne', 'volume.in3': 'Cale sześcienne', 'volume.hl': 'Hektolitry', 'volume.cm3': 'Centymetry sześcienne',
    'area.ha': 'Hektary', 'area.m2': 'Metry kwadratowe', 'area.acre': 'Akry', 'area.km2': 'Kilometry kwadratowe', 'area.ft2': 'Stopy kwadratowe', 'area.yd2': 'Jardy kwadratowe', 'area.mi2': 'Mile kwadratowe',
    'speed.kmh': 'Kilometry na godzinę', 'speed.mph': 'Mile na godzinę', 'speed.ms': 'Metry na sekundę', 'speed.kn': 'Węzły',
    'power.kw': 'Kilowaty', 'power.w': 'Waty', 'power.hp': 'Konie mechaniczne brytyjskie (hp)', 'power.ps': 'Konie mechaniczne',
    'torque.nm': 'Niutonometry', 'torque.lbft': 'Funto-stopy', 'torque.kgfm': 'Kilogramometry',
    'force.n': 'Niutony', 'force.kgf': 'Kilogramy-siła', 'force.lbf': 'Funty-siła', 'force.kn': 'Kiloniutony',
    'pressure.psi': 'Funty na cal kwadratowy', 'pressure.bar': 'Bary', 'pressure.kpa': 'Kilopaskale', 'pressure.atm': 'Atmosfery fizyczne', 'pressure.mpa': 'Megapaskale',
    'temperature.c': 'Stopnie Celsjusza', 'temperature.f': 'Stopnie Fahrenheita', 'temperature.k': 'Kelwiny',
    // Batch 27 pair converters.
    'length.dm': 'Decymetry', 'length.nm': 'Nanometry', 'mass.mg': 'Miligramy', 'volume.bblOil': 'Baryłki', 'speed.kms': 'Kilometry na sekundę', 'torque.lbfin': 'Funto-cale', 'pressure.mmhg': 'Milimetry słupa rtęci', 'pressure.torr': 'Tory',
  },
  id: {
    'length.cm': 'Sentimeter', 'length.in': 'Inci', 'length.m': 'Meter', 'length.ft': 'Kaki', 'length.mm': 'Milimeter', 'length.yd': 'Yard', 'length.km': 'Kilometer', 'length.mil': 'Mil (seperseribu inci)',
    'distance.mi': 'Mil', 'distance.nmi': 'Mil laut',
    'mass.kg': 'Kilogram', 'mass.lb': 'Pon', 'mass.st': 'Stone', 'mass.oz': 'Ons Amerika', 'mass.g': 'Gram', 'mass.t': 'Ton', 'mass.tonUs': 'Ton pendek AS', 'mass.tonUk': 'Ton panjang Inggris', 'mass.dag': 'Dekagram',
    'volume.l': 'Liter', 'volume.galUs': 'Galon AS', 'volume.galUk': 'Galon Inggris', 'volume.ml': 'Mililiter', 'volume.flozUs': 'Ons cairan AS', 'volume.qtUs': 'Kuart AS', 'volume.cupUs': 'Cangkir AS', 'volume.tbspUs': 'Sendok makan AS', 'volume.tspUs': 'Sendok teh AS', 'volume.pintUs': 'Pint AS', 'volume.m3': 'Meter kubik', 'volume.cl': 'Sentiliter', 'volume.ft3': 'Kaki kubik', 'volume.yd3': 'Yard kubik', 'volume.in3': 'Inci kubik', 'volume.hl': 'Hektoliter', 'volume.cm3': 'Sentimeter kubik',
    'area.ha': 'Hektare', 'area.m2': 'Meter persegi', 'area.acre': 'Ekar', 'area.km2': 'Kilometer persegi', 'area.ft2': 'Kaki persegi', 'area.yd2': 'Yard persegi', 'area.mi2': 'Mil persegi',
    'speed.kmh': 'Kilometer per jam', 'speed.mph': 'Mil per jam', 'speed.ms': 'Meter per detik', 'speed.kn': 'Knot',
    'power.kw': 'Kilowatt', 'power.w': 'Watt', 'power.hp': 'Tenaga kuda Inggris (hp)', 'power.ps': 'Tenaga kuda metrik',
    'torque.nm': 'Newton meter', 'torque.lbft': 'Pon-gaya kaki', 'torque.kgfm': 'Kilogram-gaya meter',
    'force.n': 'Newton', 'force.kgf': 'Kilogram-gaya', 'force.lbf': 'Pon-gaya', 'force.kn': 'Kilonewton',
    'pressure.psi': 'Pon per inci persegi', 'pressure.bar': 'Bar', 'pressure.kpa': 'Kilopascal', 'pressure.atm': 'Atmosfer standar', 'pressure.mpa': 'Megapascal',
    'temperature.c': 'Derajat Celsius', 'temperature.f': 'Derajat Fahrenheit', 'temperature.k': 'Kelvin',
    // Batch 27 pair converters.
    'length.dm': 'Desimeter', 'length.nm': 'Nanometer', 'mass.mg': 'Miligram', 'volume.bblOil': 'Barel', 'speed.kms': 'Kilometer per detik', 'torque.lbfin': 'Pon-gaya inci', 'pressure.mmhg': 'Milimeter raksa', 'pressure.torr': 'Torr',
  },
  ja: {
    'length.cm': 'センチメートル|senchi', 'length.in': 'インチ|inchi', 'length.m': 'メートル|metoru', 'length.ft': 'フィート|fito', 'length.mm': 'ミリメートル|miri', 'length.yd': 'ヤード|yado', 'length.km': 'キロメートル|kiro', 'length.mil': 'ミル（1000分の1インチ）|miru',
    'distance.mi': 'マイル|mairu', 'distance.nmi': '海里|kairi',
    'mass.kg': 'キログラム|kiroguramu', 'mass.lb': 'ポンド|pondo', 'mass.st': 'ストーン|suton', 'mass.oz': 'オンス|onsu', 'mass.g': 'グラム|guramu', 'mass.t': 'トン|ton', 'mass.tonUs': '米トン（ショートトン）|beiton', 'mass.tonUk': '英トン（ロングトン）|eiton', 'mass.dag': 'デカグラム|dekaguramu',
    'volume.l': 'リットル|rittoru', 'volume.galUs': '米ガロン|garon', 'volume.galUk': '英ガロン|eigaron', 'volume.ml': 'ミリリットル|miririttoru', 'volume.flozUs': '米液量オンス|ekiryo-onsu', 'volume.qtUs': '米クォート|kuoto', 'volume.cupUs': 'USカップ|kappu', 'volume.tbspUs': 'US大さじ|oosaji', 'volume.tspUs': 'US小さじ|kosaji', 'volume.pintUs': '米パイント|painto', 'volume.m3': '立方メートル|rippo-metoru', 'volume.cl': 'センチリットル|senchirittoru', 'volume.ft3': '立方フィート|rippo-fito', 'volume.yd3': '立方ヤード|rippo-yado', 'volume.in3': '立方インチ|rippo-inchi', 'volume.hl': 'ヘクトリットル|hekutorittoru', 'volume.cm3': '立方センチメートル（cc）|cc',
    'area.ha': 'ヘクタール|hekutaru', 'area.m2': '平方メートル|heibei', 'area.acre': 'エーカー|eka', 'area.km2': '平方キロメートル|heiho-kiro', 'area.ft2': '平方フィート|heiho-fito', 'area.yd2': '平方ヤード|heiho-yado', 'area.mi2': '平方マイル|heiho-mairu',
    'speed.kmh': '時速|jisoku', 'speed.mph': 'マイル毎時|mph', 'speed.ms': '秒速|byosoku', 'speed.kn': 'ノット|notto',
    'power.kw': 'キロワット|kw', 'power.w': 'ワット|watto', 'power.hp': '英馬力|eibariki', 'power.ps': '仏馬力|bariki',
    'torque.nm': 'ニュートンメートル|nm', 'torque.lbft': 'ポンドフィート|pondo-fito', 'torque.kgfm': '重量キログラムメートル|kgfm',
    'force.n': 'ニュートン|nyuton', 'force.kgf': '重量キログラム|kgf', 'force.lbf': '重量ポンド|lbf', 'force.kn': 'キロニュートン|kn',
    'pressure.psi': '重量ポンド毎平方インチ|psi', 'pressure.bar': 'バール|baru', 'pressure.kpa': 'キロパスカル|kpa', 'pressure.atm': '標準気圧|kiatsu', 'pressure.mpa': 'メガパスカル|mpa',
    'temperature.c': '摂氏|sesshi', 'temperature.f': '華氏|kashi', 'temperature.k': 'ケルビン|kerubin',
    // Batch 27 pair converters.
    'length.dm': 'デシメートル|deshi', 'length.nm': 'ナノメートル|nano', 'mass.mg': 'ミリグラム|miriguramu', 'volume.bblOil': 'バレル|bareru', 'speed.kms': 'キロメートル毎秒|kiro-byosoku', 'torque.lbfin': 'ポンドインチ|pondo-inchi', 'pressure.mmhg': '水銀柱ミリメートル|mmhg', 'pressure.torr': 'トル|toru',
  },
  ko: {
    'length.cm': '센티미터|senti', 'length.in': '인치|inchi', 'length.m': '미터|miteo', 'length.ft': '피트|piteu', 'length.mm': '밀리미터|milli', 'length.yd': '야드|yadeu', 'length.km': '킬로미터|killo', 'length.mil': '밀(1000분의 1인치)|mil',
    'distance.mi': '마일|mail', 'distance.nmi': '해리|haeri',
    'mass.kg': '킬로그램|killogeuraem', 'mass.lb': '파운드|paundeu', 'mass.st': '스톤|seuton', 'mass.oz': '온스|onseu', 'mass.g': '그램|geuraem', 'mass.t': '톤(미터톤)|ton', 'mass.tonUs': '미국 톤(쇼트톤)|miguk-ton', 'mass.tonUk': '영국 톤(롱톤)|yeongguk-ton', 'mass.dag': '데카그램|dekageuraem',
    'volume.l': '리터|riteo', 'volume.galUs': '미국 갤런|gaelleon', 'volume.galUk': '영국 갤런|yeongguk-gaelleon', 'volume.ml': '밀리리터|milliriteo', 'volume.flozUs': '미국 액량 온스|aegnyang-onseu', 'volume.qtUs': '미국 쿼트|kwoteu', 'volume.cupUs': '미국 컵|keop', 'volume.tbspUs': '미국 큰술|keunsul', 'volume.tspUs': '미국 작은술|jageunsul', 'volume.pintUs': '미국 파인트|painteu', 'volume.m3': '세제곱미터|sejegop-miteo', 'volume.cl': '센티리터|sentiriteo', 'volume.ft3': '세제곱피트|sejegop-piteu', 'volume.yd3': '세제곱야드|sejegop-yadeu', 'volume.in3': '세제곱인치|sejegop-inchi', 'volume.hl': '헥토리터|hektoriteo', 'volume.cm3': '세제곱센티미터(cc)|cc',
    'area.ha': '헥타르|hekdareu', 'area.m2': '제곱미터|jegop-miteo', 'area.acre': '에이커|eikeo', 'area.km2': '제곱킬로미터|jegop-killo', 'area.ft2': '제곱피트|jegop-piteu', 'area.yd2': '제곱야드|jegop-yadeu', 'area.mi2': '제곱마일|jegop-mail',
    'speed.kmh': '시속 킬로미터|sisok', 'speed.mph': '시속 마일|mph', 'speed.ms': '초속 미터|chosok', 'speed.kn': '노트|noteu',
    'power.kw': '킬로와트|kw', 'power.w': '와트|wateu', 'power.hp': '영국 마력|yeongguk-maryeok', 'power.ps': '마력|maryeok',
    'torque.nm': '뉴턴미터|nm', 'torque.lbft': '파운드피트|paundeu-piteu', 'torque.kgfm': '킬로그램힘 미터|kgfm',
    'force.n': '뉴턴|nyuteon', 'force.kgf': '킬로그램힘|kgf', 'force.lbf': '파운드힘|lbf', 'force.kn': '킬로뉴턴|kn',
    'pressure.psi': '제곱인치당 파운드|psi', 'pressure.bar': '바|bar', 'pressure.kpa': '킬로파스칼|kpa', 'pressure.atm': '표준 기압|giap', 'pressure.mpa': '메가파스칼|mpa',
    'temperature.c': '섭씨|seopssi', 'temperature.f': '화씨|hwassi', 'temperature.k': '켈빈|kelbin',
    // Batch 27 pair converters.
    'length.dm': '데시미터|desi', 'length.nm': '나노미터|nano', 'mass.mg': '밀리그램|milligeuraem', 'volume.bblOil': '배럴|baereol', 'speed.kms': '초속 킬로미터|killo-chosok', 'torque.lbfin': '파운드인치|paundeu-inchi', 'pressure.mmhg': '수은주 밀리미터|mmhg', 'pressure.torr': '토르|toreu',
  },
};

// Name of the dimension, the label of the value field.
export const DIM_NAMES = {
  de: { length: 'Länge', distance: 'Strecke', mass: 'Gewicht', volume: 'Volumen', area: 'Fläche', speed: 'Geschwindigkeit', pressure: 'Druck', power: 'Leistung', torque: 'Drehmoment', force: 'Kraft', temperature: 'Temperatur' },
  fr: { length: 'Longueur', distance: 'Distance', mass: 'Poids', volume: 'Volume', area: 'Surface', speed: 'Vitesse', pressure: 'Pression', power: 'Puissance', torque: 'Couple', force: 'Force', temperature: 'Température' },
  es: { length: 'Longitud', distance: 'Distancia', mass: 'Peso', volume: 'Volumen', area: 'Superficie', speed: 'Velocidad', pressure: 'Presión', power: 'Potencia', torque: 'Par', force: 'Fuerza', temperature: 'Temperatura' },
  it: { length: 'Lunghezza', distance: 'Distanza', mass: 'Peso', volume: 'Volume', area: 'Superficie', speed: 'Velocità', pressure: 'Pressione', power: 'Potenza', torque: 'Coppia', force: 'Forza', temperature: 'Temperatura' },
  pt: { length: 'Comprimento', distance: 'Distância', mass: 'Peso', volume: 'Volume', area: 'Área', speed: 'Velocidade', pressure: 'Pressão', power: 'Potência', torque: 'Torque', force: 'Força', temperature: 'Temperatura' },
  pl: { length: 'Długość', distance: 'Odległość', mass: 'Masa', volume: 'Objętość', area: 'Powierzchnia', speed: 'Prędkość', pressure: 'Ciśnienie', power: 'Moc', torque: 'Moment obrotowy', force: 'Siła', temperature: 'Temperatura' },
  id: { length: 'Panjang', distance: 'Jarak', mass: 'Berat', volume: 'Volume', area: 'Luas', speed: 'Kecepatan', pressure: 'Tekanan', power: 'Daya', torque: 'Torsi', force: 'Gaya', temperature: 'Suhu' },
  ja: { length: '長さ', distance: '距離', mass: '重さ', volume: '体積', area: '面積', speed: '速さ', pressure: '圧力', power: '出力', torque: 'トルク', force: '力', temperature: '温度' },
  ko: { length: '길이', distance: '거리', mass: '무게', volume: '부피', area: '넓이', speed: '속도', pressure: '압력', power: '출력', torque: '토크', force: '힘', temperature: '온도' },
};
