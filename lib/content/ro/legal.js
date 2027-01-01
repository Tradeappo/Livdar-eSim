// Confidentialitate si cookie-uri, piata romaneasca.
//
// Textele juridice descriu aceeasi realitate pe fiecare piata. Spre deosebire
// de paginile editoriale, ele au voie sa coincida ca fond. Formularea insa este
// scrisa pentru cititorul roman, cu termenii folositi aici.

export const legal = {
  privacy: {
    angle: 'Ce colectează site-ul azi, și este mai puțin decât de obicei',
    h1: 'Politica de confidențialitate',
    title: 'Politica de confidențialitate | Livdar',
    metaDescription:
      'Ce colectează Livdar, de ce, cât timp păstrează și ce drepturi ai. Scrisă după ce face efectiv site-ul, nu după un șablon.',
    sectionOrder: ['intro', 'operator', 'date', 'analiza', 'lista', 'viitor', 'destinatari', 'durata', 'drepturi', 'modificari', 'faq'],
    intro: [
      'Livdar este un Urban Life OS aflat într-o fază incipientă, pentru tururi pe jos, informații despre orașe, călătorii și relocare. Nu are magazin: nu se vinde nimic, nu se preiau rezervări, nu se încasează plăți și nu ajung date ale clienților la furnizori de servicii de călătorie, deci politica aceasta descrie mult mai puțină prelucrare decât un magazin comparabil.',
      'Preferăm o politică scurtă și adevărată acum, pe care o extindem când se schimbă site-ul, decât una lungă care descrie lucruri pe care nu le facem.',
    ],
    sections: {
      operator: {
        heading: 'Cine răspunde',
        body: [
          'Operatorul pentru puținele date descrise mai jos este Livdar MVP. Ținem să fim exacți în privința a ce înseamnă asta: Livdar MVP este un proiect aflat într-o fază incipientă, nu o societate înregistrată. Nu există un număr de înmatriculare de citat, nu există cod fiscal și nu există sediu social, pentru că niciunul nu există încă.',
          'O spunem direct, în loc să completăm câmpurile acelea cu ceva care sună credibil. O politică ce sugerează o persoană juridică acolo unde nu există una induce în eroare exact omul pe care ar trebui să îl protejeze.',
          'Pentru orice întrebare despre politica aceasta sau despre datele tale, scrie la hello@livdar.com. Adresa este citită de oamenii care duc proiectul.',
          'Când Livdar va fi înregistrată ca societate, secțiunea aceasta va numi firma, înregistrarea și sediul, și va fi actualizată înainte să se vândă ceva pe site.',
        ],
      },
      date: {
        heading: 'Ce colectăm',
        body: [
          'Un cookie numit livdar_consent, care păstrează doar alegerea ta privind statisticile și marketingul. Nu conține niciun identificator, se scrie doar după ce răspunzi la banner și durează 180 de zile. Este necesar ca site-ul să îți respecte alegerea, deci nu are nevoie el însuși de consimțământ.',
          'Un cookie numit livdar_media, care păstrează doar alegerea ta privind videoclipurile de pe alte platforme în aplicația Livdar. Nu conține niciun identificator, se scrie doar după ce alegi și durează 180 de zile. Fără el, întrebarea ar reapărea la fiecare vizită.',
          'Date de măsurare prin Google Analytics 4, colectate doar dacă permiți cookie-urile de statistică. Fără acest acord eticheta Google nu se încarcă deloc și nu se trimit date de măsurare către Google, așa cum este descris mai jos la Analiza și Consent Mode. Cu acord, includ paginile vizitate, o localizare aproximativă dedusă din adresa IP, tipul de dispozitiv și de browser, limba paginii și acțiunile de pe ea, cum ar fi o căutare de destinație.',
          'Jurnalele de server păstrate de furnizorul de găzduire pentru securitate și disponibilitate, care conțin adrese IP.',
          'Date de înregistrare a sesiunii și hărți de căldură prin Microsoft Clarity, numai dacă permiți cookie-urile de statistică: cum dai clic, derulezi și te miști pe o pagină.',
          'Dacă permiți cookie-urile de marketing, cookie-uri setate de scriptul de afiliere Travelpayouts pentru a atribui rezervările făcute prin linkuri de partener.',
          'Contul tău, doar dacă îți creezi unul: numele, adresa de email, un hash ireversibil al parolei (niciodată parola însăși), momentul înscrierii și locurile și planurile de călătorie pe care le salvezi cât ești autentificat. Planurile de călătorie salvate în acest browser înainte de autentificare sunt adăugate în contul tău când te autentifici. Cookie-ul livdar_session te menține autentificat 30 de zile; noi păstrăm doar un hash al lui. Trimitem emailuri doar despre cont: confirmarea adresei, resetarea sau schimbarea parolei, ștergerea contului.',
          'Protecția împotriva abuzurilor: când cineva se înscrie, se autentifică sau cere o parolă nouă, numărăm încercările sub un hash făcut din adresa de email, adresa IP sau amândouă ori, când îți confirmi parola în cont, din numărul contului.',
          'Un loc pe care îl propui: dacă folosești câmpul de sugestii din aplicație, textul scris și ora ne sunt trimise prin serviciul de formulare Formspree.',
          'Ce cauți sau întrebi în aplicație: cuvintele tale și orașul ales ajung la serverul nostru, ca să îți poată răspunde; nu le păstrăm în contul tău.',
          'Poziția ta, doar dacă apeși un buton de localizare din aplicație și ai permis acest lucru în browser. Este folosită pe dispozitivul tău, pentru a centra harta, a ordona după distanță sau a calcula un traseu; noi nu o primim și nu o păstrăm. Când o hartă se mută acolo, furnizorul ei, OpenStreetMap sau OpenFreeMap, livrează acea porțiune de hartă și află astfel aproximativ ce zonă privești.',
          'Vizualizările și viteza paginilor prin Cloudflare Web Analytics, doar pentru vizitatorii din afara Spațiului Economic European, a Regatului Unit și a Elveției: pagina deschisă, pagina de pe care vii, timpii de încărcare și tipul de browser și de dispozitiv, fără cookie-uri și fără să stocăm ceva în browserul tău.',
          'Asta este toată lista de azi. Nu avem newsletter, nu rulăm pixeli de publicitate și nu vindem date către brokeri.',
        ],
      },
      analiza: {
        heading: 'Analiza și Consent Mode',
        body: [
          'Analiza rulează prin Google Tag Manager, container GTM-WKGXHXWC, care încarcă Google Analytics 4 pe proprietatea G-DY02HH34DT. Contul Google din spatele lor aparține Livdar și nu este partajat cu niciun alt proiect.',
          'Google Tag Manager, și prin el Google Analytics, se încarcă doar după ce permiți cookie-urile de statistică, în banner sau la o vizită anterioară. Înainte să răspunzi la banner, după ce refuzi sau dacă permiți doar marketingul, managerul de etichete nu este cerut deloc: nu ajung la Google date de măsurare, nici cu, nici fără cookie-uri. Înainte de acordul tău nu se setează niciun cookie de analiză sau de publicitate. Google Consent Mode v2 este implementat ca a doua protecție: stocarea pentru analiză, stocarea publicitară, datele publicitare și personalizarea publicitară sunt pe refuzat înainte să ruleze orice altceva, ca nimic să nu poată porni înaintea alegerii tale.',
          'Dacă accepți statisticile, managerul de etichete se încarcă, stocarea pentru analiză este permisă și Google Analytics își setează propriile cookie-uri pentru a recunoaște o sesiune a unui browser care revine. Dacă refuzi, nu se încarcă niciunul dintre ele și nu se scrie niciun cookie de analiză. Dacă îți retragi mai târziu acordul pentru statistică, efectul apare la următoarea încărcare a unei pagini: managerul de etichete nu mai este cerut și cookie-urile Google Analytics de pe acest site sunt șterse. Paginile deja deschise continuă măsurarea până le reîncarci sau le închizi.',
          'Microsoft Clarity este activ. Scriptul se încarcă doar după ce permiți cookie-urile de statistică, în banner sau la o vizită anterioară; fără acest acord nu se cere niciun script Clarity. Clarity înregistrează cum folosesc vizitatorii o pagină, de exemplu clicuri, derulare și mișcări ale mouse-ului, pentru înregistrări de sesiune și hărți de căldură, și își setează propriile cookie-uri pentru a grupa o vizită. Dacă îți retragi acordul pentru statistică, Clarity nu se mai încarcă începând cu următoarea încărcare a unei pagini, iar cookie-urile sale de pe acest site sunt șterse.',
          'Microsoft salvează cookie-uri și pe domeniile proprii, precum clarity.ms și bing.com; acelea pot fi șterse doar din browser.',
          'Temeiul legal pentru analiză este consimțământul tău, conform articolului 6 alineatul 1 litera a din Regulamentul general privind protecția datelor. Îl poți retrage oricând din linkul "Alegerea ta despre cookie-uri" din josul fiecărei pagini a acestui site, care deschide din nou bannerul cu setările tale actuale, sau din „Privacy settings” în aplicația Livdar.',
        ],
      },
      lista: {
        heading: 'Fără notificări și fără listă de așteptare',
        body: [
          'Livdar nu mai are un serviciu de anunțare și nici o listă de așteptare. Oferta eSIM a fost retrasă, așa că site-ul nu se oferă să te anunțe când apar planuri pentru o destinație și nu mai colectează înscrieri noi.',
          'Vizualizarea retrasă a planurilor are un buton care notează destinația. Nu are câmp de email, nu colectează nicio adresă de email și nicio altă dată de contact, iar nimeni nu te va contacta. Clicul este transmis către analiză doar dacă ai permis cookie-urile de statistică, după regulile descrise mai sus; fără acest acord nu se trimite către Google nimic despre clic.',
          'O versiune anterioară a vizualizării planurilor avea un câmp de email. Adresa introdusă acolo nu a fost niciodată stocată sau trimisă nicăieri.',
        ],
      },
      viitor: {
        heading: 'Fără magazin, plăți sau furnizor',
        body: [
          'Livdar nu vinde nimic. Oferta eSIM a fost retrasă, nu este conectat niciun furnizor de eSIM și nu se transmit date ale clienților către niciun furnizor.',
          'Nu se încasează plăți și nu este conectat niciun procesator de plăți, deci site-ul nu prelucrează date de card sau de plată.',
          'Vechiul checkout rămâne dezactivat în cod, iar build-ul pică dacă cineva încearcă să îl pornească fără furnizor conectat. Dacă se va adăuga vreodată o funcție plătită, politica va fi actualizată înainte de lansarea ei și va numi orice furnizor sau procesator de plăți implicat.',
        ],
      },
      destinatari: {
        heading: 'Cine mai vede datele',
        body: [
          'Google, ca furnizor de Analytics și Tag Manager, doar pentru datele descrise mai sus și doar cu acordul tău pentru statistică.',
          'Furnizorii care livrează părți din pagină, indiferent ce alegi în banner: Unsplash pentru fotografii și jsDelivr pentru un script, fiecare pe paginile care îl folosesc. În aplicație se adaugă OpenStreetMap și OpenFreeMap pentru hărți, iar pentru imagini Pexels, Wikimedia Commons, Zürich Tourism, Panoramax pentru fotografii de pe stradă și organizatorii, orașele și calendarele de evenimente ale căror imagini sunt afișate. Browserul tău cere aceste fișiere direct, așa că furnizorul primește adresa ta IP și informații despre browser, ca la orice cerere web.',
          'Cloudflare, furnizorul nostru de găzduire, care servește paginile, păstrează jurnale de server și măsoară vizualizările și viteza paginilor așa cum am descris mai sus.',
          'Neon, care găzduiește baza de date cu conturile.',
          'Resend, care livrează emailurile despre contul tău și primește pentru asta adresa ta de email și textul emailului.',
          'Formspree, doar dacă propui un loc în aplicație: primește textul trimis și adresa ta IP.',
          'Microsoft, ca furnizor de Clarity, doar dacă permiți cookie-urile de statistică.',
          'Travelpayouts, un partener de afiliere pentru călătorii, doar dacă permiți cookie-urile de marketing: atunci scriptul său se încarcă și poate seta cookie-uri pentru a atribui rezervările făcute prin linkuri de partener. Fără acordul tău pentru marketing nu se încarcă.',
          'YouTube (Google), Vimeo, Dailymotion, TikTok, Facebook, X și Pinterest, doar dacă permiți videoclipurile de pe alte platforme în aplicația Livdar și doar platforma al cărei videoclip sau imagine de previzualizare este afișată: primește adresa ta IP și informații despre browser și poate seta cookie-uri proprii.',
          'Nimeni altcineva. Nu există rețele de publicitate și nu există instrumente terțe de chat active pe acest site.',
          'Google poate prelucra date în afara Spațiului Economic European.',
        ],
      },
      durata: {
        heading: 'Cât timp păstrăm',
        body: [
          'Cele două cookie-uri cu alegerile tale: 180 de zile sau până le ștergi tu.',
          'Contul tău și ce ai salvat în el: până îl ștergi, lucru pe care îl poți face singur din pagina de profil. Autentificările expiră după 30 de zile.',
          'Încercările numărate la autentificare, înscriere și parolă: contează cel mult o oră. Înregistrările mai vechi de o zi se șterg din când în când, atunci când se numără încercări noi.',
          'Datele de analiză din Google Analytics: pe perioada setată în contul nostru Google Analytics.',
          'Jurnalele de server: pe perioada stabilită de furnizorul de găzduire.',
        ],
      },
      drepturi: {
        heading: 'Drepturile tale',
        body: [
          'Conform Regulamentului general privind protecția datelor ai dreptul de acces, de rectificare, de ștergere, de restricționare a prelucrării, de opoziție și de portabilitate. Acolo unde prelucrarea se bazează pe consimțământ, îl poți retrage oricând, fără să afectezi legalitatea prelucrării de dinainte.',
          'Dacă ai cont, scrie-ne de pe adresa lui de email; îl poți șterge singur din pagina de profil. Dacă nu ai, de obicei nu te putem identifica din datele pe care le deținem. Este intenționat, nu o scuză. Dacă îți exerciți un drept, este posibil să îți cerem informații care ne permit să găsim înregistrările relevante, iar dacă sincer nu te putem identifica, o vom spune în loc să ghicim.',
          'Scrie la hello@livdar.com. Dacă nu ești mulțumit de răspuns, Regulamentul general privind protecția datelor îți permite să depui plângere la autoritatea de protecție a datelor din țara în care locuiești, în care lucrezi sau în care consideri că s-a produs problema.',
        ],
      },
      modificari: {
        heading: 'Modificări ale politicii',
        body: [
          'Politica se schimbă când se schimbă site-ul, de exemplu dacă se adaugă un nou instrument de măsurare sau de parteneriat ori dacă se adaugă vreodată o funcție plătită. Fiecare dintre ele este o schimbare reală a ce se întâmplă cu datele tale și fiecare va fi reflectată aici înainte să intre în funcțiune, nu după.',
        ],
      },
    },
    faq: [
      {
        q: 'Colectați ceva înainte să răspund la banner?',
        a: 'Nu se setează niciun cookie de analiză sau de publicitate și nu se încarcă nici Google Tag Manager, nici Microsoft Clarity, deci nu li se trimite nimic. Fonturile sunt servite de pe acest site, nu de la Google. Nici videoclipurile de pe alte platforme nu se încarcă. Jurnalul de server al furnizorului de găzduire înregistrează cererea în sine, ca la orice site, iar furnizorii care livrează părți din pagină sunt contactați. Pentru vizitatorii din afara Spațiului Economic European, a Regatului Unit și a Elveției, Cloudflare Web Analytics măsoară și vizualizările și viteza paginilor, fără cookie-uri.',
      },
      {
        q: 'Pot folosi site-ul dacă refuz tot?',
        a: 'Da, complet. Refuzul înseamnă doar că nu se încarcă scripturile de analiză și de marketing și nici videoclipurile de pe alte platforme; în locul unui astfel de videoclip vezi o imagine și îl poți permite și mai târziu. Toate paginile, căutarea de destinații și schimbarea limbii funcționează identic.',
      },
      {
        q: 'Cum îmi retrag consimțământul?',
        a: 'Din linkul "Alegerea ta despre cookie-uri" din josul oricărei pagini a acestui site. Deschide bannerul cu setările tale actuale: dezactivează statistica și marketingul și salvează. Cookie-urile de statistică de pe acest site sunt apoi șterse. Acordul pentru videoclipurile de pe alte platforme nu se încheie astfel: îl schimbi din „Privacy settings” în aplicația Livdar, unde poți schimba oricând orice alegere, sau ștergi cookie-ul livdar_media. Dacă îl retragi în aplicație, playerele se închid imediat.',
      },
      {
        q: 'Vindeți datele mele?',
        a: 'Nu. Nu vindem datele tale, iar pe acest site nu există rețele de publicitate sau brokeri de date. Dacă permiți cookie-urile de marketing, se încarcă un script de afiliere Travelpayouts pentru a atribui rezervările făcute prin linkuri de partener; fără acordul pentru marketing nu se încarcă.',
      },
    ],
  },

  cookies: {
    angle: 'Ce cookie-uri sunt necesare și care se setează doar dacă le permiți',
    h1: 'Politica de cookie-uri',
    title: 'Politica de cookie-uri | Livdar',
    metaDescription:
      'Fiecare cookie pe care îl poate seta site-ul, ce face și cât durează. Trei sunt necesare, restul există doar dacă le permiți.',
    sectionOrder: ['intro', 'necesare', 'statistica', 'marketing', 'videoclipuri', 'control', 'faq'],
    intro: [
      'Pagina aceasta enumeră cookie-urile pe care site-ul le poate seta cu adevărat. Este scurtă: nu există publicitate, contul este opțional, iar videoclipurile de pe alte platforme se încarcă doar dacă le permiți.',
      'Cookie-urile sunt grupate exact cum le grupează bannerul, deci ce alegi acolo corespunde unu la unu cu ce este descris aici.',
      'Pentru videoclipurile de pe alte platforme, aplicația Livdar întreabă separat.',
    ],
    sections: {
      necesare: {
        heading: 'Necesare',
        body: [
          'livdar_consent. Păstrează răspunsul tău la banner, ca site-ul să îl respecte și să nu mai întrebe. Conține două valori de tip adevărat sau fals, una pentru statistică și una pentru marketing, plus un număr de versiune și o dată. Nu conține niciun identificator și nimic care să te descrie. Durează 180 de zile și este pus de Livdar, nu de un terț.',
          'livdar_media. Păstrează răspunsul tău despre videoclipurile de pe alte platforme în aplicația Livdar, adică pe pagina principală, în turul pe jos și pe paginile din jurul lor. Conține o valoare de tip adevărat sau fals, plus un număr de versiune și o dată. Nu conține niciun identificator și nimic care să te descrie. Durează 180 de zile și este pus de Livdar. Dacă alegi „Only this visit” (doar această vizită), nu se setează niciun cookie: răspunsul rămâne în spațiul de stocare al filei până o închizi.',
          'livdar_session. Doar dacă îți creezi un cont sau te autentifici. Te menține autentificat, conține un identificator aleatoriu, nu poate fi citit de scripturile din pagină și durează 30 de zile. Se șterge când te deconectezi.',
          'Acestea sunt singurele cookie-uri pe care Livdar le setează fără să îți ceară înainte acordul: două păstrează o alegere făcută de tine, al treilea apare doar când te autentifici. Fără ele, întrebările ar reapărea pe fiecare pagină și nu ai putea rămâne autentificat.',
          'Aplicația păstrează și câteva lucruri în spațiul de stocare al browserului tău, nu în cookie-uri: de exemplu moneda, ultimul oraș, setarea de sunet, sumele introduse în planificatorul de buget, interesele tale, dacă le alegi, și ce salvezi, urmărești sau schițezi fără cont. Rămân pe dispozitivul tău până ștergi datele site-ului din browser, unele doar până închizi fila. Noi nu colectăm aceste date; aplicația ne trimite doar ce îi trebuie pentru o cerere, cum ar fi orașul sau opririle unui plan pe care îl deschizi. Locurile pe care le salvezi cât ești autentificat se păstrează și în contul tău; cele salvate înainte pe acest dispozitiv se adaugă la prima autentificare.',
        ],
      },
      statistica: {
        heading: 'Statistica, doar dacă le accepți',
        body: [
          'Google Analytics 4, încărcat prin Tag Manager, setează cookie-uri din familia _ga. Ele deosebesc o vizită de alta și un browser care revine de unul nou, ca să știm câți oameni citesc o pagină, nu de câte ori a fost încărcată.',
          'Se setează doar după ce accepți statisticile. Dacă refuzi, Consent Mode ține stocarea pentru analiză pe refuzat și nu se scrie nimic.',
          'Microsoft Clarity face parte tot din grupa aceasta. Se încarcă doar după ce accepți statisticile și atunci își setează propriile cookie-uri pentru a recunoaște o vizită, pentru înregistrări de sesiune și hărți de căldură. Dacă refuzi, nu se încarcă; dacă îți retragi acordul mai târziu, nu se mai încarcă începând cu următoarea încărcare a unei pagini, iar cookie-urile sale de pe acest site sunt șterse.',
          'Odată cu Clarity, Microsoft salvează cookie-uri și pe domeniile proprii, precum clarity.ms și bing.com. Pe acelea nu le putem șterge noi; le poți șterge din browser.',
        ],
      },
      marketing: {
        heading: 'Marketing',
        body: [
          'Travelpayouts, un partener de afiliere pentru călătorii. Dacă permiți cookie-urile de marketing, scriptul său se încarcă și poate seta cookie-uri pentru a atribui rezervările făcute prin linkuri de partener. Fără acordul tău pentru marketing nu se încarcă.',
          'Pe acest site nu există rețele de publicitate. Dacă se va adăuga vreodată un alt instrument de marketing, pagina se schimbă înainte de lansarea lui.',
        ],
      },
      videoclipuri: {
        heading: 'Videoclipuri de pe alte platforme, doar dacă le permiți',
        body: [
          'Unele videoclipuri din aplicația Livdar vin de pe YouTube, Vimeo, Dailymotion, TikTok, Facebook, X sau Pinterest. Până nu le permiți, nu se încarcă nimic de pe aceste platforme: vezi o imagine și un buton Play. După ce le permiți, platforma primește adresa ta IP și poate seta cookie-uri proprii, după propria politică. Dacă îți retragi acordul, playerele se închid și revine imaginea; cookie-urile deja salvate de o platformă pot fi șterse doar din browser.',
        ],
      },
      control: {
        heading: 'Cum le controlezi',
        body: [
          'Din banner. Acceptă tot, Refuză, sau Preferințe dacă vrei să alegi separat statistica și marketingul.',
          'Ca să te răzgândești mai târziu, folosește linkul "Alegerea ta despre cookie-uri" din josul oricărei pagini a acestui site: deschide din nou bannerul cu setările tale actuale. Ștergerea cookie-ului livdar_consent din setările browserului are același efect.',
          'În aplicația Livdar poți schimba oricând toate alegerile din „Privacy settings”, inclusiv cea despre videoclipuri. Refuză din bannerul acestei pagini oprește și videoclipurile; Acceptă tot de aici nu este un acord pentru videoclipuri. Dacă ștergi doar livdar_consent, un acord pentru videoclipuri nu se încheie: șterge și livdar_media.',
          'Orice browser important îți permite și să blochezi sau să ștergi cookie-urile complet. Site-ul funcționează și așa: te va întreba la fiecare vizită, iar autentificarea nu este posibilă.',
        ],
      },
    },
    faq: [
      {
        q: 'Câte cookie-uri pune Livdar de la sine?',
        a: 'Cel mult trei: livdar_consent și livdar_media, fiecare doar după ce răspunzi, și livdar_session, doar dacă te autentifici.',
      },
      {
        q: 'Ce se întâmplă dacă apăs Refuză?',
        a: 'Nu se scrie niciun cookie de analiză, iar Consent Mode rămâne pe refuzat. Videoclipurile de pe alte platforme rămân oprite. Se păstrează doar răspunsurile tale.',
      },
      {
        q: 'Există cookie-uri de publicitate?',
        a: 'Nu există cookie-uri ale rețelelor de publicitate. Singurul instrument de marketing este scriptul de afiliere Travelpayouts, care se încarcă doar dacă permiți cookie-urile de marketing.',
      },
      {
        q: 'Folosiți cookie-uri pentru coș?',
        a: 'Nu. Nu există magazin și nici coș: oferta eSIM a fost retrasă și nu se vinde nimic. Dacă se va adăuga vreodată o funcție plătită, pagina va lista înainte de lansare orice cookie de care are nevoie.',
      },
    ],
  },
};
