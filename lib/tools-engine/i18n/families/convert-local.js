// Converter pages written for the way each market asks the question: "mm in
// cm", "kW na KM", "m/s para km/h". A pair is here only when its exact intent
// was measured in that language and no published page of the language already
// answers it (figures and sources stay in seo-data, never here). The names,
// options and factors come from the generator (../auto/convert.js); the
// address, the texts, the default and the limits are written by hand.
//
// Like every localized page these are HOLD until the owner approves them.
import { CONVERT_SPECS } from '../../families/convert-specs/index.js';
import { autoConvertEntry } from '../auto/convert.js';

const SPECS = Object.fromEntries(CONVERT_SPECS.map((s) => [s.slug, s]));

// Generated entry without its marker, with the hand-written parts on top.
// method: a first line that replaces the factor line; the source line stays.
function page(lang, enSlug, { method, options, out, labels, ...own }) {
  const { auto, ...base } = autoConvertEntry(SPECS[enSlug], lang);
  return {
    ...base, ...own,
    labels: { ...base.labels, ...labels },
    options: { ...base.options, ...options },
    out: { ...base.out, ...out },
    method: [method || base.method[0], base.method[1]],
  };
}

const PAGES = {
  de: {
    'cm-to-mm': {
      slug: 'mm-in-cm', name: 'mm in cm', line: 'Millimeter in Zentimeter und cm in mm', defaults: { from: 'mm', value: 100 },
      title: 'mm in cm umrechnen und cm in mm (mit Tabelle) | LIVDAR',
      description: 'Millimeter in Zentimeter umrechnen und cm in mm: 10 mm sind 1 cm, 100 mm sind 10 cm. Mit Zoll und einer Tabelle naher Werte für Schrauben, Möbel und Zeichnungen.',
      h1: 'mm in cm und cm in mm umrechnen', intro: 'Geben Sie einen Wert in Millimetern ein; wählen Sie Zentimeter, um cm in mm umzurechnen.',
      answer: '1 cm hat genau 10 mm. Für mm in cm teilen Sie durch 10, das Komma rückt eine Stelle nach links: 100 mm sind 10 cm, 45 mm sind 4,5 cm. Für cm in mm multiplizieren Sie mit 10: 2,5 cm sind 25 mm, 100 cm sind 1000 mm.',
      limits: ['Bei Flächen und Volumen gilt ein anderer Faktor: 1 cm² sind 100 mm², 1 cm³ sind 1000 mm³.', 'Technische Zeichnungen und Möbelmaße stehen meist in mm, Körper- und Kleidermaße in cm; prüfen Sie die Einheit, bevor Sie zuschneiden oder bestellen.'],
      examples: { ruler: '2,5 cm auf dem Lineal', screw: 'Schraube mit 45 mm', rain: '0,3 cm Materialstärke' },
    },
    'grams-to-kg': {
      slug: 'gramm-in-kg', name: 'Gramm in kg', line: 'Gramm in Kilogramm und kg in Gramm',
      title: 'Gramm in kg umrechnen und kg in Gramm (g in kg) | LIVDAR',
      description: 'Gramm in Kilogramm umrechnen und kg in g: 1000 g sind 1 kg, 100 g sind 0,1 kg. Mit Pfund (lb), Unzen und einer Tabelle für Küche, Paket und Gepäck.',
      h1: 'Gramm in kg und kg in Gramm umrechnen', intro: 'Geben Sie ein Gewicht in Gramm ein; wählen Sie Kilogramm, um kg in g umzurechnen.',
      answer: '1 kg hat genau 1000 g. Für Gramm in kg teilen Sie durch 1000: 100 g sind 0,1 kg, 750 g sind 0,75 kg, 2300 g sind 2,3 kg. Für kg in Gramm multiplizieren Sie mit 1000: 1,5 kg sind 1500 g.',
      limits: ['Eine Küchen- oder Kofferwaage ist nur so genau wie ihre letzte Stelle; die Umrechnung macht den Wert nicht genauer.', 'Das hier angezeigte Pfund ist das englische lb mit 453,59 g, nicht das deutsche Pfund mit 500 g.'],
      examples: { flour: '750 g Mehl', parcel: 'Paket mit 2300 g', bag: 'Beutel mit 1,5 kg' },
    },
    'grams-to-mg': {
      slug: 'mg-in-g', name: 'mg in g', line: 'Milligramm in Gramm und g in mg', defaults: { from: 'mg', value: 500 },
      title: 'mg in g umrechnen und Gramm in Milligramm | LIVDAR',
      description: 'Milligramm in Gramm umrechnen und g in mg: 1000 mg sind 1 g, 500 mg sind 0,5 g. Mit Kilogramm, Unzen und einer Tabelle naher Werte.',
      h1: 'mg in g und g in mg umrechnen', intro: 'Geben Sie einen Wert in Milligramm ein; wählen Sie Gramm, um g in mg umzurechnen.',
      answer: '1 g hat genau 1000 mg. Für mg in g teilen Sie durch 1000: 500 mg sind 0,5 g, 100 mg sind 0,1 g. Für Gramm in Milligramm multiplizieren Sie mit 1000: 2,3 g sind 2300 mg.',
      limits: ['Küchenwaagen zeigen meist ganze Gramm an; für wenige Milligramm brauchen Sie eine Feinwaage.', 'Der Rechner wandelt nur die Einheit um und prüft keine Dosis: Bei Arzneimitteln gilt die Angabe auf der Packung oder die Anweisung des Arztes.'],
      examples: { one: '1 g', salt: '2,3 g Salz', tablet: 'Tablette mit 500 mg' },
    },
    'kg-to-newtons': {
      slug: 'newton-in-kg', name: 'Newton in kg', line: 'Newton in kg und kg in Newton', defaults: { from: 'n', value: 100 },
      title: 'Newton in kg umrechnen und kg in Newton | LIVDAR',
      description: 'Newton in kg umrechnen und kg in N mit der Normfallbeschleunigung 9,80665 m/s²: 100 N entsprechen der Gewichtskraft von rund 10,2 kg. Mit kN und Tabelle.',
      h1: 'Newton in kg und kg in Newton umrechnen', intro: 'Geben Sie eine Kraft in Newton ein; wählen Sie Kilopond (kgf), um die Gewichtskraft einer Masse in N zu berechnen.',
      options: { from: { kgf: 'Kilopond (kgf, Gewicht von 1 kg)', n: 'Newton (N)', lbf: 'Pound-Force (lbf)', kn: 'Kilonewton (kN)' } },
      answer: 'Eine Masse von 1 kg drückt auf der Erde mit 9,80665 N auf die Waage. Für Newton in kg teilen Sie durch 9,80665: 100 N entsprechen 10,2 kg, 1 N rund 0,102 kg, also etwa 102 g. Für kg in Newton multiplizieren Sie: 25 kg sind 245,17 N. In der Schule rechnet man oft mit 9,81 oder rund 10.',
      limits: ['Kilogramm ist eine Masse, Newton eine Kraft: Die Umrechnung gilt nur für die Gewichtskraft auf der Erde.', 'Die Fallbeschleunigung schwankt zwischen Äquator und Polen um etwa 0,5 %; hier gilt der Normwert 9,80665 m/s².'],
      examples: { one: '1 kg', bag: 'Sack mit 25 kg', n100: '100 N' },
    },
    'kg-to-tonnes': {
      slug: 'kg-in-tonnen', name: 'kg in Tonnen', line: 'Kilogramm in Tonnen und t in kg',
      title: 'kg in Tonnen umrechnen und Tonnen in kg (t in kg) | LIVDAR',
      description: 'Kilogramm in Tonnen umrechnen und t in kg: 1 Tonne sind 1000 kg, 1500 kg sind 1,5 t. Mit US-Tonne, Pfund (lb) und einer Tabelle für Auto, Anhänger und Fracht.',
      h1: 'kg in Tonnen und Tonnen in kg umrechnen', intro: 'Geben Sie ein Gewicht in Kilogramm ein; wählen Sie Tonnen, um t in kg umzurechnen.',
      answer: 'Eine Tonne hat genau 1000 kg. Für kg in Tonnen teilen Sie durch 1000: 1500 kg sind 1,5 t, 750 kg sind 0,75 t. Für Tonnen in kg multiplizieren Sie mit 1000: 3,5 t sind 3500 kg.',
      limits: ['Im Fahrzeugschein stehen mehrere Massen; die Grenze von 3,5 t bezieht sich auf die zulässige Gesamtmasse, nicht auf das Leergewicht.', 'Eine US-Tonne (short ton) hat nur 907,18 kg, eine britische long ton 1016,05 kg; bei Angaben aus dem Ausland prüfen Sie, welche gemeint ist.'],
      examples: { car: 'Auto mit 1500 kg', van: 'Transporter mit 3,5 t', trailer: 'Anhänger mit 750 kg' },
    },
    'liters-to-ml': {
      slug: 'ml-in-liter', name: 'ml in Liter', line: 'Milliliter in Liter und l in ml', defaults: { from: 'ml', value: 500 },
      title: 'ml in Liter umrechnen und Liter in ml (l in ml) | LIVDAR',
      description: 'Milliliter in Liter umrechnen und l in ml: 1000 ml sind 1 Liter, 500 ml sind 0,5 l. Mit US-Cups, Flüssigunzen und einer Tabelle für Küche und Reisegepäck.',
      h1: 'ml in Liter und Liter in ml umrechnen', intro: 'Geben Sie eine Menge in Millilitern ein; wählen Sie Liter, um l in ml umzurechnen.',
      answer: '1 Liter hat genau 1000 ml. Für ml in Liter teilen Sie durch 1000: 500 ml sind 0,5 l, 250 ml sind 0,25 l, 100 ml sind 0,1 l. Für Liter in ml multiplizieren Sie mit 1000: 1,5 l sind 1500 ml.',
      limits: ['Beim Handgepäck zählt die aufgedruckte Größe des Behälters, nicht die Restmenge; die Regeln unterscheiden sich je nach Flughafen.', 'Ein Liter Wasser wiegt rund 1 kg; Öl, Sirup und andere Flüssigkeiten wiegen mehr oder weniger.'],
      examples: { l1: '1 Liter', bottle: 'Wasserflasche mit 0,5 l', travel: 'Reisefläschchen mit 100 ml' },
    },
    'dm-to-meters': {
      slug: 'dm-in-m', name: 'dm in m', line: 'Dezimeter in Meter und m in dm',
      title: 'dm in m umrechnen und Meter in Dezimeter | LIVDAR',
      description: 'Dezimeter in Meter umrechnen und m in dm: 10 dm sind 1 m, 25 dm sind 2,5 m. Mit Zentimetern, Zoll und einer Tabelle naher Werte, auch für Schulaufgaben.',
      h1: 'dm in m und m in dm umrechnen', intro: 'Geben Sie eine Länge in Dezimetern ein; wählen Sie Meter, um m in dm umzurechnen.',
      answer: '1 m hat genau 10 dm, 1 dm hat 10 cm. Für dm in m teilen Sie durch 10: 25 dm sind 2,5 m, 7 dm sind 0,7 m. Für Meter in Dezimeter multiplizieren Sie mit 10: 1,8 m sind 18 dm.',
      limits: ['Bei Flächen und Volumen gilt ein anderer Faktor: 1 m² sind 100 dm², 1 m³ sind 1000 dm³, und 1 dm³ ist genau 1 Liter.', 'Baupläne und Möbelmaße nutzen mm, cm oder m, selten dm; prüfen Sie die Einheit auf der Zeichnung.'],
      examples: { dm25: '25 dm Länge', seven: '7 dm Länge', m18: '1,8 m' },
    },
    'cubic-centimeters-to-liters': {
      slug: 'kubikzentimeter-in-liter', name: 'Kubikzentimeter in Liter', line: 'cm³ (ccm) in Liter und Liter in cm³',
      title: 'Kubikzentimeter in Liter umrechnen (cm³ in l) | LIVDAR',
      description: 'Kubikzentimeter (cm³, ccm) in Liter umrechnen und Liter in cm³: 1 Liter sind 1000 cm³, 1600 cm³ sind 1,6 l. Für Hubraum, Behälter und Schulaufgaben.',
      h1: 'Kubikzentimeter in Liter und Liter in cm³ umrechnen', intro: 'Geben Sie ein Volumen in cm³ (ccm) ein; wählen Sie Liter, um in die andere Richtung zu rechnen.',
      answer: '1 Liter hat genau 1000 cm³, und 1 cm³ ist genau 1 ml. Für cm³ in Liter teilen Sie durch 1000: 1600 cm³ Hubraum sind 1,6 l, 125 cm³ sind 0,125 l. Für Liter in cm³ multiplizieren Sie mit 1000: 1,5 l sind 1500 cm³.',
      limits: ['Der Hubraum in Prospekten ist gerundet: Ein Motor mit 1,6 l kann im Fahrzeugschein zum Beispiel 1598 cm³ haben.', 'Kubikzentimeter messen den Raum, nicht das Gewicht; für Gramm brauchen Sie die Dichte des Stoffes.'],
      examples: { engine: 'Motor mit 1600 cm³', litre: '1,5 Liter', cc125: 'Roller mit 125 cm³' },
    },
    'barrels-to-liters': {
      slug: 'barrel-in-liter', name: 'Barrel in Liter', line: 'Barrel Öl in Liter und Liter in Barrel',
      title: 'Barrel in Liter: 1 Barrel Öl = 158,99 Liter | LIVDAR',
      description: 'Barrel Öl in Liter umrechnen und Liter in Barrel: 1 Barrel (bbl) sind 158,99 Liter oder 42 US-Gallonen. Mit Kubikmetern und einer Tabelle naher Werte.',
      h1: 'Barrel in Liter umrechnen', intro: 'Geben Sie eine Menge in Barrel ein; wählen Sie Liter, um in die andere Richtung zu rechnen.',
      answer: 'Ein Barrel Rohöl sind genau 42 US-Gallonen, also 158,987 Liter, rund 159 Liter. 100 Barrel sind 15.898,7 Liter oder 15,9 m³. In die andere Richtung teilen Sie durch 158,987: 1000 Liter sind 6,29 Barrel.',
      limits: ['Gemeint ist das Ölfass mit 42 US-Gallonen; das US-Fass für andere Flüssigkeiten hat 31,5 Gallonen, das britische Bierfass 36 britische Gallonen.', 'Gehandelte Ölmengen werden auf eine Bezugstemperatur umgerechnet; dieser Rechner ändert nur die Einheit.'],
      examples: { one: '1 Barrel', hundred: '100 Barrel', kl: '1000 Liter' },
    },
    'kmh-to-ms': {
      slug: 'ms-in-kmh', name: 'm/s in km/h', line: 'Meter pro Sekunde in km/h und km/h in m/s', defaults: { from: 'ms', value: 10 },
      title: 'm/s in km/h umrechnen und km/h in m/s | LIVDAR',
      description: 'Meter pro Sekunde in km/h umrechnen und km/h in m/s: Faktor 3,6, 10 m/s sind 36 km/h. Mit mph, Knoten und einer Tabelle für Wind, Sport und Physik.',
      h1: 'Meter pro Sekunde in km/h und km/h in m/s umrechnen', intro: 'Geben Sie eine Geschwindigkeit in m/s ein; wählen Sie km/h, um in Meter pro Sekunde umzurechnen.',
      answer: '1 m/s sind genau 3,6 km/h, denn eine Stunde hat 3600 Sekunden und ein Kilometer 1000 Meter. Für m/s in km/h multiplizieren Sie mit 3,6: 10 m/s sind 36 km/h. Für km/h in m/s teilen Sie durch 3,6: 50 km/h sind 13,89 m/s, 130 km/h sind 36,11 m/s.',
      limits: ['Windangaben im Wetterbericht sind Mittelwerte, oft über 10 Minuten; Böen können deutlich stärker sein.', 'In Physikaufgaben runden Sie erst im letzten Schritt, sonst summieren sich die Rundungsfehler.'],
      examples: { city: '50 km/h in der Stadt', wind: 'Wind mit 10 m/s', motorway: '130 km/h' },
    },
    'pounds-to-grams': {
      slug: 'pfund-in-gramm', name: 'Pfund in Gramm', line: 'Englisches Pfund (lb) in Gramm und g in lb',
      title: 'Pfund in Gramm: 1 lb = 453,59 g, 1 Pfund = 500 g | LIVDAR',
      description: '1 lb in Gramm umrechnen und g in lb: Das englische Pfund hat 453,59 g, das deutsche Pfund auf dem Markt 500 g. Mit kg, Unzen und Wertetabelle.',
      h1: 'Pfund (lb) in Gramm umrechnen', intro: 'Geben Sie ein Gewicht in englischen Pfund (lb) ein; wählen Sie Gramm, um in lb umzurechnen.',
      options: { from: { lb: 'Englische Pfund (lb)', g: 'Gramm (g)', kg: 'Kilogramm (kg)', oz: 'Unzen (oz)' } },
      out: { lb: 'Englische Pfund (lb)' },
      answer: 'Es gibt zwei Pfund. In Deutschland meint 1 Pfund umgangssprachlich 500 g, ein halbes Pfund Butter also 250 g. Das Pfund aus britischen und amerikanischen Rezepten (lb) hat genau 453,59237 g; damit rechnet dieser Rechner: 1 lb sind 453,59 g, 5 lb sind 2267,96 g. Umgekehrt sind 250 g nur 0,551 lb.',
      limits: ['Für das deutsche Pfund brauchen Sie keinen Rechner: Pfund mal 500 ergibt Gramm. Es ist keine gesetzliche Einheit mehr, auf Packungen stehen g oder kg.', 'Auf amerikanischen Packungen ist 1 lb oft auf 454 g gerundet.'],
      examples: { lb1: '1 lb', flour: '5 lb Mehl', coffee: '250 g Kaffee' },
    },
  },
  fr: {
    'cm-to-mm': {
      slug: 'cm-en-mm', name: 'cm en mm', line: 'Centimètres en millimètres et mm en cm',
      title: 'Convertir cm en mm et mm en cm (tableau) | LIVDAR',
      description: 'Convertissez des centimètres en millimètres et des mm en cm : 1 cm vaut 10 mm, 45 mm font 4,5 cm. Avec les pouces et un tableau de valeurs proches.',
      h1: 'Convertir des cm en mm et des mm en cm', intro: 'Saisissez une longueur en centimètres ; choisissez les millimètres pour convertir des mm en cm.',
      answer: '1 cm vaut exactement 10 mm. Pour convertir des cm en mm, multipliez par 10 : 2,5 cm font 25 mm, 100 cm font 1000 mm. Pour convertir des mm en cm, divisez par 10 : 45 mm font 4,5 cm, 100 mm font 10 cm.',
      limits: ['Pour les surfaces et les volumes, le facteur change : 1 cm² vaut 100 mm² et 1 cm³ vaut 1000 mm³.', 'Les plans et les pièces mécaniques sont cotés en mm, les meubles et les vêtements plutôt en cm ; vérifiez l’unité avant de couper ou de commander.'],
      examples: { ruler: '2,5 cm sur la règle', screw: 'Vis de 45 mm', rain: '0,3 cm d’épaisseur' },
    },
    'cc-to-ml': {
      slug: 'ml-en-cm3', name: 'ml en cm³', line: 'Millilitres en cm³ (cc) et cm³ en ml', defaults: { from: 'ml', value: 250 },
      title: 'Convertir ml en cm³ : 1 ml = 1 cm³ (cc) | LIVDAR',
      description: 'Convertissez des millilitres en cm³ et des cm³ (cc) en ml : 1 ml vaut exactement 1 cm³. Avec les litres, les pouces cubes et un tableau de valeurs proches.',
      h1: 'Convertir des ml en cm³ et des cm³ en ml', intro: 'Saisissez un volume en millilitres ; choisissez les centimètres cubes pour convertir des cm³ (cc) en ml.',
      answer: '1 ml vaut exactement 1 cm³ : le nombre ne change pas, seul le nom de l’unité change. 250 ml font 250 cm³ et 5 cc font 5 ml. « cc » est une abréviation courante, mais non officielle, de centimètre cube. Pour obtenir des litres, divisez par 1000 : 1600 ml font 1,6 L.',
      limits: ['Les cylindrées sont arrondies dans les brochures : un moteur vendu comme 1,6 L peut faire 1598 cm³ sur la carte grise.', 'Pour un médicament, suivez l’unité et la dose de la notice ou de l’ordonnance ; le convertisseur ne vérifie aucune dose.'],
      examples: { syringe: 'Seringue de 5 cc', engine: 'Moteur de 250 cc', ml: '1600 ml' },
    },
    'dm-to-meters': {
      slug: 'dm-en-m', name: 'dm en m', line: 'Décimètres en mètres et mètres en dm',
      title: 'Convertir dm en m et mètres en décimètres | LIVDAR',
      description: 'Convertissez des décimètres en mètres et des m en dm : 10 dm font 1 m, 25 dm font 2,5 m. Avec les centimètres, les pouces et un tableau, utile pour l’école.',
      h1: 'Convertir des dm en m et des m en dm', intro: 'Saisissez une longueur en décimètres ; choisissez les mètres pour convertir des m en dm.',
      answer: '1 m vaut exactement 10 dm, et 1 dm vaut 10 cm. Pour convertir des dm en m, divisez par 10 : 25 dm font 2,5 m, 7 dm font 0,7 m. Pour convertir des m en dm, multipliez par 10 : 1,8 m fait 18 dm.',
      limits: ['Pour les surfaces et les volumes, le facteur change : 1 m² vaut 100 dm² et 1 m³ vaut 1000 dm³ ; 1 dm³ est exactement 1 litre.', 'Les plans de construction utilisent le mm, le cm ou le m, rarement le dm ; vérifiez l’unité indiquée.'],
      examples: { dm25: '25 dm de long', seven: '7 dm de long', m18: '1,8 m' },
    },
  },
  it: {
    'cm-to-mm': {
      slug: 'cm-in-mm', name: 'cm in mm', line: 'Centimetri in millimetri e mm in cm',
      title: 'Convertire cm in mm e mm in cm (tabella) | LIVDAR',
      description: 'Converti centimetri in millimetri e mm in cm: 1 cm è uguale a 10 mm, 45 mm sono 4,5 cm. Con i pollici e una tabella di valori vicini per viti, mobili e disegni.',
      h1: 'Convertire cm in mm e mm in cm', intro: 'Inserisci una lunghezza in centimetri; scegli i millimetri per passare da mm a cm.',
      answer: '1 cm è esattamente 10 mm. Da cm a mm moltiplica per 10: 2,5 cm sono 25 mm, 100 cm sono 1000 mm. Da mm a cm dividi per 10: 45 mm sono 4,5 cm, 100 mm sono 10 cm.',
      limits: ['Per superfici e volumi il fattore cambia: 1 cm² sono 100 mm² e 1 cm³ sono 1000 mm³.', 'I disegni tecnici e i mobili sono quotati di solito in mm, le misure del corpo in cm; controlla l’unità prima di tagliare o ordinare.'],
      examples: { ruler: '2,5 cm sul righello', screw: 'Vite da 45 mm', rain: '0,3 cm di spessore' },
    },
    'feet-to-cm': {
      slug: 'piedi-in-cm', name: 'Piedi in cm', line: 'Piedi (ft) in centimetri e cm in piedi',
      title: 'Piedi in cm: convertire feet in centimetri | LIVDAR',
      description: 'Converti piedi (feet, ft) in centimetri e cm in piedi: 1 piede è 30,48 cm, 6 piedi sono 182,88 cm. Con pollici, metri e una tabella di valori vicini.',
      h1: 'Convertire piedi in cm e cm in piedi', intro: 'Inserisci una misura in piedi; scegli i centimetri per passare da cm a piedi.',
      answer: 'Un piede (foot, ft) è esattamente 30,48 cm. Da piedi a cm moltiplica per 30,48: 5 piedi sono 152,4 cm, 6 piedi sono 182,88 cm, 7 piedi sono 213,36 cm. Da cm a piedi dividi per 30,48: 180 cm sono 5,91 piedi, cioè circa 5 piedi e 11 pollici.',
      limits: ['Le altezze si scrivono in piedi e pollici: 5\'6" è 5 piedi e 6 pollici, cioè 5,5 piedi e 167,64 cm, non 5,6 piedi. Per usare il convertitore dividi i pollici per 12 e somma il risultato ai piedi.', 'Negli annunci di mobili le misure possono essere nominali; misura la porta e il pezzo reale prima di ordinare.'],
      examples: { tall: 'Persona alta 6 piedi', height: 'Altezza di 180 cm', desk: 'Scrivania di 90 cm' },
    },
    'nanometers-to-meters': {
      slug: 'nm-in-m', name: 'nm in m', line: 'Nanometri in metri e metri in nanometri',
      title: 'Convertire nm in m: nanometri in metri | LIVDAR',
      description: 'Converti nanometri (nm) in metri e metri in nm: 1 nm è un miliardesimo di metro, 550 nm sono 0,00000055 m. Anche in millimetri, con una tabella di valori vicini.',
      h1: 'Convertire nanometri in metri', intro: 'Inserisci una lunghezza in nanometri; scegli i metri per convertire nell’altro senso.',
      answer: '1 nm è un miliardesimo di metro: 0,000000001 m, cioè 10⁻⁹ m. Da nm a m dividi per 1.000.000.000: la luce verde da 550 nm ha una lunghezza d’onda di 0,00000055 m, cioè 5,5 × 10⁻⁷ m. 1000 nm sono 1 micrometro, 0,000001 m.',
      limits: ['La sigla nm indica qui i nanometri: il newton metro si scrive N·m e il miglio nautico spesso NM; per quelle misure servono altri convertitori.', 'Il “3 nm” dei chip è un nome commerciale del processo, non una misura reale.'],
      examples: { green: 'Luce verde da 550 nm', micro: '1000 nm', m: '0,000001 m' },
    },
  },
  es: {
    'kmh-to-ms': {
      slug: 'ms-a-kmh', name: 'm/s a km/h', line: 'Metros por segundo a km/h y km/h a m/s', defaults: { from: 'ms', value: 10 },
      title: 'Convertir m/s a km/h y km/h a m/s | LIVDAR',
      description: 'Convierte metros por segundo a kilómetros por hora y km/h a m/s: 1 m/s son 3,6 km/h, 10 m/s son 36 km/h. Con mph, nudos y una tabla de valores cercanos.',
      h1: 'Convertir m/s a km/h y km/h a m/s', intro: 'Introduce una velocidad en metros por segundo; elige km/h para convertir a m/s.',
      answer: '1 m/s son exactamente 3,6 km/h, porque una hora tiene 3600 segundos y un kilómetro 1000 metros. De m/s a km/h multiplica por 3,6: 10 m/s son 36 km/h. De km/h a m/s divide entre 3,6: 50 km/h son 13,89 m/s y 130 km/h son 36,11 m/s.',
      limits: ['El viento de los pronósticos es una media, a menudo de 10 minutos; las rachas pueden ser bastante más fuertes.', 'En los problemas de física, redondea solo en el último paso para no acumular errores.'],
      examples: { city: '50 km/h en ciudad', wind: 'Viento de 10 m/s', motorway: '130 km/h' },
    },
  },
  pt: {
    'cm-to-mm': {
      slug: 'mm-para-cm', name: 'mm para cm', line: 'Milímetros para centímetros e cm para mm', defaults: { from: 'mm', value: 100 },
      title: 'Converter mm para cm e cm para mm (com tabela) | LIVDAR',
      description: 'Converta milímetros para centímetros e cm para mm: 10 mm são 1 cm, 100 mm são 10 cm. Com polegadas e uma tabela de valores próximos para móveis e projetos.',
      h1: 'Converter mm para cm e cm para mm', intro: 'Digite uma medida em milímetros; escolha centímetros para converter cm para mm.',
      answer: '1 cm tem exatamente 10 mm. De mm para cm, divida por 10: 100 mm são 10 cm, 45 mm são 4,5 cm. De cm para mm, multiplique por 10: 2,5 cm são 25 mm, 100 cm são 1000 mm.',
      limits: ['Em áreas e volumes o fator muda: 1 cm² são 100 mm² e 1 cm³ são 1000 mm³.', 'Projetos e móveis planejados costumam vir em mm, medidas do corpo em cm; confira a unidade antes de cortar ou encomendar.'],
      examples: { ruler: '2,5 cm na régua', screw: 'Parafuso de 45 mm', rain: '0,3 cm de espessura' },
    },
    'feet-to-cm': {
      slug: 'pes-para-cm', name: 'Pés para cm', line: 'Pés (ft) para centímetros e cm para pés',
      title: 'Pés para cm: converter feet em centímetros | LIVDAR',
      description: 'Converta pés (feet, ft) para centímetros e cm para pés: 1 pé são 30,48 cm, 6 pés são 182,88 cm. Com polegadas, metros e uma tabela de valores próximos.',
      h1: 'Converter pés para cm e cm para pés', intro: 'Digite uma medida em pés; escolha centímetros para converter cm para pés.',
      answer: 'Um pé (foot, ft) tem exatamente 30,48 cm. De pés para cm, multiplique por 30,48: 5 pés são 152,4 cm, 6 pés são 182,88 cm. De cm para pés, divida por 30,48: 180 cm são 5,91 pés, ou cerca de 5 pés e 11 polegadas.',
      limits: ['Alturas são escritas em pés e polegadas: 5\'6" são 5 pés e 6 polegadas, ou 5,5 pés e 167,64 cm, e não 5,6 pés. Para usar o conversor, divida as polegadas por 12 e some o resultado aos pés.', 'Pé aqui é a unidade inglesa de medida, não o número de calçado, que tem tabela própria.'],
      examples: { tall: 'Pessoa de 6 pés de altura', height: 'Altura de 180 cm', desk: 'Mesa de 90 cm' },
    },
    'kmh-to-ms': {
      slug: 'ms-para-kmh', name: 'm/s para km/h', line: 'Metros por segundo para km/h e km/h para m/s', defaults: { from: 'ms', value: 10 },
      title: 'Converter m/s para km/h e km/h para m/s | LIVDAR',
      description: 'Converta metros por segundo para quilômetros por hora e km/h para m/s: 1 m/s são 3,6 km/h, 10 m/s são 36 km/h. Com mph, nós e uma tabela de valores próximos.',
      h1: 'Converter m/s para km/h e km/h para m/s', intro: 'Digite uma velocidade em metros por segundo; escolha km/h para converter em m/s.',
      answer: '1 m/s são exatamente 3,6 km/h, porque uma hora tem 3600 segundos e um quilômetro tem 1000 metros. De m/s para km/h, multiplique por 3,6: 10 m/s são 36 km/h. De km/h para m/s, divida por 3,6: 50 km/h são 13,89 m/s e 130 km/h são 36,11 m/s.',
      limits: ['O vento da previsão é uma média, muitas vezes de 10 minutos; as rajadas podem ser bem mais fortes.', 'Em exercícios de física, arredonde só no último passo para não acumular erros.'],
      examples: { city: '50 km/h na cidade', wind: 'Vento de 10 m/s', motorway: '130 km/h' },
    },
  },
  pl: {
    'cm-to-mm': {
      slug: 'mm-na-cm', name: 'mm na cm', line: 'Milimetry na centymetry i cm na mm', defaults: { from: 'mm', value: 100 },
      title: 'mm na cm: przelicznik, także cm na mm | LIVDAR',
      description: 'Przelicz milimetry na centymetry i cm na mm: 10 mm to 1 cm, 100 mm to 10 cm, 300 mm to 30 cm. Z calami i tabelą zbliżonych wartości.',
      h1: 'Przelicz mm na cm i cm na mm', intro: 'Wpisz długość w milimetrach; wybierz centymetry, aby przeliczyć cm na mm.',
      answer: '1 cm to dokładnie 10 mm. Aby przeliczyć mm na cm, podziel przez 10: 10 mm to 1 cm, 100 mm to 10 cm, 300 mm to 30 cm, 1000 mm to 100 cm. Aby przeliczyć cm na mm, pomnóż przez 10: 2,5 cm to 25 mm.',
      limits: ['Dla pól i objętości przelicznik jest inny: 1 cm² to 100 mm², a 1 cm³ to 1000 mm³.', 'Rysunki techniczne i meble wymiaruje się zwykle w mm, a wymiary ciała w cm; sprawdź jednostkę przed cięciem lub zamówieniem.'],
      examples: { ruler: '2,5 cm na linijce', screw: 'Śruba 45 mm', rain: '0,3 cm grubości' },
    },
    'dm-to-meters': {
      slug: 'dm-na-m', name: 'dm na m', line: 'Decymetry na metry i metry na dm',
      title: 'dm na m: ile decymetrów ma metr, przelicznik | LIVDAR',
      description: 'Przelicz decymetry na metry i m na dm: 1 m to 10 dm, 1 dm to 0,1 m, czyli 10 cm. Z centymetrami, calami i tabelą, także do zadań szkolnych.',
      h1: 'Przelicz dm na m i m na dm', intro: 'Wpisz długość w decymetrach; wybierz metry, aby przeliczyć m na dm.',
      answer: '1 m to dokładnie 10 dm, a 1 dm to 0,1 m, czyli 10 cm. Aby przeliczyć dm na metry, podziel przez 10: 25 dm to 2,5 m, 7 dm to 0,7 m. Aby przeliczyć metry na dm, pomnóż przez 10: 1,8 m to 18 dm.',
      limits: ['Dla pól i objętości przelicznik jest inny: 1 m² to 100 dm², 1 m³ to 1000 dm³, a 1 dm³ to dokładnie 1 litr.', 'Na planach budowlanych używa się mm, cm lub m, rzadko dm; sprawdź jednostkę na rysunku.'],
      examples: { dm25: '25 dm długości', seven: '7 dm długości', m18: '1,8 m' },
    },
    'feet-to-cm': {
      slug: 'stopy-na-cm', name: 'Stopy na cm', line: 'Stopy (ft) na centymetry i cm na stopy',
      title: 'Stopy na cm: ile to cm, przelicznik ft na cm | LIVDAR',
      description: 'Przelicz stopy (ft) na centymetry i cm na stopy: 1 stopa to 30,48 cm, 6 stóp to 182,88 cm. Z calami, metrami i tabelą zbliżonych wartości.',
      h1: 'Przelicz stopy na cm i cm na stopy', intro: 'Wpisz wartość w stopach; wybierz centymetry, aby przeliczyć cm na stopy.',
      answer: '1 stopa (ft) to dokładnie 30,48 cm. Aby przeliczyć stopy na cm, pomnóż przez 30,48: 5 stóp to 152,4 cm, 6 stóp to 182,88 cm. Aby przeliczyć cm na stopy, podziel przez 30,48: 180 cm to 5,91 stopy, czyli około 5 stóp i 11 cali.',
      limits: ['Wzrost podaje się w stopach i calach: 5\'6" to 5 stóp i 6 cali, czyli 5,5 stopy i 167,64 cm, a nie 5,6 stopy. Aby użyć kalkulatora, podziel cale przez 12 i dodaj wynik do stóp.', 'Długość stopy do doboru butów to inna sprawa: rozmiary obuwia mają własną tabelę.'],
      examples: { tall: 'Wzrost 6 stóp', height: 'Wzrost 180 cm', desk: 'Biurko 90 cm' },
    },
    'acres-to-hectares': {
      slug: 'akr-na-hektar', name: 'Akry na hektary', line: 'Akry na hektary i hektary na akry', defaults: { value: 1 },
      title: 'Akr na hektar: ile to ha, przelicznik akrów | LIVDAR',
      description: 'Przelicz akry na hektary i ha na akry: 1 akr to 0,4047 ha, czyli 4046,86 m² lub około 40,5 ara. Z metrami kwadratowymi i tabelą zbliżonych wartości.',
      h1: 'Przelicz akry na hektary i hektary na akry', intro: 'Wpisz powierzchnię w akrach; wybierz hektary, aby przeliczyć ha na akry.',
      answer: '1 akr to 0,4047 ha, czyli 4046,86 m² albo około 40,5 ara. Aby przeliczyć akry na hektary, pomnóż przez 0,4047: 10 akrów to 4,05 ha. W drugą stronę pomnóż hektary przez 2,471: 5 ha to 12,36 akra.',
      limits: ['Akr to miara angielska i amerykańska, a ar to 100 m²: nie są tym samym, mimo podobnej nazwy.', 'Powierzchnia działki w ogłoszeniu bywa zaokrąglona; w Polsce sprawdź ją w ewidencji gruntów i budynków.'],
      examples: { plot: 'Działka 10 akrów', vineyard: 'Winnica 5 ha', lot: 'Ćwierć akra' },
    },
    'hp-to-kw': {
      slug: 'kw-na-km', name: 'kW na KM', line: 'Kilowaty na konie mechaniczne i KM na kW', defaults: { from: 'kw', back: 'ps', value: 100 },
      title: 'kW na KM: przelicznik kilowatów na konie mechaniczne | LIVDAR',
      description: 'Przelicz kW na KM i konie mechaniczne na kilowaty: 1 kW to 1,36 KM, 100 kW to 136 KM, 150 KM to 110,3 kW. Dla mocy z dowodu rejestracyjnego i ogłoszeń.',
      h1: 'Przelicz kW na KM i KM na kW', intro: 'Wpisz moc w kilowatach; wybierz konie mechaniczne, aby przeliczyć KM na kW.',
      labels: { value: 'Moc', from: 'Z jednostki', back: 'Kilowaty przelicz na' },
      options: { from: { hp: 'Konie angielskie (hp)', kw: 'Kilowaty (kW)', ps: 'Konie mechaniczne (KM)', w: 'Waty (W)' }, back: { hp: 'Konie angielskie (hp)', ps: 'Konie mechaniczne (KM)' } },
      out: { hp: 'Konie angielskie (hp)', ps: 'Konie mechaniczne (KM)' },
      answer: '1 KM to dokładnie 735,49875 W, czyli około 0,7355 kW, a 1 kW to 1,36 KM. Aby przeliczyć kW na KM, pomnóż przez 1,36: 77 kW to 104,7 KM, 100 kW to 136 KM. Aby przeliczyć KM na kW, pomnóż przez 0,7355: 110 KM to 80,9 kW, 150 KM to 110,3 kW.',
      method: 'kW = KM x 0,73549875; KM = kW / 0,73549875 (1 kW = 1,359621617 KM); 1 hp = 0,7456998716 kW.',
      limits: ['W dowodzie rejestracyjnym moc podana jest w kW (pole P.2); KM w ogłoszeniach to wartość po przeliczeniu, zwykle zaokrąglona.', 'Angielski hp ma 745,7 W i jest o około 1,4% większy od KM: 150 hp to 152,1 KM.'],
      examples: { car: 'Auto 150 hp (dane z USA)', ps: 'Auto 110 KM', kw: '77 kW z dowodu' },
    },
  },
  ja: {
    'kmh-to-ms': {
      slug: 'jisoku-byosoku-kansan', name: '時速・秒速の換算', line: '時速（km/h）を秒速（m/s）に、秒速を時速に換算',
      title: '時速と秒速の変換：km/hとm/sを換算 | LIVDAR',
      description: '時速（km/h）を秒速（m/s）に、秒速を時速に変換します。秒速1 mは時速3.6 km、時速50 kmは秒速13.89 mです。マイル毎時とノット、近い値の換算表も表示します。',
      h1: '時速と秒速を変換', intro: '時速（km/h）を入力してください。単位を秒速（m/s）に切り替えると、秒速から時速に変換できます。',
      answer: '秒速1 m（1 m/s）はちょうど時速3.6 kmです。1時間は3600秒、1 kmは1000 mだからです。時速を秒速にするには3.6で割り、時速50 kmは秒速13.89 m、時速130 kmは秒速36.11 mです。秒速を時速にするには3.6を掛け、秒速10 mは時速36 kmです。',
      limits: ['天気予報の風速は10分間の平均値です。瞬間風速はそれより大きくなることがあります。', '理科や物理の問題では、途中で丸めず最後に四捨五入してください。'],
      examples: { city: '時速50 km', wind: '風速10 m/s', motorway: '時速130 km' },
    },
    'kg-to-newtons': {
      slug: 'newton-kg-kansan', name: 'ニュートン・kgの換算', line: 'ニュートン（N）をkgに、kgをニュートンに換算', defaults: { from: 'n', value: 100 },
      title: 'ニュートンとkgの換算：Nとkgfを相互に変換 | LIVDAR',
      description: 'ニュートン（N）をkgに、kgをNに換算します。1 kgの物体にはたらく重力は9.80665 N、100 Nは約10.2 kgの重さです。kNとlbf、近い値の換算表も表示します。',
      h1: 'ニュートン（N）とkgを換算', intro: '力をニュートン（N）で入力してください。単位を重量キログラム（kgf）に切り替えると、kgからNに換算できます。',
      answer: '地球上で質量1 kgの物体にはたらく重力は9.80665 Nです。Nをkgにするには9.80665で割り、100 Nは約10.2 kg、1 Nは約0.102 kg（約102 g）の重さにあたります。kgをNにするには9.80665を掛け、25 kgは245.17 Nです。学校の問題では9.8や10で計算することもあります。',
      limits: ['kgは質量、Nは力の単位です。この換算は地球上での重さ（重量キログラム、kgf）についてのものです。', '重力加速度は赤道と極で約0.5%違います。ここでは標準重力加速度9.80665 m/s²を使います。'],
      examples: { one: '1 kg', bag: '25 kgの袋', n100: '100 N' },
    },
  },
};

export const CONVERT_LOCAL_L10N = Object.fromEntries(Object.entries(PAGES).map(([lang, pages]) =>
  [lang, Object.fromEntries(Object.entries(pages).map(([enSlug, own]) => [enSlug, page(lang, enSlug, own)]))]));
