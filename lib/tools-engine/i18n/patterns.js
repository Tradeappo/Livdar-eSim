// Assumption texts with a variable part (a time zone, a date, a speed) are
// translated by pattern. They live here, apart from the language packs, so the
// tool in the browser loads these few functions and not the packs: the page
// gives it the fixed texts of its own language (see clientL10n in client.js).

const K_PRAYER_TIMES = /^Times in (.+), computed from the sun's position: Fajr at ([\d.]+) degrees below the horizon, (?:Isha (\d+) minutes after Maghrib|Isha at ([\d.]+) degrees), Asr when a shadow is (once|twice) the object's length plus its noon shadow; Imsak is 10 minutes before Fajr\.$/;
const ID_ZONE = { 'Asia/Jakarta': 'Asia/Jakarta (WIB)', 'Asia/Pontianak': 'Asia/Pontianak (WIB)', 'Asia/Makassar': 'Asia/Makassar (WITA)', 'Asia/Jayapura': 'Asia/Jayapura (WIT)' };
const idNum = (s) => String(s).replace('.', ',');
// Clothing size converter, a size outside the chart (life/engines.js lfClothingSize).
const K_CHART_RANGE = /^The chart runs from (US|UK|EU|FR|IT) (\d+) to (\d+)\.$/;

export const PATTERNS = {
  de: [
    [K_CHART_RANGE, (m) => `Die Tabelle reicht von ${m[1]} ${m[2]} bis ${m[3]}.`],
    [/^Coverage (\d+(?:\.\d+)?) (m2 per litre|sq ft per US gallon) a coat, the figure most wall paint tins print\. Rough, porous or dark walls take more\.$/, (m) => `Ergiebigkeit ${String(m[1]).replace('.', ',')} ${m[2] === 'm2 per litre' ? 'm² pro Liter' : 'ft² pro US-Gallone'} je Anstrich, der Wert, den die meisten Wandfarbeneimer angeben. Raue, saugende oder dunkle Wände brauchen mehr.`],
    [/^Times in (.+), from the sun's position for (\d{4}-\d{2}-\d{2}); accurate to about a minute away from the polar regions\.$/, (m) => `Uhrzeiten in Ortszeit (Zeitzone ${m[1]}), berechnet aus dem Sonnenstand am ${m[2].split('-').reverse().join('.')}; außerhalb der Polargebiete auf etwa eine Minute genau.`],
    [/^Times in (.+)\. Golden hour: the sun between 6 degrees above and 4 degrees below the horizon; blue hour: between 4 and 6 degrees below\. Computed for a flat, clear horizon\.$/, (m) => `Uhrzeiten in Ortszeit (Zeitzone ${m[1]}). Goldene Stunde: Die Sonne steht zwischen 6 Grad über und 4 Grad unter dem Horizont; blaue Stunde: zwischen 4 und 6 Grad darunter. Berechnet für einen flachen, freien Horizont.`],
    [/^Air time at (\d+(?:\.\d+)?) km\/h plus (\d+) minutes for taxi, climb and approach: an illustration, not a schedule\.$/, (m) => `Flugzeit bei ${m[1]} km/h plus ${m[2]} Minuten für Rollen, Steigflug und Anflug: eine Schätzung, kein Flugplan.`],
  ],
  es: [
    [/^Coverage (\d+(?:\.\d+)?) (m2 per litre|sq ft per US gallon) a coat, the figure most wall paint tins print\. Rough, porous or dark walls take more\.$/, (m) => `Rendimiento de ${String(m[1]).replace('.', ',')} ${m[2] === 'm2 per litre' ? 'm² por litro' : 'pies² por galón EE. UU.'} por mano, el valor que indican la mayoría de los botes de pintura para paredes. Las paredes rugosas, porosas u oscuras necesitan más.`],
    [/^Times in (.+)\. Golden hour: the sun between 6 degrees above and 4 degrees below the horizon; blue hour: between 4 and 6 degrees below\. Computed for a flat, clear horizon\.$/, (m) => `Horas en ${m[1]}. Hora dorada: el sol entre 6 grados por encima y 4 grados por debajo del horizonte; hora azul: entre 4 y 6 grados por debajo. Calculado para un horizonte plano y despejado.`],
  ],
  fr: [
    [K_CHART_RANGE, (m) => `Le tableau va de ${m[1]} ${m[2]} à ${m[3]}.`],
    [/^Coverage (\d+(?:\.\d+)?) (m2 per litre|sq ft per US gallon) a coat, the figure most wall paint tins print\. Rough, porous or dark walls take more\.$/, (m) => `Rendement de ${String(m[1]).replace('.', ',')} ${m[2] === 'm2 per litre' ? 'm² par litre' : 'pi² par gallon US'} par couche, la valeur indiquée sur la plupart des pots de peinture murale. Les murs rugueux, poreux ou foncés en demandent plus.`],
    [/^Times in (.+)\. Golden hour: the sun between 6 degrees above and 4 degrees below the horizon; blue hour: between 4 and 6 degrees below\. Computed for a flat, clear horizon\.$/, (m) => `Heures dans le fuseau ${m[1]}. Heure dorée : le soleil entre 6 degrés au-dessus et 4 degrés sous l'horizon ; heure bleue : entre 4 et 6 degrés sous l'horizon. Calcul pour un horizon plat et dégagé.`],
  ],
  pl: [
    [/^Coverage (\d+(?:\.\d+)?) (m2 per litre|sq ft per US gallon) a coat, the figure most wall paint tins print\. Rough, porous or dark walls take more\.$/, (m) => `Wydajność ${String(m[1]).replace('.', ',')} ${m[2] === 'm2 per litre' ? 'm² z litra' : 'stóp kw. z galonu USA'} na warstwę, wartość podawana na większości puszek farby do ścian. Ściany chropowate, chłonne lub ciemne wymagają więcej.`],
    [/^Times in (.+), from the sun's position for (\d{4}-\d{2}-\d{2}); accurate to about a minute away from the polar regions\.$/, (m) => `Godziny w strefie ${m[1]}, obliczone z położenia słońca w dniu ${new Intl.DateTimeFormat('pl', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${m[2]}T00:00:00Z`))} r.; dokładność około minuty poza obszarami polarnymi.`],
    [/^Air time at (\d+(?:\.\d+)?) km\/h plus (\d+) minutes for taxi, climb and approach: an illustration, not a schedule\.$/, (m) => `Czas lotu przy ${m[1]} km/h plus ${m[2]} minut na kołowanie, wznoszenie i podejście: ilustracja, nie rozkład lotów.`],
  ],
  pt: [
    [K_CHART_RANGE, (m) => `A tabela vai de ${m[1]} ${m[2]} a ${m[3]}.`],
    [/^Air time at (\d+(?:\.\d+)?) km\/h plus (\d+) minutes for taxi, climb and approach: an illustration, not a schedule\.$/, (m) => `Tempo de voo a ${m[1]} km/h mais ${m[2]} minutos de taxiamento, subida e aproximação: uma ilustração, não um horário.`],
  ],
  ja: [
    [/^Times in (.+), from the sun's position for (\d{4}-\d{2}-\d{2}); accurate to about a minute away from the polar regions\.$/, (m) => { const [y, mo, d] = m[2].split('-').map(Number); return `時刻は現地時刻（${m[1]}）です。${y}年${mo}月${d}日の太陽の位置から計算し、極地以外ではおよそ1分の精度です。`; }],
  ],
  id: [
    [K_PRAYER_TIMES, (m) => `Waktu dalam zona ${ID_ZONE[m[1]] || m[1]}, dihitung dari posisi Matahari: Subuh saat Matahari ${idNum(m[2])} derajat di bawah ufuk, ${m[3] ? `Isya ${m[3]} menit setelah Maghrib` : `Isya saat ${idNum(m[4])} derajat`}, Ashar saat bayangan benda ${m[5] === 'once' ? 'sama dengan' : 'dua kali'} panjang benda itu ditambah bayangannya saat tengah hari; Imsak 10 menit sebelum Subuh.`],
  ],
  ko: [],
  it: [
    [K_CHART_RANGE, (m) => `La tabella va da ${m[1]} ${m[2]} a ${m[3]}.`],
    [/^Times in (.+)\. Golden hour: the sun between 6 degrees above and 4 degrees below the horizon; blue hour: between 4 and 6 degrees below\. Computed for a flat, clear horizon\.$/, (m) => `Orari nel fuso ${m[1]}. Ora d'oro: il sole tra 6 gradi sopra e 4 gradi sotto l'orizzonte; ora blu: tra 4 e 6 gradi sotto. Calcolo per un orizzonte piatto e libero.`],
  ],
};
