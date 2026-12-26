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
      'Livdar este un Urban Life OS aflat într-o fază incipientă, pentru tururi pe jos, informații despre orașe, călătorii și relocare. Nu are magazin: nu se vinde nimic, nu se încasează plăți și nu este conectat niciun furnizor, deci politica aceasta descrie mult mai puțină prelucrare decât un magazin comparabil.',
      'Preferăm o politică scurtă și adevărată acum, pe care o extindem când se schimbă site-ul, decât una lungă care descrie lucruri pe care nu le facem.',
    ],
    sections: {
      operator: {
        heading: 'Cine răspunde',
        body: [
          'Operatorul pentru puținele date descrise mai jos este Livdar MVP. Ținem să fim exacți în privința a ce înseamnă asta: Livdar MVP este un proiect aflat într-o fază incipientă, nu o societate înregistrată. Nu există un număr de înmatriculare de citat, nu există cod fiscal și nu există sediu social, pentru că niciunul nu există încă.',
          'O spunem direct, în loc să completăm câmpurile acelea cu ceva care sună credibil. O politică ce sugerează o persoană juridică acolo unde nu există una induce în eroare exact omul pe care ar trebui să îl protejeze.',
          'Pentru orice întrebare despre politica aceasta sau despre datele tale, scrie la livdarlive@gmail.com. Adresa este citită de oamenii care duc proiectul.',
          'Când Livdar va fi înregistrată ca societate, secțiunea aceasta va numi firma, înregistrarea și sediul, și va fi actualizată înainte să se vândă ceva pe site.',
        ],
      },
      date: {
        heading: 'Ce colectăm',
        body: [
          'Un cookie numit livdar_consent, care păstrează doar alegerea ta privind statisticile și marketingul. Nu conține niciun identificator, se scrie doar după ce răspunzi la banner și durează 180 de zile. Este necesar ca site-ul să îți respecte alegerea, deci nu are nevoie el însuși de consimțământ.',
          'Date de măsurare prin Google Analytics 4, colectate doar dacă permiți cookie-urile de statistică. Fără acest acord eticheta Google nu se încarcă deloc și nu se trimit date de măsurare către Google, așa cum este descris mai jos la Analiza și Consent Mode. Cu acord, includ paginile vizitate, o localizare aproximativă dedusă din adresa IP, tipul de dispozitiv și de browser, limba paginii și acțiunile de pe ea, cum ar fi o căutare de destinație.',
          'Jurnalele de server păstrate de furnizorul de găzduire pentru securitate și disponibilitate, care conțin adrese IP pentru o perioadă scurtă.',
          'Date de înregistrare a sesiunii și hărți de căldură prin Microsoft Clarity, numai dacă permiți cookie-urile de statistică: cum dai clic, derulezi și te miști pe o pagină.',
          'Dacă permiți cookie-urile de marketing, cookie-uri setate de scriptul de afiliere Travelpayouts pentru a atribui rezervările făcute prin linkuri de partener.',
          'Asta este toată lista de azi. Nu avem conturi, nu avem newsletter, nu rulăm pixeli de publicitate și nu vindem date către brokeri.',
        ],
      },
      analiza: {
        heading: 'Analiza și Consent Mode',
        body: [
          'Analiza rulează prin Google Tag Manager, container GTM-WKGXHXWC, care încarcă Google Analytics 4 pe proprietatea G-DY02HH34DT. Contul Google din spatele lor aparține Livdar și nu este partajat cu niciun alt proiect.',
          'Google Tag Manager, și prin el Google Analytics, se încarcă doar după ce permiți cookie-urile de statistică, în banner sau la o vizită anterioară. Înainte să răspunzi la banner, după ce refuzi sau dacă permiți doar marketingul, managerul de etichete nu este cerut deloc: nu ajung la Google date de măsurare, nici cu, nici fără cookie-uri. Înainte de acordul tău nu se setează niciun cookie de analiză sau de publicitate. Google Consent Mode v2 este implementat ca a doua protecție: stocarea pentru analiză, stocarea publicitară, datele publicitare și personalizarea publicitară sunt pe refuzat înainte să ruleze orice altceva, ca nimic să nu poată porni înaintea alegerii tale.',
          'Dacă accepți statisticile, managerul de etichete se încarcă, stocarea pentru analiză este permisă și Google Analytics își setează propriile cookie-uri pentru a recunoaște o sesiune a unui browser care revine. Dacă refuzi, nu se încarcă niciunul dintre ele și nu se scrie niciun cookie de analiză. Dacă îți retragi mai târziu acordul pentru statistică, efectul apare la următoarea încărcare a unei pagini: managerul de etichete nu mai este cerut și cookie-urile Google Analytics de pe acest site sunt șterse. Paginile deja deschise continuă măsurarea până le reîncarci sau le închizi.',
          'Microsoft Clarity este activ. Scriptul se încarcă doar după ce permiți cookie-urile de statistică, în banner sau la o vizită anterioară; fără acest acord nu se cere niciun script Clarity. Clarity înregistrează cum folosesc vizitatorii o pagină, de exemplu clicuri, derulare și mișcări ale mouse-ului, pentru înregistrări de sesiune și hărți de căldură, și își setează propriile cookie-uri pentru a grupa o vizită. Dacă îți retragi acordul pentru statistică, Clarity nu se mai încarcă începând cu următoarea încărcare a unei pagini, iar cookie-urile sale de pe acest site sunt șterse.',
          'Temeiul legal pentru analiză este consimțământul tău, conform articolului 6 alineatul 1 litera a din Regulamentul general privind protecția datelor. Îl poți retrage oricând ștergând cookie-ul livdar_consent din browser și răspunzând din nou la banner.',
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
          'Furnizorii care livrează părți din pagină, indiferent ce alegi în banner: Google Fonts pentru fonturi, Unsplash pentru fotografii și, pe unele pagini, jsDelivr pentru un script. Browserul tău cere aceste fișiere direct, așa că furnizorul primește adresa ta IP și informații despre browser, ca la orice cerere web.',
          'Furnizorul nostru de găzduire, care servește paginile și păstrează jurnale de server de scurtă durată.',
          'Microsoft, ca furnizor de Clarity, doar dacă permiți cookie-urile de statistică.',
          'Travelpayouts, un partener de afiliere pentru călătorii, doar dacă permiți cookie-urile de marketing: atunci scriptul său se încarcă și poate seta cookie-uri pentru a atribui rezervările făcute prin linkuri de partener. Fără acordul tău pentru marketing nu se încarcă.',
          'Nimeni altcineva. Nu există rețele de publicitate și nu există instrumente terțe de chat active pe acest site.',
          'Google poate prelucra date în afara Spațiului Economic European. Aceste transferuri se bazează pe decizia de adecvare a Comisiei Europene pentru Statele Unite și, acolo unde nu se aplică, pe clauze contractuale standard.',
        ],
      },
      durata: {
        heading: 'Cât timp păstrăm',
        body: [
          'Cookie-ul de consimțământ: 180 de zile sau până îl ștergi tu.',
          'Datele de analiză din Google Analytics: 14 luni de la colectare, după care sunt șterse automat de setarea de retenție a proprietății.',
          'Jurnalele de server: o perioadă scurtă stabilită de furnizorul de găzduire, măsurată în zile, nu în luni.',
        ],
      },
      drepturi: {
        heading: 'Drepturile tale',
        body: [
          'Conform Regulamentului general privind protecția datelor ai dreptul de acces, de rectificare, de ștergere, de restricționare a prelucrării, de opoziție și de portabilitate. Acolo unde prelucrarea se bazează pe consimțământ, îl poți retrage oricând, fără să afectezi legalitatea prelucrării de dinainte.',
          'Pentru că site-ul nu are conturi, de obicei nu te putem identifica din datele pe care le deținem. Este intenționat, nu o scuză. Dacă îți exerciți un drept, este posibil să îți cerem informații care ne permit să găsim înregistrările relevante, iar dacă sincer nu te putem identifica, o vom spune în loc să ghicim.',
          'Scrie la livdarlive@gmail.com. Dacă nu ești mulțumit de răspuns, Regulamentul general privind protecția datelor îți permite să depui plângere la autoritatea de protecție a datelor din țara în care locuiești, în care lucrezi sau în care consideri că s-a produs problema.',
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
        a: 'Nu se setează niciun cookie de analiză sau de publicitate și nu se încarcă nici Google Tag Manager, nici Microsoft Clarity, deci nu li se trimite nimic. Jurnalul serverului înregistrează cererea în sine, ca orice server web.',
      },
      {
        q: 'Pot folosi site-ul dacă refuz tot?',
        a: 'Da, complet. Refuzul înseamnă doar că scripturile de analiză și de marketing nu se încarcă. Toate paginile, căutarea de destinații și schimbarea limbii funcționează identic.',
      },
      {
        q: 'Cum îmi retrag consimțământul?',
        a: 'Șterge cookie-ul livdar_consent din setările browserului. Bannerul va întreba din nou la următoarea vizită.',
      },
      {
        q: 'Vindeți datele mele?',
        a: 'Nu. Nu vindem datele tale, iar pe acest site nu există rețele de publicitate sau brokeri de date. Dacă permiți cookie-urile de marketing, se încarcă un script de afiliere Travelpayouts pentru a atribui rezervările făcute prin linkuri de partener; fără acordul pentru marketing nu se încarcă.',
      },
    ],
  },

  cookies: {
    angle: 'Două surse de cookie-uri, iar una dintre ele este opțională',
    h1: 'Politica de cookie-uri',
    title: 'Politica de cookie-uri | Livdar',
    metaDescription:
      'Fiecare cookie pe care îl poate seta site-ul, ce face și cât durează. Unul este necesar, restul există doar dacă accepți statisticile.',
    sectionOrder: ['intro', 'necesare', 'statistica', 'marketing', 'control', 'faq'],
    intro: [
      'Pagina aceasta enumeră cookie-urile pe care site-ul le poate seta cu adevărat. Este scurtă, pentru că site-ul face foarte puțin: fără conturi, fără publicitate și fără widgeturi terțe încorporate.',
      'Cookie-urile sunt grupate exact cum le grupează bannerul, deci ce alegi acolo corespunde unu la unu cu ce este descris aici.',
    ],
    sections: {
      necesare: {
        heading: 'Necesare',
        body: [
          'livdar_consent. Păstrează răspunsul tău la banner, ca site-ul să îl respecte și să nu mai întrebe. Conține două valori de tip adevărat sau fals, una pentru statistică și una pentru marketing, plus un număr de versiune și o dată. Nu conține niciun identificator și nimic care să te descrie. Durează 180 de zile și este pus de Livdar, nu de un terț.',
          'Este singurul cookie setat fără acordul tău prealabil, și este setat tocmai pentru că ai făcut o alegere. Cookie-urile necesare nu cer consimțământ, pentru că fără acesta bannerul ar reapărea pe fiecare pagină.',
        ],
      },
      statistica: {
        heading: 'Statistica, doar dacă le accepți',
        body: [
          'Google Analytics 4, încărcat prin Tag Manager, setează cookie-uri din familia _ga. Ele deosebesc o vizită de alta și un browser care revine de unul nou, ca să știm câți oameni citesc o pagină, nu de câte ori a fost încărcată.',
          'Se setează doar după ce accepți statisticile. Dacă refuzi, Consent Mode ține stocarea pentru analiză pe refuzat și nu se scrie nimic.',
          'Microsoft Clarity face parte tot din grupa aceasta. Se încarcă doar după ce accepți statisticile și atunci își setează propriile cookie-uri pentru a recunoaște o vizită, pentru înregistrări de sesiune și hărți de căldură. Dacă refuzi, nu se încarcă; dacă îți retragi acordul mai târziu, nu se mai încarcă începând cu următoarea încărcare a unei pagini, iar cookie-urile sale de pe acest site sunt șterse.',
        ],
      },
      marketing: {
        heading: 'Marketing',
        body: [
          'Travelpayouts, un partener de afiliere pentru călătorii. Dacă permiți cookie-urile de marketing, scriptul său se încarcă și poate seta cookie-uri pentru a atribui rezervările făcute prin linkuri de partener. Fără acordul tău pentru marketing nu se încarcă.',
          'Pe acest site nu există rețele de publicitate. Dacă se va adăuga vreodată un alt instrument de marketing, pagina se schimbă înainte de lansarea lui.',
        ],
      },
      control: {
        heading: 'Cum le controlezi',
        body: [
          'Din banner. Acceptă tot, Refuză, sau Preferințe dacă vrei să alegi separat statistica și marketingul.',
          'Ca să te răzgândești mai târziu, șterge cookie-ul livdar_consent din setările browserului și reîncarcă site-ul. Bannerul va întreba din nou.',
          'Orice browser important îți permite și să blochezi sau să ștergi cookie-urile complet. Site-ul funcționează și așa, doar că te va întreba la fiecare vizită.',
        ],
      },
    },
    faq: [
      {
        q: 'Câte cookie-uri pune Livdar de la sine?',
        a: 'Unul singur, livdar_consent, și doar după ce răspunzi la banner.',
      },
      {
        q: 'Ce se întâmplă dacă apăs Refuză?',
        a: 'Nu se scrie niciun cookie de analiză, iar Consent Mode rămâne pe refuzat. Se păstrează doar cookie-ul de consimțământ.',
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
