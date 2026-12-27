// Localized pages of savings tools, one per market: the Livret A in French,
// CETES in Spanish and a CDB at a percentage of the CDI in Brazilian
// Portuguese. Keyed by language, then by English slug, in the same shape as
// the tools of de.js, fr.js and the other packs. Rates stay inputs and the
// defaults are examples, as on the English pages; sources keep their
// official titles.

export const SAVINGS_L10N = {
  fr: {
    'livret-a-calculator': {
      slug: 'calcul-interets-livret-a', name: 'Calcul des intérêts du Livret A', line: 'Intérêts du Livret A et du LDDS sur un an, par quinzaine',
      title: 'Calcul des intérêts du Livret A et du LDDS par quinzaine | LIVDAR',
      description: 'Calculez les intérêts d\'un Livret A ou d\'un LDDS sur un an avec la règle des quinzaines, les versements et un retrait, le solde au 31 décembre et le plafond.',
      h1: 'Calcul des intérêts du Livret A et du LDDS',
      intro: 'Saisissez le solde au 1er janvier, le taux, un versement mensuel et, si besoin, un versement ou un retrait ponctuel. Le taux affiché est un exemple : le taux en vigueur est publié par la Banque de France et sur service-public.gouv.fr.',
      labels: {
        account: 'Livret', opening: 'Solde au 1er janvier', ratePct: 'Taux annuel', monthly: 'Versement mensuel', monthlyDay: 'Jour du mois de ce versement',
        moveType: 'Opération ponctuelle', moveAmount: 'Montant de cette opération', moveMonth: 'Mois de cette opération', moveDay: 'Jour de cette opération',
        rateChangeMonth: 'Nouveau taux à partir du mois', rate2Pct: 'Nouveau taux annuel', year: 'Année', currency: 'Devise',
      },
      options: {
        account: { livretA: 'Livret A (plafond de 22 950 €)', ldds: 'LDDS (plafond de 12 000 €)' },
        moveType: { none: 'Aucune', deposit: 'Un versement ponctuel', withdrawal: 'Un retrait' },
      },
      suffixes: { moveMonth: '1 à 12' },
      hints: {
        ratePct: 'Taux d\'exemple seulement : saisissez le taux en vigueur (Banque de France, service-public.gouv.fr)',
        monthlyDay: 'Du 1er au 15, les intérêts courent à partir du 16 ; du 16 au 31, à partir du 1er du mois suivant',
        moveAmount: 'Un retrait ne peut pas dépasser le solde de ce jour',
        rateChangeMonth: '0 = le même taux toute l\'année ; le nouveau taux s\'applique dès le 1er de ce mois',
      },
      out: {
        interest: 'Intérêts de l\'année', closing: 'Solde au 31 décembre, intérêts compris', creditedOn: 'Intérêts ajoutés au solde le',
        deposited: 'Versements acceptés', withdrawn: 'Retraits', refused: 'Versements refusés au-delà du plafond', ceiling: 'Plafond du livret',
        room: 'Marge restante sous le plafond après le 31 décembre',
      },
      cols: { month: 'Mois', movement: 'Versements moins retraits', earning1: 'Solde rémunéré du 1er au 15', earning2: 'Solde rémunéré du 16 à la fin du mois', interest: 'Intérêts du mois' },
      terms: {
        jan: 'Janvier', feb: 'Février', mar: 'Mars', apr: 'Avril', may: 'Mai', jun: 'Juin',
        jul: 'Juillet', aug: 'Août', sep: 'Septembre', oct: 'Octobre', nov: 'Novembre', dec: 'Décembre',
      },
      answer: 'Le Livret A rapporte des intérêts par quinzaines entières, qui commencent le 1er et le 16 : une somme versée jusqu\'au 15 rapporte à partir du 16, une somme versée plus tard à partir du 1er du mois suivant, et un retrait cesse de rapporter à la fin de la quinzaine précédente. Chaque quinzaine rapporte un vingt-quatrième du taux annuel, et les intérêts s\'ajoutent au capital le 31 décembre, sans impôt. À un taux d\'exemple de 2 %, 5 000 € plus 100 € versés le 5 de chaque mois rapportent 112,00 € dans l\'année, pour un solde de 6 312,00 €.',
      method: [
        'L\'année compte 24 quinzaines : du 1er au 15 et du 16 à la fin de chaque mois (service-public.gouv.fr).',
        'Un versement fait du 1er au 15 rapporte à partir du 16 du même mois ; un versement fait à partir du 16 rapporte à partir du 1er du mois suivant. Un retrait fait du 1er au 15 cesse de rapporter à la fin du mois précédent ; un retrait fait à partir du 16 cesse de rapporter le 15.',
        'Intérêts d\'une quinzaine = solde rémunéré pendant cette quinzaine x taux annuel / 24. Avec un nouveau taux à partir d\'un mois donné, il s\'applique dès le 1er de ce mois.',
        'Intérêts de l\'année = somme des 24 quinzaines, arrondie au centime et ajoutée au solde le 31 décembre. Solde au 31 décembre = solde au 1er janvier + versements - retraits + intérêts.',
        'Plafond : 22 950 € pour un Livret A détenu par un particulier et 12 000 € pour un LDDS. Un versement qui ferait dépasser le plafond n\'est compté que jusqu\'à celui-ci ; les intérêts peuvent porter le solde au-delà du plafond.',
      ],
      limits: [
        'Le taux est à saisir : la valeur par défaut est un exemple, pas le taux en vigueur. L\'État fixe le taux, la Banque de France le publie et service-public.gouv.fr l\'indique ; s\'il change en cours d\'année, utilisez le champ du nouveau taux.',
        'Les banques calculent quinzaine par quinzaine et peuvent arrondir chaque étape autrement : le résultat peut différer de quelques centimes. Une quinzaine dont le solde en valeur serait négatif ne rapporte rien ici.',
        'Un seul livret sur une année civile, avec un jour de versement mensuel et une opération ponctuelle. Le plafond du Livret A d\'une association ou d\'un organisme de logement social est différent, et les montants minimaux par opération (10 € en général) ne sont pas vérifiés. Pas un conseil financier.',
      ],
      examples: {
        base: '5 000 € plus 100 € par mois à un taux d\'exemple de 2 %',
        withdrawal: '10 000 € avec un retrait de 3 000 € le 10 mai',
        ceiling: 'LDDS proche du plafond avec 200 € par mois',
        rateChange: '10 000 € avec un nouveau taux d\'exemple à partir d\'août',
      },
    },
  },
  es: {
    'cetes-calculator': {
      slug: 'calculadora-cetes', name: 'Calculadora de CETES', line: 'Títulos, precio, costo y ganancia de los CETES',
      title: 'Calculadora de CETES: precio, títulos y ganancia | LIVDAR',
      description: 'Calcule cuántos CETES compra un monto, el precio de cada título de 10 pesos según la tasa y el plazo, el costo, el monto al vencimiento y la ganancia bruta.',
      h1: 'Calculadora de CETES',
      intro: 'Introduce el monto, el plazo en días y la tasa de rendimiento anual. Los CETES se venden en pesos mexicanos, por eso los montos se muestran en MXN. La tasa que aparece es un ejemplo: el Banco de México publica las tasas de cada subasta semanal.',
      labels: { amount: 'Monto a invertir', days: 'Plazo', ratePct: 'Tasa de rendimiento anual', reinvest: 'Reinvertir al vencimiento', currency: 'Moneda' },
      suffixes: { days: 'días', reinvest: 'veces' },
      hints: {
        days: 'Los plazos más usados son 28 y 91 días, y cerca de seis meses y un año: usa los días de tu emisión',
        ratePct: 'Solo una tasa de ejemplo: introduce la tasa de la subasta (Banco de México) o la que muestra cetesdirecto',
        reinvest: '0 = sin reinversión; cada vez a la misma tasa y plazo',
      },
      out: {
        maturity: 'Monto al vencimiento', titles: 'Títulos comprados (títulos enteros)', price: 'Precio por título (valor nominal 10)', cost: 'Costo de los títulos',
        gain: 'Ganancia bruta', left: 'Efectivo sobrante', periodPct: 'Ganancia en el plazo (%)', discountPct: 'Tasa de descuento equivalente (% anual)',
        final: 'Monto tras las reinversiones', totalGain: 'Ganancia bruta total tras las reinversiones', totalDays: 'Tiempo total invertido',
      },
      cols: { period: 'Periodo', titles: 'Títulos', cost: 'Costo', maturity: 'Pagado al vencimiento', end: 'Efectivo al final, con el sobrante' },
      answer: 'Los CETES son bonos cupón cero del Gobierno Federal de México con un valor nominal de 10 pesos, que se venden por debajo de ese valor. El precio de un título es 10 / (1 + r x t / 360), con r la tasa de rendimiento anual y t el plazo en días, redondeado a 7 decimales. Con una tasa de ejemplo del 7 % a 28 días, un título cuesta 9,9458504, así que 10.000 pesos compran 1005 títulos por 9995,58 y sobran 4,42; al vencimiento se pagan 10.050,00, una ganancia bruta de 54,42 antes de impuestos.',
      method: [
        'Precio por título P = 10 / (1 + r x t / 360), redondeado a 7 decimales (Banco de México, valuación de los CETES). Ejemplo del propio Banco de México: 4,39 % a 91 días da 9,8902485.',
        'Títulos = el número entero de títulos que compra el monto (monto / P, redondeado hacia abajo). Costo = títulos x P, redondeado al centavo; efectivo sobrante = monto - costo.',
        'Monto al vencimiento = títulos x 10. Ganancia bruta = monto al vencimiento - costo. Ganancia en el plazo = 10 / P - 1.',
        'Tasa de descuento equivalente b = r / (1 + r x t / 360), de modo que P = 10 x (1 - b x t / 360).',
        'Reinversión: el monto al vencimiento más el efectivo sobrante compra nuevos títulos a la misma tasa y plazo, tantas veces como se indique.',
      ],
      limits: [
        'La tasa de rendimiento la introduces tú: el valor por defecto es un ejemplo, no una tasa vigente. Cada subasta semanal fija nuevas tasas, que publica el Banco de México, y cetesdirecto muestra la tasa a la que vende. Aquí las reinversiones mantienen la misma tasa, cosa que las subastas reales no hacen.',
        'No se calcula el impuesto sobre la renta (ISR) retenido sobre la ganancia: la ganancia mostrada es bruta. Tampoco se cuentan comisiones ni montos mínimos de la plataforma que uses.',
        'El plazo se introduce en días: los más usados son 28 y 91 días, y cerca de seis meses y un año; los días exactos de cada emisión figuran en los resultados de la subasta. No es asesoramiento financiero.',
      ],
      examples: {
        base: '10.000 pesos a 28 días a un 7 % de ejemplo',
        banxico: 'Ejemplo del Banco de México: 4,39 % a 91 días',
        reinvest: '50.000 pesos a 28 días, reinvertidos 12 veces',
      },
    },
  },
  pt: {
    'cdb-cdi-calculator': {
      slug: 'calculadora-cdb', name: 'Calculadora de CDB (% do CDI)', line: 'Rendimento bruto de um CDB a um percentual do CDI',
      title: 'Calculadora de CDB: rendimento em percentual do CDI | LIVDAR',
      description: 'Calcule o rendimento bruto de um CDB que paga um percentual do CDI: o valor no vencimento, o ganho bruto e a taxa anual equivalente, com 252 dias úteis por ano.',
      h1: 'Calculadora de CDB em percentual do CDI',
      intro: 'Informe o valor, a taxa anual do CDI, o percentual do CDI que o CDB paga e o prazo. A taxa do CDI exibida é um exemplo: a B3 publica a taxa DI todo dia útil.',
      labels: { amount: 'Valor aplicado', cdiPct: 'Taxa do CDI', pctOfCdi: 'Percentual do CDI pago', termUnit: 'Prazo contado em', term: 'Prazo', currency: 'Moeda' },
      options: { termUnit: { months: 'meses (21 dias úteis cada)', businessDays: 'dias úteis' } },
      suffixes: { cdiPct: '% ao ano', pctOfCdi: '% do CDI' },
      hints: { cdiPct: 'Apenas uma taxa de exemplo: informe a taxa DI publicada pela B3' },
      out: {
        gross: 'Valor bruto no vencimento', gain: 'Ganho bruto, antes de IR e IOF', gainPct: 'Ganho bruto no prazo', annualPct: 'Taxa bruta anual equivalente',
        businessDays: 'Dias úteis contados', dailyPct: 'Taxa bruta por dia útil (%)',
        net: 'Valor líquido após IR e IOF', netGain: 'Ganho líquido', ir: 'Imposto de renda (IR)', irRate: 'Alíquota de IR', iof: 'IOF no resgate',
        calendarDays: 'Dias corridos, estimados para IR e IOF',
      },
      cols: { months: 'Meses', businessDays: 'Dias úteis', gross: 'Valor bruto', gain: 'Ganho bruto', net: 'Valor líquido' },
      answer: 'Um CDB a p% do CDI rende, a cada dia útil, p% da taxa DI diária: fator diário = 1 + ((1 + CDI)^(1/252) - 1) x p, capitalizado ao longo dos dias úteis do prazo. Com um CDI de exemplo de 10% ao ano, R$ 10.000 a 100% do CDI por 12 meses (252 dias úteis) chegam a R$ 11.000,01 brutos; a 110% do CDI por 24 meses chegam a R$ 12.332,84, o equivalente a 11,05% ao ano. O imposto de renda (IR) é retido sobre o ganho conforme o prazo, de 22,5% até 180 dias a 15% acima de 720 dias: o exemplo de 12 meses (365 dias) paga 17,5% de R$ 1.000,01, ou R$ 175,00, e deixa R$ 10.825,01 líquidos. O IOF só incide em um resgate antes de 30 dias.',
      method: [
        'Taxa DI diária TDI = (1 + CDI)^(1/252) - 1, arredondada em 8 casas decimais, como na metodologia do DI da B3, em que as taxas correm num ano de 252 dias úteis.',
        'A p% do CDI: fator diário = 1 + TDI x p / 100; em n dias úteis, fator = (1 + TDI x p / 100)^n. Valor bruto = valor aplicado x fator; ganho bruto = valor bruto - valor aplicado.',
        'Um prazo em meses conta 21 dias úteis por mês (252 / 12). Taxa bruta anual equivalente = (1 + TDI x p / 100)^252 - 1.',
        'Líquido: o IOF de um resgate antes de 30 dias é o percentual do Anexo sobre o ganho pelos dias da aplicação, de 96% no 1º dia a 0% no 30º, limitado a 1% ao dia do valor resgatado (Decreto 6.306/2007, art. 32). O IR é de 22,5% até 180 dias, 20% de 181 a 360, 17,5% de 361 a 720 e 15% acima de 720 (Lei 11.033/2004, art. 1º), sobre o ganho menos o IOF (Lei 8.981/1995, art. 65, § 1º). Os dias são corridos, estimados em 365 / 12 por mês ou 365 / 252 por dia útil.',
        'A tabela repete o valor bruto e o líquido após 1, 3, 6, 12, 24, 36 e 60 meses com as mesmas taxas.',
      ],
      limits: [
        'A taxa do CDI é sua: o valor padrão é um exemplo, não a taxa atual. A taxa DI muda a cada dia útil e é publicada pela B3; a calculadora mantém a taxa informada durante todo o prazo.',
        'O IR e o IOF são os retidos na fonte sobre renda fixa, com dias corridos estimados a partir do prazo: as datas exatas podem mudar a alíquota perto de 30, 180, 360 e 720 dias. Isenções não estão incluídas, e o risco do emissor e qualquer garantia de depósitos não são verificados.',
        'Os dias úteis dependem do calendário e dos feriados, então um prazo em meses é aproximado. CDBs prefixados e atrelados à inflação não estão incluídos. Não é recomendação financeira.',
      ],
      examples: {
        base: 'R$ 10.000 a 100% de um CDI de exemplo de 10% por 12 meses',
        p110: 'R$ 10.000 a 110% do CDI por 24 meses',
        days: 'R$ 50.000 a 95% do CDI por 126 dias úteis',
      },
    },
  },
};

// What the engines say at run time for these tools that the packs do not
// translate yet (new keys only; nothing in a pack is replaced).
export const SAVINGS_ASSUMPTIONS = {
  fr: {
    'Fortnight rule: a deposit earns from the 16th when made by the 15th, else from the 1st of the next month; a withdrawal stops earning at the end of the previous fortnight.': 'Règle des quinzaines : un versement fait jusqu\'au 15 rapporte à partir du 16, sinon à partir du 1er du mois suivant ; un retrait cesse de rapporter à la fin de la quinzaine précédente.',
    'Interest is a 24th of the yearly rate for each whole fortnight, added to the balance on 31 December, free of income tax and social charges.': 'Chaque quinzaine entière rapporte un vingt-quatrième du taux annuel ; les intérêts s\'ajoutent au solde le 31 décembre, sans impôt sur le revenu ni prélèvements sociaux.',
    'Deposits above the ceiling are refused; interest can take the balance above it.': 'Les versements au-delà du plafond sont refusés ; les intérêts peuvent porter le solde au-delà.',
  },
  es: {
    'Price = 10 / (1 + rate x days / 360), rounded to 7 decimals; only whole titles are bought.': 'Precio = 10 / (1 + tasa x días / 360), redondeado a 7 decimales; solo se compran títulos enteros.',
    'Gross figures: the income tax withheld on the gain is not deducted.': 'Cifras brutas: no se descuenta el impuesto sobre la renta retenido sobre la ganancia.',
    'Each reinvestment uses the face value repaid and the cash left over, at the same rate and term.': 'Cada reinversión usa el valor nominal pagado y el efectivo sobrante, a la misma tasa y plazo.',
  },
  pt: {
    'Daily DI rate = (1 + CDI)^(1/252) - 1, rounded to 8 decimals, times the percentage of the CDI, compounded each business day.': 'Taxa DI diária = (1 + CDI)^(1/252) - 1, arredondada em 8 casas decimais, vezes o percentual do CDI, capitalizada a cada dia útil.',
    'The CDI stays at the rate entered for the whole term.': 'O CDI fica na taxa informada durante todo o prazo.',
    'A month counts as 21 business days (252 a year); the real count depends on the calendar and holidays.': 'Um mês conta 21 dias úteis (252 por ano); a contagem real depende do calendário e dos feriados.',
    'The term is counted in business days, as entered.': 'O prazo é contado em dias úteis, como informado.',
    'IR and IOF on calendar days estimated from the term: a month counts as 365 / 12 days; your exact dates can change the rate near 30, 180, 360 and 720 days.': 'IR e IOF sobre dias corridos estimados a partir do prazo: um mês conta como 365 / 12 dias; as datas exatas podem mudar a alíquota perto de 30, 180, 360 e 720 dias.',
    'IR and IOF on calendar days estimated from the term: a business day counts as 365 / 252 days; your exact dates can change the rate near 30, 180, 360 and 720 days.': 'IR e IOF sobre dias corridos estimados a partir do prazo: um dia útil conta como 365 / 252 dias; as datas exatas podem mudar a alíquota perto de 30, 180, 360 e 720 dias.',
  },
};
