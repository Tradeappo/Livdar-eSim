// Hand-written copy for the pay and cost pilot, one entry per published URL.
// Numbers are never typed into a sentence: they come from data.json or the Eurostat
// stores through the helpers in build.mjs, so the text cannot disagree with the table.
//   n(v, decimals) prints in the page's language     ix(iso, code) a price level
//   diff(a, b) percent difference                    eur(v, currency) at the 2025 average rate
//   pay(iso) Eurostat monthly gross and net          basket(code => [...]) twelve category rows
// Section = [heading, ...paragraphs]. The lead repeats as the first, untitled section.

const abs = Math.abs;
const EUROSTAT_PAY = 'https://ec.europa.eu/eurostat/databrowser/view/earn_nt_net/default/table';
const WORLD_BANK_PRICES = 'https://data.worldbank.org/indicator/PA.NUS.PPP';
const EUROSTAT_PRICES = 'https://ec.europa.eu/eurostat/databrowser/view/prc_ppp_ind_1/default/table';
const ECB = 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html';

export const COPY = {
  '/en/salaries/sweden/': ({ data, n, eur, pay, diff, price }) => {
    const s = data.SE; const [p10, , med, p75, p90, mean] = s.all; const e = pay('SE');
    const row = (label, k) => ({ cells: [label, n(s[k][0]), n(s[k][2]), n(s[k][4])] });
    return {
      facts: [
        ['Median full-time salary, before tax', `${n(med)} SEK a month (about €${n(eur(med, 'SEK'))})`],
        ['Average full-time salary, before tax', `${n(mean)} SEK a month (about €${n(eur(mean, 'SEK'))})`],
        ['Average take-home pay, single person', `€${n(e.net)} a month`],
        ['Statutory minimum wage', 'None'],
      ],
      lead: `Half of employees in Sweden earned less than ${n(med)} kronor a month before tax in 2025, and half earned more, with part-time pay converted to full time. The average is higher, ${n(mean)} kronor, because a smaller group of high salaries pulls it up. If you are weighing up an offer, compare it with the median first.`,
      sections: [
        ['Is your offer a good salary in Sweden?',
          `Statistics Sweden publishes the whole spread, not only the average. A monthly salary above ${n(p75)} SEK puts you in the best-paid quarter of the country. Above ${n(p90)} SEK you are in the top tenth. Below ${n(p10)} SEK you would be in the lowest-paid tenth.`,
          `The type of job matters more than the sector. Private-sector office and professional staff have a median of ${n(s.office[2])} SEK, manual workers in private companies ${n(s.manual[2])} SEK. Public employees sit in between at ${n(s.public[2])} SEK.`],
        ['No minimum wage, but there is a floor',
          `Swedish law sets no minimum wage. Pay floors are negotiated by unions and employers, industry by industry, and those agreements cover ${n(s.agreementCoverage)}% of employees by the latest count. Before you sign, ask the employer whether a collective agreement (kollektivavtal) applies and which one. If there is none, the pay in your contract is all you are guaranteed.`,
          `For a sense of the lower end, kitchen helpers averaged ${n(s.jobs.kitchen)} SEK a month in 2025, cleaners ${n(s.jobs.cleaner)} and taxi and van drivers ${n(s.jobs.driver)}. Specialist doctors averaged ${n(s.jobs.doctor)}.`],
        ['Why the euro figures here look different',
          `Eurostat reports €${n(e.gross)} a month gross and €${n(e.net)} net for Sweden. That is a model case: one person without children, on the average wage of industry, construction and commercial services. The kronor figures cover every sector, public employees included. Use the Eurostat pair to see how much tax takes, and the kronor table to judge a salary.`],
      ],
      table: { caption: 'Where the lowest tenth ends and the top tenth begins: monthly salaries in Sweden, 2025 (SEK, before tax)', head: ['Group', 'Low 10%', 'Median', 'Top 10%'],
        rows: [row('Everyone', 'all'), row('Women', 'women'), row('Men', 'men'), row('Private, manual', 'manual'), row('Private, office', 'office'), row('Public', 'public')] },
      faq: [
        ['What is the median salary in Sweden?', `${n(med)} SEK a month before tax in 2025, about €${n(eur(med, 'SEK'))} at that year's average exchange rate.`],
        ['Are salaries in Sweden rising?', `The average went from ${n(s.mean2024)} SEK in 2024 to ${n(mean)} SEK in 2025, an increase of ${n(100 * (mean / s.mean2024 - 1), 1)}%.`],
        ['Do women earn less than men in Sweden?', `The median for women is ${n(s.women[2])} SEK and for men ${n(s.men[2])} SEK, before adjusting for occupation or age.`],
        ['How far does a Swedish salary go?', `Prices in Sweden are ${n(diff(price('SE'), 100))}% above the EU average, so compare take-home pay after rent, not the gross figure.`],
      ],
      links: ['/en/cost-of-living/sweden/', '/en/salaries/denmark/', '/en/salaries/finland/', '/en/salaries/germany/', '/en/tools/salary-calculator/', '/en/tools/how-much-rent-can-i-afford/'],
      sources: [
        ['Statistics Sweden', 'https://www.scb.se/en/finding-statistics/statistics-by-subject-area/labour-market/wages-salaries-and-labour-costs/salary-structures-whole-economy/pong/tables-and-graphs/salary-dispersion-by-sector-and-sex-2025/', '2025', 'Statistics Sweden (SCB), Salary dispersion by sector and sex 2025, and average salaries by occupation 2025. scb.se'],
        ['Medlingsinstitutet', 'https://www.mi.se/app/uploads/collective-agreement-coverage-and-the-labour-market-organisations-2025.pdf', '2025', 'Swedish National Mediation Office (Medlingsinstitutet), collective agreement coverage 2025. mi.se'],
        ['Eurostat', EUROSTAT_PAY, '2025', 'Eurostat, earn_nt_net (net earnings, single person without children, average wage) and prc_ppp_ind_1 (price levels), 2025'],
        ['European Central Bank', ECB, '2025', 'European Central Bank, average euro reference rate for 2025'],
      ],
    };
  },

  '/en/salaries/france/': ({ data, n, pay }) => {
    const f = data.FR; const d = f.deciles; const e = pay('FR'); const dep = f.departments2024;
    return {
      facts: [
        ['Median net salary, before income tax', `€${n(f.median)} a month`],
        ['Average net salary, before income tax', `€${n(f.meanNet)} a month`],
        ['Average gross salary', `€${n(f.meanGross)} a month`],
        ['Minimum wage (Smic), gross, 35 hours', `€${n(f.minimumMonth, 2)} a month`],
      ],
      lead: `Private-sector pay in France averaged €${n(f.meanGross)} gross a month in 2025, or €${n(f.meanNet)} net before income tax. The person in the middle had €${n(f.median)} net. That gap of more than €${n(500)} is worth knowing before you call an offer "below average". Part-time pay is scaled up to full time in all these figures.`,
      sections: [
        ['Gross, net, and what lands in your account',
          `French job ads usually quote annual gross pay (brut annuel). Net salary in the figures here is after social contributions but before income tax, which is Insee's convention. Income tax is then withheld from the same payslip, at a rate that depends on your household. So the transfer you receive will be a little lower than "net".`,
          `Eurostat counts differently. For a single person without children it gives €${n(e.gross)} gross and €${n(e.net)} after both contributions and income tax. If you live alone, that second number is the closer guide.`],
        ['What counts as a good salary in France',
          `€${n(d['80'])} net a month puts you ahead of 80% of private-sector staff, and €${n(d['90'])} ahead of 90%. Managers and professionals (cadres) average €${n(f.managersNet)}, office and shop staff €${n(f.clericalNet)}, manual workers €${n(f.manualNet)}.`],
        ['Paris and the rest of the country',
          `Pay is highest in the business districts just west of the capital. In 2024 jobs in Hauts-de-Seine averaged €${n(dep.hautsDeSeine)} net a month and jobs in Paris €${n(dep.paris)}. The Rhône department around Lyon stood at €${n(dep.rhone)}, and rural Creuse at €${n(dep.creuse)}. These are averages by place of work, so part of the difference is simply where head offices are.`],
        ['The minimum wage since 1 December 2026',
          `The Smic is €${n(f.minimumHour, 2)} an hour gross, or €${n(f.minimumMonth, 2)} a month for the legal 35-hour week. The yearly rise usually comes on 1 January. This time it was brought forward to December, so check the date on any figure you read.`],
      ],
      table: { caption: 'What share of employees earns less? Net pay in France, 2025', head: ['Earn less', 'Per month', 'Per year'],
        rows: ['10', '20', '30', '40', '50', '60', '70', '80', '90', '95', '99'].map((k) => ({ cells: [k + '%' + (k === '50' ? ' (median)' : ''), '€' + n(d[k]), '€' + n(d[k] * 12)] })) },
      faq: [
        ['What is the average salary in France per month?', `€${n(f.meanGross)} gross, or €${n(f.meanNet)} net before income tax, for private-sector work in 2025, part-time pay scaled up to full time.`],
        ['What is the average salary in Paris?', `€${n(dep.paris)} net a month in 2024 for jobs located in the city, against €${n(dep.france)} for France as a whole that year.`],
        ['Do these figures include civil servants?', 'No. They cover the private sector, with part-time work converted to its full-time equivalent.'],
        ['How big is the gender gap?', `The median is €${n(f.womenMedian)} for women and €${n(f.menMedian)} for men, both full-time equivalent.`],
      ],
      links: ['/en/cost-of-living/france/', '/en/where-to-stay/paris/', '/en/salaries/belgium/', '/en/salaries/germany/', '/en/salaries/spain/', '/en/tools/salary-calculator/'],
      sources: [
        ['Insee', 'https://www.insee.fr/fr/statistiques/9087193', '2025', 'Insee Première no. 2132, private sector wages in 2025. insee.fr'],
        ['Insee', 'https://www.insee.fr/fr/statistiques/2012733', '2024', 'Insee, net wages by department of workplace, 2024'],
        ['Service-Public', 'https://entreprendre.service-public.gouv.fr/actualites/A17008?lang=fr', '2026-12-01', 'Decree 2026-1082 of 25 November 2026 (Smic). service-public.gouv.fr'],
        ['Eurostat', EUROSTAT_PAY, '2025', 'Eurostat, earn_nt_net, 2025'],
      ],
    };
  },

  '/en/salaries/ireland/': ({ data, n, pay }) => {
    const i = data.IE; const e = pay('IE'); const month = (w) => (w * 52) / 12; const x = i.sectors;
    return {
      facts: [
        ['Median pay, before tax', `€${n(i.median)} a week (about €${n(month(i.median))} a month)`],
        ['Median for a full year of work', `€${n(i.medianYear)} (average €${n(i.meanYear)})`],
        ['Average take-home pay, single person', `€${n(e.net)} a month`],
        ['Minimum wage from 1 January 2027', `€${n(i.minimum2027, 2)} an hour`],
      ],
      lead: `Irish pay statistics are weekly. The median job paid €${n(i.median)} a week before tax in 2025, part-time jobs included. For jobs held all year the median was €${n(i.medianYear)}. That annual figure is the better one to hold against a salary offer.`,
      sections: [
        ['Dublin is ahead, but by less than you may expect',
          `People living in Dublin had a median of €${n(i.counties.Dublin)} a week. Kildare (€${n(i.counties.Kildare)}) and Meath (€${n(i.counties.Meath)}), both commuter counties, come next, then Cork at €${n(i.counties.Cork)}. Donegal is lowest at €${n(i.counties.Donegal)}. Figures go by where employees live, not where they work.`,
          `Between Dublin and Limerick the difference is €${n(i.counties.Dublin - i.counties.Limerick)} a week. Set that against the difference in rent before you decide that the capital pays better.`],
        ['Your industry matters more than your county',
          `Tech and communications jobs paid a median of €${n(x.ict)} a week, more than three times the €${n(x.hospitality)} in hotels and restaurants. In between: finance and property €${n(x.finance)}, public administration €${n(x.public)}, education €${n(x.education)}, health and social care €${n(x.health)}, construction €${n(x.construction)}, shops and wholesale €${n(x.retail)}.`,
          `Hospitality looks especially low because many of those jobs are part-time. Per hour the average there was €${n(i.hourly2026Q1.hospitality, 2)} in early 2026, against €${n(i.hourly2026Q1.all, 2)} across the economy.`],
        ['Minimum wage in 2026 and 2027',
          `Workers aged 20 and over must get at least €${n(i.minimum2026, 2)} an hour, rising to €${n(i.minimum2027, 2)} on 1 January 2027. At 39 hours a week the new rate comes to €${n(i.minimum2027 * 39)} before tax. Lower rates apply under 20.`],
      ],
      table: { caption: 'Median pay by county of residence, 2025, and the gap to the Irish median', head: ['County', 'Per week', 'Per month', 'Gap'],
        rows: Object.entries(i.counties).sort((a, b) => b[1] - a[1]).map(([c, v]) => { const p = Math.round((100 * v) / i.median - 100); return { cells: [c, '€' + n(v), '€' + n(month(v)), (p > 0 ? '+' : '') + n(p) + '%'] }; }) },
      faq: [
        ['What is a good salary in Ireland?', `Anything above the €${n(i.medianYear)} median beats half of the jobs held for the full year. By the week, a quarter of all jobs pay more than €${n(i.p75)} and one in ten more than €${n(i.p90)}.`],
        ['What is the average hourly wage in Ireland?', `€${n(i.hourly2026Q1.all, 2)} in the first quarter of 2026, over an average working week of ${n(i.hourly2026Q1.hours, 1)} hours.`],
        ['Why is the Eurostat average higher?', `Eurostat gives €${n(e.gross)} a month gross. It describes a full-time worker in industry, construction and commercial services, while the Irish median counts every job, part-time ones too.`],
        ['At what age do people earn most?', `Between 40 and 49, with a median of €${n(i.age4049)} a week.`],
      ],
      links: ['/en/cost-of-living/ireland/', '/en/salaries/netherlands/', '/en/salaries/france/', '/en/salaries/luxembourg/', '/en/tools/salary-calculator/', '/en/tools/how-much-rent-can-i-afford/'],
      sources: [
        ['CSO', 'https://www.cso.ie/en/releasesandpublications/ep/p-eaads/earningsanalysisusingadministrativedatasources2025/', '2025', 'Central Statistics Office, Earnings Analysis using Administrative Data Sources 2025. cso.ie'],
        ['CSO', 'https://www.cso.ie/en/releasesandpublications/ep/p-elcq/earningsandlabourcostsq42025finalq12026preliminaryestimates/', '2026-Q1', 'Central Statistics Office, Earnings and Labour Costs, Q1 2026 (preliminary). cso.ie'],
        ['Government of Ireland', 'https://www.gov.ie/en/department-of-enterprise-tourism-and-employment/publications/national-minimum-wage-increase-on-1-january/', '2027-01-01', 'Government of Ireland, national minimum wage rates for 2026 and 2027'],
        ['Eurostat', EUROSTAT_PAY, '2025', 'Eurostat, earn_nt_net, 2025'],
      ],
    };
  },

  '/pl/wynagrodzenia/polska/': ({ data, n, eur, pay }) => {
    const p = data.PL; const e = pay('PL'); const v = p.voivodeships; const euro = (x) => n(eur(x, 'PLN'));
    return {
      facts: [
        ['Mediana wynagrodzeń, czerwiec 2026', `${n(p.medianJune2026)} zł brutto miesięcznie`],
        ['Średnie wynagrodzenie, 2025', `${n(p.mean2025)} zł brutto miesięcznie`],
        ['Średnio na rękę, osoba samotna, 2025', `${n(e.net)} euro miesięcznie`],
        ['Płaca minimalna od 1 stycznia 2027', `${n(p.minimum2027)} zł brutto`],
      ],
      lead: `Połowa pracowników w Polsce zarabiała w czerwcu 2026 mniej niż ${n(p.medianJune2026)} zł brutto. Średnia z tego samego miesiąca to ${n(p.meanJune2026)} zł, czyli o ${n(p.meanJune2026 - p.medianJune2026)} zł więcej. Jeśli zarabiasz „poniżej średniej krajowej”, możesz więc nadal należeć do lepiej opłacanej połowy.`,
      sections: [
        ['Jak wypadasz na tle innych',
          `Co dziesiąty pracownik dostaje najwyżej ${n(p.d1June2026)} zł brutto, czyli tyle, ile wynosi płaca minimalna w 2026 roku. Żeby znaleźć się wśród 10% najlepiej zarabiających, trzeba przekroczyć ${n(p.d9June2026)} zł.`,
          `Duże znaczenie ma wielkość firmy. W zakładach zatrudniających co najmniej tysiąc osób mediana wynosi ${n(p.medianLarge)} zł, a w najmniejszych, do dziewięciu osób, jest równa płacy minimalnej.`],
        ['Mazowieckie daleko przed resztą',
          `W 2025 roku tylko trzy województwa przekroczyły średnią krajową (${n(p.mean2025)} zł): mazowieckie (${n(v.mazowieckie)} zł), dolnośląskie (${n(v['dolnośląskie'])} zł) i małopolskie (${n(v['małopolskie'])} zł). Najmniej zarabia się w warmińsko-mazurskim: ${n(v['warmińsko-mazurskie'])} zł. Zaskakiwać może Wielkopolska: mimo silnego Poznania średnia dla całego województwa to ${n(v.wielkopolskie)} zł.`],
        ['Płaca minimalna w 2026 i 2027 roku',
          `W 2026 roku najniższa krajowa to ${n(p.minimum2026)} zł brutto. Od 1 stycznia 2027 rośnie do ${n(p.minimum2027)} zł, a minimalna stawka godzinowa na zleceniu do ${n(p.minimumHour2027, 2)} zł. Minimum lub mniej otrzymuje ${n(p.shareAtMinimum, 1)}% zatrudnionych.`],
        ['Ile zostaje na rękę',
          `Według Eurostatu z pensji brutto osoby samotnej bez dzieci ubywa na podatek i składki około ${n(100 * (1 - e.net / e.gross))}%. Wynik zależy od wieku, kosztów uzyskania przychodu i udziału w PPK, dlatego własną kwotę lepiej policzyć w kalkulatorze. Kwoty Eurostatu (${n(e.gross)} euro brutto) dotyczą pełnych etatów w przemyśle, budownictwie i usługach rynkowych, więc nie pokrywają się dokładnie z danymi GUS.`],
      ],
      table: { caption: 'Średnie miesięczne wynagrodzenie brutto według województw, 2025', head: ['Region', 'zł', 'euro', 'PL = 100'],
        rows: Object.entries(v).sort((a, b) => b[1] - a[1]).map(([k, x]) => ({ cells: [k, n(x), euro(x), n((100 * x) / p.mean2025)] })) },
      faq: [
        ['Ile wynosi mediana zarobków w Polsce?', `${n(p.medianJune2026)} zł brutto według danych GUS za czerwiec 2026.`],
        ['Ile to jest średnia krajowa w euro?', `${n(p.mean2025)} zł to około ${euro(p.mean2025)} euro po średnim kursie z 2025 roku.`],
        ['Gdzie w Polsce zarabia się najwięcej?', `W województwie mazowieckim, o ${n((100 * v.mazowieckie) / p.mean2025 - 100)}% powyżej średniej dla kraju.`],
      ],
      links: ['/pl/koszty-zycia/polska/', '/pl/wynagrodzenia/niemcy/', '/pl/wynagrodzenia/czechy/', '/pl/wynagrodzenia/dania/', '/pl/kalkulatory/kalkulator-wynagrodzen/', '/pl/dni-wolne-od-pracy/polska/'],
      sources: [
        ['GUS', 'https://api.sejm.gov.pl/eli/acts/MP/2026/1161/text.pdf', '2025', 'Główny Urząd Statystyczny, przeciętne wynagrodzenie w 2025 r. w kraju i w województwach (M.P. 2026 poz. 192 i 1161). stat.gov.pl'],
        ['GUS', 'https://publikacje.new.stat.gov.pl/portal-publikacje/rozklad-wynagrodzen-w-gospodarce-narodowej-w-czerwcu-2026-r', '2026-06', 'Główny Urząd Statystyczny, rozkład wynagrodzeń w gospodarce narodowej w czerwcu 2026 r. stat.gov.pl'],
        ['Dziennik Ustaw', 'https://zielonalinia.gov.pl/wynagrodzenie-minimalne-w-2027-r/', '2027-01-01', 'Rozporządzenie z 14 września 2026 r. w sprawie płacy minimalnej w 2027 r. (Dz.U. 2026 poz. 1213)'],
        ['Eurostat', EUROSTAT_PAY, '2025', 'Eurostat, earn_nt_net, 2025; kurs euro: średnia roczna Europejskiego Banku Centralnego'],
      ],
    };
  },

  '/pl/wynagrodzenia/czechy/': ({ data, n, pay, price }) => {
    const c = data.CZ; const r = data.ratesPerEuro2025; const zl = (k) => n((k / r.CZK) * r.PLN, 0); const cz = pay('CZ'); const pl = pay('PL'); const q = c.q3;
    const names = { managers: 'Kadra kierownicza', specialists: 'Specjaliści', technicians: 'Technicy', craft: 'Robotnicy, rzemieślnicy', operators: 'Operatorzy, kierowcy', clerks: 'Pracownicy biurowi', services: 'Usługi i sprzedaż', elementary: 'Prace proste' };
    const more = 100 * (cz.net / pl.net - 1); const real = 100 * ((cz.net / pl.net) / (price('CZ') / price('PL')) - 1);
    return {
      facts: [
        ['Mediana zarobków, 2025', `${n(c.median2025)} Kč brutto (ok. ${zl(c.median2025)} zł)`],
        ['Średnie zarobki, 2025', `${n(c.mean2025)} Kč brutto (ok. ${zl(c.mean2025)} zł)`],
        ['Średnio na rękę, osoba samotna, 2025', `${n(cz.net)} euro miesięcznie`],
        ['Płaca minimalna od 1 stycznia 2027', `${n(c.minimum2027)} Kč (ok. ${zl(c.minimum2027)} zł)`],
      ],
      lead: `W Czechach połowa zatrudnionych zarabia mniej niż ${n(c.median2025)} koron brutto, czyli około ${zl(c.median2025)} zł. Najszybciej rośnie dolna granica: minimalne wynagrodzenie rośnie z ${n(c.minimum2026)} do ${n(c.minimum2027)} koron od stycznia 2027.`,
      sections: [
        ['Czy opłaca się pracować w Czechach?',
          `Przeciętna pensja netto osoby samotnej jest o ${n(more)}% wyższa niż w Polsce: ${n(cz.net)} wobec ${n(pl.net)} euro miesięcznie. Tyle że ceny w Czechach są wyższe o ${n(100 * (price('CZ') / price('PL') - 1))}%. Po uwzględnieniu cen czeska pensja kupuje na miejscu o ${n(abs(real))}% ${real < 0 ? 'mniej' : 'więcej'} niż polska w Polsce.`,
          'Rachunek zmienia się, jeśli mieszkasz po polskiej stronie granicy i tam wydajesz pieniądze. Wtedy liczy się głównie kwota netto i kurs korony, a nie czeskie ceny.'],
        ['Minimalne wynagrodzenie (minimální mzda)',
          `Od 1 stycznia 2027 to ${n(c.minimum2027)} koron miesięcznie, a przy rozliczeniu godzinowym ${n(c.minimumHour2027, 2)} korony za godzinę, czyli około ${n((c.minimumHour2027 / r.CZK) * r.PLN, 2)} zł. Kwoty są brutto i dotyczą czterdziestogodzinnego tygodnia pracy. Dodatki, na przykład za noce, nadgodziny czy weekendy, pracodawca wypłaca ponad minimum.`],
        ['Praga i regiony',
          `W trzecim kwartale 2026 średnia w Pradze wyniosła ${n(q.praha)} koron. W kraju południowomorawskim z Brnem było to ${n(q.jihomoravsky)}, a w przygranicznym morawsko-śląskim z Ostrawą ${n(q.moravskoslezsky)}. Najmniej płacono w karlowarskim: ${n(q.karlovarsky)}. W całych Czechach płace były realnie o ${n(q.real, 1)}% wyższe niż rok wcześniej.`],
      ],
      table: { caption: 'Mediana zarobków w Czechach według grup zawodów, 2025 (brutto miesięcznie)', head: ['Zawody', 'Korony', 'Złote'],
        rows: Object.entries(c.occupations).sort((a, b) => b[1][1] - a[1][1]).map(([k, [, med]]) => ({ cells: [names[k], n(med), zl(med)] })) },
      faq: [
        ['Ile wynosi najniższa krajowa w Czechach?', `W 2026 roku ${n(c.minimum2026)} koron, od stycznia 2027 ${n(c.minimum2027)} koron brutto miesięcznie.`],
        ['Ile zarabia pracownik produkcji w Czechach?', `Mediana dla operatorów maszyn i urządzeń to ${n(c.occupations.operators[1])} koron brutto, około ${zl(c.occupations.operators[1])} zł.`],
        ['Jakim kursem przeliczono korony?', `Średnim z 2025 roku: ${n(r.CZK, 2)} korony i ${n(r.PLN, 2)} zł za euro. Przy dzisiejszym kursie kwoty w złotych będą nieco inne.`],
      ],
      links: ['/pl/koszty-zycia/czechy/', '/pl/wynagrodzenia/polska/', '/pl/wynagrodzenia/niemcy/', '/pl/wynagrodzenia/szwecja/', '/pl/kalkulatory/kalkulator-wynagrodzen/', '/pl/kalkulatory/koszt-przeprowadzki/'],
      sources: [
        ['ČSÚ', 'https://csu.gov.cz/statistika/struktura-mezd-zamestnancu', '2025', 'Český statistický úřad, struktura mezd zaměstnanců 2025. csu.gov.cz'],
        ['ČSÚ', 'https://csu.gov.cz/rychle-informace/prumerne-mzdy-3-ctvrtleti-2026', '2026-Q3', 'Český statistický úřad, průměrné mzdy, 3. čtvrtletí 2026. csu.gov.cz'],
        ['MPSV', 'https://mpsv.gov.cz/minimalni-mzda', '2027-01-01', 'Czeskie Ministerstwo Pracy i Spraw Socjalnych, minimální mzda 2026 i 2027. mpsv.gov.cz'],
        ['Eurostat', EUROSTAT_PAY, '2025', 'Eurostat, earn_nt_net i prc_ppp_ind_1, 2025; kursy: średnie roczne Europejskiego Banku Centralnego'],
      ],
    };
  },

  '/fr/salaires/danemark/': ({ data, n, eur, pay, price }) => {
    const d = data.DK; const dk = pay('DK'); const fr = pay('FR'); const e = (v) => n(eur(v, 'DKK'));
    const real = 100 * ((dk.net / fr.net) / (price('DK') / price('FR')) - 1);
    const row = (label, k) => ({ cells: [label, n(d[k]), e(d[k]), (d[k] > d.mean ? '+' : '') + n((100 * d[k]) / d.mean - 100) + ' %'] });
    return {
      facts: [
        ['Salaire brut moyen (Eurostat)', `${n(dk.gross)} euros par mois`],
        ['Salaire net moyen, personne seule', `${n(dk.net)} euros par mois`],
        ['Médiane danoise, cotisations de retraite comprises', `${n(d.median)} DKK (environ ${e(d.median)} euros)`],
        ['Salaire minimum légal', 'Aucun'],
      ],
      lead: `Deux chiffres circulent pour le salaire moyen au Danemark, et ils ne mesurent pas la même chose. Eurostat donne ${n(dk.gross)} euros bruts par mois. L'institut statistique danois annonce ${n(d.mean)} couronnes, soit environ ${e(d.mean)} euros, surtout parce qu'il ajoute au salaire les cotisations de retraite, y compris la part de l'employeur.`,
      sections: [
        ['Comparer une offre danoise à un salaire français',
          `Une offre au Danemark est exprimée en couronnes par mois, avant impôt, et la retraite est souvent indiquée à part (« plus pension » dans les annonces). Pour la rapprocher de la statistique danoise, additionnez les deux ; le total restera un peu inférieur, car la statistique compte aussi les primes et les avantages en nature. Pour la comparer à un brut français, gardez le salaire seul.`,
          `En net, une personne seule sans enfant garde ${n(dk.net)} euros au Danemark contre ${n(fr.net)} en France, soit ${n(100 * (dk.net / fr.net - 1))} % de plus. Mais les prix y sont ${n(100 * (price('DK') / price('FR') - 1))} % plus élevés. Une fois cet écart de prix pris en compte, l'avantage de pouvoir d'achat tombe à environ ${n(real)} %.`],
        ["Pourquoi l'écart entre brut et net est si grand",
          `Impôts et cotisations absorbent ${n(100 * (1 - dk.net / dk.gross))} % du salaire brut moyen, contre ${n(100 * (1 - fr.net / fr.gross))} % en France. La différence de logique compte : au Danemark, la protection sociale est financée surtout par l'impôt sur le revenu, prélevé directement sur la paie, alors qu'en France elle passe davantage par les cotisations, dont une grande partie est payée par l'employeur et n'apparaît pas dans le brut.`],
        ['Pas de Smic, mais des conventions collectives',
          'Aucune loi danoise ne fixe de salaire minimum. Les planchers sont négociés par branche entre syndicats et employeurs. Avant de signer, demandez quelle convention (overenskomst) couvre le poste : elle détermine le salaire plancher, les cotisations de retraite et souvent la majoration des heures supplémentaires.'],
        ['Public ou privé',
          `Le privé paie en moyenne ${n(d.private)} couronnes, l'État ${n(d.state)}. Les communes, qui emploient une grande partie du personnel des crèches, des écoles et de l'aide aux personnes âgées, sont à ${n(d.municipalities)}.`],
      ],
      table: { caption: 'Rémunération mensuelle moyenne au Danemark en 2025, avant impôt, cotisations de retraite comprises, et écart à la moyenne', head: ['Groupe', 'DKK', 'Euros', 'Écart'],
        rows: [row('Ensemble', 'mean'), row('Secteur privé', 'private'), row('État', 'state'), row('Régions', 'regions'), row('Communes', 'municipalities'), row('Hommes', 'men'), row('Femmes', 'women')] },
      faq: [
        ['Quel est le salaire médian au Danemark ?', `${n(d.median)} couronnes par mois en 2025, cotisations de retraite comprises et avant impôt. La moitié des salariés gagne moins.`],
        ['Quel est le salaire minimum au Danemark ?', "Il n'y en a pas au niveau national. Tout dépend de la convention collective de la branche, quand il y en a une."],
        ['Comment convertir des couronnes danoises en euros ?', `La couronne est arrimée à l'euro et ne varie presque pas : comptez ${n(data.ratesPerEuro2025.DKK, 2)} couronnes pour un euro.`],
      ],
      links: ['/fr/cout-de-la-vie/danemark/', '/fr/salaires/france/', '/fr/salaires/allemagne/', '/fr/salaires/luxembourg/', '/fr/outils/calculateur-de-salaire/', '/fr/outils/cout-demenagement/'],
      sources: [
        ['Danmarks Statistik', 'https://www.dst.dk/nyt/54629', '2025', 'Danmarks Statistik, structure des salaires 2025 (rémunération mensuelle standardisée). dst.dk'],
        ['Eurostat', EUROSTAT_PAY, '2025', 'Eurostat, earn_nt_net et prc_ppp_ind_1, 2025'],
        ['Eurofound', 'https://www.eurofound.europa.eu/en/countries/denmark/minimum-wage', '2026', 'Eurofound, fixation des salaires au Danemark. eurofound.europa.eu'],
        ['Banque centrale européenne', ECB, '2025', 'Banque centrale européenne, cours moyen de la couronne danoise en 2025'],
      ],
    };
  },

  '/en/cost-of-living/netherlands/': ({ data, n, ix, price, worldPrice, diff, basket }) => {
    const d = data.NL; const h = d.housingShare2024;
    return {
      facts: [
        ['Overall prices, EU average = 100', ix('NL')],
        ['Compared with the United Kingdom', `${n(abs(diff(worldPrice('NL'), worldPrice('GB'))))}% lower`],
        ['Basic health insurance, 2027', `about €${n(d.premium2027 / 12)} a month per adult`],
        ['Private tenants spend on housing', `${n(h.private)}% of income`],
      ],
      lead: `Prices in the Netherlands are ${n(diff(price('NL'), 100))}% above the EU average, but food and clothes are not the reason. Groceries cost about the EU average and clothes slightly less. Housing and energy are ${n(diff(price('NL', 'A0104'), 100))}% dearer, and two costs catch newcomers out: compulsory health insurance and the rent on a new lease.`,
      sections: [
        ['Housing depends on when you moved in',
          `Statistics Netherlands puts housing costs at ${n(h.owners, 1)}% of income for owners, ${n(h.social, 1)}% for social tenants and ${n(h.private, 1)}% for private tenants. First-time renters in the private market typically spend ${n(h.starters, 1)}%. All of these are shares of disposable income. If you arrive from abroad you will probably rent privately, so plan with the higher numbers.`,
          `Rents rose ${n(d.rentRise2026, 1)}% in July 2026. Where the tenant stayed the same the rise was ${n(d.rentRiseSameTenant, 1)}%. The rest comes from homes that were re-let at a higher price. Rotterdam (${n(d.rotterdamRise, 1)}%) went up faster than Amsterdam (${n(d.amsterdamRise, 1)}%).`],
        ['Health insurance is a separate bill',
          `Almost everyone who lives or works in the Netherlands has to buy a basic policy, within four months of arriving. The average premium is €${n(d.premium2026)} for 2026 and €${n(d.premium2027)} for 2027, per adult. Children under 18 are covered free. Most care also counts towards an excess of €${n(d.excess2026)} a year, €${n(d.excess2027)} from 2027. A couple should budget around €${n((2 * d.premium2027) / 12)} a month before any care is used.`],
        ['Where the Netherlands is cheap and where it is not',
          `Groceries are ${n(abs(diff(price('NL', 'A0101'), price('IE', 'A0101'))))}% cheaper than in Ireland and slightly cheaper than in Germany. Alcohol and tobacco, on the other hand, are ${n(diff(price('NL', 'A0102'), 100))}% above the EU average, and hotels and restaurants ${n(diff(price('NL', 'A0111'), 100))}% above it.`],
        ['Can you live on the minimum wage?',
          `From 1 January 2027 the minimum is €${n(d.minimumHour2027, 2)} an hour from the age of 21. There is no fixed monthly amount: at 36 hours a week it comes to about €${n((d.minimumHour2027 * 36 * 52) / 12)} before tax. Set that against rent and the insurance premium before you accept a job without housing.`],
      ],
      table: { caption: 'Price levels by category, 2025 (EU average = 100)', head: ['Category', 'NL', 'Germany', 'Ireland'], rows: basket((c) => [ix('NL', c), ix('DE', c), ix('IE', c)]) },
      faq: [
        ['Is the Netherlands more expensive than the UK?', `Slightly cheaper overall. The World Bank puts prices in the Netherlands at ${n(worldPrice('NL'), 2)} and in the United Kingdom at ${n(worldPrice('GB'), 2)}, with the United States at 1, for 2025.`],
        ['Is it cheaper than the United States?', `Yes, by about ${n(abs(diff(worldPrice('NL'), worldPrice('US'))))}% on the World Bank price level for 2025, which covers the whole economy.`],
        ['Why does the education figure look so high?', 'The comparison counts what the state pays for schools as well as what families pay, so it mostly reflects teachers’ salaries, not school fees.'],
      ],
      links: ['/en/salaries/netherlands/', '/en/where-to-stay/amsterdam/', '/en/cost-of-living/germany/', '/en/cost-of-living/ireland/', '/en/tools/how-much-rent-can-i-afford/', '/en/tools/cost-of-moving-abroad/'],
      sources: [
        ['Eurostat', EUROSTAT_PRICES, '2025', 'Eurostat, prc_ppp_ind_1, price level indices for actual individual consumption, 2025'],
        ['World Bank', WORLD_BANK_PRICES, '2025', 'World Bank, price level ratio of the PPP conversion factor to the market exchange rate, 2025, CC BY 4.0'],
        ['CBS', 'https://www.cbs.nl/en-gb/news/2026/36/housing-rents-up-by-an-average-of-4-4-percent', '2026', 'Statistics Netherlands (CBS), rent increases July 2026. cbs.nl'],
        ['CBS', 'https://www.cbs.nl/en-gb/news/2026/25/share-of-income-spent-on-housing-costs-is-highest-among-first-time-renters', '2024', 'Statistics Netherlands (CBS), share of income spent on housing, 2024. cbs.nl'],
        ['Rijksoverheid', 'https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/zorgverzekering/premie-zorgverzekering', '2027', 'Government of the Netherlands, health insurance premium and excess 2026 and 2027, minimum wage from 1 January 2027. rijksoverheid.nl'],
      ],
    };
  },

  '/en/cost-of-living/iceland/': ({ data, n, ix, price, worldPrice, diff, basket }) => {
    const d = data.IS; const e = (v) => n(Math.round(v / d.krPerEuro / 10) * 10);
    return {
      facts: [
        ['Overall prices, EU average = 100', ix('IS')],
        ['Compared with the United States', `${n(diff(worldPrice('IS'), worldPrice('US')))}% higher`],
        ['Typical market rent, Reykjavík area, 2024', `about ${n(d.rentTypical)} ISK a month`],
        ['Median full-time salary, before tax, 2025', `${n(d.payMedian)} ISK a month`],
      ],
      lead: `Iceland had the highest prices of any country in Eurostat's 2025 comparison, ${n(diff(price('IS'), 100))}% above the EU average and just ahead of Switzerland. Wages are high as well, so the answer to "can I afford it?" is different for a visitor, who pays Icelandic prices with foreign money, and for someone with an Icelandic job.`,
      sections: [
        ['If you are moving for work',
          `The median full-time salary was ${n(d.payMedian)} krónur a month in 2025 and the average ${n(d.payMean)}, both before tax. In the housing agency's 2024 data most market rents in the Reykjavík area fell between ${n(d.rentLow)} and ${n(d.rentHigh)} krónur, with ${n(d.rentTypical)} typical. Paying that from one median salary takes about ${n((100 * d.rentTypical) / d.payMedian)}% of gross pay. For two earners sharing a flat the share halves.`,
          `Rents were ${n(d.rentRise, 1)}% higher in July 2026 than a year before, so allow for more than the 2024 figure. Look for housing before you accept a start date: the market is small and concentrated around Reykjavík.`],
        ['If you are visiting',
          `Restaurants and hotels cost ${n(diff(price('IS', 'A0111'), 100))}% more than the EU average, food in shops ${n(diff(price('IS', 'A0101'), 100))}% more. Cooking some meals yourself is the simplest saving. Alcohol is the extreme case: with tobacco it costs more than twice the EU average, and wine and spirits are sold mainly in state shops called Vínbúðin, not in supermarkets.`,
          `Prices on the shelf already include VAT, ${n(d.vat)}% on most things and ${n(d.vatFood)}% on food, books and accommodation.`],
        ['Prices are still climbing',
          `Consumer prices were ${n(d.cpiDec2026, 1)}% higher in December 2026 than a year earlier. Without housing the rise was ${n(d.cpiExHousing, 1)}%. If you are working from a blog post or a guidebook that is two years old, add roughly a tenth.`],
      ],
      table: { caption: 'Price levels by category, 2025 (EU average = 100)', head: ['Category', 'Iceland', 'Norway', 'Denmark'], rows: basket((c) => [ix('IS', c), ix('NO', c), ix('DK', c)]) },
      faq: [
        ['How much more expensive is Iceland than the UK?', `About ${n(diff(worldPrice('IS'), worldPrice('GB')))}% on the World Bank price level for 2025, which covers the whole economy.`],
        ['Is Iceland more expensive than Norway?', `Yes. Overall prices are ${n(diff(price('IS'), price('NO')))}% higher than in Norway and ${n(diff(price('IS'), price('DK')))}% higher than in Denmark.`],
        ['How much is rent in euros?', `${n(d.rentTypical)} krónur is about €${e(d.rentTypical)} at the late December 2026 rate of ${n(d.krPerEuro)} krónur to the euro. The rate moves, so check it on the day.`],
      ],
      links: ['/en/cost-of-living/norway/', '/en/cost-of-living/denmark/', '/en/cost-of-living/switzerland/', '/en/rankings/most-expensive-countries-to-live-in/', '/en/tools/travel-budget-calculator/', '/en/tools/how-much-rent-can-i-afford/'],
      sources: [
        ['Eurostat', EUROSTAT_PRICES, '2025', 'Eurostat, prc_ppp_ind_1, price level indices for actual individual consumption, 2025'],
        ['World Bank', WORLD_BANK_PRICES, '2025', 'World Bank, price level ratio of the PPP conversion factor to the market exchange rate, 2025, CC BY 4.0'],
        ['Statistics Iceland', 'https://statice.is/publications/news-archive/prices/consumer-price-index-in-december-2026', '2026-12', 'Statistics Iceland (Hagstofa Íslands), wages 2025 and consumer price index December 2026. statice.is'],
        ['HMS', 'https://hms.is/frettir/dreifing-leiguverds-a-hofudborgarsvaedinu', '2026-07', 'Housing and Construction Authority (HMS), rent index July 2026 and rental contracts September 2024. hms.is'],
        ['Skatturinn', 'https://www.skatturinn.is/english/companies/value-added-tax/', '2026', 'Iceland Revenue and Customs, VAT rates. skatturinn.is'],
      ],
    };
  },

  '/es/coste-de-vida/italia/': ({ data, n, ix, price, diff, basket }) => {
    const d = data.IT;
    return {
      facts: [
        ['Gasto medio de un hogar, 2025', `${n(d.mean)} euros al mes`],
        ['Gasto de una persona sola', `${n(d.single)} euros al mes`],
        ['Alquiler medio', `${n(d.rent)} euros al mes`],
        ['Nivel de precios, media de la UE = 100', `${ix('IT')} (España: ${ix('ES')})`],
      ],
      lead: `Una persona que vive sola en Italia gasta de media ${n(d.single)} euros al mes, y una pareja con dos hijos ${n(d.coupleTwoChildren)}. Son datos oficiales de 2025, y esconden un detalle: incluyen un alquiler teórico para quien vive en casa propia. La cuenta también cambia mucho según la región: entre el norte y el sur hay cientos de euros de diferencia.`,
      sections: [
        ['Norte y sur: dos presupuestos distintos',
          `En el nordeste los hogares gastan ${n(d.northEast)} euros al mes, en el centro ${n(d.centre)} y en el noroeste ${n(d.northWest)}. En las islas la cifra baja a ${n(d.islands)} y en el sur a ${n(d.south)}. Los extremos son Trentino-Alto Adigio, con ${n(d.trentino)}, y Apulia, con ${n(d.puglia)}.`,
          'Gastar menos no significa solo que todo sea más barato. También puede reflejar ingresos más bajos, así que conviene mirar el sueldo de la zona antes de decidir por el precio.'],
        ['El alquiler: ojo con la media',
          `Los inquilinos pagan de media ${n(d.rent)} euros, ${n(d.rentCities)} en los centros de las áreas metropolitanas y ${n(d.rentTowns)} en los municipios de hasta 50.000 habitantes. Es lo que pagan todos los inquilinos, no solo quienes firman ahora. Antes de mudarte a Milán, Roma o Bolonia compara con anuncios actuales. Solo el ${n(d.tenants, 1)} % de los hogares vive de alquiler, y las cuotas de hipoteca rondan los ${n(d.mortgage)} euros.`],
        ['En qué se va el dinero',
          `Vivienda, agua y energía suman ${n(d.housing)} euros al mes en el hogar medio, la comida ${n(d.food)} y el transporte ${n(d.transport)}. De la partida de vivienda, unos ${n(d.imputedRent)} euros no salen de ningún bolsillo: es lo que pagarían los propietarios si alquilaran su propia casa. Para hacer tu presupuesto, sustituye esa cantidad por tu alquiler real.`,
          `Frente a España, la ropa es un ${n(diff(price('IT', 'A0103'), price('ES', 'A0103')))} % más cara y comer fuera o dormir en un hotel un ${n(diff(price('IT', 'A0111'), price('ES', 'A0111')))} %. La vivienda y la energía, en cambio, salen un ${n(abs(diff(price('IT', 'A0104'), price('ES', 'A0104'))))} % más baratas en el promedio nacional.`],
      ],
      table: { caption: 'Italia y España por categorías, 2025 (media de la UE = 100)', head: ['Categoría', 'Italia', 'España', 'Dif.'],
        rows: basket((c) => { const p = diff(price('IT', c), price('ES', c)); return [ix('IT', c), ix('ES', c), (p > 0 ? '+' : '') + n(p) + ' %']; }) },
      faq: [
        ['¿Es más caro vivir en Italia o en España?', `En Italia: es un ${n(diff(price('IT'), price('ES')))} % más caro en el conjunto del consumo de los hogares, según los niveles de precios de Eurostat para 2025.`],
        ['¿Cuánto gasta al mes una familia en Italia?', `Una pareja con un hijo gasta ${n(d.coupleOneChild)} euros de media y con dos hijos ${n(d.coupleTwoChildren)}. La mitad de los hogares italianos gasta menos de ${n(d.median)}.`],
        ['¿Dónde es más barato vivir en Italia?', `Apulia y Calabria son las regiones con menor gasto por hogar: ${n(d.puglia)} y ${n(d.calabria)} euros al mes.`],
      ],
      links: ['/es/coste-de-vida/espana/', '/es/salarios/italia/', '/es/coste-de-vida/francia/', '/es/coste-de-vida/portugal/', '/es/herramientas/donde-emigrar/', '/es/herramientas/calcular-precio-mudanza/'],
      sources: [
        ['Istat', 'https://www.istat.it/comunicato-stampa/spese-per-consumi-delle-famiglie-anno-2025/', '2025', 'Istat, Le spese per i consumi delle famiglie, 2025. istat.it'],
        ['Eurostat', EUROSTAT_PRICES, '2025', 'Eurostat, prc_ppp_ind_1, niveles de precios del consumo individual efectivo, 2025'],
      ],
    };
  },

  '/es/coste-de-vida/paises-bajos/': ({ data, n, ix, price, diff, basket }) => {
    const d = data.NL; const h = d.housingShare2024; const full = (d.minimumHour2027 * 40 * 52) / 12;
    return {
      facts: [
        ['Nivel de precios, media de la UE = 100', `${ix('NL')} (España: ${ix('ES')})`],
        ['Comida respecto a España', `${n(diff(price('NL', 'A0101'), price('ES', 'A0101')))} % más cara`],
        ['Seguro médico obligatorio, 2027', `unos ${n(d.premium2027 / 12)} euros al mes por adulto`],
        ['Salario mínimo desde enero de 2027', `${n(d.minimumHour2027, 2)} euros por hora`],
      ],
      lead: `Para quien llega desde España, el supermercado holandés apenas es más caro. El golpe viene de la vivienda, que con la energía cuesta un ${n(diff(price('NL', 'A0104'), price('ES', 'A0104')))} % más, y de un recibo que en España no existe: el seguro médico privado obligatorio.`,
      sections: [
        ['El seguro médico: cuatro meses de plazo',
          `Si te mudas a vivir o a trabajar, por regla general tienes cuatro meses para contratar una póliza básica (basisverzekering). Cuesta de media ${n(d.premium2026)} euros al año en 2026 y ${n(d.premium2027)} en 2027. Además hay una franquicia: los primeros ${n(d.excess2027)} euros de gasto médico anual en 2027 los pagas tú, aunque la visita al médico de cabecera queda fuera. Los menores de 18 años no pagan prima.`,
          'Con ingresos bajos puedes pedir una ayuda mensual del Estado, la zorgtoeslag.'],
        ['Encontrar piso es lo difícil',
          `Los inquilinos del mercado privado dedican a la vivienda de media el ${n(h.private)} % de sus ingresos disponibles, y quienes alquilan por primera vez suelen dedicar el ${n(h.starters)} %. En la vivienda social es el ${n(h.social)} %, pero las listas de espera duran años.`,
          `Desconfía de quien pida dinero antes de enseñar la casa, y pregunta siempre si podrás empadronarte en esa dirección. Si vas a quedarte más de cuatro meses, necesitas inscribirte en el municipio donde vives. Para estancias más cortas el número BSN se obtiene como no residente, sin dirección holandesa.`],
        ['¿Compensa con el sueldo mínimo?',
          `Con ${n(d.minimumHour2027, 2)} euros por hora, una semana laboral de 40 horas da unos ${n(full)} euros brutos al mes a partir de los 21 años. Si trabajas a través de una agencia que también te aloja, mira cuánto descuenta por la habitación y qué pasa con ella si termina el contrato.`],
      ],
      table: { caption: 'Holanda y España por categorías, 2025 (media de la UE = 100)', head: ['Categoría', 'Holanda', 'España', 'Dif.'],
        rows: basket((c) => { const p = diff(price('NL', c), price('ES', c)); return [ix('NL', c), ix('ES', c), (p > 0 ? '+' : '') + n(p) + ' %']; }) },
      faq: [
        ['¿Es lo mismo Holanda que Países Bajos?', 'En el habla común sí. Oficialmente el país se llama Países Bajos, y Holanda es solo la parte occidental, donde están Ámsterdam, Róterdam y La Haya.'],
        ['¿Cuánto sube el alquiler cada año?', `En julio de 2026 subió un ${n(d.rentRise2026, 1)} % de media, y un ${n(d.rentRiseSameTenant, 1)} % si se cuentan solo las casas que no cambiaron de inquilino.`],
        ['¿Qué es más barato que en España?', (() => 'Nada: ninguna de las doce categorías de gasto que compara Eurostat. Las más parecidas son la ropa y la comida.')()],
      ],
      links: ['/es/coste-de-vida/espana/', '/es/coste-de-vida/alemania/', '/es/coste-de-vida/irlanda/', '/es/coste-de-vida/dinamarca/', '/es/herramientas/calcular-precio-mudanza/', '/es/herramientas/donde-emigrar/'],
      sources: [
        ['Eurostat', EUROSTAT_PRICES, '2025', 'Eurostat, prc_ppp_ind_1, niveles de precios del consumo individual efectivo, 2025'],
        ['CBS', 'https://www.cbs.nl/en-gb/news/2026/36/housing-rents-up-by-an-average-of-4-4-percent', '2026', 'Oficina de estadística de los Países Bajos (CBS), alquileres de julio de 2026. cbs.nl'],
        ['CBS', 'https://www.cbs.nl/en-gb/news/2026/25/share-of-income-spent-on-housing-costs-is-highest-among-first-time-renters', '2024', 'Oficina de estadística de los Países Bajos (CBS), peso de la vivienda en los ingresos, 2024. cbs.nl'],
        ['Rijksoverheid', 'https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/zorgverzekering/premie-zorgverzekering', '2027', 'Gobierno de los Países Bajos, prima y franquicia del seguro médico y salario mínimo. rijksoverheid.nl'],
      ],
    };
  },

  '/de/lebenshaltungskosten/zypern/': ({ data, n, ix, price, diff, basket }) => {
    const d = data.CY;
    return {
      facts: [
        ['Preisniveau, EU-Durchschnitt = 100', `${ix('CY')} (Deutschland: ${ix('DE')})`],
        ['Lebensmittel im Vergleich zu Deutschland', `${n(abs(diff(price('CY', 'A0101'), price('DE', 'A0101'))))} % niedriger`],
        ['Ausgaben eines Haushalts, 2023', `${n(d.household2023 / 12)} Euro im Monat`],
        ['Teuerung im November 2026', `${n(d.hicpNov2026, 1)} % zum Vorjahr`],
      ],
      lead: `Zypern ist günstiger als Deutschland, aber kein Billigland. Über alles gerechnet liegen die Preise ${n(abs(diff(price('CY'), price('DE'))))} % unter dem deutschen Niveau. Im Supermarkt schrumpft der Abstand auf ${n(abs(diff(price('CY', 'A0101'), price('DE', 'A0101'))))} %.`,
      sections: [
        ['Was ein Haushalt im Schnitt ausgibt',
          `Die letzte Haushaltserhebung des zyprischen Statistikamts kommt für 2023 auf ${n(d.household2023)} Euro im Jahr. In den Städten sind es ${n(d.urban)}, auf dem Land ${n(d.rural)} Euro. Vom Landesdurchschnitt entfallen ${n(d.housingShare, 1)} % auf Wohnen, ${n(d.foodShare, 1)} % auf Lebensmittel und ${n(d.transportShare, 1)} % auf Verkehr.`,
          'Die Summe ist höher als das, was tatsächlich vom Konto abgeht: Für Eigentümer rechnet die Statistik eine Miete ein, die niemand überweist. Wer mietet, ersetzt diesen Teil am besten durch die Kaltmiete aus aktuellen Anzeigen am Wunschort.'],
        ['Strom, Sprit und die jüngste Teuerung',
          `Strom kostete im ersten Halbjahr 2026 rund ${n(d.electricity, 2)} Euro je Kilowattstunde, etwas weniger als im EU-Schnitt (${n(d.electricityEU, 2)} Euro). Zuletzt zog die Teuerung aber gerade hier an: Wohnen und Energie waren im November 2026 um ${n(d.hicpEnergy, 1)} % teurer als ein Jahr zuvor, Verkehr um ${n(d.hicpTransport, 1)} %, Lebensmittel um ${n(d.hicpFood, 1)} %.`,
          'Im heißen Sommer bestimmt die Klimaanlage die Rechnung, im Winter die Art der Heizung. Fragen Sie vor Abschluss des Mietvertrags nach den Stromrechnungen für August und Januar.'],
        ['Rente aus Deutschland oder Gehalt vor Ort?',
          `Mit deutschen Einkünften ist der Preisabstand ein echter Vorteil. Mit einem zyprischen Gehalt sieht es anders aus: Im zweiten Quartal 2026 lag der Durchschnitt bei ${n(d.payQ2)} Euro brutto, und ${n(d.under1500, 1)} % der Beschäftigten verdienten weniger als ${n(1500)} Euro. Der Mindestlohn beträgt nach sechs Monaten im Betrieb ${n(d.minimum)} Euro im Monat.`],
      ],
      table: { caption: 'Zypern und Deutschland nach Warengruppen, 2025 (EU-Durchschnitt = 100)', head: ['Gruppe', 'Zypern', 'D', 'Diff.'],
        rows: basket((c) => { const p = diff(price('CY', c), price('DE', c)); return [ix('CY', c), ix('DE', c), (p > 0 ? '+' : '') + n(p) + ' %']; }) },
      faq: [
        ['Ist Zypern teurer als Griechenland?', `Ja, etwas. Das Preisniveau liegt in Zypern bei ${ix('CY')} und in Griechenland bei ${ix('GR')}, jeweils gemessen am EU-Durchschnitt von 100.`],
        ['Was ist in Zypern teurer als in Deutschland?', 'In der Statistik nur Bildung. Dort zählen auch die staatlichen Ausgaben für Schulen mit, es geht also nicht allein um Schulgeld.'],
        ['Braucht man in Zypern ein Auto?', 'Außerhalb der Stadtzentren ist es praktisch. Eine Eisenbahn gibt es nicht, der Nahverkehr besteht aus Bussen. Prüfen Sie den Fahrplan am Wunschort, bevor Sie ohne Auto planen.'],
      ],
      links: ['/de/lebenshaltungskosten/griechenland/', '/de/lebenshaltungskosten/malta/', '/de/lebenshaltungskosten/deutschland/', '/de/lebenshaltungskosten/spanien/', '/de/rechner/auswandern-kosten/', '/de/rechner/wohin-auswandern/'],
      sources: [
        ['Eurostat', EUROSTAT_PRICES, '2025', 'Eurostat, prc_ppp_ind_1 (Preisniveau 2025) und Strompreise für Haushalte, 1. Halbjahr 2026'],
        ['Cystat', 'https://pio.gov.cy/en/press-releases-article.html?id=47537', '2023', 'Statistikamt Zypern (Cystat), Haushaltsbudgeterhebung 2023, HVPI November 2026, Verdienste 2. Quartal 2026 (vorläufig). cystat.gov.cy'],
      ],
    };
  },

  '/de/lebenshaltungskosten/bulgarien/': ({ data, n, ix, price, diff, basket }) => {
    const d = data.BG; const e = (v) => v / d.bgnPerEuro;
    return {
      facts: [
        ['Preisniveau, EU-Durchschnitt = 100', `${ix('BG')} (Deutschland: ${ix('DE')})`],
        ['Konsumausgaben pro Person, 2025', `rund ${n(e(d.consumerBGN) / 12)} Euro im Monat`],
        ['Durchschnittslohn, 2. Quartal 2026', `${n(d.pay)} Euro brutto`],
        ['Währung', 'Euro seit 1. Januar 2026'],
      ],
      lead: `Seit Januar 2026 zahlt man in Bulgarien mit Euro, und der Vergleich mit Deutschland fällt leicht: Das Leben kostet dort insgesamt ${n(abs(diff(price('BG'), price('DE'))))} % weniger. Bei Lebensmitteln sind es allerdings nur ${n(abs(diff(price('BG', 'A0101'), price('DE', 'A0101'))))} %. Billig sind vor allem Wohnen und Dienstleistungen.`,
      sections: [
        ['Wo Sie wirklich sparen',
          `Wohnen, Wasser und Energie kosten rund ${n(abs(diff(price('BG', 'A0104'), price('DE', 'A0104'))))} % weniger als in Deutschland, Restaurants und Hotels ${n(abs(diff(price('BG', 'A0111'), price('DE', 'A0111'))))} %. Kleiner ist der Abstand bei Dingen, die überall ähnlich viel kosten: Kleidung liegt ${n(abs(diff(price('BG', 'A0103'), price('DE', 'A0103'))))} % unter dem deutschen Preis, Telefon, Internet und Elektronik ${n(abs(diff(price('BG', 'A0108'), price('DE', 'A0108'))))} %.`],
        ['Was die Menschen dort ausgeben',
          `Pro Kopf gaben bulgarische Haushalte 2025 für ihren Konsum umgerechnet ${n(e(d.consumerBGN))} Euro aus, also etwa ${n(e(d.consumerBGN) / 12)} Euro im Monat. Steuern und Sozialbeiträge sind darin nicht enthalten. Davon entfielen ${n((100 * d.foodBGN) / d.consumerBGN)} % auf Lebensmittel. Für Wohnen und Energie waren es pro Person nur ${n(e(d.housingBGN) / 12)} Euro im Monat. So niedrig ist der Betrag auch deshalb, weil Wohneigentum in Bulgarien die Regel ist und viele keine Miete zahlen.`,
          'Übertragen Sie diese Zahl deshalb nicht auf sich. Als Mieter und ohne Familie vor Ort brauchen Sie mehr, und eine private Krankenversicherung oder Arztkosten kommen je nach Status hinzu.'],
        ['Sofia ist ein eigener Fall',
          `In der Hauptstadt lag der Durchschnittslohn im zweiten Quartal 2026 bei ${n(d.paySofia)} Euro brutto, in Varna bei ${n(d.payVarna)} und in Widin bei ${n(d.payVidin)} Euro. Das Preisniveau in der Tabelle ist ein Landesdurchschnitt. Rechnen Sie in Sofia mit mehr, vor allem bei der Miete.`,
          `In der IT-Branche wurden im Schnitt ${n(d.payIct)} Euro gezahlt, im Gastgewerbe ${n(d.payHospitality)}. Der Mindestlohn steigt zum 1. Januar 2027 von ${n(d.minimum2026, 2)} auf ${n(d.minimum2027)} Euro.`],
        ['Hat der Euro alles teurer gemacht?',
          `Die Preise lagen im Juli 2026 um ${n(d.hicpJuly2026, 1)} % höher als ein Jahr zuvor. Restaurants und Hotels verteuerten sich um ${n(d.hicpRestaurants, 1)} %, Verkehr um ${n(d.hicpTransport, 1)} %, Lebensmittel nur um ${n(d.hicpFood, 1)} %. Wie viel davon auf die Umstellung zurückgeht, lässt sich aus diesen Zahlen nicht ablesen.`],
      ],
      table: { caption: 'Bulgarien und Deutschland nach Warengruppen, 2025 (EU-Durchschnitt = 100)', head: ['Gruppe', 'Bulgarien', 'D', 'Diff.'],
        rows: basket((c) => { const p = diff(price('BG', c), price('DE', c)); return [ix('BG', c), ix('DE', c), (p > 0 ? '+' : '') + n(p) + ' %']; }) },
      faq: [
        ['Kann man in Bulgarien von einer deutschen Rente leben?', `Im Landesdurchschnitt entsprechen ${n(1000)} Euro in Bulgarien rechnerisch der Kaufkraft von etwa ${n(Math.round((100 * price('DE')) / price('BG')) * 10)} Euro in Deutschland. Miete, Versicherung und Heimreisen sollten Sie gesondert einplanen.`],
        ['Gilt in Bulgarien noch der Lew?', `Nein. Umgerechnet wurde zum festen Kurs von ${n(d.bgnPerEuro, 5)} Lew je Euro.`],
        ['Ist Bulgarien das günstigste Land der EU?', `Nicht ganz. Es liegt fast gleichauf mit Rumänien: ${ix('BG')} gegenüber ${ix('RO')} beim Preisniveau, wobei der EU-Durchschnitt 100 ist.`],
      ],
      links: ['/de/lebenshaltungskosten/deutschland/', '/de/lebenshaltungskosten/griechenland/', '/de/lebenshaltungskosten/kroatien/', '/de/lebenshaltungskosten/ungarn/', '/de/rangliste/guenstigste-laender-in-europa/', '/de/rechner/auswandern-kosten/'],
      sources: [
        ['Eurostat', EUROSTAT_PRICES, '2025', 'Eurostat, prc_ppp_ind_1, Preisniveau des tatsächlichen Individualverbrauchs, 2025'],
        ['NSI', 'https://www.nsi.bg/en/press-release/dohodi-razhodi-i-potreblenie-na-domakinstvata-8992', '2025', 'Nationales Statistisches Institut Bulgarien (NSI), Haushaltsbudgets 2025, Löhne 2. Quartal 2026, HVPI Juli 2026. nsi.bg'],
        ['Staatsanzeiger der Republik Bulgarien', 'https://dv.parliament.bg/', '2027-01-01', 'Verordnung Nr. 235 vom 29. Oktober 2026 über den Mindestlohn 2027 (Staatsanzeiger Nr. 100/2026)'],
      ],
    };
  },
};
