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
      'Livdar ist ein Urban Life OS in einer frühen Phase, für Stadtrundgänge, Stadtinformationen, Reisen und Umzüge. Es gibt keinen Shop: Es wird nichts verkauft, es werden keine Buchungen und keine Zahlungen angenommen und es gehen keine Kundendaten an Reiseanbieter. Diese Erklärung beschreibt deshalb deutlich weniger Verarbeitung als ein vergleichbarer Shop.',
      'Uns ist eine kurze, zutreffende Erklärung lieber als eine lange, die Dinge beschreibt, die wir nicht tun.',
    ],
    sections: {
      verantwortlicher: {
        heading: 'Verantwortlicher',
        body: [
          'Verantwortlich für die unten beschriebene, sehr begrenzte Verarbeitung ist Livdar MVP. Dazu gehört eine genaue Angabe: Livdar MVP ist ein Projekt in einer frühen Phase und kein eingetragenes Unternehmen. Es gibt keine Handelsregisterangabe, keine Umsatzsteuerangabe und keinen eingetragenen Sitz, weil beides bisher nicht existiert.',
          'Wir schreiben das so, statt diese Felder mit etwas plausibel Klingendem zu füllen. Eine Erklärung, die eine juristische Person suggeriert, wo keine ist, täuscht genau die Person, die sie schützen soll.',
          'Bei Fragen zu dieser Erklärung oder zu Ihren Daten schreiben Sie an hello@livdar.com. Diese Adresse wird von den Menschen gelesen, die das Projekt betreiben.',
          'Sobald Livdar als Unternehmen eingetragen ist, nennt dieser Abschnitt Firma, Eintragung und Sitz, und er wird aktualisiert, bevor auf der Seite irgendetwas verkauft wird.',
        ],
      },
      daten: {
        heading: 'Welche Daten erhoben werden',
        body: [
          'Ein Cookie namens livdar_consent, das ausschließlich Ihre Entscheidung zu Statistik und Marketing speichert. Es enthält keine Kennung, wird erst nach Ihrer Antwort auf den Banner gesetzt und läuft nach 180 Tagen ab. Es ist erforderlich, damit die Seite Ihre Wahl beachten kann, und benötigt deshalb selbst keine Einwilligung.',
          'Ein Cookie namens livdar_media, das ausschließlich Ihre Entscheidung zu Videos fremder Plattformen in der Livdar-App speichert. Es enthält keine Kennung, wird erst nach Ihrer Wahl gesetzt und läuft nach 180 Tagen ab. Ohne es käme die Frage bei jedem Besuch erneut.',
          'Messdaten über Google Analytics 4, nur wenn Sie Statistik erlauben. Ohne diese Einwilligung wird das Google-Tag gar nicht geladen und es werden keine Messdaten an Google gesendet, wie unten unter Analyse und Consent Mode beschrieben. Mit Einwilligung gehören dazu aufgerufene Seiten, ein grober Standort aus Ihrer IP Adresse, Geräte und Browsertyp, die Sprache der Seite sowie Aktionen wie eine Suche nach einem Reiseziel.',
          'Serverprotokolle unseres Hosters zu Sicherheit und Verfügbarkeit, die IP-Adressen enthalten.',
          'Daten zu Sitzungsaufzeichnungen und Heatmaps über Microsoft Clarity, ausschließlich wenn Sie Statistik erlauben: wie Sie auf einer Seite klicken, scrollen und sich bewegen.',
          'Wenn Sie Marketing erlauben, Cookies des Affiliate-Skripts von Travelpayouts, um Buchungen über Partnerlinks zuzuordnen.',
          'Ihr Konto, nur wenn Sie eines anlegen: Ihr Name, Ihre E-Mail-Adresse, ein nicht umkehrbarer Hash Ihres Passworts (nie das Passwort selbst), der Zeitpunkt der Registrierung und die Orte und Reisepläne, die Sie angemeldet speichern. Reisepläne, die Sie vor der Anmeldung in diesem Browser gespeichert haben, werden bei der Anmeldung in Ihr Konto übernommen. Das Cookie livdar_session hält Sie 30 Tage angemeldet; wir speichern davon nur einen Hash. E-Mails senden wir nur zum Konto selbst: Bestätigung der Adresse, Zurücksetzen oder Ändern des Passworts, Löschung des Kontos.',
          'Schutz vor Missbrauch: Bei Registrierung, Anmeldung oder Anforderung eines neuen Passworts zählen wir die Versuche unter einem Hash aus E-Mail-Adresse, IP-Adresse oder beidem oder, wenn Sie Ihr Passwort im Konto bestätigen, aus der Kontonummer.',
          'Ein Ort, den Sie vorschlagen: Nutzen Sie das Vorschlagsfeld in der App, werden der eingegebene Text und die Uhrzeit über den Formulardienst Formspree an uns gesendet.',
          'Was Sie in der App suchen oder fragen: Ihre Worte und die gewählte Stadt gehen an unseren Server, damit er antworten kann; wir speichern sie nicht in Ihrem Konto.',
          'Ihr Standort, nur wenn Sie in der App eine Standort-Schaltfläche drücken und Sie es Ihrem Browser erlaubt haben. Er wird auf Ihrem Gerät verwendet, um die Karte zu zentrieren, nach Entfernung zu sortieren oder eine Route zu planen; wir erhalten und speichern ihn nicht. Wird eine Karte dorthin verschoben, liefert ihr Anbieter, OpenStreetMap oder OpenFreeMap, den Kartenausschnitt und erfährt so ungefähr, welche Gegend Sie ansehen.',
          'Seitenaufrufe und Ladezeiten über Cloudflare Web Analytics, nur bei Besuchern von außerhalb des Europäischen Wirtschaftsraums, des Vereinigten Königreichs und der Schweiz: aufgerufene Seite, zuvor besuchte Seite, Dauer des Ladens sowie Art des Browsers und Geräts, ohne Cookies und ohne Speicherung in Ihrem Browser.',
          'Mehr ist es nicht. Es gibt keinen Newsletter, keine Werbepixel und keine Weitergabe an Datenhändler.',
        ],
      },
      analyse: {
        heading: 'Analyse und Consent Mode',
        body: [
          'Die Analyse läuft über den Google Tag Manager, Container GTM-WKGXHXWC, der Google Analytics 4 mit der Property G-DY02HH34DT lädt. Das Google Konto dahinter gehört Livdar und wird mit keinem anderen Projekt geteilt.',
          'Der Google Tag Manager und damit Google Analytics wird erst geladen, nachdem Sie Statistik erlaubt haben, im Banner oder bei einem früheren Besuch. Bevor Sie den Banner beantworten, nach einer Ablehnung oder wenn Sie nur Marketing erlauben, wird der Tag Manager gar nicht angefordert: Es gelangen keine Messdaten an Google, weder mit noch ohne Cookies. Vor Ihrer Einwilligung werden keine Analyse- oder Werbe-Cookies gesetzt. Google Consent Mode v2 ist als zweite Sicherung implementiert: Analyse Speicherung, Werbespeicherung, Werbedaten und Werbepersonalisierung stehen auf abgelehnt, bevor irgendetwas anderes läuft, damit nichts vor Ihrer Entscheidung starten kann.',
          'Wenn Sie Statistik akzeptieren, lädt der Tag Manager, die Analyse Speicherung wird erlaubt und Google Analytics setzt eigene Cookies. Lehnen Sie ab, wird keines von beiden geladen und es werden keine Analyse Cookies gesetzt. Widerrufen Sie Ihre Einwilligung später, lädt die Seite sofort neu: Der Tag Manager wird nicht mehr angefordert und die Google Analytics Cookies auf dieser Seite werden gelöscht. Andere bereits geöffnete Seiten dieser Website messen weiter, bis Sie sie neu laden oder schließen.',
          'Microsoft Clarity ist aktiv. Das Skript lädt erst, nachdem Sie Statistik erlaubt haben, im Banner oder bei einem früheren Besuch; ohne diese Einwilligung wird kein Clarity-Skript angefordert. Clarity zeichnet auf, wie Besucher eine Seite nutzen, etwa Klicks, Scrollen und Mausbewegungen, um Sitzungsaufzeichnungen und Heatmaps zu erstellen, und setzt eigene Cookies, um einen Besuch zusammenzufassen. Widerrufen Sie die Einwilligung in Statistik, lädt die Seite ohne Clarity neu und seine Cookies auf dieser Seite werden gelöscht.',
          'Microsoft speichert auch Cookies auf eigenen Domains wie clarity.ms und bing.com; diese lassen sich nur in Ihrem Browser löschen.',
          'Rechtsgrundlage der Analyse ist Ihre Einwilligung nach Artikel 6 Absatz 1 Buchstabe a der Datenschutz Grundverordnung. Sie können sie jederzeit widerrufen, über den Link "Deine Cookie Entscheidung" unten auf jeder Seite dieser Website, der den Banner mit Ihren aktuellen Einstellungen erneut öffnet, oder unter „Privacy settings“ in der Livdar-App.',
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
          'Anbieter, die Teile der Seite ausliefern, unabhängig von Ihrer Wahl im Banner: Unsplash für Fotos und jsDelivr für ein Skript, jeweils auf den Seiten, die sie verwenden. In der App außerdem OpenStreetMap, OpenFreeMap und, für die Satellitenkarte von Miami, der U.S. Geological Survey für Karten sowie für Bilder Pexels, Wikimedia Commons, Zürich Tourismus, Panoramax für Straßenfotos und die Veranstalter, Städte und Veranstaltungskalender, deren Bilder angezeigt werden. Ihr Browser ruft diese Dateien direkt ab, der Anbieter erhält dabei Ihre IP-Adresse und Browserangaben, wie bei jeder Anfrage im Web.',
          'Cloudflare, unser Hosting-Anbieter, der die Seiten ausliefert, Serverprotokolle führt und Seitenaufrufe und Ladezeiten wie oben beschrieben misst.',
          'Neon, das die Datenbank mit den Konten betreibt.',
          'Resend, das die E-Mails zu Ihrem Konto zustellt und dafür Ihre E-Mail-Adresse und den Text der E-Mail erhält.',
          'Formspree, nur wenn Sie in der App einen Ort vorschlagen: Es erhält den gesendeten Text und Ihre IP-Adresse.',
          'Microsoft als Anbieter von Clarity, nur wenn Sie Statistik erlauben.',
          'Travelpayouts, ein Reise-Affiliate-Partner, nur wenn Sie Marketing erlauben: Dann lädt dessen Skript und kann Cookies setzen, um Buchungen über Partnerlinks zuzuordnen. Ohne Einwilligung in Marketing lädt es nicht.',
          'YouTube (Google), Vimeo, Dailymotion, TikTok, Facebook, X und Pinterest, nur wenn Sie Videos fremder Plattformen in der Livdar-App erlauben, und nur die Plattform, deren Video oder Vorschaubild angezeigt wird: Sie erhält Ihre IP-Adresse und Browserangaben und kann eigene Cookies setzen.',
          'Sonst niemand. Es sind keine Werbenetzwerke und keine fremden Chat Werkzeuge eingebunden.',
          'Google kann Daten außerhalb des Europäischen Wirtschaftsraums verarbeiten.',
        ],
      },
      speicherdauer: {
        heading: 'Speicherdauer',
        body: [
          'Die beiden Cookies mit Ihren Entscheidungen: 180 Tage oder bis Sie sie löschen.',
          'Ihr Konto und was Sie darin gespeichert haben: bis Sie das Konto löschen, was Sie auf Ihrer Profilseite selbst tun können. Anmeldungen enden nach 30 Tagen.',
          'Gezählte Versuche bei Anmeldung, Registrierung und Passwort: höchstens eine Stunde lang. Einträge, die älter als einen Tag sind, werden von Zeit zu Zeit gelöscht, wenn neue Versuche gezählt werden.',
          'Analysedaten in Google Analytics: für den in unserem Google-Analytics-Konto eingestellten Zeitraum.',
          'Serverprotokolle: für den vom Hoster festgelegten Zeitraum.',
        ],
      },
      rechte: {
        heading: 'Ihre Rechte',
        body: [
          'Nach der Datenschutz Grundverordnung haben Sie das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Widerspruch und Datenübertragbarkeit. Beruht eine Verarbeitung auf Einwilligung, können Sie diese jederzeit widerrufen, ohne dass die Rechtmäßigkeit der bisherigen Verarbeitung berührt wird.',
          'Haben Sie ein Konto, schreiben Sie uns von dessen E-Mail-Adresse; löschen können Sie es selbst auf Ihrer Profilseite. Haben Sie keines, können wir Sie aus den vorhandenen Daten in der Regel nicht identifizieren. Das ist Absicht und keine Ausrede. Wenn Sie ein Recht geltend machen, fragen wir gegebenenfalls nach Angaben, mit denen sich die betreffenden Daten auffinden lassen.',
          'Schreiben Sie an hello@livdar.com. Sind Sie mit unserer Antwort nicht einverstanden, können Sie nach der Datenschutz Grundverordnung Beschwerde bei der Datenschutzbehörde Ihres Wohnsitzes, Ihres Arbeitsorts oder des mutmaßlichen Verstoßes einlegen.',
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
        a: 'Es werden keine Analyse- oder Werbe-Cookies gesetzt, und weder der Google Tag Manager noch Microsoft Clarity wird geladen, es wird also nichts an sie gesendet. Die Schriften werden von dieser Seite ausgeliefert, nicht von Google. Auch Videos fremder Plattformen werden nicht geladen. Das Serverprotokoll unseres Hosting-Anbieters erfasst die Anfrage selbst, wie bei jeder Website, und Ihr Browser ruft Teile der Seite bei den oben genannten Anbietern ab. Bei Besuchern von außerhalb des Europäischen Wirtschaftsraums, des Vereinigten Königreichs und der Schweiz misst außerdem Cloudflare Web Analytics Seitenaufrufe und Ladezeiten, ohne Cookies.',
      },
      {
        q: 'Kann ich die Seite nutzen, wenn ich alles ablehne?',
        a: 'Ja, vollständig. Eine Ablehnung bedeutet nur, dass Analyse- und Marketing-Skripte und Videos fremder Plattformen nicht geladen werden; anstelle eines solchen Videos sehen Sie ein Bild und können es später noch erlauben. Alle Seiten, die Zielsuche und der Sprachwechsel funktionieren unverändert.',
      },
      {
        q: 'Wie widerrufe ich meine Einwilligung?',
        a: 'Über den Link "Deine Cookie Entscheidung" unten auf jeder Seite dieser Website. Er öffnet den Banner mit Ihren aktuellen Einstellungen: Schalten Sie Statistik und Marketing aus und speichern Sie. Die Statistik Cookies auf dieser Seite werden dann gelöscht. Eine Zustimmung zu Videos fremder Plattformen endet dadurch nicht: Ändern Sie sie unter „Privacy settings“ in der Livdar-App, wo Sie jede Entscheidung jederzeit ändern können, oder löschen Sie das Cookie livdar_media. Widerrufen Sie sie in der App, schließen sich die Player sofort.',
      },
      {
        q: 'Verkaufen Sie meine Daten?',
        a: 'Nein. Wir verkaufen Ihre Daten nicht, und es gibt keine Werbenetzwerke oder Datenhändler auf dieser Seite. Wenn Sie Marketing erlauben, lädt ein Affiliate-Skript von Travelpayouts, um Buchungen über Partnerlinks zuzuordnen; ohne Einwilligung in Marketing lädt es nicht.',
      },
    ],
  },

  cookies: {
    angle: 'Welche Cookies notwendig sind und welche nur mit Ihrer Zustimmung gesetzt werden',
    h1: 'Cookie Richtlinie',
    title: 'Cookie Richtlinie | Livdar',
    metaDescription:
      'Jedes Cookie, das diese Seite setzen kann, wozu es dient und wie lange es gilt. Drei sind notwendig, der Rest nur mit Ihrer Zustimmung.',
    sectionOrder: ['intro', 'notwendig', 'statistik', 'marketing', 'videos', 'steuerung', 'faq'],
    intro: [
      'Diese Seite listet die Cookies auf, die tatsächlich gesetzt werden können. Sie ist kurz: Es gibt keine Werbung, ein Konto ist freiwillig, und Videos fremder Plattformen laden nur mit Ihrer Zustimmung.',
      'Die Gruppierung entspricht genau der des Banners, sodass Ihre Auswahl dort eins zu eins dem entspricht, was hier beschrieben ist.',
      'Zu Videos fremder Plattformen fragt die Livdar-App gesondert.',
    ],
    sections: {
      notwendig: {
        heading: 'Notwendig',
        body: [
          'livdar_consent. Speichert Ihre Antwort auf den Banner, damit die Seite sie beachten und nicht erneut fragen muss. Es enthält zwei Wahrheitswerte, einen für Statistik und einen für Marketing, dazu eine Versionsnummer und einen Zeitstempel. Keine Kennung, nichts, was Sie beschreibt. Laufzeit 180 Tage, gesetzt von Livdar selbst.',
          'livdar_media. Speichert Ihre Antwort zu Videos fremder Plattformen in der Livdar-App, also auf der Startseite, im Stadtrundgang und auf den zugehörigen Seiten. Es enthält einen Wahrheitswert, dazu eine Versionsnummer und einen Zeitstempel. Keine Kennung, nichts, was Sie beschreibt. Laufzeit 180 Tage, gesetzt von Livdar selbst. Wählen Sie „Only this visit“ (nur dieser Besuch), wird kein Cookie gesetzt: Die Antwort bleibt im Speicher des Browser-Tabs, bis Sie ihn schließen.',
          'livdar_session. Nur wenn Sie ein Konto anlegen oder sich anmelden. Es hält Sie angemeldet, enthält eine zufällige Kennung, ist für Skripte der Seite nicht lesbar und läuft nach 30 Tagen ab. Beim Abmelden wird es gelöscht.',
          'Nur diese Cookies setzt Livdar, ohne Sie vorher um Ihre Einwilligung zu bitten: Zwei davon speichern eine Wahl, die Sie getroffen haben, das dritte gibt es nur, wenn Sie sich anmelden. Ohne sie kämen die Fragen auf jeder Seite erneut und Sie könnten nicht angemeldet bleiben.',
          'Die App legt außerdem einiges im Speicher Ihres Browsers ab, nicht in Cookies: zum Beispiel Ihre Währung, Ihre letzte Stadt, die Toneinstellung, Zahlen aus dem Budgetplaner, Ihre Interessen, falls Sie welche angeben, und was Sie ohne Konto speichern, abonnieren oder entwerfen. Das bleibt auf Ihrem Gerät, bis Sie die Websitedaten im Browser löschen, manches nur, bis Sie den Tab schließen. Wir sammeln diese Daten nicht; die App sendet uns nur, was sie für eine Anfrage braucht, etwa die Stadt oder die Stationen eines Plans, den Sie öffnen. Die Orte, die Sie angemeldet speichern, liegen auch in Ihrem Konto; früher auf diesem Gerät gespeicherte Orte kommen bei der ersten Anmeldung hinzu.',
        ],
      },
      statistik: {
        heading: 'Statistik, nur mit Ihrer Zustimmung',
        body: [
          'Google Analytics 4, geladen über den Tag Manager, setzt Cookies der Familie _ga. Sie unterscheiden einen Besuch vom nächsten und einen wiederkehrenden Browser von einem neuen, damit wir sehen, wie viele Menschen eine Seite lesen und nicht nur, wie oft sie geladen wurde.',
          'Diese werden erst gesetzt, nachdem Sie Statistik akzeptiert haben. Lehnen Sie ab, bleibt die Analyse Speicherung im Consent Mode abgelehnt und es wird nichts geschrieben.',
          'Microsoft Clarity gehört ebenfalls in diese Gruppe. Es lädt erst, nachdem Sie Statistik akzeptiert haben, und setzt dann eigene Cookies, um einen Besuch für Sitzungsaufzeichnungen und Heatmaps wiederzuerkennen. Lehnen Sie ab, lädt es nicht; widerrufen Sie später, lädt die Seite ohne Clarity neu und seine Cookies auf dieser Seite werden gelöscht.',
          'Mit Clarity speichert Microsoft auch Cookies auf eigenen Domains wie clarity.ms und bing.com. Diese können wir nicht löschen, Sie selbst aber in Ihrem Browser.',
        ],
      },
      marketing: {
        heading: 'Marketing',
        body: [
          'Travelpayouts, ein Reise-Affiliate-Partner. Wenn Sie Marketing erlauben, lädt dessen Skript und kann Cookies setzen, um Buchungen über Partnerlinks zuzuordnen. Ohne Einwilligung in Marketing lädt es nicht.',
          'Es gibt keine Werbenetzwerke auf dieser Seite. Sollte jemals ein weiteres Marketingwerkzeug hinzukommen, ändert sich diese Seite, bevor es live geht.',
        ],
      },
      videos: {
        heading: 'Videos fremder Plattformen, nur mit Ihrer Zustimmung',
        body: [
          'Einige Videos in der Livdar-App stammen von YouTube, Vimeo, Dailymotion, TikTok, Facebook, X oder Pinterest. Solange Sie nicht zustimmen, wird von diesen Plattformen nichts geladen: Sie sehen ein Bild und eine Play-Schaltfläche. Stimmen Sie zu, erhält die Plattform Ihre IP-Adresse und kann nach ihren eigenen Regeln Cookies setzen. Widerrufen Sie, schließen sich die Player und das Bild kehrt zurück; bereits gespeicherte Cookies einer Plattform lassen sich nur in Ihrem Browser löschen.',
        ],
      },
      steuerung: {
        heading: 'Wie Sie das steuern',
        body: [
          'Ueber den Banner. Alle akzeptieren, Ablehnen, oder Einstellungen, wenn Sie Statistik und Marketing getrennt wählen wollen.',
          'Um Ihre Wahl später zu ändern, nutzen Sie den Link "Deine Cookie Entscheidung" unten auf jeder Seite dieser Website: Er öffnet den Banner erneut mit Ihren aktuellen Einstellungen. Das Löschen des Cookies livdar_consent in den Browsereinstellungen hat dieselbe Wirkung.',
          'In der Livdar-App können Sie unter „Privacy settings“ jederzeit alle Entscheidungen ändern, auch die zu Videos. Ablehnen im Banner dieser Seite schaltet auch Videos ab; Alle akzeptieren ist hier keine Zustimmung zu Videos. Wer nur livdar_consent löscht, beendet eine Zustimmung zu Videos nicht: Löschen Sie dafür auch livdar_media.',
          'Jeder größere Browser erlaubt außerdem, Cookies vollständig zu blockieren. Die Seite funktioniert auch dann, fragt aber bei jedem Besuch erneut, und eine Anmeldung ist nicht möglich.',
        ],
      },
    },
    faq: [
      {
        q: 'Wie viele Cookies setzt Livdar selbst?',
        a: 'Höchstens drei: livdar_consent und livdar_media, jeweils erst nach Ihrer Antwort, und livdar_session, nur wenn Sie sich anmelden.',
      },
      {
        q: 'Was passiert bei Ablehnen?',
        a: 'Es werden keine Analyse Cookies geschrieben und der Consent Mode bleibt abgelehnt. Videos fremder Plattformen bleiben aus. Gespeichert werden nur Ihre Antworten.',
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
