// Textos em português para as páginas do Atlas.
//
// Cada frase foi escrita em português e não traduzida do inglês. Os números
// vêm do armazenamento de dados, a escolha da frase depende dos dados e o
// travessão longo não aparece em lugar nenhum.

// The country as the first word of a snippet.
const CAP = (x) => x.charAt(0).toUpperCase() + x.slice(1);

const PACK = {
  language: 'pt',
  sections: {
    'cost-of-living': 'Custo de vida',
    'salaries': 'Salários',
    'tools': 'Ferramentas',
    'rankings': 'Rankings',
    'best-time': 'Melhor época para viajar',
    'city-weather': 'Clima mês a mês',
    'where-to-stay': 'Onde ficar',
    'rent-increase': 'Aumento das rendas',
    'sport': 'Desporto',
    'holidays': 'Feriados',
  },
  ui: {
    home: 'Livdar',
    atAGlance: 'Em resumo',
    sources: 'Fontes',
    questions: 'Perguntas',
    related: 'Páginas relacionadas',
    method: 'Como foi medido',
    measure: 'Indicador',
    value: 'Valor',
    unit: 'Unidade',
    year: 'Ano',
    source: 'Fonte',
    country: 'País',
    rank: 'Posição',
    crumbs: 'Trilho de navegação',
    volume: 'Volume',
    distance: 'Distância',
    estimate: 'Estimativa',
    updated: (d) => 'Verificado em ' + d,
    notAQuote: 'São valores medidos, não um orçamento.',
  },
  units: {
    'index-eu27-100': 'índice, média da UE = 100',
    'ratio-us-1': 'razão, Estados Unidos = 1',
    'eur-month': 'euros por mês',
    percent: 'por cento',
  },
  basket: {
    A01: 'Consumo individual efetivo (bens e serviços usados pelas famílias, independentemente de quem paga)',
    A0101: 'Alimentos e bebidas não alcoólicas',
    A0102: 'Álcool e tabaco',
    A0103: 'Roupa e calçado',
    A0104: 'Habitação, água e energia',
    A0105: 'Móveis e artigos para casa',
    A0106: 'Saúde',
    A0107: 'Transportes',
    A0108: 'Informação e comunicação (aparelhos, telefone, internet)',
    A0109: 'Lazer, esporte e cultura',
    A0110: 'Educação',
    A0111: 'Restaurantes e hospedagem',
    A0112: 'Outros bens e serviços',
    GDP: 'Nível de preços de toda a economia',
    PRICE_LEVEL: 'Nível de preços de toda a economia',
  },
  salary: {
    grossMonthly: 'Salário bruto médio mensal',
    netMonthly: 'Salário líquido médio mensal',
    minimumWageMonthly: 'Salário mínimo legal mensal',
    taxWedge: 'Descontos de impostos e contribuições',
  },
  // Optional, and only in the packs that have it: answer-led cost of living
  // snippets for the pages listed in COL_ANSWER_SNIPPETS (lib/atlas/atlas-model.js).
  colAnswer: {
    // Answer-led title and description for the pages listed in
    // COL_ANSWER_SNIPPETS: the gap to the EU average on the Eurostat price
    // level index, as the English titles already state it. Only on that
    // index; a World Bank ratio page keeps the regular snippet. Wording that
    // reads naturally in Portugal and in Brazil, and no monthly budget.
    title: (h, { ref, pct, year } = {}) => {
      if (ref !== 'eu' || typeof pct !== 'number') return null;
      const gap = pct === 0 ? 'na média da UE' : Math.abs(pct) + '% ' + (pct > 0 ? 'acima' : 'abaixo') + ' da média da UE';
      const long = h + ': ' + gap + ' (' + year + ')';
      return long.length <= 70 ? long : h + ': ' + gap;
    },
    description: (h, { value, ref, pct, year } = {}) => {
      const m = /^Custo de vida ((?:em|no|na|nos|nas) .+)$/.exec(h);
      if (!m || ref !== 'eu' || typeof pct !== 'number') return null;
      const gap = pct === 0 ? 'na média da União Europeia' : Math.abs(pct) + '% ' + (pct > 0 ? 'acima' : 'abaixo') + ' da média da União Europeia';
      return 'Os preços ' + m[1] + ' estão ' + gap + ': nível de preços ' + value + ' (UE = 100) em ' + year + ', segundo o Eurostat, com a fonte de cada número.';
    },
  },
  col: {
    heading: ({ kwHeading }) => kwHeading,
    // The gap to the reference basket is the answer a searcher is after.
    gap: (g) => (g.pct === 0 ? (g.ref === 'eu' ? "na média da UE" : "como nos EUA")
      : Math.abs(g.pct) + (g.ref === 'eu' ? (g.pct > 0 ? "% acima da média da UE" : "% abaixo da média da UE") : (g.pct > 0 ? "% mais caro que os EUA" : "% mais barato que os EUA"))),
    title: (h, g) => {
      if (!g) return h;
      const short = h + ': ' + PACK.col.gap(g);
      const long = short + ' (' + g.year + ')';
      return long.length <= 62 ? long : short;
    },
    h1: (h) => h,
    description: ({ c, value, year, ref, pct }) => CAP(c) + ': preços ' + PACK.col.gap({ ref, pct }).replace(/(car|barat)o /, '$1os ') + ' em ' + year + '. Nível de preços ' + value + (ref === 'eu' ? ' (UE = 100) segundo o Eurostat, com a divisão em doze categorias.' : ' (Estados Unidos = 1) segundo o Banco Mundial, comparado com outros países.'),
    answerIndex: ({ c, value, diff, year }) => diff === 0
      ? c + ' fica exatamente na média da União Europeia: o nível de preços é de ' + value + ' quando a média vale 100, medido para ' + year + '.'
      : c + ': os preços estão ' + Math.abs(diff) + ' por cento ' + (diff > 0 ? 'acima' : 'abaixo') + ' da média da União Europeia. O nível de preços é ' + value + ' quando a média vale 100, medido pelo Eurostat para ' + year + '.',
    answerRatio: ({ c, value, pct, year }) => c + ': os preços estão cerca de ' + Math.abs(pct) + ' por cento ' + (pct > 0 ? 'acima' : 'abaixo') + ' dos Estados Unidos. O nível de preços é ' + value + ' com os Estados Unidos em 1, calculado com dados do Banco Mundial para ' + year + '.',
    extremes: ({ cheap, dear }) => 'Dentro do cabaz a distância é maior do que o número global sugere. A categoria mais cara é ' + dear.label + ', com ' + dear.value + ', e a mais barata ' + cheap.label + ', com ' + cheap.value + '.',
    inflation: ({ c, pct, year, drift }) => Math.abs(pct) < 1
      ? c + ': os preços ficaram praticamente parados no ano até ' + year + ', com uma variação de ' + pct + ' por cento.'
      : c + ': os preços subiram ' + pct + ' por cento no ano até ' + year + (drift === false ? '.' : ', pelo que os números acima já terão andado um pouco desde que foram recolhidos.'),
    deflation: ({ c, pct, year }) => c + ': os preços desceram ' + Math.abs(pct) + ' por cento no ano até ' + year + ', o que é invulgar e deve ser lido ao lado do número global.',
    noInflation: ({ c }) => 'Esta fonte não tem série anual de inflação para ' + c + ', pelo que daqui não se consegue dizer quanto o valor andou desde que foi recolhido.',
    coverage: {
      'full-basket': 'Para este país são publicadas doze categorias de despesa, por isso a divisão abaixo é medida e não deduzida do número global.',
      'headline-only': 'Deste país só é publicado o nível de preços global. A divisão em doze categorias existe para os estados membros da União Europeia e não para este, e aqui nada tapa esse buraco com uma estimativa.',
      'ratio-only': 'Este país entra pela razão do Banco Mundial e não pelo índice europeu de nível de preços. É uma medida mais grosseira noutra escala e não se compara com um valor citado no índice europeu.',
    },
    rank: ({ c, rank, of }) => c + ' ocupa a posição ' + rank + ' entre os ' + of + ' países que esta fonte mede na mesma escala, o que o coloca na metade ' + (rank * 2 <= of ? 'mais barata' : 'mais cara') + ' desse grupo.',
    neighbours: ({ cheaper, cheaperValue, dearer, dearerValue, rank, of }) => 'Na mesma escala fica entre ' + cheaper + ' com ' + cheaperValue + ' e ' + dearer + ' com ' + dearerValue + ', que é a companhia real por trás de um lugar ' + rank + ' em ' + of + '.',
    neighboursCheapest: ({ dearer, dearerValue, of }) => 'Nada medido nesta escala é mais barato. O país seguinte é ' + dearer + ' com ' + dearerValue + ', de ' + of + ' medidos da mesma forma.',
    neighboursDearest: ({ cheaper, cheaperValue, of }) => 'Nada medido nesta escala é mais caro. O país anterior é ' + cheaper + ' com ' + cheaperValue + ', de ' + of + ' medidos da mesma forma.',
    caution: 'Um nível de preços não é um orçamento. Compara um cabaz padronizado entre países e não sabe nada do que ganha, da distância entre a capital e uma vila, nem do que paga de renda quem acaba de chegar face a quem já lá mora há anos. Leia-o como ponto de partida para comparar e não como um número com que fazer planos.',
    comparableWith: (n) => 'Diretamente comparável com outros ' + n + ' países medidos na mesma escala.',
    faq: ({ c, value, unit, year }) => [
      { q: c + ': é caro viver lá?', a: 'Face à referência que este número usa, o nível de preços é de ' + value + ' para ' + year + '. É tudo o que esta página pode dizer com honestidade, porque um nível de preços descreve um cabaz e não a sua vida.' },
      { q: 'De que ano é o número?', a: 'Descreve ' + year + ', o ano mais recente na fonte quando a lemos pela última vez. Os níveis de preços são anuais e o último ano ainda pode ser revisto: leia-o como um número de ' + year + ', não de hoje.' },
      { q: 'Posso comparar com outro país?', a: 'Só com países medidos na mesma escala. Este valor está em ' + unit + ', e um país que esteja na outra escala não se compara sem uma conversão que ninguém mediu.' },
    ],
  },
  salaryPage: {
    heading: ({ kwHeading }) => kwHeading,
    title: (h, { minimum = false } = {}) => h + (minimum ? ': bruto, líquido e salário mínimo' : ': bruto e líquido'),
    h1: (h) => h,
    description: ({ c, net, year, minimum = false }) => c + ': quanto se ganha, segundo a estatística europeia oficial de rendimentos: ' + net + ' euros líquidos por mês em média para ' + year + ', ao lado do bruto' + (minimum ? ' e do mínimo legal' : '') + '.',
    answer: ({ c, net, gross, year }) => c + ' paga em média ' + gross + ' euros por mês em bruto e ' + net + ' em líquido, medido para ' + year + '. Os dois números descrevem uma pessoa sozinha sem filhos com salário médio, que é o caso que a fonte publica.',
    answerNetOnly: ({ c, net, year }) => c + ' paga em média ' + net + ' euros líquidos por mês, medido para ' + year + '.',
    wedge: ({ c, pct }) => c + ' fica com cerca de ' + pct + ' por cento do salário bruto em impostos e contribuições, que é a distância entre os dois números acima e não uma taxa cobrada a alguém.',
    minimumWage: ({ value, year }) => 'O salário mínimo legal é de ' + value + ' euros por mês para ' + year + '.',
    noMinimumWage: ({ c }) => c + ' não tem salário mínimo fixado por lei. Os mínimos salariais são definidos setor a setor por contratação coletiva, por isso não há um número nacional único para citar.',
    rank: ({ c, rank, of, median }) => c + ' ocupa a posição ' + rank + ' entre ' + of + ' países da série no salário líquido, e o país do meio está nos ' + median + ' euros por mês.',
    purchasingPower: ({ c, level, unit, year }) => 'Um salário só diz alguma coisa ao lado dos preços. A mesma fonte coloca o nível de preços de ' + c + ' em ' + level + ' (' + unit + ') para ' + year + ', pelo que um ordenado que parece alto ou baixo face aos vizinhos pode deixar de parecer quando se põe ao lado o custo do cabaz.',
    neighbours: ({ c, above, aboveValue, below, belowValue }) => 'Na mesma série ' + c + ' fica entre ' + above + ' com ' + aboveValue + ' e ' + below + ' com ' + belowValue + ', que é o que uma posição sozinha não diz.',
    neighboursEnd: ({ c, other, otherValue, end }) => end === 'top' ? c + ' está no topo desta série, com ' + other + ' em ' + otherValue + ' logo abaixo.' : c + ' está no fim desta série, com ' + other + ' em ' + otherValue + ' logo acima.',
    vsMedian: ({ c, pct, above, median, of }) => 'Isso deixa ' + c + ' cerca de ' + pct + ' por cento ' + (above ? 'acima' : 'abaixo') + ' da mediana destes ' + of + ' países, que é de ' + median + ' por mês.',
    caution: 'Uma média não é um salário típico. É puxada para cima pelos rendimentos altos, não diz nada sobre uma profissão concreta e só faz sentido lida ao lado do custo de vida.',
    faq: ({ c, net, year }) => [
      { q: 'É antes ou depois de impostos?', a: 'Estão os dois. O bruto é antes do imposto sobre o rendimento e das contribuições sociais, o líquido é depois, e a distância entre eles é o desconto indicado nesta página.' },
      { q: 'Quer dizer que lá se ganham ' + net + ' euros por mês?', a: 'Não. É a média de uma pessoa sozinha com salário médio em ' + year + '. O que cada um ganha depende da profissão, do setor, da região e do empregador, e esta série não separa nada disso.' },
    ],
  },
  ranking: {
    title: (name, n) => name + ': ' + n + ' por nível de preços',
    h1: (name) => name,
    description: ({ name, top, n, year }) => name + ': ' + top + '. Níveis de preços do Eurostat de ' + n + ' países para ' + year + ', média da UE = 100.',
    answer: ({ first, firstValue, n, year, unit }) => 'No topo desta lista está ' + first + ' com ' + firstValue + ', de ' + n + ' países medidos na mesma escala para ' + year + ' pelo Eurostat. O indicador é um nível de preços expresso em ' + unit + '.',
    method: ({ measure, unit, n, claims }) => 'A lista ordena por um único indicador, ' + measure + ', expresso em ' + unit + ', e cobre ' + n + ' dos cerca de ' + claims + ' países que o título reivindica. Nada é misturado: uma lista que juntasse duas medidas de preços em duas escalas estaria a ordenar duas coisas diferentes e levaria regimes cambiais para o topo em vez de países baratos.',
    caution: 'Um nível de preços não é o custo de vida de uma pessoa. Compara um cabaz padronizado entre países e não sabe nada do que ganha, de onde vive dentro do país nem do que compra de facto.',
    faq: ({ n, unit }) => [
      { q: 'Porque faltam alguns países?', a: 'Porque não são medidos nesta escala. ' + n + ' países têm valor para este indicador, e acrescentar um da outra escala partiria a ordenação em vez de a alargar.' },
      { q: 'O que significa o número?', a: 'É um nível de preços expresso em ' + unit + '. Um país ao dobro de outro é à volta do dobro mais caro para o mesmo cabaz padronizado.' },
    ],
  },
  tool: {
    title: (name) => name + ': sobre dados medidos',
    h1: (name) => name,
    description: ({ name, sources }) => name + ' da Livdar, calculado sobre ' + sources + ' e não sobre valores enviados por utilizadores, com todas as entradas e pressupostos à vista.',
    // Snippets for tools whose generic one would promise too much (see toolModel).
    // The two country filters: what the form asks for and what it searches.
    filter: {
      title: ({ name, n }) => name + ': ' + n + ' países por preço e clima',
      description: ({ n, src }) => 'Escolha um nível de preços e quantos meses amenos quer e veja que países servem entre ' + n + ': preços ' + src + ', clima médio da NASA.',
      intro: ({ n, src }) => 'Escolha o nível de preços máximo e quantos meses agradáveis quer por ano. A ferramenta mostra que países servem entre ' + n + ', com níveis de preços ' + src + ' e clima médio NASA POWER, e o salário líquido médio onde o Eurostat o publica.',
    },
    meta: {
      // The page compares what an amount buys in two countries on national price
      // levels. It is an indicative trip budget, not city prices. For the pt-BR
      // market the widget runs on the World Bank ratio (Brazil is not in the
      // Eurostat index), so the snippet names both sources and no single year.
      'travel-budget': {
        title: () => 'Quanto custa viajar: estimativa pelo nível de preços do país',
        description: ({ year, unit }) => 'Estimativa indicativa de viagem: o que um valor compra em outro país, segundo os níveis de preços nacionais ' + (unit === 'ratio-us-1' ? '(Eurostat e Banco Mundial)' : 'do Eurostat' + (year ? ' ' + year : '')) + ', não preços de cidades.',
      },
    },
    intro: ({ name, sources }) => 'O cálculo assenta aqui em ' + sources + '. As entradas estão à vista, os pressupostos estão escritos e o resultado é um intervalo em vez de um número único sempre que os dados de base só aguentem um intervalo.',
    method: ({ sources }) => 'O método não é segredo nem um modelo em que é preciso acreditar. A ferramenta lê os valores publicados em ' + sources + ', aplica a conta que a página descreve e mostra o ano de cada valor que usa, para que quem discorde do resultado veja exatamente de que número discorda.',
    exampleCompare: ({ a, b, pct, year }) => 'Exemplo com números: ' + a + ' face a ' + b + '. O mesmo cabaz padronizado custa no primeiro cerca de ' + Math.abs(pct) + ' por cento ' + (pct > 0 ? 'a mais' : 'a menos') + ', com os valores de ' + year + '.',
    exampleSalary: ({ c, gross, net, pct, year }) => 'Exemplo com números: ' + c + ' em ' + year + '. De ' + gross + ' euros brutos por mês sobram ' + net + ' euros depois de impostos e contribuições, uma distância de ' + pct + ' por cento.',
    exampleRange: ({ low, high }) => 'Exemplo com números: um T3 mudado quinhentos quilómetros fica entre ' + low + ' e ' + high + ' euros, e a ferramenta diz que pressupostos dão cada extremo.',
    exampleMatch: ({ total, kept }) => 'Exemplo com números: de ' + total + ' países no arquivo, ' + kept + ' ficam abaixo do nível de preços médio da União Europeia. É o tipo de filtro que o seletor aplica, e nunca devolve um país que a fonte não cobre.',
    refresh: ({ sources, year }) => 'Os números por trás desta ferramenta descrevem ' + year + ' e mudam quando ' + sources + ' publica, não quando esta página é editada. É por isso que o ano aparece ao lado de cada valor e não nas letras pequenas: uma ferramenta com dados de há um ano que o diz é mais útil do que outra que parece atual e não está.',
    inputs: 'O que pede',
    covers: ({ n }) => 'Cobre ' + n + ' países, exatamente os que a fonte mede e nem um a mais.',
    coversLeft: ({ n, left }) => 'Cobre ' + n + ' países e territórios. Para mais ' + left + ' não há um valor fiável, por isso ficam de fora.',
    limits: 'O que não faz',
    limitsText: 'Não inventa um valor para um país que a fonte não cobre, não converte entre duas medidas que nunca foram feitas na mesma escala e não apresenta uma estimativa como um orçamento.',
    faq: ({ name, sources }) => [
      { q: 'De onde vêm os números?', a: 'O cálculo assenta em ' + sources + '. Cada valor usado traz a instituição que o publicou e o ano que descreve.' },
      { q: 'O resultado é um orçamento?', a: 'Não. É uma estimativa a partir de estatísticas publicadas, e diz quais e de que ano. O que compromete vem de quem lhe vai cobrar.' },
    ],
  },
  bestTime: {
    h1From: ({ to }) => 'Melhor época para viajar ' + to,
    title: (h, months) => (months ? h + ': ' + months : h),
    h1: (h) => h,
    description: ({ to, months, cities }) => 'Melhor época para viajar ' + to + ': ' + months + ' têm a melhor pontuação em ' + cities + ' cidades, com os valores mês a mês e os pontos onde o país se contradiz.',
    answer: ({ c, to, months, cities, period }) => 'Os melhores meses para viajar ' + to + ' são ' + months + ', pelo clima médio de ' + period + ' em ' + cities + ' cidades (NASA POWER). É uma média de lugares reais, porque não existe um número para o país inteiro.',
    answerOneCity: ({ c, city, months, period }) => 'De ' + c + ' há aqui normais climáticas de uma cidade apenas, ' + city + ', e pelos valores de ' + period + ' os melhores meses são ' + months + '. A resposta vale para ' + city + ' e não necessariamente para o resto do país.',
    unanimous: ({ month, cities }) => 'As ' + cities + ' cidades colocam todas ' + month + ' entre os seus melhores meses. É raro: aqui a resposta vale em todo o país.',
    agreement: ({ month, pct, cities }) => pct + ' por cento das ' + cities + ' cidades colocam ' + month + ' entre os seus quatro melhores meses. As restantes não, e é o primeiro sinal de que um país não tem um clima só.',
    divided: ({ c, month, spread, warm, cool }) => 'A maior divergência cai ' + month + ': ' + spread + ' pontos separam as cidades, ' + warm + ' fica em primeiro e ' + cool + ' em último, no mesmo mês. Uma única melhor época para ' + c + ' esconde essa distância e para parte do país seria a resposta errada.',
    notDivided: () => 'As cidades mantêm-se próximas umas das outras o ano inteiro, por isso uma resposta única para o país é aqui exata e não uma simplificação.',
    worst: ({ months, reason }) => 'Os meses a evitar são ' + months + ', e o que decide é ' + reason + '.',
    numbers: ({ month, temp, rain, lowCity, low, highCity, high }) => 'Os números por trás: ' + month + ' fica em ' + temp + ' graus de média nas cidades, de ' + lowCity + ' com ' + low + ' a ' + highCity + ' com ' + high + ', e traz cerca de ' + rain + ' mm de chuva.',
    numbersOneCity: ({ month, city, temp, rain }) => 'Os números por trás: ' + month + ' fica em ' + temp + ' graus de média em ' + city + ' e traz cerca de ' + rain + ' mm de chuva.',
    reasons: { cold: 'o frio', hot: 'o calor', rain: 'a chuva', humidity: 'a humidade', 'nothing much': 'nada em particular' },
    manyCities: ({ n }) => 'todas as ' + n + ' do país nos nossos dados, cada uma contada uma vez',
    method: ({ period, cityList }) => 'Cada mês é pontuado pela temperatura média, pela precipitação e pela humidade, a partir das normais de vinte anos publicadas pelo fornecedor para ' + period + '. As cidades são ' + cityList + '. Os limiares de conforto e as penalizações são fixos e estão publicados, de modo que quem discorde da ordenação consegue ver em que ponto exatamente discorda.',
    notTypicalDay: 'A fonte publica uma média mensal e, em separado, o valor mais alto e o mais baixo registados em vinte anos. Esses extremos não são uma tarde típica nem uma noite típica, e aqui não são apresentados como tal. Esta página não indica a máxima diurna habitual, porque a fonte não permite dizê-lo.',
    caution: 'Normais não são uma previsão. Descrevem a média de vinte anos, e um ano concreto pode afastar-se bastante. Descrevem ainda uma célula de modelo de cerca de cinquenta quilómetros e não uma estação meteorológica, pelo que uma cidade costeira e o mar em frente partilham o mesmo valor.',
    table: { best: 'Melhores meses', month: 'Mês', score: 'Pontuação', temp: 'Temperatura média', rain: 'Precipitação', spread: 'Diferença entre cidades' },
    faq: ({ to, months, period, cities, worst }) => [
      { q: 'Qual é a melhor época para viajar ' + to + '?', a: months + ', pelas normais de ' + period + ' calculadas sobre ' + cities + ' cidades. Os valores mensais estão nesta página, por isso a ordenação pode ser verificada.' },
      { q: 'Que mês convém evitar?', a: worst + ' é o pior sobre as mesmas cidades. É uma média: num país cujas cidades divergem há sempre sítios agradáveis nesse mês.' },
      { q: 'Isto é uma previsão?', a: 'Não. São normais de vinte anos para ' + period + '. Dizem como um mês costumou ser, não como vai ser, e um ano concreto pode diferir muito.' },
    ],
  },
  toolTables: {
    rentCaption: 'O que uma renda mensal deixa para o aluguel',
    rentIncome: 'Renda mensal',
    rentAt30: 'A 30 por cento',
    rentAt35: 'A 35 por cento',
    exampleRent: ({ income, at30, at35 }) => 'Com ' + income + ' por mês, na moeda em que você for pago, a regra dos trinta por cento deixa ' + at30 + ' para o aluguel e o teto dos trinta e cinco deixa ' + at35 + '. As duas são a mesma proporção em qualquer país, e por isso nenhuma moeda é nomeada.',
    stayCaption: ({ city }) => 'Os bairros de ' + city + ', por distância ao centro',
    exampleStay: ({ city, count, central, km }) => city + ' está aqui como ' + count + ' bairros, ' + central + ' deles a menos de ' + km + ' km do centro, e a ferramenta ordena-os por essa distância ou pela distância ao que você indicar como referência.',
  },
  areas: {
    h1: ({ city }) => 'Bairros de ' + city,
    title: ({ city }) => 'Bairros de ' + city + ': onde fica cada um e a que distância do centro',
    description: ({ city, count, central, km, top }) => 'Os ' + count + ' bairros de ' + city + ' por distância do centro: ' + top + '. ' + central + ' ficam a menos de ' + km + ' km. Com direção e moradores.',
    answer: ({ city, count, central, km, nearest, nearestKm, span, farthest }) => 'Esta página nomeia ' + count + ' bairros de ' + city + ', e ' + central + ' deles ficam a menos de ' + km + ' km do centro. O mais próximo é ' + nearest + ', a ' + nearestKm + ' km. O mais distante é ' + farthest + ', a ' + span + ' km.',
    centralList: ({ names, km }) => 'A menos de ' + km + ' km do centro, no máximo cerca de uma hora a pé: ' + names + '.',
    outerList: ({ names, from, to }) => 'Mais longe, ' + (from === to ? 'a cerca de ' + from : 'entre ' + from + ' e ' + to) + ' km do centro: ' + names + '.',
    biggest: ({ name, people }) => 'O mais populoso é ' + name + ', com cerca de ' + people + ' moradores.',
    leaning: ({ compass, n, count }) => n + ' dos ' + count + ' lugares ficam a ' + compass + ' do centro.',
    compass: { north: 'norte', 'north east': 'nordeste', east: 'leste', 'south east': 'sudeste', south: 'sul', 'south west': 'sudoeste', west: 'oeste', 'north west': 'noroeste' },
    method: ({ city, count, maxKm }) => 'Cada lugar está registrado no GeoNames abaixo do nível da cidade, fica a menos de ' + maxKm + ' km do centro e pertence a ' + city + ' pelo seu código administrativo. ' + count + ' lugares cumprem essas condições; os municípios vizinhos ficam de fora. O centro é o ponto que o GeoNames dá para a cidade, e as distâncias são em linha reta.',
    caution: 'Esta página diz onde ficam os bairros, não qual é melhor. A cobertura abaixo do nível da cidade varia de país para país, então pode faltar bairro. Sobre aluguel, barulho e segurança este programa ainda não tem nenhuma medição, e aqui nada disso fica subentendido.',
    table: { district: 'Bairro', distance: 'Distância do centro', direction: 'Direção', population: 'Moradores', unknown: 'sem dado' },
    facts: { districts: 'Bairros nomeados', central: 'Perto do centro', span: 'O mais distante', largest: 'O mais populoso' },
    faq: ({ city, count, central, km, nearest, nearestKm, none }) => [
      { q: 'Qual é o bairro mais central de ' + city + '?', a: nearest + ', a ' + nearestKm + ' km do ponto central, é o mais próximo dos ' + count + ' bairros nomeados aqui' + (none ? '; a fonte não registra nenhum mais perto.' : '.') + ' ' + central + ' ficam a menos de ' + km + ' km. Todas as distâncias estão na tabela.' },
      { q: 'Esta página diz em que bairro ficar?', a: 'Não. Diz onde fica cada um e qual é o tamanho dele. Quem decidiria o melhor seria o aluguel, o barulho e a segurança, e para nenhum dos três este programa tem ainda uma fonte medida.' },
      { q: 'Esses são todos os bairros de ' + city + '?', a: 'Não necessariamente. Os lugares vêm de um repertório mundial cuja cobertura abaixo do nível da cidade muda conforme o país. Aqui se nomeia o que tem uma fonte por trás.' },
    ],
  },
  rent: {
    h1: ({ c, year }) => 'Aumento das rendas em ' + c + ' em ' + year,
    title: ({ c, year }) => 'Aumento das rendas em ' + c + ', ' + year + ': o índice publicado e o lugar',
    description: ({ c, change, above, year }) => 'As rendas pagas em ' + c + ' subiram ' + change + ' por cento no ano até ' + year + ' e estão ' + above + ' por cento acima de 2015, com os trinta e seis países ao lado.',
    answer: ({ c, change, above, year }) => 'As rendas pagas em ' + c + ' subiram ' + change + ' por cento no ano até ' + year + '. No mesmo índice estão agora ' + above + ' por cento acima de onde estavam em 2015, que é a base da série.',
    rank: ({ c, rank, of, faster, slower }) => 'Isso deixa ' + c + ' no lugar ' + rank + ' dos ' + of + ' países que a série cobre, a contar da subida mais forte. ' + faster + ' subiu mais e ' + slower + ' menos.',
    extremes: ({ fastest, fastestPct, slowest, slowestPct, median, medianPct }) => 'A subida mais forte é a de ' + fastest + ', ' + fastestPct + ' por cento, que é um número de inflação geral e não de habitação e lê-se como o caso extremo que é. A mais baixa é ' + slowest + ' com ' + slowestPct + ', e o país do meio é ' + median + ' com ' + medianPct + '.',
    method: ({ c, year }) => 'Os valores são o índice harmonizado de preços no consumidor para rendas efetivas, publicado para ' + c + ' com 2015 igual a 100 e lido em ' + year + '. Mede as rendas que as famílias pagam de facto, contratos em vigor incluídos, e é a mesma definição em todos os países da tabela.',
    caution: 'Isto é um movimento e não um preço. O Eurostat não publica nenhum nível de renda em euros para estes países, e o índice de preços da habitação que existe em vez disso junta renda, água e energia e não se pode separar, por isso nada aqui diz quanto custa uma casa. Também não há aqui nada abaixo do país: um número nacional diz pouco de uma cidade, e as rendas anunciadas num portal são preços pedidos e não pagos.',
    table: { country: 'País', change: 'Variação no ano', index: 'Índice, 2015 = 100', year: 'Ano' },
    facts: { change: 'Variação no ano', above: 'Acima do nível de 2015', rank: 'Lugar, do mais forte', source: 'Série' },
    faq: ({ c, change, above, rank, of, year }) => [
      { q: 'Quanto subiram as rendas em ' + c + '?', a: change + ' por cento no ano até ' + year + ', no índice harmonizado das rendas. Desde 2015 a subida acumulada é de ' + above + ' por cento.' },
      { q: 'É muito?', a: 'É o lugar ' + rank + ' de ' + of + ' países a contar da subida mais forte, e a tabela responde melhor do que o número sozinho. Metade dos países mexeu-se mais do que o do meio e a outra metade menos.' },
      { q: 'Quanto custa uma renda ali?', a: 'Esta página não pode dizer. A série publicada é um índice de como as rendas se moveram, não um nível em euros, e para estes países não existe um nível comparável. Um número inventado para tapar esse vazio seria a única coisa que valeria menos do que o vazio.' },
    ],
  },
  sport: {
    activity: { running: 'Corrida', cycling: 'Bicicleta', hiking: 'Caminhada', swimming: 'Natação' },
    h1: ({ activity, city }) => activity + ' em ' + city,
    title: ({ activity, city }) => activity + ' em ' + city + ': os meses em que o tempo permite',
    description: ({ activity, city, good, low, high }) => activity + ' em ' + city + ', mês a mês: ' + good + ' dos doze caem na faixa de ' + low + ' a ' + high + ' graus que esta página usa, com a temperatura média, a chuva e o vento por trás de cada um.',
    answer: ({ activity, city, good, low, high, season }) => 'Dos doze meses medidos ao longo de vinte anos em ' + city + ', ' + good + ' caem dentro da faixa de ' + low + ' a ' + high + ' graus usada aqui. A sequência mais longa é ' + season + '.',
    noneAnswer: ({ activity, city, low, high, hottest, hottestC }) => 'Nenhum mês em ' + city + ' cai dentro da faixa de ' + low + ' a ' + high + ' graus que esta página usa. A média chega a ' + hottestC + ' graus em ' + hottest + ', e é esse o problema e não a chuva.',
    why: {
      running: ({ hardAbove }) => 'A faixa é baixa porque correr gera o seu próprio calor: acima de ' + hardAbove + ' graus de média uma hora fácil fica dura mesmo com ar seco, e o mesmo mês é agradável para andar.',
      cycling: ({ hardAbove, windAbove }) => 'A faixa é mais alta do que a pé porque o ar em movimento arrefece, e o vento é a única coisa que custa mais de bicicleta: acima de ' + windAbove + ' metros por segundo de média pedala-se contra ele metade do tempo. O calor passa a ser o problema acima de ' + hardAbove + ' graus.',
      hiking: ({ hardAbove }) => 'A faixa é larga porque andar gera pouco calor e um dia longo fora consiste sobretudo em não ficar preso no pior. Passados ' + hardAbove + ' graus, a sombra e a água levada deixam de ser opcionais.',
      swimming: ({ low }) => 'A faixa é só do ar: abaixo de ' + low + ' graus de média mensal o desagradável é sair da água. O que decidiria de verdade é a temperatura da água, e esta fonte não a tem.',
    },
    hottest: ({ month, c }) => 'O mês mais quente é ' + month + ', com uma média de ' + c + ' graus.',
    coldest: ({ month, c }) => 'O mais frio é ' + month + ', com ' + c + '.',
    wettest: ({ month, mm, driest, driestMm }) => 'A chuva é mais forte em ' + month + ', cerca de ' + mm + ' mm no mês, e mais fraca em ' + driest + ' com ' + driestMm + ' mm.',
    windiest: ({ month, ms }) => 'O mês de mais vento é ' + month + ', em média ' + ms + ' metros por segundo.',
    windyMonths: ({ names, above }) => 'Acima de ' + above + ' metros por segundo, que é onde o vento de frente decide o percurso: ' + names + '.',
    method: ({ city, period, low, high }) => 'Os valores são médias mensais de ' + city + ' ao longo de ' + period + ', lidos numa célula de reanálise por satélite. A faixa de ' + low + ' a ' + high + ' graus é uma convenção declarada e não uma medição, e é o único juízo desta página.',
    caution: 'Esta página diz quando, não onde. Não nomeia nenhum percurso, trilho, piscina, ginásio ou clube, porque o conjunto de dados que os contém não está construído aqui. Também não há temperatura da água, desnível nem piso nesta fonte, portanto um mês agradável é do ar e de mais nada.',
    table: { month: 'Mês', temp: 'Temperatura média', rain: 'Chuva', wind: 'Vento', fit: 'Na faixa', yes: 'sim', no: 'não' },
    facts: { good: 'Meses na faixa', season: 'Sequência mais longa', hottest: 'Mês mais quente', band: 'Faixa usada' },
    faq: ({ activity, city, good, season, low, high }) => [
      { q: 'Qual é a melhor época para ' + activity.toLowerCase() + ' em ' + city + '?', a: good > 0 ? 'A sequência agradável mais longa é ' + season + ', na faixa de ' + low + ' a ' + high + ' graus declarada aqui. A tabela dá cada mês, por isso pode ler-se uma faixa diferente.' : 'Nenhum mês cai na faixa usada aqui. A tabela dá cada mês para que o menos mau seja escolhido de propósito.' },
      { q: 'Lista percursos?', a: 'Não. Diz que meses são agradáveis e nada sobre o lugar. Percursos, trilhos e piscinas precisam de um conjunto de dados que este programa não conseguiu construir, e uma lista inventada valeria menos do que nada.' },
      { q: 'De onde vêm as temperaturas?', a: 'De normais climáticas mensais publicadas pela NASA POWER, médias ao longo de vinte anos e lidas numa célula para a cidade. São médias de todo o dia e de todo o mês, não máximas da tarde.' },
    ],
  },
  holidays: {
    h1: ({ c, year }) => c + ': feriados ' + year,
    title: ({ c, year }) => c + ': feriados ' + year + ', e onde vale cada um',
    description: ({ c, year, n, everywhere }) => 'Os ' + n + ' feriados de ' + c + ' em ' + year + ', ' + (everywhere === n ? 'todos' : everywhere + ' deles') + ' no país inteiro, cada um com a data, o dia da semana em que cai e onde vale.',
    answer: ({ c, year, everywhere, regional }) => c + ' tem ' + everywhere + ' feriados válidos no país inteiro em ' + year + ' e outros ' + regional + ' que só valem em certas regiões. A diferença importa: para a maior parte do país os segundos são dia útil.',
    onlyEverywhere: ({ c, year, everywhere }) => c + ' tem ' + everywhere + ' feriados em ' + year + ' e todos valem no país inteiro, sem dias regionais por cima.',
    weekend: ({ year, lost, everywhere, names }) => 'Desses ' + everywhere + ', ' + lost + ' caem num sábado ou domingo em ' + year + ': ' + names + '. Se há outro dia de folga em troca depende da lei do país e do contrato.',
    weekendOne: ({ year, everywhere, names }) => 'Desses ' + everywhere + ', um cai em fim de semana em ' + year + ', ' + names + '. Se há outro dia de folga em troca depende da lei do país e do contrato.',
    noWeekend: ({ year }) => 'Nenhum cai em fim de semana em ' + year + ', e este calendário não fica melhor do que isso.',
    longWeekend: ({ n, names }) => n + ' caem numa segunda ou numa sexta e rendem um fim de semana prolongado sem gastar um dia de férias: ' + names + '.',
    longWeekendOne: ({ names }) => 'Um cai numa segunda ou numa sexta e rende um fim de semana prolongado sem gastar um dia de férias: ' + names + '.',
    noLongWeekend: () => 'Nenhum cai numa segunda ou numa sexta, portanto nenhum rende um fim de semana prolongado sozinho.',
    regionalList: ({ n, regions, names }) => 'Os ' + n + ' dias regionais valem ao todo em ' + regions + ' regiões e incluem ' + names + '. Se algum se aplica depende de onde se está no país, e não de para quem se trabalha.',
    busiest: ({ month, n }) => 'Em ' + month + ' caem ' + n + ' deles, mais do que em qualquer outro mês do ano.',
    nextYear: ({ year }) => 'A mesma fonte já traz ' + year + ', ou seja, as datas do ano que vem estão fixadas e não estimadas.',
    methodOfficial: ({ authority }) => 'As datas foram lidas no texto oficial: ' + authority + '. Os nomes aparecem neste idioma quando existem, e em inglês quando não.',
    officialDay: ({ authority }) => 'Nesta página foi acrescentado, a partir do texto oficial, um dia que a compilação ainda não traz: ' + authority + '.',
    method: ({ c }) => 'As datas vêm de uma compilação com licença aberta de publicações oficiais nacionais. Um dia só entra na conta se for feriado: um dia que a empresa pode conceder não é. Os nomes aparecem neste idioma quando a fonte os tem, e em inglês quando não tem. Se um dia vale em toda a parte lê-se de a fonte lhe atribuir ou não uma região, e não do parlamento que o aprovou, porque em ' + c + ' como em vários países reunidos aqui as duas respostas não coincidem.',
    caution: 'Um feriado não quer dizer que esteja tudo fechado, e não é a mesma coisa que um dia de folga em todos os contratos. Datas a mais de um ou dois anos ainda podem mudar, porque algumas são fixadas todos os anos por decreto.',
    table: { date: 'Data', day: 'Dia', name: 'Feriado', where: 'Onde vale', everywhere: 'país inteiro' },
    days: { monday: 'segunda', tuesday: 'terça', wednesday: 'quarta', thursday: 'quinta', friday: 'sexta', saturday: 'sábado', sunday: 'domingo' },
    months: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    facts: { everywhere: 'No país inteiro', regional: 'Só regionais', weekend: 'Em fim de semana', longWeekend: 'Rendem fim de semana prolongado' },
    regionH1: ({ r, year }) => r + ': feriados ' + year,
    regionTitle: ({ r, year }) => r + ': feriados ' + year + ', e quantos além dos nacionais',
    regionDescription: ({ r, year, applies, extra }) => 'Os ' + applies + ' feriados que valem em ' + r + ' em ' + year + ', ' + (extra ? extra + ' deles além dos nacionais' : 'os mesmos do país inteiro') + ', cada um com a data e o dia em que cai.',
    regionAnswer: ({ r, year, applies, countryDays, extra, names }) => extra
      ? r + ' tem ' + applies + ' feriados em ' + year + ', ou seja ' + extra + ' a mais do que os ' + countryDays + ' que valem no país inteiro. Os que sobram são ' + names + '.'
      : r + ' tem os mesmos ' + applies + ' feriados do resto do país em ' + year + ', sem nenhum próprio a mais.',
    regionRank: ({ r, rank, of, most, mostDays, fewest, fewestDays }) => 'Das ' + of + ' regiões, ' + r + ' fica em ' + rank + '. ' + most + ' tem a maior com ' + mostDays + ' e ' + fewest + ' a menor com ' + fewestDays + '.',
    regionSameAs: ({ names }) => 'Exatamente a mesma lista vale em ' + names + ', por isso mudar entre elas não altera nada no calendário.',
    regionUnique: ({ r }) => 'Nenhuma outra região do país tem exatamente esta lista, de modo que ' + r + ' é a única com esta combinação.',
    regionStretch: ({ days, from, to }) => 'O trecho mais longo sem nenhum dura ' + days + ' dias, do feriado ' + from + ' até ao seguinte ' + to + '. É a parte do ano em que vale a pena marcar férias em vez de esperar por um dia livre.',
    regionEmptyMonths: ({ n, names, nForm }) => (n === 1 ? 'Um mês não tem nenhum: ' + names + '.' : n + ' meses não têm nenhum: ' + names + '.'),
    regionInsideOne: () => 'Mais um dia vale apenas numa localidade da região e não em toda ela, por isso não é contado aqui.',
    regionInside: ({ n }) => 'Outros ' + n + ' dias valem só em localidades da região e não na região inteira, por isso aqui não entram na conta.',
    regionFaq: ({ r, year, applies, extra }) => [
      { q: 'Quantos feriados tem ' + r + ' em ' + year + '?', a: applies + ' ao todo' + (extra ? ', ou seja ' + extra + ' a mais do que os nacionais' : ', os mesmos do país inteiro') + '. A lista com as datas está nesta página.' },
      { q: 'Porque é que não bate certo com a lista nacional?', a: 'Porque nem todos os dias são fixados a nível nacional. Parte é fixada pela região, e quais valem depende de onde se está, não de para quem se trabalha.' },
    ],
    faq: ({ c, year, everywhere, regional }) => [
      { q: 'Quantos feriados tem ' + c + ' em ' + year + '?', a: everywhere + ' valem no país inteiro' + (regional ? ', e outros ' + regional + ' só em certas regiões' : '') + '. A lista com as datas está nesta página, portanto a conta pode ser conferida.' },
      { q: 'As lojas fecham em todos?', a: 'Essa é outra pergunta e esta página não a responde. O horário em dia de feriado decide-se localmente e por setor, e aqui não existe nenhuma fonte medida para isso.' },
      { q: 'Estas datas podem mudar?', a: 'As fixas não. As móveis seguem a Páscoa e são tão certas quanto o calendário, e algumas poucas são fixadas todos os anos por decreto. É por isso que esta página diz de que ano fala.' },
    ],
  },

  // O clima de uma cidade, mês a mês. A fonte publica uma média mensal e, em
  // separado, os extremos de vinte anos, por isso esta página dá médias mensais
  // e nunca uma máxima típica de tarde.
  cityWeather: {
    h1: ({ city }) => 'Clima em ' + city + ', mês a mês',
    title: ({ city }) => 'Clima em ' + city + ' mês a mês: médias de vinte anos',
    description: ({ city, warm, warmT, cool, coolT }) => city + ' ao longo do ano: ' + warm + ' com média de ' + warmT + ' graus, ' + cool + ' ' + coolT + '. Médias de vinte anos, os doze meses e a chuva.',
    answer: ({ city, period, warm, warmT, cool, coolT, swing }) => 'Pelas normais de ' + period + ', o mês mais quente em ' + city + ' é ' + warm + ' com ' + warmT + ' graus e o mais frio é ' + cool + ' com ' + coolT + ', uma amplitude de ' + swing + ' graus ao longo do ano. São médias mensais da célula do modelo onde a cidade fica, não leituras de uma estação dentro dela.',
    rain: ({ city, wet, wetMm, dry, dryMm, year }) => 'Chove mais em ' + wet + ', cerca de ' + wetMm + ' mm, e menos em ' + dry + ', à volta de ' + dryMm + ' mm. Num ano inteiro a célula sobre ' + city + ' recolhe perto de ' + year + ' mm.',
    mild: ({ months, lo, hi }) => 'Os meses cuja média fica entre ' + lo + ' e ' + hi + ' graus são ' + months + '. Essa faixa é a definição de ameno que esta página usa, escrita aqui para poder ser contestada em vez de adivinhada.',
    mildNone: ({ city, lo, hi }) => 'Nenhum mês em ' + city + ' tem média entre ' + lo + ' e ' + hi + ' graus, por isso o ano nunca passa por aquilo a que esta página chama ameno.',
    humid: ({ city, rhMonth, rh, windMonth, wind }) => 'A humidade atinge o máximo em ' + rhMonth + ', com ' + rh + ' por cento, e o mês mais ventoso é ' + windMonth + ', com ' + wind + ' metros por segundo. Ambas são médias mensais da mesma série de vinte anos das temperaturas.',
    method: ({ city, period, lat, lon }) => 'Todos os números vêm de uma única célula NASA POWER, em ' + lat + ', ' + lon + ', que cobre ' + city + ', na climatologia de ' + period + '. Uma célula, um período e um fornecedor para cada mês, que é o que torna as doze linhas comparáveis entre si.',
    season: ({ months, share }) => 'A chuva não se distribui por igual: ' + share + ' por cento do total anual cai em ' + months + '.',
    freeze: ({ n, months }) => (n === 1 ? 'Um mês tem média abaixo de zero: ' : n + ' meses têm média abaixo de zero: ') + months + '.',
    heat: ({ n, months }) => (n === 1 ? 'Um mês tem média de 28 graus ou mais: ' : n + ' meses têm média de 28 graus ou mais: ') + months + '.',
    table: { month: 'Mês', temp: 'Temperatura média', rain: 'Precipitação', humidity: 'Humidade' },
    facts: { warmest: 'Mês mais quente', coldest: 'Mês mais frio', wettest: 'Mês mais chuvoso', driest: 'Mês mais seco' },
    faq: ({ city, warm, cool, wet, period }) => [
      { q: 'Qual é o mês mais quente em ' + city + '?', a: warm + ', pelas médias mensais de ' + period + '.' },
      { q: 'Qual é o mês mais frio em ' + city + '?', a: cool + ', na mesma série de vinte anos.' },
      { q: 'Quando chove mais em ' + city + '?', a: wet + ' tem o total mensal mais alto das normais de ' + period + '.' },
    ],
  },
};

export default PACK;
