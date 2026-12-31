// A heading comes from the measured keyword, and people search without accents, capitals and
// articles. The keyword keeps the URL; the heading is written the way the language writes it.
const FIX = {
  de: {
    'Lebenshaltungskosten usa': 'Lebenshaltungskosten USA', 'Umzugskosten rechner': 'Umzugskostenrechner',
    'Reisekosten rechner': 'Reisekostenrechner', 'Wie viel miete kann ich mir leisten': 'Wie viel Miete kann ich mir leisten',
    'Lebenshaltungskosten rechner': 'Lebenshaltungskosten-Rechner', 'Lebenshaltungskosten vergleich': 'Lebenshaltungskosten-Vergleich',
    'Städte vergleich': 'Städtevergleich',
  },
  es: {
    'Coste de vida en Japon': 'Coste de vida en Japón', 'Coste de vida Estados Unidos': 'Coste de vida en Estados Unidos',
    'Donde vivir': 'Dónde vivir', 'Donde alojarse': 'Dónde alojarse', 'Donde emigrar': 'Dónde emigrar',
  },
  fr: {
    'Cout de la vie ile Maurice': "Coût de la vie à l'île Maurice", 'Cout de la vie Albanie': 'Coût de la vie en Albanie',
    'Cout de la vie en Australie': 'Coût de la vie en Australie', 'Cout demenagement': 'Coût déménagement',
    'Comparateur cout de la vie': 'Comparateur du coût de la vie',
    'Ou vivre': 'Où vivre', "Ou s'expatrier": "Où s'expatrier", 'Ou dormir': 'Où dormir',
  },
  nl: { 'Levensonderhoud Curacao': 'Levensonderhoud Curaçao', 'Salaris calculator': 'Salariscalculator' },
  pt: { 'Calculadora de salario': 'Calculadora de salário', 'Melhor pais para morar': 'Melhor país para morar', 'Salario medio Portugal': 'Salário médio Portugal' },
  ja: {
    '海外移住 費用': '海外移住の費用', '引越し 費用 見積もり': '引越し費用の見積もり', '旅行 費用 計算': '旅行費用の計算',
    '家賃 目安': '家賃の目安', '生活費 計算': '生活費の計算', '海外移住 おすすめ 国': '海外移住におすすめの国',
  },
};

export const spelled = (heading, language) => FIX[language]?.[heading] || heading;
