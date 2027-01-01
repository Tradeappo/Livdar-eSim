// Generated localized pages of the converter family: one entry per pair
// converter and language, built from the converter spec, the unit glossary
// (./units-glossary.js) and the sentence templates below. Nothing is written
// by hand per page: the factors and every number in the text come from the
// same unit table the engine uses, formatted with Intl for the language.
//
// A hand-written entry (de.js, families/convert.js ...) always wins: the
// generator skips a tool that has one, and skips a page whose slug is already
// used in that language. Generated pages are HOLD like every localized page:
// preview only, noindex, outside sitemaps, until the owner approves them.

import { symbolIn } from '../symbols.js';
import { UNIT_TABLES } from '../../engines/units.js';
import { TEMPERATURE, COMPOUND } from '../../families/convert.js';
import { UNIT_NAMES, DIM_NAMES } from './units-glossary.js';

export const AUTO_LANGS = ['de', 'fr', 'es', 'it', 'pt', 'pl', 'id', 'ja', 'ko'];
const INTL = { de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it-IT', pt: 'pt-BR', pl: 'pl-PL', id: 'id-ID', ja: 'ja-JP', ko: 'ko-KR' };

const nf = (lang, x, sig) => new Intl.NumberFormat(INTL[lang], { maximumSignificantDigits: sig }).format(x === 0 ? 0 : Number(x.toPrecision(sig)));
const list = (lang, xs) => new Intl.ListFormat(INTL[lang], { type: 'conjunction' }).format(xs);
const symbolOf = (dim, code, lang) => symbolIn(lang, dim === 'temperature' ? TEMPERATURE[code][1] : UNIT_TABLES[dim].units[code][1]);
const factorOf = (dim, code) => UNIT_TABLES[dim].units[code][2];

// Glossary entry of a unit: { name, token } (token: slug part for ja and ko).
export function unitName(lang, dim, code) {
  const raw = UNIT_NAMES[lang]?.[`${dim}.${code}`] ?? (dim === 'distance' ? UNIT_NAMES[lang]?.[`length.${code}`] : undefined);
  if (!raw) return null;
  const [name, token] = raw.split('|');
  return { name, token };
}
// Running text: lower-case the first letter of a name ('Litres' -> 'litres'),
// not in German (nouns) and not before a capital ('US-Cups', 'UK').
const low = (lang, s) => (lang === 'de' || lang === 'ja' || lang === 'ko' || !/^\p{Lu}\p{Ll}/u.test(s) ? s : s[0].toLowerCase() + s.slice(1));
const bare = (s) => s.replace(/ \([^)]*\)$/, '');
const slugPart = (lang, u) => {
  if (lang === 'ja' || lang === 'ko') return u.token;
  let s = bare(u.name).toLowerCase();
  if (lang === 'de') s = s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  return s.replace(/ł/g, 'l').replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
};

// Value of `v` in unit `from` expressed in unit `to`.
function convert(dim, v, from, to) {
  if (dim === 'temperature') return TEMPERATURE[to][3](TEMPERATURE[from][2](v));
  return (v * factorOf(dim, from)) / factorOf(dim, to);
}

// The limit that fits the pair best, by kind of unit.
function limitKind(spec) {
  const codes = [spec.a, spec.b, ...(spec.also || [])];
  if (spec.dim === 'volume') return codes.some((c) => /Us$|Uk$/.test(c)) ? 'usVolume' : 'volume';
  if (spec.dim === 'mass') return codes.some((c) => /^ton|^t$/.test(c)) ? 'ton' : 'mass';
  if (spec.dim === 'distance') return 'length';
  return spec.dim;
}

// Titles of pairs whose names leave no room for the symbols people search with.
const TITLES = {
  'es:cm3-ml': 'Convertir centímetros cúbicos a mililitros (cc a ml) | LIVDAR',
  'es:kpa-psi': 'Convertir kilopascales a psi (kPa a psi y al revés) | LIVDAR',
  'es:mpa-psi': 'Convertir megapascales a psi (MPa a psi y al revés) | LIVDAR',
  'pt:cm3-ml': 'Converter cc para ml (centímetros cúbicos para mililitros) | LIVDAR',
};

// Added to the weight limit when the pair has the pound (lb) and the market
// uses the same word for another weight.
const POUND_NOTE = {
  fr: ' La livre de ce convertisseur est la livre anglo-saxonne (lb) ; en France, « une livre » désigne couramment 500 g.',
};

// Sentence templates. Arguments: A, B (names as in a list), a, b (names in
// running text), sa, sb (symbols), X (factor a->b), Y (factor b->a).
const T = {
  de: {
    // A unit name led by an adjective ('Britische Gallonen') is lower case inside
    // a phrase; between symbols 'nach' replaces 'in' when a symbol is 'in' (inch).
    lc: (s) => s.replace(/(^|[ (])(Britische|Englische|Physikalische) /g, (m, pre, w) => `${pre}${w.toLowerCase()} `),
    to: (p) => (p.sa === 'in' || p.sb === 'in' ? 'nach' : 'in'),
    name: (p) => `${p.A} in ${T.de.lc(p.B)}`, line: (p) => `${p.A} in ${T.de.lc(p.B)} und ${T.de.lc(p.B)} in ${T.de.lc(p.A)}`, slug: (x, y) => `${x}-in-${y}`,
    title: [
      (p) => `${p.A} in ${T.de.lc(p.B)} umrechnen (${p.sa} ${T.de.to(p)} ${p.sb} und zurück) | LIVDAR`,
      (p) => `${p.A} in ${T.de.lc(p.B)} umrechnen (${p.sa} ${T.de.to(p)} ${p.sb}) | LIVDAR`,
      (p) => `${p.A} in ${T.de.lc(p.B)} (${p.sa} ${T.de.to(p)} ${p.sb}) | LIVDAR`,
      (p) => `${p.A} in ${T.de.lc(p.B)} umrechnen | LIVDAR`,
      (p) => `${p.sa} ${T.de.to(p)} ${p.sb} umrechnen | LIVDAR`,
    ],
    description: (p) => `Rechnen Sie ${T.de.lc(p.A)} in ${T.de.lc(p.B)} um und ${T.de.lc(p.B)} in ${T.de.lc(p.A)}: ${p.rule}. ${p.also ? `Auch in ${T.de.lc(p.also)}, mit Umrechnungstabelle.` : 'Mit Umrechnungstabelle.'}`,
    h1: (p) => `${p.A} in ${T.de.lc(p.B)} umrechnen`, intro: (p) => `Geben Sie einen Wert in ${T.de.lc(p.A)} ein; wählen Sie ${T.de.lc(p.B)} als Einheit, um in die andere Richtung zu rechnen.`,
    from: 'Von', back: 'Umrechnen in', headline: 'Umgerechnet', cols: { from: 'Eingegeben', to: 'Umgerechnet' },
    answer: (p) => `1 ${p.sa} entspricht ${p.X} ${p.sb}, und 1 ${p.sb} entspricht ${p.Y} ${p.sa}. Um ${T.de.lc(p.A)} in ${T.de.lc(p.B)} umzurechnen, multiplizieren Sie den Wert mit ${p.X}; für die Gegenrichtung teilen Sie durch ${p.X}. Beispiele: ${p.examples}.${p.sa === 'lb' || p.sb === 'lb' ? ' Gemeint ist das englische Pfund (lb), nicht das deutsche Pfund von 500 g.' : ''}`,
    answerT: (p) => `${p.formula} Beispiele: ${p.examples}.`,
    factor: (p) => `Umrechnungsfaktor: 1 ${p.sa} = ${p.X10} ${p.sb}; 1 ${p.sb} = ${p.Y10} ${p.sa}.`, formula: 'Formel:',
    nist: 'Die Faktoren folgen aus den exakten Definitionen, die NIST aufführt (SP 811, Anhang B); nur die Anzeige wird gerundet.',
    nistT: 'Die Kelvin-Skala beginnt am absoluten Nullpunkt (0 K = -273,15 °C); die Formeln sind per Definition exakt (SI, NIST SP 811); nur die Anzeige wird gerundet.',
    limits: {
      input: 'Der Rechner rechnet nur Einheiten um: Messfehler und Rundungen im eingegebenen Wert bleiben im Ergebnis erhalten.',
      usVolume: 'Gleichnamige Einheiten sind nicht gleich groß: Ein US-Cup hat 236,6 ml, ein metrischer Cup 250 ml, eine US-Gallone 3,785 l und eine britische 4,546 l; prüfen Sie, woher die Angabe stammt.',
      volume: 'Ein Volumen sagt nichts über das Gewicht: Für Kilogramm brauchen Sie die Dichte des Stoffes.',
      ton: 'Das Wort Tonne steht für verschiedene Größen: 1000 kg (metrisch), 907,2 kg (US short ton) oder 1016 kg (britische long ton).',
      mass: 'Gewichtsangaben auf Verpackungen sind Nettowerte mit gesetzlicher Toleranz; die Umrechnung ändert daran nichts.',
      length: 'Bei Möbeln, Bauteilen und Strecken prüfen Sie, ob Nennmaße oder tatsächliche Maße gemeint sind.',
      area: 'Flächen in Inseraten können Wege, Mauern oder Gemeinschaftsflächen enthalten; nutzbar ist oft weniger.',
      speed: 'Tempolimits legt jedes Land selbst fest; der Rechner rechnet nur Zahlen um und nennt kein Limit.',
      temperature: 'Temperaturunterschiede rechnen sich anders als Temperaturen: 1 K Unterschied = 1 °C = 1,8 °F.',
      power: 'Die Nennleistung eines Motors wird am Prüfstand gemessen; an den Rädern kommt wegen Verlusten weniger an.',
      torque: 'Anzugsmomente von Schrauben stellen Sie immer nach den Angaben des Herstellers ein, in der Einheit, die er nennt.',
      force: 'Kilopond setzt die Normfallbeschleunigung 9,80665 m/s² voraus; es ist eine Kraft, keine Masse.',
      pressure: 'Reifen- und Manometerdruck ist meist Überdruck gegenüber der Umgebung, kein Absolutdruck.',
    },
  },
  fr: {
    // French text: the acre is a word, plural from 2 (2,47 acres, 0,25 acre);
    // a narrow no-break space goes before the semicolon of two formulas.
    text: (s) => s.replace(/(\d[\d\u202f]*(?:,\d+)?) acre\b/g, (m, n) => (Number(n.replace(/\u202f/g, '').replace(',', '.')) >= 2 ? `${n} acres` : m))
      .replace(/([^\s\u202f]); /g, '$1\u202f; '),
    // « en » before each unit of a list: en litres, en millilitres et en onces.
    en: (s) => list('fr', s.split(/, | et /).map((u) => `en ${u}`)),
    name: (p) => `${p.A} en ${p.b}`, line: (p) => `${p.A} en ${p.b}, et ${p.b} en ${p.a}`, slug: (x, y) => `${x}-en-${y}`,
    title: [(p) => `Conversion ${p.a} en ${p.b} (${p.sa} en ${p.sb} et inversement) | LIVDAR`, (p) => `Conversion ${p.sa} en ${p.sb} (${p.a} en ${p.b}) | LIVDAR`, (p) => `Conversion ${p.a} en ${p.b} | LIVDAR`, (p) => `Conversion ${p.sa} en ${p.sb} | LIVDAR`],
    // « et inversement » when both directions written out make it too long.
    description: (p) => [`des ${p.b} en ${p.a}`, 'inversement'].map((back) => T.fr.text(`Convertissez des ${p.a} en ${p.b} et ${back} : ${p.rule}. ${p.also ? `Également ${T.fr.en(p.also)}, avec un tableau de valeurs proches.` : 'Avec un tableau de valeurs proches.'}`))
      .reduce((full, short) => (full.length <= 175 ? full : short)),
    h1: (p) => `Convertir des ${p.a} en ${p.b}`, intro: (p) => `Saisissez une valeur en ${p.a} ; pour convertir dans l’autre sens, choisissez les ${p.b} comme unité de départ.`,
    from: 'De', back: 'Convertir en', headline: 'Résultat', cols: { from: 'Saisi', to: 'Converti' },
    answer: (p) => T.fr.text(`1 ${p.sa} vaut ${p.X} ${p.sb}, et 1 ${p.sb} vaut ${p.Y} ${p.sa}. Pour convertir des ${p.a} en ${p.b}, multipliez la valeur par ${p.X} ; dans l’autre sens, divisez par ${p.X}. Exemples : ${p.examples}.`),
    answerT: (p) => T.fr.text(`${p.formula} Exemples : ${p.examples}.`),
    factor: (p) => T.fr.text(`Facteur de conversion : 1 ${p.sa} = ${p.X10} ${p.sb} ; 1 ${p.sb} = ${p.Y10} ${p.sa}.`), formula: 'Formule :',
    nist: 'Les facteurs découlent des définitions exactes publiées par le NIST (SP 811, annexe B) ; seul l’affichage est arrondi.',
    nistT: 'L’échelle kelvin commence au zéro absolu (0 K = -273,15 °C) ; les formules sont exactes par définition (SI, NIST SP 811) ; seul l’affichage est arrondi.',
    limits: {
      input: 'Le convertisseur ne change que l’unité : les erreurs de mesure et les arrondis de la valeur saisie restent dans le résultat.',
      usVolume: 'Des unités du même nom n’ont pas la même taille : une tasse US fait 236,6 ml, une tasse métrique 250 ml, un gallon US 3,785 L et un gallon impérial 4,546 L ; vérifiez l’origine de la mesure.',
      volume: 'Un volume ne donne pas un poids : pour passer aux kilogrammes, il faut la masse volumique du produit.',
      ton: 'Le mot tonne recouvre plusieurs valeurs : 1\u202f000 kg (métrique), 907,2 kg (tonne courte US) ou 1\u202f016 kg (tonne longue UK).',
      mass: 'Les poids indiqués sur les emballages sont des poids nets avec une tolérance légale ; la conversion n’y change rien.',
      length: 'Pour un meuble, un matériau ou un trajet, vérifiez s’il s’agit de dimensions nominales ou réelles.',
      area: 'Une surface annoncée peut inclure des murs, des allées ou des parties communes ; la surface utile est souvent plus petite.',
      speed: 'Chaque pays fixe ses limitations de vitesse ; le convertisseur ne fait que convertir des nombres et n’indique aucune limite.',
      temperature: 'Un écart de température ne se convertit pas comme une température : 1 K d’écart = 1 °C = 1,8 °F.',
      power: 'La puissance nominale d’un moteur est mesurée au banc ; aux roues, il en arrive moins à cause des pertes.',
      torque: 'Pour serrer une vis, suivez toujours le couple indiqué par le fabricant, dans l’unité qu’il donne.',
      force: 'Le kilogramme-force suppose l’accélération normale de la pesanteur, 9,80665 m/s² ; c’est une force, pas une masse.',
      pressure: 'La pression d’un pneu ou d’un manomètre est en général une pression relative à l’air ambiant, pas une pression absolue.',
    },
  },
  es: {
    // Unit names carry the country ('galones estadounidenses'). A pair of two
    // American units names it once, at the end: 'galones a pintas (EE. UU.)'.
    us: (p) => {
      const us = / estadounidenses$/;
      if (!us.test(p.a) || !us.test(p.b)) return { ...p, ee: '' };
      const cut = (s) => s.replace(/ estadounidenses/g, '');
      return { ...p, A: cut(p.A), a: cut(p.a), b: cut(p.b), also: cut(p.also || ''), ee: ' (EE. UU.)' };
    },
    name: (p) => { const q = T.es.us(p); return `${q.A} a ${q.b}${q.ee}`; },
    line: (p) => { const q = T.es.us(p); return `${q.A} a ${q.b} y ${q.b} a ${q.a}${q.ee}`; },
    // Slugs keep the unit words they were published with ('galones-us', 'barriles').
    slug: (x, y) => [x, y].map((s) => s.replace(/-estadounidenses$/, '-us').replace(/-britanicas$/, '-uk').replace(/^barriles-de-petroleo$/, 'barriles')).join('-a-'),
    title: [
      (p) => { const q = T.es.us(p); return q.ee ? `Convertir ${q.a} a ${q.b}${q.ee} | LIVDAR` : `Convertir ${p.a} a ${p.b} (${p.sa} a ${p.sb} y al revés) | LIVDAR`; },
      (p) => `Convertir ${p.a} a ${p.b} | LIVDAR`, (p) => `Convertir ${p.sa} a ${p.sb} | LIVDAR`,
    ],
    description: (p) => { const q = T.es.us(p); return `Convierte ${q.a} a ${q.b} y ${q.b} a ${q.a}${q.ee}: ${p.rule}. ${q.also ? `También en ${q.also}, con una tabla de valores cercanos.` : 'Con una tabla de valores cercanos.'}`; },
    h1: (p) => { const q = T.es.us(p); return `Convertir ${q.a} a ${q.b}${q.ee}`; },
    intro: (p) => `Introduce un valor en ${p.a}; elige ${T.es.us(p).b} como unidad para convertir en el otro sentido.`,
    from: 'De', back: 'Convertir a', headline: 'Resultado', cols: { from: 'Introducido', to: 'Convertido' },
    answer: (p) => {
      const q = T.es.us(p);
      if (p.X === '1' && p.Y === '1') return `1 ${p.sa} equivale a 1 ${p.sb}, así que el número no cambia al pasar de ${q.a} a ${q.b} ni al revés. Ejemplos: ${p.examples}.`;
      return `1 ${p.sa} equivale a ${p.X} ${p.sb}, y 1 ${p.sb} equivale a ${p.Y} ${p.sa}. Para pasar de ${q.a} a ${q.b}, multiplica el valor por ${p.X}; en el otro sentido, divide entre ${p.X}. Ejemplos: ${p.examples}.`;
    },
    answerT: (p) => `${p.formula} Ejemplos: ${p.examples}.`,
    factor: (p) => `Factor de conversión: 1 ${p.sa} = ${p.X10} ${p.sb}; 1 ${p.sb} = ${p.Y10} ${p.sa}.`, formula: 'Fórmula:',
    nist: 'Los factores salen de las definiciones exactas que publica el NIST (SP 811, apéndice B); solo se redondea lo que se muestra.',
    nistT: 'La escala kelvin empieza en el cero absoluto (0 K = -273,15 °C); las fórmulas son exactas por definición (SI, NIST SP 811); solo se redondea lo que se muestra.',
    limits: {
      input: 'La calculadora solo cambia la unidad: los errores de medida y los redondeos del valor introducido siguen en el resultado.',
      usVolume: 'Unidades con el mismo nombre no miden lo mismo: una taza estadounidense tiene 236,6 ml, una taza métrica 250 ml, un galón estadounidense 3,785 L y un galón imperial 4,546 L; comprueba de dónde viene la medida.',
      volume: 'Un volumen no da un peso: para pasar a kilogramos hace falta la densidad del producto.',
      ton: 'La palabra tonelada se usa para valores distintos: 1000 kg (métrica), 907,2 kg (tonelada corta estadounidense) o 1016 kg (tonelada larga británica).',
      mass: 'Los pesos de los envases son pesos netos con una tolerancia legal; la conversión no cambia eso.',
      length: 'En muebles, materiales y trayectos, comprueba si se trata de medidas nominales o reales.',
      area: 'La superficie de un anuncio puede incluir muros, pasillos o zonas comunes; la superficie útil suele ser menor.',
      speed: 'Cada país fija sus límites de velocidad; la calculadora solo convierte números y no indica ningún límite.',
      temperature: 'Una diferencia de temperatura no se convierte igual que una temperatura: 1 K de diferencia = 1 °C = 1,8 °F.',
      power: 'La potencia nominal de un motor se mide en banco; a las ruedas llega menos por las pérdidas de la transmisión.',
      torque: 'Para apretar un tornillo, sigue siempre el par que indica el fabricante, en la unidad que él da.',
      force: 'El kilogramo-fuerza supone la gravedad normal, 9,80665 m/s²; es una fuerza, no una masa.',
      pressure: 'La presión de un neumático o de un manómetro suele ser relativa al aire ambiente, no una presión absoluta.',
    },
  },
  it: {
    // Euphonic d before the same vowel: ed ettari, ad atmosfere. Between the
    // symbols "da ... a" when one is the inch, never "in in yd".
    name: (p) => `${p.A} in ${p.b}`, line: (p) => `${p.A} in ${p.b} ${/^[eè]/i.test(p.b) ? 'ed' : 'e'} ${p.b} in ${p.a}`, slug: (x, y) => `${x}-in-${y}`,
    title: [(p) => `Convertire ${p.a} in ${p.b} (${[p.sa, p.sb].includes('in') ? `da ${p.sa} a ${p.sb}` : `${p.sa} in ${p.sb}`} e viceversa) | LIVDAR`, (p) => `Convertire ${p.a} in ${p.b} | LIVDAR`, (p) => `Convertire ${p.sa} in ${p.sb} | LIVDAR`],
    description: (p) => `Converti ${p.a} in ${p.b} ${/^[eè]/i.test(p.b) ? 'ed' : 'e'} ${p.b} in ${p.a}: ${p.rule}. ${p.also ? `Anche in ${p.also.replace(/ e (?=[eè])/gi, ' ed ')}, con una tabella di valori vicini.` : 'Con una tabella di valori vicini.'}`,
    h1: (p) => `Convertire ${p.a} in ${p.b}`, intro: (p) => `Inserisci un valore in ${p.a}; scegli ${p.b} come unità per convertire nell’altro senso.`,
    from: 'Da', back: 'Convertire in', headline: 'Risultato', cols: { from: 'Inserito', to: 'Convertito' },
    answer: (p) => `1 ${p.sa} corrisponde a ${p.X} ${p.sb}, e 1 ${p.sb} corrisponde a ${p.Y} ${p.sa}. Per passare da ${p.a} ${/^[aà]/i.test(p.b) ? 'ad' : 'a'} ${p.b}, moltiplica il valore per ${p.X}; nell’altro senso, dividi per ${p.X}. Esempi: ${p.examples}.`,
    answerT: (p) => `${p.formula} Esempi: ${p.examples}.`,
    factor: (p) => `Fattore di conversione: 1 ${p.sa} = ${p.X10} ${p.sb}; 1 ${p.sb} = ${p.Y10} ${p.sa}.`, formula: 'Formula:',
    nist: 'I fattori derivano dalle definizioni esatte pubblicate dal NIST (SP 811, appendice B); solo la visualizzazione è arrotondata.',
    nistT: 'La scala kelvin parte dallo zero assoluto (0 K = -273,15 °C); le formule sono esatte per definizione (SI, NIST SP 811); solo la visualizzazione è arrotondata.',
    limits: {
      input: 'Il convertitore cambia solo l’unità: errori di misura e arrotondamenti del valore inserito restano nel risultato.',
      usVolume: 'Unità con lo stesso nome non hanno la stessa misura: una tazza US vale 236,6 ml, una tazza metrica 250 ml, un gallone US 3,785 L e un gallone imperiale 4,546 L; verifica da dove viene la misura.',
      volume: 'Un volume non dice il peso: per passare ai chilogrammi serve la densità del prodotto.',
      ton: 'La parola tonnellata indica valori diversi: 1000 kg (metrica), 907,2 kg (tonnellata corta US) o 1016 kg (tonnellata lunga UK).',
      mass: 'I pesi sulle confezioni sono pesi netti con una tolleranza di legge; la conversione non cambia questo.',
      length: 'Per mobili, materiali e percorsi, verifica se si tratta di misure nominali o reali.',
      area: 'La superficie di un annuncio può includere muri, passaggi o parti comuni; quella utilizzabile è spesso minore.',
      speed: 'Ogni paese stabilisce i propri limiti di velocità; il convertitore converte solo numeri e non indica alcun limite.',
      temperature: 'Una differenza di temperatura si converte diversamente da una temperatura: 1 K di differenza = 1 °C = 1,8 °F.',
      power: 'La potenza nominale di un motore si misura al banco; alle ruote ne arriva meno per le perdite della trasmissione.',
      torque: 'Per serrare una vite segui sempre la coppia indicata dal costruttore, nell’unità che indica.',
      force: 'Il chilogrammo forza presuppone l’accelerazione di gravità normale, 9,80665 m/s²; è una forza, non una massa.',
      pressure: 'La pressione di uno pneumatico o di un manometro è di solito relativa all’aria ambiente, non una pressione assoluta.',
    },
  },
  pt: {
    name: (p) => `${p.A} para ${p.b}`, line: (p) => `${p.A} para ${p.b} e ${p.b} para ${p.a}`, slug: (x, y) => `${x}-para-${y}`,
    // Two US units with long names: "(EUA)" once instead of "americanas" twice, before falling back to symbols.
    title: [(p) => `Converter ${p.a} para ${p.b} (${p.sa} para ${p.sb} e vice-versa) | LIVDAR`, (p) => `Converter ${p.a} para ${p.b} | LIVDAR`,
      (p) => { const us = / american[ao]s?$/; return us.test(p.a) && us.test(p.b) ? `Converter ${p.a.replace(us, '')} para ${p.b.replace(us, '')} (EUA) | LIVDAR` : `Converter ${p.sa} para ${p.sb} | LIVDAR`; },
      (p) => `Converter ${p.sa} para ${p.sb} | LIVDAR`],
    // Names too long to repeat: "e vice-versa" instead of symbols.
    description: (p) => {
      const d = (back) => T.pt.words(`Converta ${p.a} para ${p.b} e ${back}: ${p.rule}. ${p.also ? `Também em ${p.also}, com uma tabela de valores próximos.` : 'Com uma tabela de valores próximos.'}`);
      const full = d(`${p.b} para ${p.a}`);
      return full.length <= 175 || p.also ? full : d('vice-versa');
    },
    h1: (p) => `Converter ${p.a} para ${p.b}`, intro: (p) => `Digite um valor em ${p.a}; escolha ${p.b} como unidade para converter no sentido contrário.`,
    from: 'De', back: 'Converter para', headline: 'Resultado', cols: { from: 'Digitado', to: 'Convertido' },
    answer: (p) => T.pt.words(`1 ${p.sa} equivale a ${p.X} ${p.sb}, e 1 ${p.sb} equivale a ${p.Y} ${p.sa}. Para passar de ${p.a} para ${p.b}, multiplique o valor por ${p.X}; no sentido contrário, divida por ${p.X}. Exemplos: ${p.examples}.`),
    answerT: (p) => `${p.formula} Exemplos: ${p.examples}.`,
    factor: (p) => T.pt.words(`Fator de conversão: 1 ${p.sa} = ${p.X10} ${p.sb}; 1 ${p.sb} = ${p.Y10} ${p.sa}.`), formula: 'Fórmula:',
    // Three unit symbols that read as Portuguese words after a number: the
    // metric horsepower is cv; acre takes its plural; the mil (a thousandth
    // of an inch) is written out in the singular and as mils in the plural,
    // so that "1 mil" never reads as one thousand.
    words: (s) => s.replace(/(\d+(?:[.,]\d+)*) (PS|mil|acre)(?![\p{L}\d])/gu, (m, n, u) => {
      const many = Number(n.replace(/\./g, '').replace(',', '.')) >= 2;
      if (u === 'PS') return `${n} cv`;
      if (u === 'acre') return `${n} ${many ? 'acres' : 'acre'}`;
      return `${n} ${many ? 'mils' : 'milésimo de polegada'}`;
    }),
    nist: 'Os fatores vêm das definições exatas publicadas pelo NIST (SP 811, apêndice B); só a exibição é arredondada.',
    nistT: 'A escala kelvin começa no zero absoluto (0 K = -273,15 °C); as fórmulas são exatas por definição (SI, NIST SP 811); só a exibição é arredondada.',
    limits: {
      input: 'O conversor só muda a unidade: erros de medição e arredondamentos do valor digitado continuam no resultado.',
      usVolume: 'Unidades com o mesmo nome não têm o mesmo tamanho: a xícara americana tem 236,6 ml, a xícara métrica 240 a 250 ml, o galão americano 3,785 L e o imperial 4,546 L; confira de onde vem a medida.',
      volume: 'Um volume não informa o peso: para chegar a quilos é preciso a densidade do produto.',
      ton: 'A palavra tonelada serve para valores diferentes: 1.000 kg (métrica), 907,2 kg (tonelada curta americana) ou 1.016 kg (tonelada longa britânica).',
      mass: 'Os pesos das embalagens são pesos líquidos com tolerância legal; a conversão não muda isso.',
      length: 'Em móveis, materiais e trajetos, confira se a medida é nominal ou real.',
      area: 'A área de um anúncio pode incluir paredes, passagens ou áreas comuns; a área útil costuma ser menor.',
      speed: 'Cada país define seus limites de velocidade; o conversor só converte números e não indica nenhum limite.',
      temperature: 'Uma diferença de temperatura se converte de forma diferente de uma temperatura: 1 K de diferença = 1 °C = 1,8 °F.',
      power: 'A potência nominal de um motor é medida em bancada; nas rodas chega menos por causa das perdas da transmissão.',
      torque: 'Para apertar um parafuso, siga sempre o torque indicado pelo fabricante, na unidade que ele informa.',
      force: 'O quilograma-força supõe a gravidade padrão, 9,80665 m/s²; é uma força, não uma massa.',
      pressure: 'A pressão de um pneu ou de um manômetro costuma ser relativa ao ar ambiente, não uma pressão absoluta.',
    },
  },
  pl: {
    // Unit names in the accusative plural, which equals the nominative for
    // every unit name, so no case table is needed. A renamed unit keeps the
    // slug part it was first generated with: URLs never change.
    name: (p) => `${p.A} na ${p.b}`, line: (p) => `${p.A} na ${p.b} i ${p.b} na ${p.a}`,
    slug: (x, y) => [x, y].map((s) => ({ 'tysieczne-cala': 'mile', stone: 'stony', 'filizanki-amerykanskie': 'kubki-us', 'amerykanskie-uncje-plynu': 'uncje-plynu-us' })[s] || s).join('-na-'),
    title: [(p) => `Przelicz ${p.a} na ${p.b} (${p.sa} na ${p.sb} i odwrotnie) | LIVDAR`, (p) => `Przelicz ${p.a} na ${p.b} (${p.sa} na ${p.sb}) | LIVDAR`, (p) => `Przelicz ${p.a} na ${p.b} | LIVDAR`, (p) => `Przelicz ${p.sa} na ${p.sb} | LIVDAR`],
    description: (p) => `Przelicz ${p.a} na ${p.b} i ${p.b} na ${p.a}: ${p.rule}. ${p.also ? `Wynik także w przeliczeniu na ${p.also}, z tabelą wartości pośrednich.` : 'Z tabelą wartości pośrednich.'}`,
    h1: (p) => `Przelicz ${p.a} na ${p.b}`, intro: (p) => `Wpisz wartość, aby przeliczyć ${p.a} na ${p.b}; w drugą stronę przeliczysz, wybierając ${p.b} w polu „Z jednostki”.`,
    from: 'Z jednostki', back: 'Przelicz na', headline: 'Wynik', cols: { from: 'Wpisano', to: 'Wynik' },
    answer: (p) => `1 ${p.sa} to ${p.X} ${p.sb}, a 1 ${p.sb} to ${p.Y} ${p.sa}. Aby przeliczyć ${p.a} na ${p.b}, pomnóż wartość przez ${p.X}; w drugą stronę podziel przez ${p.X}. Przykłady: ${p.examples}.`,
    answerT: (p) => `${p.formula} Przykłady: ${p.examples}.`,
    factor: (p) => `Przelicznik: 1 ${p.sa} = ${p.X10} ${p.sb}; 1 ${p.sb} = ${p.Y10} ${p.sa}.`, formula: 'Wzór:',
    nist: 'Przeliczniki wynikają z dokładnych definicji podanych przez NIST (SP 811, załącznik B); zaokrąglany jest tylko wyświetlany wynik.',
    nistT: 'Skala Kelvina zaczyna się od zera bezwzględnego (0 K = -273,15 °C); wzory są dokładne z definicji (SI, NIST SP 811); zaokrąglany jest tylko wyświetlany wynik.',
    limits: {
      input: 'Kalkulator zmienia tylko jednostkę: błędy pomiaru i zaokrąglenia wpisanej wartości pozostają w wyniku.',
      usVolume: 'Miary o tej samej nazwie mają różną wielkość: galon amerykański to 3,785 l, a brytyjski 4,546 l; filiżanka amerykańska (US cup) ma 236,6 ml, a szklanka 250 ml. Sprawdź, skąd pochodzi miara.',
      volume: 'Objętość nie mówi nic o masie: do przeliczenia na kilogramy potrzebna jest gęstość produktu.',
      ton: 'Słowo tona oznacza różne wartości: 1000 kg (metryczna), 907,2 kg (amerykańska krótka) lub 1016 kg (brytyjska długa).',
      mass: 'Masa na opakowaniu to masa netto z dopuszczalną tolerancją; przeliczenie tego nie zmienia.',
      length: 'Przy meblach, materiałach i trasach sprawdź, czy chodzi o wymiary nominalne, czy rzeczywiste.',
      area: 'Powierzchnia w ogłoszeniu może obejmować ściany, przejścia lub części wspólne; powierzchnia użytkowa bywa mniejsza.',
      speed: 'Każdy kraj ustala własne ograniczenia prędkości; kalkulator tylko przelicza liczby i nie podaje żadnego limitu.',
      temperature: 'Różnicę temperatur przelicza się inaczej niż temperaturę: różnica 1 K = 1 °C = 1,8 °F.',
      power: 'Moc znamionową silnika mierzy się na hamowni; na koła trafia mniej z powodu strat w układzie napędowym.',
      torque: 'Śruby dokręcaj zawsze momentem podanym przez producenta, w jednostce, którą on podaje.',
      force: 'Kilogram-siła zakłada normalne przyspieszenie ziemskie 9,80665 m/s²; to siła, a nie masa.',
      pressure: 'Ciśnienie w oponie lub na manometrze to zwykle nadciśnienie względem otoczenia, a nie ciśnienie bezwzględne.',
    },
  },
  id: {
    name: (p) => `${p.A} ke ${p.b}`, line: (p) => `${p.A} ke ${p.b} dan ${p.b} ke ${p.a}`, slug: (x, y) => `${x}-ke-${y}`,
    // Where the names do not fit with the symbols, a title that leads with the
    // symbol when it is the everyday word in Indonesian (ban 32 psi, tensi
    // 120 mmHg, mesin 150 hp, motor 150 cc), the names in brackets.
    title: [(p) => `Konversi ${p.a} ke ${p.b} (${p.sa} ke ${p.sb} dan sebaliknya) | LIVDAR`,
      (p) => {
        const sym = { 'cm³': 'cc' }; const name = { hp: 'tenaga kuda' };
        return [p.sa, p.sb].some((s) => /^(psi|mmHg|hp|cm³)$/.test(s))
          ? `Konversi ${sym[p.sa] || p.sa} ke ${sym[p.sb] || p.sb} (${name[p.sa] || p.a} ke ${name[p.sb] || p.b}) | LIVDAR`
          : `Konversi ${p.a} ke ${p.b} (${p.sa} ke ${p.sb} dan sebaliknya) | LIVDAR`;
      },
      (p) => `Konversi ${p.a} ke ${p.b} | LIVDAR`, (p) => `Konversi ${p.sa} ke ${p.sb} | LIVDAR`],
    description: (p) => `Ubah ${p.a} ke ${p.b} dan ${p.b} ke ${p.a}: ${p.rule}. ${p.also ? `Juga dalam ${p.also}, dengan tabel nilai terdekat.` : 'Dengan tabel nilai terdekat.'}`,
    h1: (p) => `Konversi ${p.a}${p.sa === 'cm³' ? ' (cc)' : ''} ke ${p.b}`, intro: (p) => `Masukkan nilai dalam ${p.a}; pilih ${p.b} sebagai satuan untuk mengonversi ke arah sebaliknya.`,
    from: 'Dari', back: 'Konversi ke', headline: 'Hasil', cols: { from: 'Dimasukkan', to: 'Hasil konversi' },
    answer: (p) => `1 ${p.sa} sama dengan ${p.X} ${p.sb}, dan 1 ${p.sb} sama dengan ${p.Y} ${p.sa}. Untuk mengubah ${p.a} ke ${p.b}, kalikan nilainya dengan ${p.X}; untuk arah sebaliknya, bagi dengan ${p.X}. Contoh: ${p.examples}.${[p.sa, p.sb].includes('lb') ? ' Pon di sini adalah pon internasional (lb), bukan pon 0,5 kg dalam tangga satuan berat yang diajarkan di sekolah.' : ''}`,
    answerT: (p) => `${p.formula} Contoh: ${p.examples}.`,
    factor: (p) => `Faktor konversi: 1 ${p.sa} = ${p.X10} ${p.sb}; 1 ${p.sb} = ${p.Y10} ${p.sa}.`, formula: 'Rumus:',
    nist: 'Faktor berasal dari definisi pasti yang dicantumkan NIST (SP 811, Lampiran B); hanya tampilan yang dibulatkan.',
    nistT: 'Skala kelvin dimulai dari nol mutlak (0 K = -273,15 °C); rumusnya pasti menurut definisi (SI, NIST SP 811); hanya tampilan yang dibulatkan.',
    limits: {
      input: 'Kalkulator ini hanya mengubah satuan: kesalahan ukur dan pembulatan pada nilai yang dimasukkan tetap ada di hasil.',
      usVolume: 'Satuan dengan nama sama tidak selalu sama besar: cangkir AS 236,6 ml, cangkir metrik 250 ml, galon AS 3,785 L dan galon Inggris 4,546 L; periksa asal ukurannya.',
      volume: 'Volume tidak menunjukkan berat: untuk mengubah ke kilogram diperlukan massa jenis bahannya.',
      ton: 'Kata ton dipakai untuk nilai berbeda: 1000 kg (metrik), 907,2 kg (ton pendek AS) atau 1016 kg (ton panjang Inggris).',
      mass: 'Berat pada kemasan adalah berat bersih dengan toleransi resmi; konversi tidak mengubahnya.',
      length: 'Untuk perabot, bahan bangunan, dan rute, periksa apakah ukurannya nominal atau sebenarnya.',
      area: 'Luas dalam iklan bisa termasuk dinding, jalan, atau area bersama; luas yang bisa dipakai sering lebih kecil.',
      speed: 'Setiap negara menetapkan batas kecepatannya sendiri; kalkulator ini hanya mengubah angka dan tidak menyebut batas apa pun.',
      temperature: 'Selisih suhu dikonversi dengan cara lain dari suhu: selisih 1 K = 1 °C = 1,8 °F.',
      power: 'Daya nominal mesin diukur di dinamometer; yang sampai ke roda lebih kecil karena ada kehilangan di transmisi.',
      torque: 'Kencangkan baut selalu sesuai torsi dari pabrikan, dalam satuan yang disebutkan pabrikan.',
      force: 'Kilogram-gaya mengandaikan percepatan gravitasi standar 9,80665 m/s²; ini gaya, bukan massa.',
      pressure: 'Tekanan ban atau manometer biasanya tekanan relatif terhadap udara sekitar, bukan tekanan mutlak.',
    },
  },
  ja: {
    name: (p) => `${p.A}・${p.B}換算`, line: (p) => `${p.A}を${p.B}に、${p.B}を${p.A}に換算`, slug: (x, y) => `${x}-${y}-kansan`,
    title: [(p) => `${p.A}と${p.B}の換算（${p.sa}→${p.sb}、逆換算も） | LIVDAR`, (p) => `${p.A}と${p.B}の換算 | LIVDAR`, (p) => `${p.sa}と${p.sb}の換算 | LIVDAR`],
    // The temperature rule is written with a Japanese comma, not a semicolon.
    description: (p) => `${p.A}を${p.B}に、${p.B}を${p.A}に換算します。${p.rule.replace(/; /g, '、')}。${p.also ? `${p.also}での値と、近い値の換算表も表示します。` : '近い値の換算表も表示します。'}`,
    // The symbols follow the names (キロパスカル（kPa）), on both sides or on none: none when a name
    // already ends with a bracket or already says US (USカップ, not USカップ（US cup）).
    h1: (p) => ([[p.A, p.sa], [p.B, p.sb]].some(([n, u]) => /）$/.test(n) || (/^US/.test(n) && /^US /.test(u))) ? `${p.A}を${p.B}に換算` : `${p.A}（${p.sa}）を${p.B}（${p.sb}）に換算`), intro: (p) => `${p.A}で値を入力してください。単位を${p.B}に切り替えると、逆方向に換算できます。`,
    from: '変換元', back: '換算先', headline: '換算結果', cols: { from: '入力値', to: '換算値' },
    answer: (p) => `1 ${p.sa}は${p.X} ${p.sb}、1 ${p.sb}は${p.Y} ${p.sa}です。${p.A}を${p.B}にするには値に${p.X}を掛け、逆は${p.X}で割ります。例：${p.examples}。`,
    answerT: (p) => `${p.formula.replace('： ', '：').replace(/; /g, '、').replace(/\.$/, '。')}例：${p.examples}。`,
    factor: (p) => `換算係数：1 ${p.sa} = ${p.X10} ${p.sb}、1 ${p.sb} = ${p.Y10} ${p.sa}。`, formula: '換算式：',
    nist: '係数はNIST（SP 811付録B）に掲載された定義による正確な値です。表示のみ丸めています。',
    nistT: 'ケルビンは絶対零度（0 K = -273.15 °C）から始まる温度目盛りで、換算式は定義による正確なものです（SI、NIST SP 811）。表示のみ丸めています。',
    limits: {
      input: 'このツールは単位を換算するだけです。入力した値の測定誤差や丸めは結果にそのまま残ります。',
      usVolume: '同じ名前でも大きさが違う単位があります。USカップは236.6 ml（日本のカップは200 ml）、US大さじは約14.8 ml、US小さじは約4.93 ml（日本は15 mlと5 ml）、米ガロンは3.785 L（英ガロンは4.546 L）です。どの国の単位か確認してください。',
      volume: '体積から重さはわかりません。キログラムにするには、その物質の密度が必要です。',
      ton: 'トンには複数の大きさがあります。メートル法のトンは1000 kg、米トン（ショートトン）は907.2 kg、英トン（ロングトン）は1016 kgです。',
      mass: '包装に書かれた重さは許容誤差のある正味量です。換算してもそれは変わりません。',
      length: '家具や建材、距離では、呼び寸法か実寸かを確認してください。',
      area: '広告の面積には壁や通路、共用部分が含まれることがあり、実際に使える面積はそれより小さいことがあります。',
      speed: '制限速度は国ごとに決まっています。このツールは数値を換算するだけで、制限速度は示しません。',
      temperature: '温度差は温度とは換算のしかたが違います。1 Kの差は1 °Cの差、1.8 °Fの差です。',
      power: 'エンジンの定格出力は台上で測った値で、駆動系の損失があるため車輪での出力はそれより低くなります。',
      torque: 'ボルトの締め付けは、必ずメーカーが示すトルクと単位に従ってください。',
      force: '重量キログラムは標準重力加速度9.80665 m/s²を前提とした力の単位で、質量ではありません。',
      pressure: 'タイヤや圧力計の値はふつう大気圧との差（ゲージ圧）で、絶対圧ではありません。',
    },
  },
  ko: {
    name: (p) => `${p.A} ${p.B} 변환`, line: (p) => `${p.A} → ${p.B}, ${p.B} → ${p.A} 변환`, slug: (x, y) => `${x}-${y}-byeonhwan`,
    title: [(p) => `${p.A} ${p.B} 변환 (${p.sa} → ${p.sb}, 반대로도) | LIVDAR`, (p) => `${p.A} ${p.B} 변환 | LIVDAR`, (p) => `${p.sa} ${p.sb} 변환 | LIVDAR`],
    description: (p) => `${p.A}에서 ${koTo(p.B)}, ${p.B}에서 ${koTo(p.A)} 변환합니다. ${p.rule}. ${p.also ? `${p.also} 환산값과 입력값 주변의 변환표도 함께 보여 줍니다.` : '입력값 주변의 변환표도 함께 보여 줍니다.'}`,
    h1: (p) => `${p.A} → ${p.B} 변환`, intro: (p) => `${p.A} 단위로 값을 입력하세요. 입력 단위를 ${koTo(p.B)} 바꾸면 반대로 변환합니다.`,
    from: '입력 단위', back: '변환 대상', headline: '변환 결과', cols: { from: '입력값', to: '변환값' },
    // No particle after a symbol or a number: '=' and the noun 계수 carry them.
    answer: (p) => `1 ${p.sa} = ${p.X} ${p.sb}이고, 1 ${p.sb} = ${p.Y} ${p.sa}입니다. ${p.A}에서 ${koTo(p.B)} 바꾸려면 값에 변환 계수(${p.X})를 곱하고, 반대로는 같은 계수로 나눕니다. 예: ${p.examples}.`,
    answerT: (p) => `${p.formula} 예: ${p.examples}.`,
    factor: (p) => `변환 계수: 1 ${p.sa} = ${p.X10} ${p.sb}, 1 ${p.sb} = ${p.Y10} ${p.sa}.`, formula: '공식:',
    nist: '계수는 NIST(SP 811 부록 B)에 실린 정확한 정의에서 나온 값이며, 화면 표시만 반올림합니다.',
    nistT: '켈빈 온도는 절대영도(0 K = -273.15 °C)에서 시작하며, 공식은 정의상 정확합니다(SI, NIST SP 811). 화면 표시만 반올림합니다.',
    limits: {
      input: '이 도구는 단위만 바꿉니다. 입력한 값의 측정 오차와 반올림은 결과에 그대로 남습니다.',
      usVolume: '이름이 같아도 크기가 다른 단위가 있습니다. 미국 컵은 236.6 ml, 한국에서 흔한 계량컵은 200 ml, 미국 갤런은 3.785 L, 영국 갤런은 4.546 L입니다. 어느 나라 단위인지 확인하세요.',
      volume: '부피만으로는 무게를 알 수 없습니다. 킬로그램으로 바꾸려면 물질의 밀도가 필요합니다.',
      ton: '톤은 여러 크기로 쓰입니다. 미터법 톤은 1,000 kg, 미국 톤(쇼트톤)은 907.2 kg, 영국 톤(롱톤)은 1,016 kg입니다.',
      mass: '포장에 적힌 무게는 허용 오차가 있는 순중량이며, 단위를 바꿔도 이 오차는 그대로 남습니다.',
      length: '가구나 자재의 치수, 경로의 거리가 공칭값인지 실측값인지 확인하세요.',
      area: '광고에 나온 면적에는 벽, 통로, 공용 공간이 포함될 수 있어 실제로 쓰는 면적은 더 작을 수 있습니다.',
      speed: '제한 속도는 나라마다 정합니다. 이 도구는 숫자만 변환하며 제한 속도를 알려 주지 않습니다.',
      temperature: '온도 차이는 온도와 다르게 변환합니다. 1 K 차이는 1 °C, 1.8 °F 차이입니다.',
      power: '엔진의 정격 출력은 시험대에서 잰 값이며, 구동계 손실 때문에 바퀴에 전달되는 출력은 더 낮습니다.',
      torque: '볼트는 항상 제조사가 제시한 토크와 단위에 맞춰 조이세요.',
      force: '킬로그램힘은 표준 중력 가속도 9.80665 m/s²를 전제로 한 힘의 단위이며 질량이 아닙니다.',
      pressure: '타이어나 압력계 값은 보통 대기압과의 차이(게이지 압력)이며 절대 압력이 아닙니다.',
    },
  },
};

// Stone and pounds, feet and inches (COMPOUND in families/convert.js): the
// field for the rest, the stat and the method line. Stone is a UK and Irish
// unit, so the text describes it and recommends nothing.
const COMPOUND_T = {
  de: {
    stonePounds: { label: 'und Pfund', stat: 'Stone und Pfund', method: 'Stone und Pfund: ganze Stone, dann die restlichen Pfund auf eine Nachkommastelle (150 lb = 10 st 10 lb); zusammen eingegebene Stone und Pfund zählen als Stone + Pfund / 14.' },
    feetInches: { label: 'und Zoll', stat: 'Fuß und Zoll', method: 'Fuß und Zoll: ganze Fuß, dann die restlichen Zoll auf eine Nachkommastelle (180 cm = 5 ft 10,9 in); zusammen eingegebene Fuß und Zoll zählen als Fuß + Zoll / 12.' },
  },
  fr: {
    stonePounds: { label: 'et livres', stat: 'Stones et livres', method: 'Stones et livres : les stones entiers, puis les livres restantes avec une décimale (150 lb = 10 st 10 lb) ; des stones et des livres saisis ensemble comptent pour stones + livres / 14.' },
    feetInches: { label: 'et pouces', stat: 'Pieds et pouces', method: 'Pieds et pouces : les pieds entiers, puis les pouces restants avec une décimale (180 cm = 5 ft 10,9 in) ; des pieds et des pouces saisis ensemble comptent pour pieds + pouces / 12.' },
  },
  es: {
    stonePounds: { label: 'y libras', stat: 'Stones y libras', method: 'Stones y libras: stones enteros y después las libras restantes con un decimal (150 lb = 10 st 10 lb); los stones y las libras introducidos juntos cuentan como stones + libras / 14.' },
    feetInches: { label: 'y pulgadas', stat: 'Pies y pulgadas', method: 'Pies y pulgadas: pies enteros y después las pulgadas restantes con un decimal (180 cm = 5 ft 10,9 in); los pies y las pulgadas introducidos juntos cuentan como pies + pulgadas / 12.' },
  },
  it: {
    stonePounds: { label: 'e libbre', stat: 'Stone e libbre', method: 'Stone e libbre: gli stone interi, poi le libbre restanti con un decimale (150 lb = 10 st 10 lb); stone e libbre inseriti insieme valgono stone + libbre / 14.' },
    feetInches: { label: 'e pollici', stat: 'Piedi e pollici', method: 'Piedi e pollici: i piedi interi, poi i pollici restanti con un decimale (180 cm = 5 ft 10,9 in); piedi e pollici inseriti insieme valgono piedi + pollici / 12.' },
  },
  pt: {
    stonePounds: { label: 'e libras', stat: 'Stones e libras', method: 'Stones e libras: os stones inteiros e depois as libras restantes com uma casa decimal (150 lb = 10 st 10 lb); stones e libras digitados juntos contam como stones + libras / 14.' },
    feetInches: { label: 'e polegadas', stat: 'Pés e polegadas', method: 'Pés e polegadas: os pés inteiros e depois as polegadas restantes com uma casa decimal (180 cm = 5 ft 10,9 in); pés e polegadas digitados juntos contam como pés + polegadas / 12.' },
  },
  pl: {
    stonePounds: { label: 'i funty', stat: 'Stone i funty', method: 'Stone i funty: pełne stone, potem pozostałe funty z dokładnością do jednego miejsca po przecinku (150 lb = 10 st 10 lb); stone i funty wpisane razem liczą się jako stone + funty / 14.' },
    feetInches: { label: 'i cale', stat: 'Stopy i cale', method: 'Stopy i cale: pełne stopy, potem pozostałe cale z dokładnością do jednego miejsca po przecinku (180 cm = 5 ft 10,9 in); stopy i cale wpisane razem liczą się jako stopy + cale / 12.' },
  },
  id: {
    stonePounds: { label: 'dan pon', stat: 'Stone dan pon', method: 'Stone dan pon: stone utuh, lalu sisa pon dengan satu desimal (150 lb = 10 st 10 lb); stone dan pon yang dimasukkan bersama dihitung sebagai stone + pon / 14.' },
    feetInches: { label: 'dan inci', stat: 'Kaki dan inci', method: 'Kaki dan inci: kaki utuh, lalu sisa inci dengan satu desimal (180 cm = 5 ft 10,9 in); kaki dan inci yang dimasukkan bersama dihitung sebagai kaki + inci / 12.' },
  },
  ja: {
    stonePounds: { label: 'ポンド（端数）', stat: 'ストーンとポンド', method: 'ストーンとポンド：ストーンの整数部分と、残りのポンド（小数第1位まで）で表します（150 lb = 10 st 10 lb）。ストーンとポンドを一緒に入力すると、ストーン + ポンド / 14として計算します。' },
    feetInches: { label: 'インチ（端数）', stat: 'フィートとインチ', method: 'フィートとインチ：フィートの整数部分と、残りのインチ（小数第1位まで）で表します（180 cm = 5 ft 10.9 in）。フィートとインチを一緒に入力すると、フィート + インチ / 12として計算します。' },
  },
  ko: {
    stonePounds: { label: '나머지 파운드', stat: '스톤과 파운드', method: '스톤과 파운드: 스톤의 정수 부분과 남은 파운드(소수 첫째 자리까지)로 나타냅니다(150 lb = 10 st 10 lb). 스톤과 파운드를 함께 입력하면 스톤 + 파운드 / 14로 계산합니다.' },
    feetInches: { label: '나머지 인치', stat: '피트와 인치', method: '피트와 인치: 피트의 정수 부분과 남은 인치(소수 첫째 자리까지)로 나타냅니다(180 cm = 5 ft 10.9 in). 피트와 인치를 함께 입력하면 피트 + 인치 / 12로 계산합니다.' },
  },
};

// Korean particles (ko templates above). The form follows the final consonant
// of the last Hangul syllable before a closing note in brackets (the name
// '미국 톤(쇼트톤)' takes the particle of 톤): 으로 after a final consonant
// other than ㄹ, 로 after a vowel or ㄹ; 은/는, 이/가, 을/를, 과/와. A word
// that ends in a Latin letter, a digit or a symbol has no certain reading: null.
const KO_PARTICLES = { '으로': ['으로', '로'], '은': ['은', '는'], '이': ['이', '가'], '을': ['을', '를'], '과': ['과', '와'] };
function koParticle(word, kind) {
  const head = word.replace(/\s*\([^()]*\)$/, '');
  const syllable = head.charCodeAt(head.length - 1) - 0xac00;
  if (!(syllable >= 0 && syllable < 11172)) return null;
  const coda = syllable % 28; // 0: no final consonant, 8: ㄹ
  const [afterConsonant, afterVowel] = KO_PARTICLES[kind];
  return word + (coda === 0 || (kind === '으로' && coda === 8) ? afterVowel : afterConsonant);
}
// "to <unit>": the unit name with 으로/로; '<name> 단위로' after a symbol, and
// after a one-syllable name, which would merge with the particle (바로).
export function koTo(name) {
  return (/^[\uac00-\ud7a3]$/.test(name) ? null : koParticle(name, '으로')) ?? `${name} 단위로`;
}

const TEMP_FORMULA = {
  'c-k': (d) => `K = °C + 273${d}15; °C = K - 273${d}15.`,
  'f-k': (d) => `K = (°F - 32) × 5/9 + 273${d}15; °F = (K - 273${d}15) × 9/5 + 32.`,
  'c-f': () => '°F = °C × 9/5 + 32; °C = (°F - 32) × 5/9.',
};

// Outside English-speaking markets "horsepower" is the metric one (735.49875 W:
// ch, CV, cv, KM, PS, 마력), so the page starts from it and keeps the English
// hp as the second choice.
function localSpec(spec) {
  if (spec.slug !== 'hp-to-kw') return spec;
  const by = Object.fromEntries(spec.examples.map((e) => [e[0], e]));
  return { ...spec, a: 'ps', also: ['hp', 'w'], back: ['ps', 'hp'], defaults: { from: 'ps', back: 'ps' }, examples: [by.ps, by.kw, by.car] };
}

// The localized entry of one pair converter, or null when a unit has no name
// in the glossary.
export function autoConvertEntry(enSpec, lang) {
  const t = T[lang];
  const spec = localSpec(enSpec);
  if (!t || spec.hub || spec.universal || spec.method || spec.limits?.length !== 2) return null;
  const c = spec.compound ? COMPOUND[spec.compound] : null;
  const tc = c ? COMPOUND_T[lang]?.[spec.compound] : null;
  if (c && !tc) return null;
  const { dim, a, b } = spec;
  const codes = [a, b, ...(spec.also || [])];
  const units = Object.fromEntries(codes.concat(spec.back || []).map((u) => [u, unitName(lang, dim, u)]));
  if (Object.values(units).some((u) => !u)) return null;
  const sa = symbolOf(dim, a, lang); const sb = symbolOf(dim, b, lang);
  const A = bare(units[a].name); const B = bare(units[b].name);
  const dec = nf(lang, 1.5, 2).replace(/\d/g, '');
  const p = { A, B, a: low(lang, A), b: low(lang, B), sa, sb };
  if (dim === 'temperature') {
    const key = TEMP_FORMULA[`${a}-${b}`] ? `${a}-${b}` : `${b}-${a}`;
    // The two formulas are joined as the language punctuates: 、 and 。 in Japanese, a
    // narrow no-break space before the semicolon in French.
    const joined = TEMP_FORMULA[key](dec);
    p.formula = lang === 'ja' ? `${t.formula}${joined.replace(/; /g, '、').replace(/\.$/, '。')}` : `${t.formula} ${lang === 'fr' ? joined.replace(/; /g, '\u202f; ') : joined}`;
    p.rule = TEMP_FORMULA[key](dec).replace(/\.$/, '');
    if (lang === 'fr') p.rule = p.rule.replace(/; /g, '\u202f; ');
  } else {
    const X = factorOf(dim, a) / factorOf(dim, b);
    p.X = nf(lang, X, 6); p.Y = nf(lang, 1 / X, 6); p.X10 = nf(lang, X, 10); p.Y10 = nf(lang, 1 / X, 10);
    p.rule = `1 ${sa} = ${p.X} ${sb}`;
  }
  const alsoNames = (spec.also || []).map((u) => low(lang, bare(units[u].name)));
  p.also = alsoNames.length ? list(lang, alsoNames) : '';
  const exampleOf = ([, , value, from]) => {
    const to = dim === 'temperature' ? (from === a ? b : a) : from === a ? b : from === b ? (spec.back?.[0] ?? a) : b;
    return { to, text: `${nf(lang, value, 10)} ${symbolOf(dim, from, lang)} = ${nf(lang, convert(dim, value, from, to), 6)} ${symbolOf(dim, to, lang)}` };
  };
  // French puts a narrow no-break space before the semicolon (as examples.js listJoin).
  p.examples = spec.examples.map((e) => exampleOf(e).text).join(lang === 'fr' ? '\u202f; ' : lang === 'ja' ? '、' : '; ');
  const title = TITLES[`${lang}:${a}-${b}`] || t.title.map((f) => f(p)).find((s) => s.length <= 70) || t.title[t.title.length - 1](p);
  // Descriptions stay within 175 characters: drop the other units, then use symbols.
  const short = { ...p, also: '', A: sa, B: sb, a: sa, b: sb };
  const description = [p, { ...p, also: '' }, short].map((q) => t.description(q)).find((s) => s.length <= 175) || t.description(short);
  const opt = (u) => `${bare(units[u].name)} (${symbolOf(dim, u, lang)})`;
  return {
    auto: 'convert',
    slug: t.slug(slugPart(lang, units[a]), slugPart(lang, units[b])),
    ...(spec.defaults ? { defaults: spec.defaults } : {}),
    name: t.name(p), line: t.line(p), title, description, h1: t.h1(p), intro: t.intro(p),
    labels: { value: DIM_NAMES[lang][dim], from: t.from, ...(spec.back ? { back: t.back } : {}), ...(c ? { [c.field]: tc.label } : {}) },
    options: { from: Object.fromEntries(codes.map((u) => [u, opt(u)])), ...(spec.back ? { back: Object.fromEntries(spec.back.map((u) => [u, opt(u)])) } : {}) },
    out: { headline: t.headline, ...Object.fromEntries(codes.map((u) => [u, units[u].name])), ...(c ? { [c.path]: tc.stat } : {}) },
    cols: t.cols,
    answer: dim === 'temperature' ? t.answerT(p) : t.answer(p),
    method: [dim === 'temperature' ? p.formula : t.factor(p), ...(c ? [tc.method] : []), dim === 'temperature' ? t.nistT : t.nist],
    limits: [t.limits.input, t.limits[limitKind(spec)] + (dim === 'mass' && (a === 'lb' || b === 'lb') ? POUND_NOTE[lang] || '' : '')],
    examples: Object.fromEntries(spec.examples.map((e) => [e[0], `${nf(lang, e[2], 10)} ${symbolOf(dim, e[3], lang)} → ${units[exampleOf(e).to].name}`])),
  };
}
