// What each ranking means, written for each ranking.
//
// The cheapest list and the most expensive list are the same measure sorted
// two ways, and the first version of these pages was two copies of one page
// with the ends swapped. The near duplicate detector caught it at eighty four
// percent, and again it was right: reversing a sort is not writing a second
// page.
//
// What actually differs is what the reader should take from each end. A low
// price level usually travels with low wages and a weak currency, so cheap is
// not the same as good value for somebody earning locally. A high price level
// usually travels with high wages, so expensive is not the same as
// unaffordable. Those are two different warnings and they are the reason the
// two pages exist separately.

const T = {
  'cheapest-countries': {
    en: 'A low price level rarely arrives on its own. It usually travels with lower wages and a weaker currency, so a country near the top of this list is cheap for somebody arriving with income from elsewhere and not necessarily cheap for somebody earning there. The ranking is most useful read next to the pay figures for the same country, and least useful read as a recommendation.',
    de: 'Ein niedriges Preisniveau kommt selten allein. Es geht meist mit niedrigeren Löhnen und einer schwächeren Währung einher, ein Land weit oben in dieser Liste ist also günstig für jemanden, der sein Einkommen von woanders mitbringt, und nicht zwangsläufig günstig für jemanden, der dort verdient. Am nützlichsten ist die Liste neben den Verdienstzahlen desselben Landes, am wenigsten nützlich als Empfehlung.',
    fr: "Un niveau des prix bas arrive rarement seul. Il va le plus souvent avec des salaires plus faibles et une monnaie plus faible, donc un pays en haut de cette liste est bon marché pour qui arrive avec un revenu venu d'ailleurs, et pas forcément pour qui gagne sa vie sur place. Le classement est utile lu à côté des salaires du même pays, et inutile lu comme une recommandation.",
    es: 'Un nivel de precios bajo casi nunca llega solo. Suele venir con sueldos más bajos y una moneda más débil, así que un país en lo alto de esta lista es barato para quien llega con ingresos de fuera, y no necesariamente para quien cobra allí. La lista se aprovecha leída al lado de los salarios del mismo país, y no sirve de nada leída como una recomendación.',
    it: "Un livello dei prezzi basso arriva di rado da solo. Di solito viaggia insieme a retribuzioni più basse e a una valuta più debole, quindi un paese in cima a questa lista è economico per chi arriva con un reddito da altrove e non per forza per chi lì ci lavora. La classifica serve letta accanto alle retribuzioni dello stesso paese, e non serve a nulla letta come un consiglio.",
    pt: 'Um nível de preços baixo raramente chega sozinho. Costuma vir com ordenados mais baixos e uma moeda mais fraca, por isso um país no topo desta lista é barato para quem chega com rendimento de fora e não necessariamente para quem ganha lá. A lista aproveita-se lida ao lado dos salários do mesmo país, e não serve de nada lida como recomendação.',
    nl: 'Een laag prijspeil komt zelden alleen. Het gaat meestal samen met lagere lonen en een zwakkere munt, dus een land bovenaan deze lijst is goedkoop voor wie met inkomen van elders aankomt en niet per se voor wie daar verdient. De lijst is het nuttigst naast de looncijfers van hetzelfde land, en het minst nuttig als aanbeveling.',
    pl: 'Niski poziom cen rzadko przychodzi sam. Zwykle idzie w parze z niższymi płacami i słabszą walutą, więc kraj na czele tej listy jest tani dla kogoś, kto przyjeżdża z dochodem skądinąd, a niekoniecznie dla kogoś, kto zarabia na miejscu. Ta lista przydaje się czytana obok wynagrodzeń tego samego kraju, a na nic się nie zda czytana jak rekomendacja.',
    ja: '物価の低さは単独では現れにくい。たいていは賃金の低さと通貨の弱さを伴うので、この一覧の上位にある国は、よそからの収入を持って来る人にとって安いのであって、そこで稼ぐ人にとって必ずしも安いわけではない。同じ国の賃金の数字と並べて読むときに最も役に立ち、おすすめの一覧として読むときには何の役にも立たない。',
  },
  'most-expensive-countries': {
    en: 'Expensive is not the same as unaffordable. Many countries near the top of this list are high wage economies with strong currencies and others are small islands, and a resident earning locally may be no worse off than somebody in a cheap country earning local wages there. The list answers what a visitor or a newcomer pays, which is the case where a high price level genuinely hurts, because the income has not moved with the prices.',
    de: 'Teuer ist nicht dasselbe wie unbezahlbar. Oben in dieser Liste stehen viele Hochlohnländer mit starken Währungen und dazu kleine Inseln, und wer dort vor Ort verdient, steht womöglich nicht schlechter da als jemand in einem günstigen Land mit dortigem Lohn. Die Liste beantwortet, was ein Besucher oder ein Zugezogener zahlt, und genau dort tut ein hohes Preisniveau wirklich weh, weil das Einkommen den Preisen nicht gefolgt ist.',
    fr: "Cher n'est pas la même chose qu'inabordable. En haut de cette liste on trouve beaucoup d'économies à hauts salaires et à monnaie forte, et aussi de petites îles, et un résident qui gagne sa vie sur place n'est pas forcément moins bien loti que quelqu'un qui gagne un salaire local dans un pays bon marché. Le classement répond à ce que paie un visiteur ou un nouvel arrivant, et c'est là qu'un niveau des prix élevé fait vraiment mal, parce que le revenu n'a pas suivi les prix.",
    es: 'Caro no es lo mismo que inasequible. Arriba de esta lista hay muchas economías de salarios altos con monedas fuertes y también islas pequeñas, y quien vive y cobra allí puede no estar peor que quien cobra sueldo local en un país barato. La lista responde a lo que paga un visitante o un recién llegado, que es donde un nivel de precios alto duele de verdad, porque el ingreso no se ha movido con los precios.',
    it: "Caro non è la stessa cosa di inaccessibile. In cima a questa lista ci sono molte economie ad alti salari con valute forti e anche piccole isole, e chi vive e guadagna lì può non stare peggio di chi prende uno stipendio locale in un paese economico. La classifica risponde a quanto paga chi visita o chi è appena arrivato, ed è lì che un livello dei prezzi alto fa davvero male, perché il reddito non si è mosso insieme ai prezzi.",
    pt: 'Caro não é o mesmo que incomportável. No topo desta lista estão muitas economias de salários altos com moedas fortes e também ilhas pequenas, e quem vive e ganha lá pode não estar pior do que quem recebe ordenado local num país barato. A lista responde ao que paga quem visita ou quem acabou de chegar, e é aí que um nível de preços alto dói mesmo, porque o rendimento não acompanhou os preços.',
    nl: 'Duur is niet hetzelfde als onbetaalbaar. Bovenaan deze lijst staan veel economieën met hoge lonen en sterke munten en ook kleine eilanden, en wie daar woont en verdient is misschien niet slechter af dan wie in een goedkoop land een lokaal loon krijgt. De lijst beantwoordt wat een bezoeker of een nieuwkomer betaalt, en daar doet een hoog prijspeil werkelijk pijn, omdat het inkomen niet met de prijzen is meegegaan.',
    pl: 'Drogo to nie to samo co nie do udźwignięcia. Na czele tej listy stoi wiele gospodarek o wysokich płacach i mocnych walutach, a obok nich małe wyspy, a ktoś, kto tam mieszka i zarabia, wcale nie musi być w gorszej sytuacji niż ktoś, kto pobiera miejscową pensję w tanim kraju. Lista odpowiada na to, ile płaci odwiedzający albo świeżo przybyły, i właśnie tam wysoki poziom cen boli naprawdę, bo dochód nie poszedł za cenami.',
    ja: '高いことと、手が届かないことは同じではない。この一覧の上位には賃金が高く通貨の強い国が多く、小さな島国や島の地域も並ぶ。そこで働いて稼いでいる住人は、安い国で現地の賃金をもらっている人より苦しいとは限らない。この一覧が答えるのは、訪れる人や来たばかりの人が払う額である。物価の高さが本当にこたえるのはそこで、収入のほうが物価についてきていないからだ。',
  },
  'cheapest-countries-europe': {
    en: 'Europe is the one place where this comparison is on firm ground. Almost every country here is measured by the same institution on the same definition in the same year, which is rarely true of a world list, so the gaps between neighbours mean what they appear to mean. It also makes the spread visible: the distance between the cheapest and the dearest country inside a single continent and largely a single market is wider than most people expect.',
    de: 'Europa ist der eine Ort, an dem dieser Vergleich festen Boden hat. Fast jedes Land hier wird von derselben Institution nach derselben Definition im selben Jahr gemessen, was bei einer Weltliste selten zutrifft, die Abstände zwischen Nachbarn bedeuten also, was sie zu bedeuten scheinen. Das macht auch die Spanne sichtbar: der Abstand zwischen dem günstigsten und dem teuersten Land innerhalb eines Kontinents und weitgehend eines Binnenmarktes ist größer, als die meisten erwarten.',
    fr: "L'Europe est le seul endroit où cette comparaison repose sur du solide. Presque tous les pays y sont mesurés par la même institution, selon la même définition et la même année, ce qui est rarement vrai d'une liste mondiale : les écarts entre voisins veulent donc bien dire ce qu'ils ont l'air de dire. Cela rend aussi l'amplitude visible : la distance entre le pays le moins cher et le plus cher, à l'intérieur d'un continent et pour l'essentiel d'un même marché, est plus large qu'on ne l'imagine.",
    es: 'Europa es el único sitio donde esta comparación pisa terreno firme. Casi todos los países de aquí los mide la misma institución con la misma definición y el mismo año, cosa que rara vez pasa en una lista mundial, así que las distancias entre vecinos significan lo que parecen significar. Eso también deja ver la amplitud: la distancia entre el país más barato y el más caro dentro de un continente y en buena medida de un solo mercado es mayor de lo que casi nadie espera.',
    it: "L'Europa è l'unico posto in cui questo confronto poggia su terreno solido. Quasi tutti i paesi qui sono misurati dalla stessa istituzione con la stessa definizione nello stesso anno, cosa che raramente vale per una lista mondiale, quindi le distanze fra vicini significano quello che sembrano significare. Questo rende visibile anche l'ampiezza: la distanza fra il paese più economico e il più caro dentro un continente e in gran parte un mercato solo è più larga di quanto quasi nessuno si aspetti.",
    pt: 'A Europa é o único sítio onde esta comparação assenta em terreno firme. Quase todos os países aqui são medidos pela mesma instituição, com a mesma definição e no mesmo ano, o que raramente acontece numa lista mundial, por isso as distâncias entre vizinhos querem dizer o que parecem querer dizer. Isso deixa também ver a amplitude: a distância entre o país mais barato e o mais caro dentro de um continente e em boa parte de um só mercado é maior do que quase toda a gente espera.',
    nl: 'Europa is de ene plek waar deze vergelijking op vaste grond staat. Bijna elk land hier wordt door dezelfde instelling volgens dezelfde definitie in hetzelfde jaar gemeten, wat bij een wereldlijst zelden opgaat, dus de afstanden tussen buren betekenen wat ze lijken te betekenen. Het maakt ook de spreiding zichtbaar: de afstand tussen het goedkoopste en het duurste land binnen één werelddeel en grotendeels één markt is groter dan de meesten verwachten.',
    pl: 'Europa to jedyne miejsce, gdzie takie porównanie stoi na twardym gruncie. Niemal każdy kraj jest tu mierzony przez tę samą instytucję, tą samą definicją i w tym samym roku, co przy liście światowej zdarza się rzadko, więc odległości między sąsiadami znaczą to, na co wyglądają. Widać dzięki temu także rozpiętość: odległość między najtańszym a najdroższym krajem wewnątrz jednego kontynentu i w dużej mierze jednego rynku jest większa, niż większość ludzi się spodziewa.',
    ja: 'この比較が確かな足場に立てる唯一の場所がヨーロッパである。ここに並ぶ国のほとんどは、同じ機関が同じ定義で同じ年に測っている。世界規模の一覧ではまず成り立たない条件で、だから隣国どうしの差は見た目どおりの意味を持つ。開きも見えてくる。一つの大陸、しかも大部分は一つの市場のなかで、最も安い国と最も高い国の距離は、たいていの人が思うより広い。',
  },
};

export const rankingCopy = (id, language) => (T[id] ? T[id][language] || null : null);
export function missingRankingCopy(ids, languages) {
  const gaps = [];
  for (const id of ids) for (const l of languages) if (!rankingCopy(id, l)) gaps.push(id + ' has no copy in ' + l);
  return gaps;
}

// The words of the two world lists. They say what the lists hold: countries and
// territories, each with the year of its own figure, and which countries have none and why
// (scripts/atlas/ingest/worldbank-price-level.mjs decides that).
const WORLD = {
  en: {
    description: ({ name, top, n }) => name + ': ' + top + '. World Bank price levels of ' + n + ' countries and territories, United States = 1.',
    answer: ({ top, n }) => 'At the top of the list: ' + top + '. The number is the price level of the whole economy with the United States at 1, for ' + n + ' countries and territories.',
    method: ({ n, main, newest, others }) => main + ' of the ' + n + ' figures are for ' + newest + ' and the others for ' + others + '; the table gives the year of each. A figure is the World Bank conversion factor for purchasing power divided by the official exchange rate of the same year. Where people really pay another rate, a country looks dearer or cheaper here than it is.',
    missing: ({ out, from, old, currency }) => 'For ' + out + ' of them there is no reliable figure. No year since ' + from + ' has both World Bank series: ' + old + '. The official exchange rate does not fit the World Bank figures for the size of the economy: ' + currency + '.',
  },
  de: {
    description: ({ name, top, n }) => name + ': ' + top + '. Preisniveaus der Weltbank für ' + n + ' Länder und Gebiete, USA = 1.',
    answer: ({ top, n }) => 'An der Spitze der Liste: ' + top + '. Die Zahl ist das Preisniveau der gesamten Wirtschaft mit den USA als 1, für ' + n + ' Länder und Gebiete.',
    method: ({ n, main, newest, others }) => main + ' der ' + n + ' Werte gelten für ' + newest + ', die übrigen für ' + others + '; das Jahr steht bei jedem Wert in der Tabelle. Ein Wert ist der Kaufkraft-Umrechnungsfaktor der Weltbank geteilt durch den amtlichen Wechselkurs desselben Jahres. Wo tatsächlich zu einem anderen Kurs gezahlt wird, wirkt ein Land hier teurer oder günstiger, als es ist.',
    missing: ({ out, from, old, currency }) => 'Für ' + out + ' gibt es keinen verlässlichen Wert. Seit ' + from + ' liegen für kein Jahr beide Reihen der Weltbank vor: ' + old + '. Der amtliche Wechselkurs passt nicht zu den Angaben der Weltbank zur Größe der Wirtschaft: ' + currency + '.',
  },
  fr: {
    description: ({ name, top, n }) => name + ' : ' + top + '. Niveaux des prix de la Banque mondiale pour ' + n + ' pays et territoires, États-Unis = 1.',
    answer: ({ top, n }) => 'En tête du classement : ' + top + ". Le chiffre est le niveau des prix de l'ensemble de l'économie, les États-Unis étant à 1, pour " + n + ' pays et territoires.',
    method: ({ n, main, newest, others }) => main + ' des ' + n + ' chiffres portent sur ' + newest + ' et les autres sur ' + others + " ; le tableau donne l'année de chacun. Un chiffre est le facteur de conversion de parité de pouvoir d'achat de la Banque mondiale divisé par le taux de change officiel de la même année. Là où les gens paient en réalité un autre taux, un pays paraît ici plus cher ou moins cher qu'il ne l'est.",
    missing: ({ out, from, old, currency }) => 'Pour ' + out + " d'entre eux, il n'existe pas de chiffre fiable. Aucune année depuis " + from + ' ne réunit les deux séries de la Banque mondiale : ' + old + ". Le taux de change officiel ne concorde pas avec les chiffres de la Banque mondiale sur la taille de l'économie : " + currency + '.',
  },
  es: {
    description: ({ name, top, n }) => name + ': ' + top + '. Niveles de precios del Banco Mundial de ' + n + ' países y territorios, Estados Unidos = 1.',
    answer: ({ top, n }) => 'En cabeza de la lista: ' + top + '. La cifra es el nivel de precios de toda la economía con Estados Unidos en 1, para ' + n + ' países y territorios.',
    method: ({ n, main, newest, others }) => main + ' de las ' + n + ' cifras son de ' + newest + ' y las demás de ' + others + '; la tabla da el año de cada una. Una cifra es el factor de conversión de paridad de poder adquisitivo del Banco Mundial dividido por el tipo de cambio oficial del mismo año. Donde la gente paga en realidad otro cambio, un país parece aquí más caro o más barato de lo que es.',
    missing: ({ out, from, old, currency }) => 'Para ' + out + ' de ellos no hay una cifra fiable. Ningún año desde ' + from + ' tiene las dos series del Banco Mundial: ' + old + '. El tipo de cambio oficial no encaja con las cifras del Banco Mundial sobre el tamaño de la economía: ' + currency + '.',
  },
  it: {
    description: ({ name, top, n }) => name + ': ' + top + '. Livelli dei prezzi della Banca mondiale per ' + n + ' paesi e territori, Stati Uniti = 1.',
    answer: ({ top, n }) => 'In cima alla classifica: ' + top + ". Il numero è il livello dei prezzi dell'intera economia con gli Stati Uniti a 1, per " + n + ' paesi e territori.',
    method: ({ n, main, newest, others }) => main + ' dei ' + n + ' valori sono del ' + newest + ' e gli altri del ' + others + "; la tabella riporta l'anno di ciascuno. Un valore è il fattore di conversione a parità di potere d'acquisto della Banca mondiale diviso per il tasso di cambio ufficiale dello stesso anno. Dove in realtà si paga un altro cambio, un paese qui sembra più caro o più economico di quanto sia.",
    missing: ({ out, from, old, currency }) => 'Per ' + out + ' di essi non esiste un valore affidabile. Nessun anno dal ' + from + ' ha entrambe le serie della Banca mondiale: ' + old + ". Il cambio ufficiale non concorda con i dati della Banca mondiale sulle dimensioni dell'economia: " + currency + '.',
  },
  pt: {
    description: ({ name, top, n }) => name + ': ' + top + '. Níveis de preços do Banco Mundial para ' + n + ' países e territórios, Estados Unidos = 1.',
    answer: ({ top, n }) => 'No topo da lista: ' + top + '. O número é o nível de preços de toda a economia com os Estados Unidos em 1, para ' + n + ' países e territórios.',
    method: ({ n, main, newest, others }) => main + ' dos ' + n + ' valores são de ' + newest + ' e os restantes de ' + others + '; a tabela dá o ano de cada um. Um valor é o fator de conversão de paridade de poder de compra do Banco Mundial dividido pela taxa de câmbio oficial do mesmo ano. Onde se paga na realidade outro câmbio, um país parece aqui mais caro ou mais barato do que é.',
    missing: ({ out, from, old, currency }) => 'Para ' + out + ' deles não há um valor fiável. Nenhum ano desde ' + from + ' tem as duas séries do Banco Mundial: ' + old + '. A taxa de câmbio oficial não bate com os dados do Banco Mundial sobre a dimensão da economia: ' + currency + '.',
  },
  nl: {
    description: ({ name, top, n }) => name + ': ' + top + '. Prijspeilen van de Wereldbank voor ' + n + ' landen en gebieden, Verenigde Staten = 1.',
    answer: ({ top, n }) => 'Bovenaan de lijst: ' + top + '. Het getal is het prijspeil van de hele economie met de Verenigde Staten op 1, voor ' + n + ' landen en gebieden.',
    method: ({ n, main, newest, others }) => main + ' van de ' + n + ' cijfers gelden voor ' + newest + ' en de overige voor ' + others + '; de tabel geeft bij elk cijfer het jaar. Een cijfer is de koopkracht-omrekeningsfactor van de Wereldbank gedeeld door de officiële wisselkoers van hetzelfde jaar. Waar mensen in werkelijkheid een andere koers betalen, lijkt een land hier duurder of goedkoper dan het is.',
    missing: ({ out, from, old, currency }) => 'Voor ' + out + ' ervan is er geen betrouwbaar cijfer. Geen enkel jaar sinds ' + from + ' heeft beide reeksen van de Wereldbank: ' + old + '. De officiële wisselkoers past niet bij de cijfers van de Wereldbank over de omvang van de economie: ' + currency + '.',
  },
  pl: {
    description: ({ name, top, n }) => name + ': ' + top + '. Poziomy cen Banku Światowego (kraje i terytoria: ' + n + '), Stany Zjednoczone = 1.',
    answer: ({ top, n }) => 'Na czele listy: ' + top + '. Liczba to poziom cen całej gospodarki przy Stanach Zjednoczonych równych 1 (kraje i terytoria na liście: ' + n + ').',
    method: ({ n, main, newest, others }) => 'Dane za rok ' + newest + ': ' + main + ' z ' + n + ' wartości, pozostałe za lata ' + others + '; tabela podaje rok przy każdej. Wartość to współczynnik parytetu siły nabywczej Banku Światowego podzielony przez oficjalny kurs walutowy z tego samego roku. Tam, gdzie ludzie płacą w rzeczywistości po innym kursie, kraj wygląda tu na droższy albo tańszy, niż jest.',
    missing: ({ out, from, old, currency }) => 'Kraje i terytoria bez wiarygodnej wartości: ' + out + '. Żaden rok od ' + from + ' nie ma obu serii Banku Światowego: ' + old + '. Oficjalny kurs walutowy nie zgadza się z danymi Banku Światowego o wielkości gospodarki: ' + currency + '.',
  },
  ja: {
    description: ({ name, top, n }) => name + '：' + top + '。世界銀行の物価水準、' + n + ' の国と地域、アメリカ合衆国 = 1。',
    answer: ({ top, n }) => '一覧の上位は' + top + '。数字は経済全体の物価水準で、アメリカ合衆国を 1 とし、' + n + ' の国と地域を対象とする。',
    method: ({ n, main, newest, others }) => n + ' 件の数字のうち ' + main + ' 件は' + newest + '年のもの、残りは' + others + '年のもので、表にそれぞれの年を示す。数字は世界銀行の購買力平価の換算係数を、同じ年の公式為替レートで割ったものである。実際に使われるレートが公式と違う国は、ここでは実際より高く、または安く見える。',
    missing: ({ out, from, old, currency }) => '信頼できる数字のない国と地域が ' + out + ' ある。' + from + '年以降、世界銀行の二つの系列がそろう年がないもの：' + old + '。公式為替レートが、世界銀行による経済規模の数字と合わないもの：' + currency + '。',
  },
};
export const worldRankingCopy = (language) => WORLD[language] || null;
