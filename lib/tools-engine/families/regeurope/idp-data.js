// Family regeurope: the GOV.UK table "Check if you need an international
// driving permit (IDP)", one row per country or territory as published
// (144 rows, page updated 29 January 2025, read through the GOV.UK Content API
// on 19 December 2026). Contains public sector information licensed under the
// Open Government Licence v3.0.
//
// Each row: [code, name as published, IDP type, rule, flags, note as published].
// The rule restates the note for a holder of a GB or NI photocard licence:
//   none          no IDP needed
//   upTo:<n>      no IDP needed for stays up to n days (6m: 6 months)
//   over:<n>      IDP needed for stays longer than n days
//   hire          IDP needed for car hire
//   hireOver:<n>  IDP needed for car hire, and for stays longer than n days
//   check         check with the state authority (United States)
//   visitor       show the UK licence or an IDP to the police for a visitor's licence
//   neededPlus    IDP needed, plus a local recognition permit
//   needed        no exemption in the note: the listed IDP type is needed
//   uncertain     official UK sources differ (IDP_UNCERTAIN below): no verdict is
//                 given; the type and note columns stay as published
// Flags: europe (EU, Switzerland, Norway, Iceland or Liechtenstein: the Europe
// paragraph of the page applies), iomNeeded (the note says an Isle of Man
// licence needs an IDP), crownOk (the note names Gibraltar, Guernsey and Jersey
// photocard licences with the UK ones, so the rule applies to them too: 21
// rows), iomOk (the note names Isle of Man photocard licences with the UK ones
// and says nothing else about them: 15 rows).

export const IDP_SNAPSHOT = { read: '2026-12-19', pageUpdated: '2025-01-29', rows: 144 };

export const IDP_ROWS = [
  ["albania", "Albania", "1968", "needed", "", ""],
  ["algeria", "Algeria", "1949", "needed", "", ""],
  ["andorra", "Andorra", "1949", "needed", "", ""],
  ["argentina", "Argentina", "1949", "needed", "", ""],
  ["armenia", "Armenia", "1968", "needed", "", ""],
  ["australia", "Australia", "1949", "needed", "", ""],
  ["austria", "Austria", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["azerbaijan", "Azerbaijan", "1968", "needed", "", ""],
  ["the-bahamas", "The Bahamas", "1968", "over:90", "", "IDP needed for stays longer than 90 days."],
  ["bahrain", "Bahrain", "1968", "hireOver:90", "", "IDP needed for car hire, and for stays longer than 90 days. You must get your permit certified by local authorities when you arrive."],
  ["bangladesh", "Bangladesh", "1949", "needed", "", ""],
  ["barbados", "Barbados", "1949", "needed", "", ""],
  ["belarus", "Belarus", "1968", "needed", "", ""],
  ["belgium", "Belgium", "1968", "upTo:6m", "europe crownOk iomOk", "You can use a UK, Gibraltar, Guernsey, Jersey, or Isle of Man photocard driving licence for up to 6 months without an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["benin", "Benin", "1968", "needed", "", ""],
  ["bosnia-and-herzegovina", "Bosnia and Herzegovina", "1968", "needed", "", ""],
  ["botswana", "Botswana", "1949", "hire", "", "IDP needed for car hire."],
  ["brazil", "Brazil", "1968", "needed", "", ""],
  ["bulgaria", "Bulgaria", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["burkina-faso", "Burkina Faso", "1949", "needed", "", ""],
  ["cambodia", "Cambodia", "1949", "needed", "", ""],
  ["canada", "Canada", "1949", "needed", "", ""],
  ["cape-verde", "Cape Verde", "1968", "needed", "", ""],
  ["central-african-republic", "Central African Republic", "1968", "needed", "", ""],
  ["chile", "Chile", "1949", "needed", "", ""],
  ["congo", "Congo", "1949", "needed", "", ""],
  ["cote-divoire-ivory-coast", "Cote d’Ivoire (Ivory Coast)", "1968", "needed", "", ""],
  ["croatia", "Croatia", "1968", "none", "europe", "You can use a UK photocard driving licence without an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you hold a driving licence from Gibraltar, Jersey, Guernsey or the Isle of Man, you may need an IDP. Check with the Croatian Embassy. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["cuba", "Cuba", "1968", "needed", "", ""],
  ["cyprus", "Cyprus", "1949", "upTo:30", "europe", "You can use a UK photocard driving licence for up to 30 days without an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you hold a driving licence from Gibraltar, Jersey, Guernsey or the Isle of Man, you may need an IDP for any length of visit. Check with the High Commission of Cyprus. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["czechia", "Czechia", "1968", "none", "europe crownOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you hold a paper driving licence, or a licence from the Isle of Man, you may need an IDP. Check with the Czechia Embassy."],
  ["democratic-republic-of-congo", "Democratic Republic of Congo", "1968", "needed", "", ""],
  ["denmark", "Denmark", "1968", "upTo:90", "europe crownOk iomOk", "You can use a UK, Gibraltar, Guernsey, Jersey, or Isle of Man photocard licence for periods up to 90 days without an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you may need an IDP, check with the Danish Embassy."],
  ["dominican-republic", "Dominican Republic", "1949", "over:90", "", "IDP needed for stays longer than 90 days."],
  ["ecuador", "Ecuador", "1949", "needed", "", ""],
  ["egypt", "Egypt", "1949", "needed", "", ""],
  ["estonia", "Estonia", "1968", "upTo:90", "europe iomNeeded crownOk", "You can use a UK, Gibraltar, Guernsey, or Jersey photocard driving licence for periods up to 90 days in any 180-day period without an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you hold a licence from the Isle of Man, you will need to get an IDP to drive in Estonia. If you hold a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["eswatini-previously-swaziland", "Eswatini (previously Swaziland)", "1949", "needed", "", "If you have a paper driving licence, you must take another form of photographic ID, such as your passport. You may need to show an IDP to your insurance company if you’re involved in an accident."],
  ["fiji", "Fiji", "1949", "needed", "", ""],
  ["finland", "Finland", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["france", "France", "1968", "none", "europe", "You do not need an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP."],
  ["french-polynesia", "French Polynesia", "1968", "needed", "", ""],
  ["georgia", "Georgia", "1968", "over:90", "", "IDP needed for stays longer than 90 days."],
  ["germany", "Germany", "1968", "upTo:6m", "europe iomNeeded crownOk", "You can use a UK, Gibraltar, Guernsey, or Jersey photocard licence to drive for periods up to 6 months without an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you hold a licence from the Isle of Man, you will need to get an IDP. If you hold a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["ghana", "Ghana", "1949", "needed", "", ""],
  ["greece", "Greece", "1968", "none", "europe", "You do not need an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP."],
  ["guam", "Guam", "1949", "over:30", "", "IDP needed for stays longer than 30 days. If you have a paper driving licence, you must take another form of photographic ID, such as your passport. You may need to show an IDP to your insurance company if you’re involved in an accident."],
  ["guatemala", "Guatemala", "1949", "needed", "", ""],
  ["guyana", "Guyana", "1968", "needed", "", ""],
  ["haiti", "Haiti", "1949", "over:90", "", "IDP needed for stays longer than 90 days."],
  ["hungary", "Hungary", "1968", "none", "europe iomNeeded crownOk", "You can use a UK, Gibraltar, Guernsey, or Jersey photocard licence without an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you hold a licence from the Isle of Man, you’ll need an IDP to drive in Hungary. If you hold a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["iceland", "Iceland", "1949", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP. Check with the Icelandic Embassy."],
  ["india", "India", "1949", "needed", "", ""],
  ["indonesia", "Indonesia", "1968", "needed", "", ""],
  ["iran", "Iran", "1968", "needed", "", ""],
  ["iraq", "Iraq", "1968", "needed", "", ""],
  ["ireland", "Ireland", "1949", "none", "europe", "You do not need an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP."],
  ["israel", "Israel", "1968", "needed", "", ""],
  ["italy", "Italy", "1968", "none", "europe iomNeeded crownOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you hold a licence from the Isle of Man, you will need to get an IDP to drive in Italy. If you hold a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["jamaica", "Jamaica", "1949", "needed", "", ""],
  ["japan", "Japan", "1949", "needed", "", ""],
  ["jordan", "Jordan", "1949", "needed", "", ""],
  ["kazakhstan", "Kazakhstan", "1968", "needed", "", ""],
  ["kenya", "Kenya", "1968", "over:90", "", "IDP needed for stays longer than 90 days."],
  ["kuwait", "Kuwait", "1968", "needed", "", ""],
  ["kyrgyzstan", "Kyrgyzstan", "1968", "needed", "", ""],
  ["laos", "Laos", "1949", "needed", "", ""],
  ["latvia", "Latvia", "1968", "none", "europe iomNeeded crownOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you hold a paper driving licence, or any licence from the Isle of Man, you need an IDP."],
  ["lebanon", "Lebanon", "1949", "needed", "", ""],
  ["lesotho", "Lesotho", "1949", "needed", "", ""],
  ["liberia", "Liberia", "1968", "needed", "", ""],
  ["libya", "Libya", "1949", "needed", "", ""],
  ["liechtenstein", "Liechtenstein", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check check if the car hire company says you need an IDP. If you have a paper driving licence, you need to update it to a photocard licence or get a 1968 IDP."],
  ["lithuania", "Lithuania", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you need to update it to a photocard licence or get a 1968 IDP."],
  ["luxembourg", "Luxembourg", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["macao-macau", "Macao (Macau)", "1949", "needed", "", ""],
  ["madagascar", "Madagascar", "1949", "needed", "", ""],
  ["malawi", "Malawi", "1949", "over:90", "", "IDP needed for stays longer than 90 days."],
  ["malaysia-sabah", "Malaysia (Sabah)", "1949", "needed", "", ""],
  ["mali", "Mali", "1949", "needed", "", ""],
  ["malta", "Malta", "1949", "none", "europe", "You can use a UK, Gibraltar, or Jersey photocard driving licence without an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you hold a licence from Guernsey or the Isle of Man, you may need an IDP. Check with the Maltese High Commission. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["mexico", "Mexico", "1926", "needed", "", ""],
  ["monaco", "Monaco", "1968", "needed", "", ""],
  ["mongolia", "Mongolia", "1968", "needed", "", ""],
  ["montenegro", "Montenegro", "1968", "needed", "", ""],
  ["morocco", "Morocco", "1968", "needed", "", ""],
  ["myanmar-previously-burma", "Myanmar (previously Burma)", "1968", "needed", "", ""],
  ["namibia", "Namibia", "1949", "hire", "", "IDP needed for car hire. If you have a paper driving licence, you must take another form of photographic ID, such as your passport. You may need to show an IDP to your insurance company if you’re involved in an accident."],
  ["nepal", "Nepal", "1968", "needed", "", ""],
  ["netherlands", "Netherlands", "1968", "none", "europe", "If you’re hiring a car, you should check if the car hire company says you need an IDP."],
  ["new-zealand", "New Zealand", "1949", "needed", "", ""],
  ["niger", "Niger", "1968", "needed", "", ""],
  ["nigeria", "Nigeria", "1968", "uncertain", "", ""],
  ["north-macedonia", "North Macedonia", "1968", "needed", "", ""],
  ["norway", "Norway", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP."],
  ["pakistan", "Pakistan", "1968", "needed", "", ""],
  ["papua-new-guinea", "Papua New Guinea", "1949", "over:30", "", "IDP needed for stays longer than 30 days."],
  ["paraguay", "Paraguay", "1949", "needed", "", ""],
  ["peru", "Peru", "1968", "needed", "", ""],
  ["philippines", "Philippines", "1968", "hireOver:90", "", "IDP needed for car hire, and for stays longer than 90 days."],
  ["poland", "Poland", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP."],
  ["portugal", "Portugal", "1968", "upTo:185", "europe crownOk iomOk", "You can use a UK, Gibraltar, Guernsey, Jersey, or Isle of Man photocard driving licence to drive for periods up to 185 days without an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["qatar", "Qatar", "1968", "needed", "", ""],
  ["republic-of-moldova", "Republic of Moldova", "1968", "needed", "", ""],
  ["romania", "Romania", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["russian-federation", "Russian Federation", "1968", "needed", "", ""],
  ["rwanda", "Rwanda", "1949", "needed", "", ""],
  ["san-marino", "San Marino", "1968", "needed", "", ""],
  ["saudi-arabia", "Saudi Arabia", "1968", "hire", "", "IDP needed for car hire."],
  ["senegal", "Senegal", "1968", "needed", "", ""],
  ["serbia", "Serbia", "1968", "needed", "", ""],
  ["seychelles", "Seychelles", "1968", "needed", "", ""],
  ["sierra-leone", "Sierra Leone", "1949", "needed", "", ""],
  ["singapore", "Singapore", "1949", "hireOver:30", "", "IDP needed for car hire, and for stays longer than 30 days."],
  ["slovakia", "Slovakia", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["slovenia", "Slovenia", "1968", "none", "europe crownOk iomOk", "You do not need an IDP if you hold a UK, Gibraltar, Guernsey, Jersey or Isle of Man photocard licence. If you’re hiring a car, you should check if the car hire company says you need an IDP. If you have a paper driving licence, you’ll need to update it to a photocard licence or get an IDP."],
  ["somalia", "Somalia", "1926", "needed", "", ""],
  ["south-africa", "South Africa", "1968", "needed", "", "If you have a paper driving licence, you must take another form of photographic ID, such as your passport. You may need to show an IDP to your insurance company if you’re involved in an accident."],
  ["south-korea", "South Korea", "1949", "needed", "", ""],
  ["spain", "Spain (including Balearic and Canary Isles)", "1949", "none", "europe", "You do not need an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP."],
  ["sri-lanka", "Sri Lanka", "1949", "neededPlus", "", "As well as the IDP, you must get a Sri Lankan recognition permit from the Automobile Association of Ceylon (AAC) in Colombo."],
  ["st-lucia", "St. Lucia", "1949", "visitor", "", "Show your UK driving licence or IDP to the police to get a visitor’s licence."],
  ["st-vincent", "St. Vincent", "1949", "visitor", "", "Show your UK driving licence or IDP to the police to get a visitor’s licence."],
  ["sweden", "Sweden", "1968", "none", "europe", "You do not need an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP."],
  ["switzerland", "Switzerland", "1968", "none", "europe", "You do not need an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP."],
  ["syria", "Syria", "1949", "needed", "", ""],
  ["tajikistan", "Tajikistan", "1968", "needed", "", ""],
  ["taiwan", "Taiwan", "1949", "over:30", "", "IDP needed for stays longer than 30 days."],
  ["thailand", "Thailand", "1968", "needed", "", ""],
  ["togo", "Togo", "1949", "needed", "", ""],
  ["trinidad-tobago", "Trinidad & Tobago", "1949", "over:90", "", "IDP needed for stays longer than 90 days."],
  ["tunisia", "Tunisia", "1968", "needed", "", ""],
  ["turkey", "Turkey", "1968", "needed", "", ""],
  ["turkmenistan", "Turkmenistan", "1968", "needed", "", ""],
  ["uganda", "Uganda", "1949", "over:90", "", "IDP needed for stays longer than 90 days."],
  ["ukraine", "Ukraine", "1968", "needed", "", ""],
  ["united-arab-emirates", "United Arab Emirates", "1968", "needed", "", ""],
  ["united-states", "United States", "1949", "check", "", "You should check if the individual state authority says you need an IDP. If you’re hiring a car, you should check if the car hire company says you need an IDP. You may need both your driving licence and an IDP to hire a car in the US. If you have a paper UK driving licence, you must take another form of photographic ID, such as your passport. You may need to show an IDP to your insurance company if you’re involved in an accident."],
  ["uruguay", "Uruguay", "1968", "needed", "", ""],
  ["uzbekistan", "Uzbekistan", "1968", "needed", "", ""],
  ["vatican-city", "Vatican City", "1949", "needed", "", ""],
  ["venezuela", "Venezuela", "1949", "needed", "", ""],
  ["vietnam", "Vietnam", "1968", "needed", "", ""],
  ["zimbabwe", "Zimbabwe", "1968", "needed", "", ""],
];

// Countries whose row says one thing while another official UK source says
// another. The checker gives no verdict for them with a UK licence (photocard
// or paper): it quotes each source, names the convention each implies and
// sends the reader to the national authority. Both pages read through the
// GOV.UK Content API on 28 December 2026.
//
// Nigeria. The table (page updated 29 January 2025) lists Nigeria with a 1968
// permit and no note, so a permit for any stay. The FCDO travel advice
// (Safety and security, updated 17 December 2026) says a UK licence is enough
// for up to 3 months, a 1968 permit is needed beyond that and a Nigerian
// licence beyond a year. Both imply the 1968 convention; they differ on
// whether a short stay needs a permit and on stays over a year.
export const IDP_UNCERTAIN = {
  nigeria: {
    read: '28 December 2026',
    sources: [
      {
        name: 'GOV.UK, Driving abroad: check if you need an international driving permit (table, page updated 29 January 2025)',
        url: 'https://www.gov.uk/driving-abroad/international-driving-permit',
        says: 'lists Nigeria with the permit type "1968" and no note: no exemption for a short stay, so a 1968 permit whatever the length of stay',
        convention: '1968',
      },
      {
        name: 'FCDO travel advice, Nigeria: Safety and security (updated 17 December 2026)',
        url: 'https://www.gov.uk/foreign-travel-advice/nigeria/safety-and-security',
        says: '"You can drive in Nigeria with a UK driving licence for up to 3 months." and "If you stay longer than 3 months, you will need a 1968 international driving permit (IDP). For stays of more than a year, you will need a Nigerian driver’s licence."',
        convention: '1968',
      },
    ],
    confirm: 'The Federal Road Safety Corps (FRSC, frsc.gov.ng), Nigeria’s road safety and driver licensing authority, and the Nigerian High Commission or embassy in the country where you live.',
  },
};
