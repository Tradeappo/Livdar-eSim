// Localized pages of a pay tool and an auto tool, only where native demand is
// measured (seo-data): Brazilian Portuguese "calculadora dias trabalhados" and
// "calculadora salario proporcional" for the prorated salary, and "etanol ou
// gasolina" for flex fuel cars. Keyed by language, then by English slug, in
// the same shape as the tools of de.js, fr.js and the other packs.
//
// The Brazilian salary page opens on the 30 day commercial month, the usual
// way pay for days worked is counted there; the other two methods stay one
// click away and in the comparison table. The ethanol page targets the
// ethanol or gasoline question, not the trip cost of calculadora-de-combustivel.

export const WORK_AUTO_L10N = {
  pt: {
    'prorated-salary-calculator': {
      slug: 'calculadora-dias-trabalhados', name: 'Calculadora de Dias Trabalhados', line: 'Salário proporcional aos dias trabalhados no mês',
      defaults: { basis: 'commercial30' },
      title: 'Calculadora de Dias Trabalhados: Salário Proporcional | LIVDAR',
      description: 'Calcule o salário proporcional aos dias trabalhados no mês de entrada ou de saída do emprego: pelo mês comercial de 30 dias, pelos dias do calendário ou pelos dias úteis.',
      h1: 'Calculadora de dias trabalhados e salário proporcional',
      intro: 'Informe o salário bruto mensal e o primeiro e o último dia pagos no mês, depois escolha o método que a empresa usa. A tabela compara os três métodos para os mesmos dias.',
      labels: { salary: 'Salário mensal (bruto)', start: 'Primeiro dia pago', end: 'Último dia pago', basis: 'Método', currency: 'Moeda' },
      hints: {
        salary: 'Antes do INSS, do imposto de renda e de outros descontos',
        start: 'Seu primeiro dia no emprego nesse mês, ou o dia 1º se você sai neste mês',
        end: 'No mesmo mês do primeiro dia: seu último dia, ou o fim do mês se você entra neste mês',
      },
      options: { basis: { calendar: 'Dias do calendário naquele mês', commercial30: 'Mês comercial de 30 dias', workdays: 'Dias úteis (segunda a sexta)' } },
      out: { pay: 'Salário bruto desses dias', daysCounted: 'Dias contados', daysInBasis: 'Dias do mês neste método', dailyRate: 'Valor do dia', sharePct: 'Parte do salário mensal', calendarDays: 'Dias corridos no período' },
      cols: { basis: 'Método', counted: 'Dias contados', inBasis: 'Dias do mês', daily: 'Valor do dia', pay: 'Salário bruto' },
      terms: { calendar: 'Dias do calendário', commercial30: 'Mês de 30 dias', workdays: 'Dias úteis (segunda a sexta)' },
      answer: 'O salário proporcional é o salário mensal multiplicado pela parte do mês trabalhada. No Brasil, o mais comum é dividir o salário por 30, o mês comercial, e multiplicar pelos dias trabalhados. Quem entra no emprego em 18 de janeiro de 2027 com salário de 3.000 trabalha 14 dias no mês: 3.000 / 30 x 14 = 1.400,00. Pelos dias do calendário seria 3.000 x 14 / 31 = 1.354,84 e pelos dias úteis, 10 dos 21 de janeiro, 1.428,57. São valores brutos, antes do INSS e do imposto de renda; o contrato ou a convenção coletiva define o método.',
      method: [
        'Dias do período: do primeiro ao último dia pago, ambos incluídos, dentro de um mesmo mês do calendário.',
        'Mês de 30 dias: salário x dias contados / 30. Um mês inteiro conta como 30 dias, inclusive fevereiro, e os dias contados ficam limitados a 30, então 31 dias nunca pagam mais que um salário. É uma convenção comum, não uma regra universal.',
        'Dias do calendário: salário x dias do período / dias daquele mês (28 a 31).',
        'Dias úteis: salário x dias de segunda a sexta no período / dias de segunda a sexta naquele mês.',
        'Valor do dia = salário / dias do mês no método escolhido; parte do salário = dias contados / dias do mês no método.',
      ],
      limits: [
        'Apenas o valor bruto: INSS, imposto de renda e outros descontos não são subtraídos, e nenhuma regra trabalhista é aplicada.',
        'Empresas, contratos e convenções coletivas podem usar outra regra: um número fixo de dias, outro tratamento do dia 31 ou de fevereiro, escalas em vez de dias úteis. Confira o contrato ou o holerite.',
        'Feriados em dias úteis contam aqui como dias úteis. Horas extras, comissões, adicionais, faltas, e as férias e o 13º salário proporcionais devidos na saída não estão incluídos.',
      ],
      examples: { start: 'Entrada em 18 de janeiro de 2027, 3.000 por mês', leap: 'Entrada em 10 de fevereiro de 2028, ano bissexto', leave: 'Saída em 12 de junho de 2026, por dias úteis' },
    },
    'ethanol-vs-gasoline-calculator': {
      slug: 'etanol-ou-gasolina', name: 'Etanol ou Gasolina', line: 'Qual combustível compensa mais por km no carro flex',
      title: 'Etanol ou Gasolina: Calculadora de Qual Compensa (Regra dos 70%) | LIVDAR',
      description: 'Etanol ou gasolina no carro flex? Compare a relação de preço com a regra dos 70% ou com os km por litro do seu carro, com o custo a cada 100 km e a economia no mês.',
      h1: 'Etanol ou gasolina: qual compensa abastecer?',
      intro: 'Informe o preço do litro do etanol e da gasolina no posto. Para uma resposta baseada no seu carro, e não na regra prática, informe também quantos km por litro ele faz com cada combustível.',
      labels: { ethanolPrice: 'Preço do etanol', gasolinePrice: 'Preço da gasolina', ethanolKml: 'Seu carro com etanol (opcional)', gasolineKml: 'Seu carro com gasolina (opcional)', monthlyKm: 'Distância por mês (opcional)', thresholdPct: 'Limite da regra prática', currency: 'Moeda' },
      suffixes: { ethanolPrice: 'por litro', gasolinePrice: 'por litro', ethanolKml: 'km por litro', gasolineKml: 'km por litro', monthlyKm: 'km', thresholdPct: '% do preço da gasolina' },
      hints: {
        ethanolKml: 'Medido ao longo de alguns tanques. Deixe os dois em 0 para usar a regra prática.',
        monthlyKm: 'Mostra a economia por mês quando os dois consumos são informados.',
        thresholdPct: 'O etanol compensa enquanto custar até este percentual do preço da gasolina. 70% é o valor mais usado.',
      },
      out: {
        cheaper: 'Combustível mais barato', ratioPct: 'Relação entre o preço do etanol e o da gasolina', breakEvenPrice: 'Preço de equilíbrio do etanol, por litro',
        basis: 'Comparado por', carSharePct: 'Ponto de equilíbrio do seu carro (km/l no etanol / km/l na gasolina)', ruleVerdict: 'Só pela regra prática',
        ethanolPer100: 'Custo do etanol a cada 100 km', gasolinePer100: 'Custo da gasolina a cada 100 km', savingPer100: 'Economia a cada 100 km com o mais barato', monthlySaving: 'Economia por mês com o mais barato',
      },
      terms: { ethanol: 'O etanol sai mais barato por km', gasoline: 'A gasolina sai mais barata por km', same: 'Os dois custam o mesmo por km', rule: 'A relação de preço e a regra prática', measured: 'Os km por litro medidos no seu carro' },
      answer: 'Um litro de etanol leva o carro menos longe que um litro de gasolina, por isso a regra prática diz que o etanol compensa quando custa até 70% do preço da gasolina. Com o etanol a 4,00 e a gasolina a 6,00, o etanol custa 66,67% da gasolina e sai mais barato por km; o preço de equilíbrio do etanol é 6,00 x 0,70 = 4,20. Com 8 km por litro medidos no etanol e 11,5 na gasolina, o etanol custa 50,00 a cada 100 km contra 52,17 da gasolina, uma economia de 21,74 em 1.000 km por mês.',
      method: [
        'Relação de preço = preço do etanol / preço da gasolina x 100.',
        'Regra prática: abaixo do limite (70% por padrão) o etanol sai mais barato por km, acima dele a gasolina, e exatamente no limite os dois custam o mesmo. Preço de equilíbrio do etanol = preço da gasolina x limite / 100.',
        'Os 70% refletem a menor energia de um litro de etanol: cerca de 70% da distância que rende um litro da gasolina vendida no posto. É uma regra prática, não uma lei nem um dado do fabricante, e pode ser alterada em Mais opções.',
        'Com os dois consumos informados: custo a cada 100 km = preço por litro / km por litro x 100 para cada combustível, e vence o menor custo. Ponto de equilíbrio do seu carro = km/l no etanol / km/l na gasolina x 100; preço de equilíbrio do etanol = preço da gasolina x essa parte.',
        'Economia a cada 100 km = a diferença entre os dois custos; economia por mês = essa diferença x km por mês / 100.',
      ],
      limits: [
        'A relação real varia de carro para carro e com o motor, a gasolina vendida no posto (no Brasil, a gasolina comum já leva etanol anidro na mistura), o jeito de dirigir e o clima. Os km por litro do seu carro com cada combustível, medidos ao longo de alguns tanques, dão uma resposta melhor que a regra prática.',
        'Apenas litros e quilômetros. Preços em outra unidade, como o galão americano, dão a mesma relação e o mesmo veredito quando os dois usam a mesma unidade, mas o consumo deve ser informado em km por litro.',
        'Só o custo do combustível: autonomia entre abastecimentos, partida a frio e manutenção não entram na conta. Os preços são os que você informa; nenhum dado de mercado é usado. Apenas para carros flex: não abasteça com etanol um carro cujo fabricante não permite.',
      ],
      examples: { rule: 'Etanol a 4,00 e gasolina a 6,00 o litro', measured: 'Medido: 8 km/l no etanol e 11,5 km/l na gasolina', car: 'Acima de 70%, mas mais barato num carro de 75%' },
    },
  },
};

// What the engines say at run time for these tools (new keys only; nothing in
// a pack is replaced).
export const WORK_AUTO_ASSUMPTIONS = {
  pt: {
    'Gross pay before income tax and social contributions; no country rule is applied.': 'Valor bruto, antes do imposto de renda e das contribuições sociais; nenhuma regra de país é aplicada.',
    'Every calendar day of the month counts the same, weekends included.': 'Todos os dias do calendário contam igual, inclusive os fins de semana.',
    'Every month counts as 30 days and a whole month as one full salary, so 31 days are paid as 30.': 'Todo mês conta como 30 dias e um mês inteiro como um salário completo, então 31 dias são pagos como 30.',
    'Monday to Friday count as working days; public holidays are not taken out.': 'De segunda a sexta contam como dias úteis; os feriados não são descontados.',
    'The period covers the whole month, so the pay is one full monthly salary.': 'O período cobre o mês inteiro, então o valor é um salário mensal completo.',
    'Compared by the price ratio alone: a litre of ethanol is assumed to take the car as far as the threshold share of a litre of gasoline.': 'Comparado só pela relação de preço: considera-se que um litro de etanol leva o carro tão longe quanto a parte limite de um litro de gasolina.',
    'Only one consumption was entered: enter both to compare your own costs per km.': 'Só um consumo foi informado: informe os dois para comparar os seus custos por km.',
    'Compared by your measured km per litre on each fuel, at the prices entered.': 'Comparado pelos km por litro medidos com cada combustível, aos preços informados.',
  },
};
