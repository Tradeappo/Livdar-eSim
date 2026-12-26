// Datenschutz und Cookies, deutscher Markt.
//
// Rechtstexte beschreiben denselben Sachverhalt in jedem Markt. Anders als die
// redaktionellen Seiten dürfen sie inhaltlich übereinstimmen, formuliert sind
// sie aber für deutsche Leser und mit den Begriffen, die hier gelten.

export const legal = {
  privacy: {
    angle: 'Was diese Seite heute erhebt, und das ist weniger als üblich',
    h1: 'Datenschutzerklärung',
    title: 'Datenschutzerklärung | Livdar',
    metaDescription:
      'Was Livdar erhebt, warum, wie lange und welche Rechte Sie haben. Geschrieben nach dem, was die Seite tatsächlich tut.',
    sectionOrder: ['intro', 'verantwortlicher', 'daten', 'analyse', 'warteliste', 'zukunft', 'empfänger', 'speicherdauer', 'rechte', 'änderungen', 'faq'],
    intro: [
      'Livdar ist ein Urban Life OS in einer frühen Phase, für Stadtrundgänge, Stadtinformationen, Reisen und Umzüge. Es gibt keinen Shop: Es wird nichts verkauft, es werden keine Zahlungen angenommen und es ist kein Anbieter angebunden. Diese Erklärung beschreibt deshalb deutlich weniger Verarbeitung als ein vergleichbarer Shop.',
      'Uns ist eine kurze, zutreffende Erklärung lieber als eine lange, die Dinge beschreibt, die wir nicht tun.',
    ],
    sections: {
      verantwortlicher: {
        heading: 'Verantwortlicher',
        body: [
          'Verantwortlich für die unten beschriebene, sehr begrenzte Verarbeitung ist Livdar MVP. Dazu gehört eine genaue Angabe: Livdar MVP ist ein Projekt in einer frühen Phase und kein eingetragenes Unternehmen. Es gibt keine Handelsregisterangabe, keine Umsatzsteuerangabe und keinen eingetragenen Sitz, weil beides bisher nicht existiert.',
          'Wir schreiben das so, statt diese Felder mit etwas plausibel Klingendem zu füllen. Eine Erklärung, die eine juristische Person suggeriert, wo keine ist, täuscht genau die Person, die sie schützen soll.',
          'Bei Fragen zu dieser Erklärung oder zu Ihren Daten schreiben Sie an livdarlive@gmail.com. Diese Adresse wird von den Menschen gelesen, die das Projekt betreiben.',
          'Sobald Livdar als Unternehmen eingetragen ist, nennt dieser Abschnitt Firma, Eintragung und Sitz, und er wird aktualisiert, bevor auf der Seite irgendetwas verkauft wird.',
        ],
      },
      daten: {
        heading: 'Welche Daten erhoben werden',
        body: [
          'Ein Cookie namens livdar_consent, das ausschließlich Ihre Entscheidung zu Statistik und Marketing speichert. Es enthält keine Kennung, wird erst nach Ihrer Antwort auf den Banner gesetzt und läuft nach 180 Tagen ab. Es ist erforderlich, damit die Seite Ihre Wahl beachten kann, und benötigt deshalb selbst keine Einwilligung.',
          'Messdaten über Google Analytics 4, nur wenn Sie Statistik erlauben. Ohne diese Einwilligung wird das Google-Tag gar nicht geladen und es werden keine Messdaten an Google gesendet, wie unten unter Analyse und Consent Mode beschrieben. Mit Einwilligung gehören dazu aufgerufene Seiten, ein grober Standort aus Ihrer IP Adresse, Geräte und Browsertyp, die Sprache der Seite sowie Aktionen wie eine Suche nach einem Reiseziel.',
          'Serverprotokolle unseres Hosters zu Sicherheit und Verfügbarkeit, die IP Adressen für kurze Zeit enthalten.',
          'Daten zu Sitzungsaufzeichnungen und Heatmaps über Microsoft Clarity, ausschließlich wenn Sie Statistik erlauben: wie Sie auf einer Seite klicken, scrollen und sich bewegen.',
          'Wenn Sie Marketing erlauben, Cookies des Affiliate-Skripts von Travelpayouts, um Buchungen über Partnerlinks zuzuordnen.',
          'Mehr ist es nicht. Es gibt keine Konten, keinen Newsletter, keine Werbepixel und keine Weitergabe an Datenhändler.',
        ],
      },
      analyse: {
        heading: 'Analyse und Consent Mode',
        body: [
          'Die Analyse läuft über den Google Tag Manager, Container GTM-WKGXHXWC, der Google Analytics 4 mit der Property G-DY02HH34DT lädt. Das Google Konto dahinter gehört Livdar und wird mit keinem anderen Projekt geteilt.',
          'Der Google Tag Manager und damit Google Analytics wird erst geladen, nachdem Sie Statistik erlaubt haben, im Banner oder bei einem früheren Besuch. Bevor Sie den Banner beantworten, nach einer Ablehnung oder wenn Sie nur Marketing erlauben, wird der Tag Manager gar nicht angefordert: Es gelangen keine Messdaten an Google, weder mit noch ohne Cookies. Vor Ihrer Einwilligung werden keine Analyse- oder Werbe-Cookies gesetzt. Google Consent Mode v2 ist als zweite Sicherung implementiert: Analyse Speicherung, Werbespeicherung, Werbedaten und Werbepersonalisierung stehen auf abgelehnt, bevor irgendetwas anderes läuft, damit nichts vor Ihrer Entscheidung starten kann.',
          'Wenn Sie Statistik akzeptieren, lädt der Tag Manager, die Analyse Speicherung wird erlaubt und Google Analytics setzt eigene Cookies. Lehnen Sie ab, wird keines von beiden geladen und es werden keine Analyse Cookies gesetzt. Widerrufen Sie Ihre Einwilligung später, wirkt das beim nächsten Laden einer Seite: Der Tag Manager wird nicht mehr angefordert und die Google Analytics Cookies auf dieser Seite werden gelöscht. Bereits geöffnete Seiten messen weiter, bis Sie sie neu laden oder schließen.',
          'Microsoft Clarity ist aktiv. Das Skript lädt erst, nachdem Sie Statistik erlaubt haben, im Banner oder bei einem früheren Besuch; ohne diese Einwilligung wird kein Clarity-Skript angefordert. Clarity zeichnet auf, wie Besucher eine Seite nutzen, etwa Klicks, Scrollen und Mausbewegungen, um Sitzungsaufzeichnungen und Heatmaps zu erstellen, und setzt eigene Cookies, um einen Besuch zusammenzufassen. Widerrufen Sie die Einwilligung in Statistik, wird Clarity ab dem nächsten Laden einer Seite nicht mehr geladen und seine Cookies auf dieser Seite werden gelöscht.',
          'Rechtsgrundlage der Analyse ist Ihre Einwilligung nach Artikel 6 Absatz 1 Buchstabe a der Datenschutz Grundverordnung. Sie können sie jederzeit widerrufen.',
        ],
      },
      warteliste: {
        heading: 'Keine Benachrichtigung und keine Warteliste',
        body: [
          'Livdar betreibt keinen Benachrichtigungsdienst und keine Warteliste mehr. Das eSIM-Angebot ist eingestellt: Die Website bietet nicht an, Sie zu informieren, sobald Tarife für ein Reiseziel verfügbar sind, und nimmt keine neuen Anmeldungen entgegen.',
          'Die eingestellte Tarifansicht hat eine Schaltfläche, die Ihr Reiseziel vermerkt. Sie hat kein E-Mail-Feld, erhebt weder eine E-Mail-Adresse noch andere Kontaktdaten, und niemand wird Sie kontaktieren. Der Klick wird nur dann an die Analyse übermittelt, wenn Sie Statistik erlaubt haben, nach den oben beschriebenen Regeln; ohne diese Einwilligung wird nichts über den Klick an Google gesendet.',
          'Eine frühere Version der Tarifansicht zeigte ein E-Mail-Feld. Die dort eingegebene Adresse wurde nie gespeichert oder irgendwohin übermittelt.',
        ],
      },
      zukunft: {
        heading: 'Kein Shop, keine Zahlungen, kein Anbieter',
        body: [
          'Livdar verkauft nichts. Das eSIM-Angebot ist eingestellt, es ist kein eSIM-Anbieter angebunden und es werden keine Kundendaten an einen Anbieter übermittelt.',
          'Es werden keine Zahlungen angenommen und es ist kein Zahlungsdienstleister angebunden, die Seite verarbeitet also keine Karten- oder Zahlungsdaten.',
          'Der frühere Checkout bleibt im Code deaktiviert, und der Build schlägt fehl, wenn jemand versucht, ihn ohne angebundenen Anbieter zu aktivieren. Sollte jemals eine kostenpflichtige Funktion hinzukommen, wird diese Erklärung aktualisiert, bevor sie live geht, und nennt jeden beteiligten Anbieter oder Zahlungsdienstleister.',
        ],
      },
      empfänger: {
        heading: 'Wer die Daten sonst sieht',
        body: [
          'Google als Anbieter von Analytics und Tag Manager, nur für die oben beschriebenen Daten und nur mit Ihrer Einwilligung in Statistik.',
          'Anbieter, die Teile der Seite ausliefern, unabhängig von Ihrer Wahl im Banner: Google Fonts für die Schriften, Unsplash für Fotos und auf einigen Seiten jsDelivr für ein Skript. Ihr Browser ruft diese Dateien direkt ab, der Anbieter erhält dabei Ihre IP-Adresse und Browserangaben, wie bei jeder Anfrage im Web.',
          'Unser Hosting Anbieter, der die Seiten ausliefert und kurzlebige Serverprotokolle führt.',
          'Microsoft als Anbieter von Clarity, nur wenn Sie Statistik erlauben.',
          'Travelpayouts, ein Reise-Affiliate-Partner, nur wenn Sie Marketing erlauben: Dann lädt dessen Skript und kann Cookies setzen, um Buchungen über Partnerlinks zuzuordnen. Ohne Einwilligung in Marketing lädt es nicht.',
          'Sonst niemand. Es sind keine Werbenetzwerke und keine fremden Chat Werkzeuge eingebunden.',
          'Google kann Daten außerhalb des Europäischen Wirtschaftsraums verarbeiten. Diese Uebermittlungen stützen sich auf den Angemessenheitsbeschluss der Europäischen Kommission für die Vereinigten Staaten und, wo dieser nicht greift, auf Standardvertragsklauseln.',
        ],
      },
      speicherdauer: {
        heading: 'Speicherdauer',
        body: [
          'Das Einwilligungs Cookie: 180 Tage oder bis Sie es löschen.',
          'Analysedaten in Google Analytics: 14 Monate ab Erhebung, danach automatische Löschung durch die Einstellung der Property.',
          'Serverprotokolle: ein kurzer, vom Hoster gesetzter Zeitraum, in Tagen und nicht in Monaten gemessen.',
        ],
      },
      rechte: {
        heading: 'Ihre Rechte',
        body: [
          'Nach der Datenschutz Grundverordnung haben Sie das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Widerspruch und Datenübertragbarkeit. Beruht eine Verarbeitung auf Einwilligung, können Sie diese jederzeit widerrufen, ohne dass die Rechtmäßigkeit der bisherigen Verarbeitung berührt wird.',
          'Da es auf dieser Seite keine Konten gibt, können wir Sie aus den vorhandenen Daten in der Regel nicht identifizieren. Das ist Absicht und keine Ausrede. Wenn Sie ein Recht geltend machen, fragen wir gegebenenfalls nach Angaben, mit denen sich die betreffenden Daten auffinden lassen.',
          'Schreiben Sie an livdarlive@gmail.com. Sind Sie mit unserer Antwort nicht einverstanden, können Sie nach der Datenschutz Grundverordnung Beschwerde bei der Datenschutzbehörde Ihres Wohnsitzes, Ihres Arbeitsorts oder des mutmaßlichen Verstoßes einlegen.',
        ],
      },
      änderungen: {
        heading: 'Aenderungen',
        body: [
          'Diese Erklärung ändert sich, wenn sich die Seite ändert, etwa wenn ein neues Mess- oder Partnerwerkzeug hinzukommt oder falls jemals eine kostenpflichtige Funktion hinzukommt. Jede dieser Aenderungen wird hier abgebildet, bevor sie live geht, nicht danach.',
        ],
      },
    },
    faq: [
      {
        q: 'Wird etwas erhoben, bevor ich den Banner beantworte?',
        a: 'Es werden keine Analyse- oder Werbe-Cookies gesetzt, und weder der Google Tag Manager noch Microsoft Clarity wird geladen, es wird also nichts an sie gesendet. Das Serverprotokoll erfasst die Anfrage selbst, wie bei jedem Webserver.',
      },
      {
        q: 'Kann ich die Seite nutzen, wenn ich alles ablehne?',
        a: 'Ja, vollständig. Eine Ablehnung bedeutet nur, dass Analyse- und Marketing-Skripte nicht geladen werden. Alle Seiten, die Zielsuche und der Sprachwechsel funktionieren unverändert.',
      },
      {
        q: 'Wie widerrufe ich meine Einwilligung?',
        a: 'Löschen Sie das Cookie livdar_consent in den Browsereinstellungen. Der Banner fragt beim nächsten Besuch erneut.',
      },
      {
        q: 'Verkaufen Sie meine Daten?',
        a: 'Nein. Wir verkaufen Ihre Daten nicht, und es gibt keine Werbenetzwerke oder Datenhändler auf dieser Seite. Wenn Sie Marketing erlauben, lädt ein Affiliate-Skript von Travelpayouts, um Buchungen über Partnerlinks zuzuordnen; ohne Einwilligung in Marketing lädt es nicht.',
      },
    ],
  },

  cookies: {
    angle: 'Zwei Quellen für Cookies, und eine davon ist freiwillig',
    h1: 'Cookie Richtlinie',
    title: 'Cookie Richtlinie | Livdar',
    metaDescription:
      'Jedes Cookie, das diese Seite setzen kann, wozu es dient und wie lange es gilt. Eines ist notwendig, der Rest nur mit Ihrer Zustimmung.',
    sectionOrder: ['intro', 'notwendig', 'statistik', 'marketing', 'steuerung', 'faq'],
    intro: [
      'Diese Seite listet die Cookies auf, die tatsächlich gesetzt werden können. Sie ist kurz, weil die Seite wenig tut: keine Konten, keine Werbung, keine eingebetteten Widgets von Drittanbietern.',
      'Die Gruppierung entspricht genau der des Banners, sodass Ihre Auswahl dort eins zu eins dem entspricht, was hier beschrieben ist.',
    ],
    sections: {
      notwendig: {
        heading: 'Notwendig',
        body: [
          'livdar_consent. Speichert Ihre Antwort auf den Banner, damit die Seite sie beachten und nicht erneut fragen muss. Es enthält zwei Wahrheitswerte, einen für Statistik und einen für Marketing, dazu eine Versionsnummer und einen Zeitstempel. Keine Kennung, nichts, was Sie beschreibt. Laufzeit 180 Tage, gesetzt von Livdar selbst.',
          'Es ist das einzige Cookie, das ohne Ihre Zustimmung gesetzt wird, und es wird gesetzt, weil Sie eine Wahl getroffen haben. Notwendige Cookies bedürfen keiner Einwilligung, denn ohne dieses erschiene der Banner auf jeder Seite erneut.',
        ],
      },
      statistik: {
        heading: 'Statistik, nur mit Ihrer Zustimmung',
        body: [
          'Google Analytics 4, geladen über den Tag Manager, setzt Cookies der Familie _ga. Sie unterscheiden einen Besuch vom nächsten und einen wiederkehrenden Browser von einem neuen, damit wir sehen, wie viele Menschen eine Seite lesen und nicht nur, wie oft sie geladen wurde.',
          'Diese werden erst gesetzt, nachdem Sie Statistik akzeptiert haben. Lehnen Sie ab, bleibt die Analyse Speicherung im Consent Mode abgelehnt und es wird nichts geschrieben.',
          'Microsoft Clarity gehört ebenfalls in diese Gruppe. Es lädt erst, nachdem Sie Statistik akzeptiert haben, und setzt dann eigene Cookies, um einen Besuch für Sitzungsaufzeichnungen und Heatmaps wiederzuerkennen. Lehnen Sie ab, lädt es nicht; widerrufen Sie später, wird es ab dem nächsten Laden einer Seite nicht mehr geladen und seine Cookies auf dieser Seite werden gelöscht.',
        ],
      },
      marketing: {
        heading: 'Marketing',
        body: [
          'Travelpayouts, ein Reise-Affiliate-Partner. Wenn Sie Marketing erlauben, lädt dessen Skript und kann Cookies setzen, um Buchungen über Partnerlinks zuzuordnen. Ohne Einwilligung in Marketing lädt es nicht.',
          'Es gibt keine Werbenetzwerke auf dieser Seite. Sollte jemals ein weiteres Marketingwerkzeug hinzukommen, ändert sich diese Seite, bevor es live geht.',
        ],
      },
      steuerung: {
        heading: 'Wie Sie das steuern',
        body: [
          'Ueber den Banner. Alle akzeptieren, Ablehnen, oder Einstellungen, wenn Sie Statistik und Marketing getrennt wählen wollen.',
          'Um Ihre Wahl später zu ändern, löschen Sie das Cookie livdar_consent in den Browsereinstellungen und laden die Seite neu.',
          'Jeder größere Browser erlaubt außerdem, Cookies vollständig zu blockieren. Die Seite funktioniert auch dann, sie fragt nur bei jedem Besuch erneut.',
        ],
      },
    },
    faq: [
      {
        q: 'Wie viele Cookies setzt Livdar selbst?',
        a: 'Eines, livdar_consent, und erst nachdem Sie den Banner beantwortet haben.',
      },
      {
        q: 'Was passiert bei Ablehnen?',
        a: 'Es werden keine Analyse Cookies geschrieben und der Consent Mode bleibt abgelehnt. Gespeichert wird nur das Einwilligungs Cookie selbst.',
      },
      {
        q: 'Gibt es Werbecookies?',
        a: 'Keine Cookies von Werbenetzwerken. Das einzige Marketingwerkzeug ist das Affiliate-Skript von Travelpayouts, das nur lädt, wenn Sie Marketing erlauben.',
      },
      {
        q: 'Nutzen Sie Cookies für einen Warenkorb?',
        a: 'Nein. Es gibt keinen Shop und keinen Warenkorb: Das eSIM-Angebot ist eingestellt und es wird nichts verkauft. Sollte jemals eine kostenpflichtige Funktion hinzukommen, listet diese Seite vorher jedes Cookie auf, das sie benötigt.',
      },
    ],
  },
};
