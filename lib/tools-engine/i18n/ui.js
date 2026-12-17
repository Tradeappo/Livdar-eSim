import { MESSAGES_FULL } from './messages.js';

// Interface strings and number words for localized engine tool pages.
//
// Only the locales with measured search demand for a built tool are here
// (see docs/seo-microtools/LOCALIZATION.md). English stays in the components
// and in format.js, unchanged, so the published English pages do not move.

export const TOOL_LOCALES = {
  de: { intl: 'de-DE', currency: 'EUR', market: 'DE' },
  es: { intl: 'es-ES', currency: 'EUR', market: 'ES' },
  pl: { intl: 'pl-PL', currency: 'PLN', market: 'PL' },
  pt: { intl: 'pt-BR', currency: 'BRL', market: 'BR' },
  ja: { intl: 'ja-JP', currency: 'JPY', market: 'JP' },
  id: { intl: 'id-ID', currency: 'IDR', market: 'ID' },
  ko: { intl: 'ko-KR', currency: 'KRW', market: 'KR' },
  fr: { intl: 'fr-FR', currency: 'EUR', market: 'FR' },
  it: { intl: 'it-IT', currency: 'EUR', market: 'IT' },
};

export const UI = {
  de: {
    hubTitle: 'Kostenlose Rechner für Reisen, Umzug und Arbeit | LIVDAR', hubDescription: 'Kostenlose Rechner von LIVDAR: Stundenlohn, Arbeitstage, Stromkosten, Flughafen in der Nähe und mehr. Sofort im Browser, ohne Anmeldung.', hubH1: 'Rechner für Reisen, Umzug und Arbeit', hubIntro: 'Schnelle, kostenlose Rechner. Alles wird in Ihrem Browser berechnet.',
    allTools: 'Alle Tools', tools: 'Tools', previewHold: 'Vorschau: wartet auf Freigabe. Nicht indexiert und nicht verlinkt.', previewBlocked: 'Vorschau: gesperrt, nicht zur Veröffentlichung.',
    continueIn: 'Weiter in LIVDAR', shortAnswer: 'Die kurze Antwort', examples: 'Rechenbeispiele', input: 'Eingabe', result: 'Ergebnis', howItWorks: 'So wird gerechnet',
    limits: 'Grenzen und Annahmen', sources: 'Quellen und Prüfung', noSources: 'Dieses Tool nutzt keine externen Daten: Es rechnet mit Ihren Eingaben, wie unter „So wird gerechnet“ beschrieben.',
    reviewed: 'Methode geprüft am', related: 'Ähnliche Tools', faq: 'Fragen', moreOptions: 'Weitere Optionen', loading: 'Rechner wird geladen…', loadingPlaces: 'Flughäfen und Städte werden geladen…',
    checkValue: 'Bitte diesen Wert prüfen.', checkValues: 'Bitte die Werte oben prüfen.', addRow: 'Zeile hinzufügen', removeRow: 'Zeile entfernen', useLocation: 'Meinen Standort verwenden', locating: 'Standort wird ermittelt…',
    yourLocation: 'Ihr Standort', noGeo: 'Standort ist in diesem Browser nicht verfügbar.', geoDenied: 'Standort nicht verfügbar. Bitte einen Ort eingeben.', city: 'Stadt', yes: 'ja', no: 'nein', row: 'Zeile', rows: 'Zeilen',
    simulation: 'Eine mathematische Simulation mit Ihren Eingaben, keine Finanz-, Steuer- oder Rechtsberatung. Verbindliche Zahlen nennen Ihre Bank, Ihr Kreditgeber oder die Steuerbehörde.',
    resultOf: (n) => `Ergebnis: ${n}`, inCity: '{label} in {city}', languages: 'Sprachen',
    cta: { pulse: ['Pulse öffnen', 'Was jetzt in Ihrer Stadt passiert.'], areas: ['Viertel entdecken', 'Stadtviertel und wie es sich dort lebt.'], work: ['Jobs finden', 'Aktuelle Stellen nach Stadt.'], stay: ['Unterkunft finden', 'Unterkünfte nach Viertel.'], move: ['Unterwegs planen', 'Flughäfen, Bahn und Metro mit Linienstatus.'], walkingTour: ['Stadtrundgänge ansehen', 'Videos aus den Straßen der LIVDAR-Städte.'] },
  },
  es: {
    hubTitle: 'Calculadoras gratis para viajar y mudarse | LIVDAR', hubDescription: 'Calculadoras gratuitas de LIVDAR: días entre fechas, aeropuerto más cercano y más. Al instante en el navegador, sin registro.', hubH1: 'Calculadoras para viajar, mudarse y trabajar', hubIntro: 'Herramientas rápidas y gratuitas. Todo se calcula en tu navegador.',
    allTools: 'Todas las herramientas', tools: 'Herramientas', previewHold: 'Vista previa: pendiente de aprobación. No indexada ni enlazada.', previewBlocked: 'Vista previa: bloqueada, no se publica.',
    continueIn: 'Sigue en LIVDAR', shortAnswer: 'La respuesta corta', examples: 'Ejemplos resueltos', input: 'Datos', result: 'Resultado', howItWorks: 'Cómo se calcula',
    limits: 'Límites y supuestos', sources: 'Fuentes y revisión', noSources: 'Esta herramienta no usa datos externos: calcula con los valores que introduces, como se explica en «Cómo se calcula».',
    reviewed: 'Método revisado el', related: 'Herramientas relacionadas', faq: 'Preguntas', moreOptions: 'Más opciones', loading: 'Cargando la calculadora…', loadingPlaces: 'Cargando aeropuertos y ciudades…',
    checkValue: 'Revisa este valor.', checkValues: 'Revisa los valores de arriba.', addRow: 'Añadir fila', removeRow: 'Quitar fila', useLocation: 'Usar mi ubicación', locating: 'Buscando tu ubicación…',
    yourLocation: 'Tu ubicación', noGeo: 'La ubicación no está disponible en este navegador.', geoDenied: 'Ubicación no disponible. Escribe un lugar.', city: 'Ciudad', yes: 'sí', no: 'no', row: 'fila', rows: 'filas',
    simulation: 'Una simulación matemática con tus datos, no asesoramiento financiero, fiscal ni jurídico. Las cifras vinculantes las da tu banco, tu prestamista o la administración tributaria.',
    resultOf: (n) => `Resultado: ${n}`, inCity: '{label} en {city}', languages: 'Idiomas',
    cta: { pulse: ['Abrir Pulse', 'Lo que pasa ahora en tu ciudad.'], areas: ['Explorar barrios', 'Barrios y cómo es vivir en ellos.'], work: ['Buscar trabajo', 'Ofertas de empleo por ciudad.'], stay: ['Buscar alojamiento', 'Alojamientos por barrio.'], move: ['Planear cómo moverte', 'Aeropuertos, tren y metro con estado de las líneas.'], walkingTour: ['Ver paseos', 'Vídeos a pie de calle de las ciudades de LIVDAR.'] },
  },
  pl: {
    hubTitle: 'Darmowe kalkulatory do podróży i pracy | LIVDAR', hubDescription: 'Darmowe kalkulatory LIVDAR: stawka godzinowa, najbliższe lotnisko, czas lotu i więcej. Od razu w przeglądarce, bez rejestracji.', hubH1: 'Kalkulatory do podróży, przeprowadzki i pracy', hubIntro: 'Szybkie, darmowe narzędzia. Wszystko liczy się w Twojej przeglądarce.',
    allTools: 'Wszystkie narzędzia', tools: 'Narzędzia', previewHold: 'Podgląd: czeka na zatwierdzenie. Nieindeksowane i niepodlinkowane.', previewBlocked: 'Podgląd: zablokowane, nie do publikacji.',
    continueIn: 'Kontynuuj w LIVDAR', shortAnswer: 'Krótka odpowiedź', examples: 'Przykłady obliczeń', input: 'Dane', result: 'Wynik', howItWorks: 'Jak to liczymy',
    limits: 'Ograniczenia i założenia', sources: 'Źródła i weryfikacja', noSources: 'To narzędzie nie korzysta z danych zewnętrznych: liczy na podstawie wpisanych wartości, jak opisano w części „Jak to liczymy”.',
    reviewed: 'Metodę sprawdzono', related: 'Podobne narzędzia', faq: 'Pytania', moreOptions: 'Więcej opcji', loading: 'Ładowanie kalkulatora…', loadingPlaces: 'Ładowanie lotnisk i miast…',
    checkValue: 'Sprawdź tę wartość.', checkValues: 'Sprawdź wartości powyżej.', addRow: 'Dodaj wiersz', removeRow: 'Usuń wiersz', useLocation: 'Użyj mojej lokalizacji', locating: 'Szukamy Twojej lokalizacji…',
    yourLocation: 'Twoja lokalizacja', noGeo: 'Lokalizacja nie jest dostępna w tej przeglądarce.', geoDenied: 'Lokalizacja niedostępna. Wpisz miejsce.', city: 'Miasto', yes: 'tak', no: 'nie', row: 'wiersz', rows: 'wiersze',
    simulation: 'Symulacja matematyczna na podstawie Twoich danych, a nie porada finansowa, podatkowa ani prawna. Wiążące kwoty podaje bank, kredytodawca lub urząd skarbowy.',
    resultOf: (n) => `Wynik: ${n}`, inCity: '{label}: {city}', languages: 'Języki',
    cta: { pulse: ['Otwórz Pulse', 'Co dzieje się teraz w Twoim mieście.'], areas: ['Poznaj dzielnice', 'Dzielnice i jak się w nich mieszka.'], work: ['Znajdź pracę', 'Aktualne oferty pracy według miasta.'], stay: ['Znajdź nocleg', 'Noclegi według dzielnicy.'], move: ['Zaplanuj dojazdy', 'Lotniska, kolej i metro ze statusem linii.'], walkingTour: ['Obejrzyj spacery', 'Nagrania z ulic miast w LIVDAR.'] },
  },
  pt: {
    hubTitle: 'Calculadoras grátis para viagem e mudança | LIVDAR', hubDescription: 'Calculadoras gratuitas do LIVDAR: salário por hora, aeroporto mais próximo, milhas aéreas e mais. Na hora, no navegador, sem cadastro.', hubH1: 'Calculadoras para viagem, mudança e trabalho', hubIntro: 'Ferramentas rápidas e gratuitas. Tudo é calculado no seu navegador.',
    allTools: 'Todas as ferramentas', tools: 'Ferramentas', previewHold: 'Prévia: aguardando aprovação. Não indexada e sem links.', previewBlocked: 'Prévia: bloqueada, não será publicada.',
    continueIn: 'Continue no LIVDAR', shortAnswer: 'A resposta curta', examples: 'Exemplos resolvidos', input: 'Dados', result: 'Resultado', howItWorks: 'Como é calculado',
    limits: 'Limites e premissas', sources: 'Fontes e revisão', noSources: 'Esta ferramenta não usa dados externos: calcula com os valores que você digita, como explicado em “Como é calculado”.',
    reviewed: 'Método revisado em', related: 'Ferramentas relacionadas', faq: 'Perguntas', moreOptions: 'Mais opções', loading: 'Carregando a calculadora…', loadingPlaces: 'Carregando aeroportos e cidades…',
    checkValue: 'Confira este valor.', checkValues: 'Confira os valores acima.', addRow: 'Adicionar linha', removeRow: 'Remover linha', useLocation: 'Usar minha localização', locating: 'Buscando sua localização…',
    yourLocation: 'Sua localização', noGeo: 'A localização não está disponível neste navegador.', geoDenied: 'Localização indisponível. Digite um lugar.', city: 'Cidade', yes: 'sim', no: 'não', row: 'linha', rows: 'linhas',
    simulation: 'Uma simulação matemática com os seus dados, não aconselhamento financeiro, fiscal ou jurídico. Os valores vinculativos são os do seu banco, credor ou da autoridade tributária.',
    resultOf: (n) => `Resultado: ${n}`, inCity: '{label} em {city}', languages: 'Idiomas',
    cta: { pulse: ['Abrir o Pulse', 'O que está acontecendo agora na sua cidade.'], areas: ['Explorar bairros', 'Bairros e como é morar neles.'], work: ['Encontrar trabalho', 'Vagas atuais por cidade.'], stay: ['Encontrar hospedagem', 'Hospedagens por bairro.'], move: ['Planejar deslocamentos', 'Aeroportos, trem e metrô com status das linhas.'], walkingTour: ['Ver passeios a pé', 'Vídeos nas ruas das cidades do LIVDAR.'] },
  },
  ja: {
    hubTitle: '旅行と仕事に役立つ無料計算ツール | LIVDAR', hubDescription: 'LIVDARの無料計算ツール: 時差計算、最寄りの空港など。登録不要で、ブラウザですぐに使えます。', hubH1: '旅行、引っ越し、仕事の計算ツール', hubIntro: 'すばやく使える無料ツール。計算はすべてお使いのブラウザで行います。',
    allTools: 'すべてのツール', tools: 'ツール', previewHold: 'プレビュー: 承認待ちです。インデックスされず、リンクもされていません。', previewBlocked: 'プレビュー: 公開対象外です。',
    continueIn: 'LIVDARで続ける', shortAnswer: '簡単な答え', examples: '計算例', input: '入力', result: '結果', howItWorks: '計算方法',
    limits: '制限と前提', sources: '出典と確認', noSources: 'このツールは外部データを使いません。入力した値だけで「計算方法」のとおりに計算します。',
    reviewed: '方法の確認日', related: '関連ツール', faq: 'よくある質問', moreOptions: 'その他のオプション', loading: '計算ツールを読み込んでいます…', loadingPlaces: '空港と都市を読み込んでいます…',
    checkValue: 'この値を確認してください。', checkValues: '上の値を確認してください。', addRow: '行を追加', removeRow: '行を削除', useLocation: '現在地を使う', locating: '現在地を取得しています…',
    yourLocation: '現在地', noGeo: 'このブラウザでは位置情報を利用できません。', geoDenied: '位置情報を取得できません。場所を入力してください。', city: '都市', yes: 'はい', no: 'いいえ', row: '行', rows: '行',
    simulation: '入力値にもとづく数学的なシミュレーションであり、金融・税務・法律上の助言ではありません。確定した金額は銀行、貸し手、税務当局にご確認ください。',
    resultOf: (n) => `${n}の結果`, inCity: '{city}で{label}', languages: '言語',
    cta: { pulse: ['Pulseを開く', 'あなたの街でいま起きていること。'], areas: ['エリアを見る', '街の各エリアと暮らしの様子。'], work: ['仕事を探す', '都市別の最新求人。'], stay: ['宿を探す', 'エリア別の宿泊先。'], move: ['移動を計画する', '空港、鉄道、地下鉄と運行状況。'], walkingTour: ['街歩き動画を見る', 'LIVDARの都市のストリート動画。'] },
  },
  id: {
    hubTitle: 'Kalkulator gratis untuk perjalanan | LIVDAR', hubDescription: 'Kalkulator gratis dari LIVDAR: bandara terdekat dan lainnya. Langsung di browser, tanpa mendaftar.', hubH1: 'Kalkulator untuk perjalanan, pindahan, dan kerja', hubIntro: 'Alat cepat dan gratis. Semua dihitung di browser Anda.',
    allTools: 'Semua alat', tools: 'Alat', previewHold: 'Pratinjau: menunggu persetujuan. Tidak diindeks dan tidak ditautkan.', previewBlocked: 'Pratinjau: diblokir, tidak untuk dipublikasikan.',
    continueIn: 'Lanjutkan di LIVDAR', shortAnswer: 'Jawaban singkat', examples: 'Contoh perhitungan', input: 'Masukan', result: 'Hasil', howItWorks: 'Cara menghitung',
    limits: 'Batasan dan asumsi', sources: 'Sumber dan pemeriksaan', noSources: 'Alat ini tidak memakai data dari luar: perhitungan hanya dari nilai yang Anda masukkan, seperti dijelaskan di Cara menghitung.',
    reviewed: 'Metode diperiksa pada', related: 'Alat terkait', faq: 'Pertanyaan', moreOptions: 'Opsi lainnya', loading: 'Memuat kalkulator…', loadingPlaces: 'Memuat bandara dan kota…',
    checkValue: 'Periksa nilai ini.', checkValues: 'Periksa nilai di atas.', addRow: 'Tambah baris', removeRow: 'Hapus baris', useLocation: 'Gunakan lokasi saya', locating: 'Mencari lokasi Anda…',
    yourLocation: 'Lokasi Anda', noGeo: 'Lokasi tidak tersedia di browser ini.', geoDenied: 'Lokasi tidak tersedia. Ketik sebuah tempat.', city: 'Kota', yes: 'ya', no: 'tidak', row: 'baris', rows: 'baris',
    simulation: 'Simulasi matematis dari data Anda, bukan nasihat keuangan, pajak, atau hukum. Angka yang mengikat berasal dari bank, pemberi pinjaman, atau otoritas pajak Anda.',
    resultOf: (n) => `Hasil ${n}`, inCity: '{label} di {city}', languages: 'Bahasa',
    cta: { pulse: ['Buka Pulse', 'Apa yang terjadi di kota Anda sekarang.'], areas: ['Jelajahi kawasan', 'Kawasan kota dan suasana tinggal di sana.'], work: ['Cari kerja', 'Lowongan terbaru per kota.'], stay: ['Cari penginapan', 'Penginapan per kawasan.'], move: ['Rencanakan perjalanan', 'Bandara, kereta dan metro dengan status jalur.'], walkingTour: ['Tonton jalan kaki', 'Video jalanan kota-kota di LIVDAR.'] },
  },
  ko: {
    hubTitle: '여행과 업무를 위한 무료 계산기 | LIVDAR', hubDescription: 'LIVDAR 무료 계산기: 시차 계산 등. 가입 없이 브라우저에서 바로 사용할 수 있습니다.', hubH1: '여행, 이사, 업무를 위한 계산기', hubIntro: '빠르고 무료인 도구. 모든 계산은 브라우저에서 이루어집니다.',
    allTools: '모든 도구', tools: '도구', previewHold: '미리보기: 승인 대기 중입니다. 색인되지 않으며 링크되지 않습니다.', previewBlocked: '미리보기: 게시 대상이 아닙니다.',
    continueIn: 'LIVDAR에서 계속하기', shortAnswer: '간단한 답', examples: '계산 예시', input: '입력', result: '결과', howItWorks: '계산 방법',
    limits: '한계와 가정', sources: '출처와 검토', noSources: '이 도구는 외부 데이터를 쓰지 않습니다. 입력한 값만으로 계산 방법에 설명된 대로 계산합니다.',
    reviewed: '방법 검토일', related: '관련 도구', faq: '자주 묻는 질문', moreOptions: '추가 옵션', loading: '계산기를 불러오는 중…', loadingPlaces: '공항과 도시를 불러오는 중…',
    checkValue: '이 값을 확인하세요.', checkValues: '위의 값을 확인하세요.', addRow: '행 추가', removeRow: '행 삭제', useLocation: '내 위치 사용', locating: '위치를 찾는 중…',
    yourLocation: '내 위치', noGeo: '이 브라우저에서는 위치를 사용할 수 없습니다.', geoDenied: '위치를 사용할 수 없습니다. 장소를 입력하세요.', city: '도시', yes: '예', no: '아니요', row: '행', rows: '행',
    simulation: '입력값으로 계산한 수학적 시뮬레이션이며 금융, 세무, 법률 자문이 아닙니다. 확정 금액은 은행, 대출 기관 또는 세무 당국에서 확인하세요.',
    resultOf: (n) => `${n} 결과`, inCity: '{city}: {label}', languages: '언어',
    cta: { pulse: ['Pulse 열기', '지금 우리 도시에서 일어나는 일.'], areas: ['동네 둘러보기', '동네와 그곳의 생활.'], work: ['일자리 찾기', '도시별 최신 채용 정보.'], stay: ['숙소 찾기', '동네별 숙소.'], move: ['이동 계획하기', '공항, 철도, 지하철과 운행 상태.'], walkingTour: ['도보 여행 보기', 'LIVDAR 도시의 거리 영상.'] },
  },
  fr: {
    hubTitle: 'Calculateurs gratuits pour voyager et travailler | LIVDAR', hubDescription: 'Calculateurs gratuits de LIVDAR : nombre de jours entre deux dates, heures travaillées, conversions kg en livres et plus. Directement dans le navigateur, sans inscription.', hubH1: 'Calculateurs pour voyager, déménager et travailler', hubIntro: 'Des outils rapides et gratuits. Tout est calculé dans votre navigateur.',
    allTools: 'Tous les outils', tools: 'Outils', previewHold: 'Aperçu : en attente de validation. Non indexé et sans lien.', previewBlocked: 'Aperçu : bloqué, ne sera pas publié.',
    continueIn: 'Continuer sur LIVDAR', shortAnswer: 'La réponse courte', examples: 'Exemples de calcul', input: 'Données', result: 'Résultat', howItWorks: 'Méthode de calcul',
    limits: 'Limites et hypothèses', sources: 'Sources et vérification', noSources: 'Cet outil n\'utilise aucune donnée externe : il calcule avec les valeurs que vous saisissez, comme expliqué dans « Méthode de calcul ».',
    reviewed: 'Méthode vérifiée le', related: 'Outils similaires', faq: 'Questions', moreOptions: 'Plus d\'options', loading: 'Chargement du calculateur…', loadingPlaces: 'Chargement des aéroports et des villes…',
    checkValue: 'Vérifiez cette valeur.', checkValues: 'Vérifiez les valeurs ci-dessus.', addRow: 'Ajouter une ligne', removeRow: 'Supprimer la ligne', useLocation: 'Utiliser ma position', locating: 'Recherche de votre position…',
    yourLocation: 'Votre position', noGeo: 'La localisation n\'est pas disponible dans ce navigateur.', geoDenied: 'Position indisponible. Saisissez un lieu.', city: 'Ville', yes: 'oui', no: 'non', row: 'ligne', rows: 'lignes',
    simulation: 'Une simulation mathématique à partir de vos données, et non un conseil financier, fiscal ou juridique. Les montants qui vous engagent sont ceux de votre banque, de votre prêteur ou de l\'administration fiscale.',
    resultOf: (n) => `Résultat : ${n}`, inCity: '{label} à {city}', languages: 'Langues',
    cta: { pulse: ['Ouvrir Pulse', 'Ce qui se passe en ce moment dans votre ville.'], areas: ['Découvrir les quartiers', 'Les quartiers et la vie sur place.'], work: ['Trouver un emploi', 'Offres d\'emploi récentes par ville.'], stay: ['Trouver un logement', 'Hébergements par quartier.'], move: ['Organiser vos trajets', 'Aéroports, train et métro avec l\'état des lignes.'], walkingTour: ['Voir les balades', 'Vidéos dans les rues des villes LIVDAR.'] },
  },
  it: {
    hubTitle: 'Calcolatori gratuiti per viaggi e lavoro | LIVDAR', hubDescription: 'Calcolatori gratuiti di LIVDAR: giorni tra due date, ore lavorate, conversione da kg a libbre e altro. Subito nel browser, senza registrazione.', hubH1: 'Calcolatori per viaggiare, traslocare e lavorare', hubIntro: 'Strumenti rapidi e gratuiti. Tutto viene calcolato nel tuo browser.',
    allTools: 'Tutti gli strumenti', tools: 'Strumenti', previewHold: 'Anteprima: in attesa di approvazione. Non indicizzata e senza link.', previewBlocked: 'Anteprima: bloccata, non sarà pubblicata.',
    continueIn: 'Continua su LIVDAR', shortAnswer: 'La risposta breve', examples: 'Esempi di calcolo', input: 'Dati', result: 'Risultato', howItWorks: 'Come si calcola',
    limits: 'Limiti e ipotesi', sources: 'Fonti e verifica', noSources: 'Questo strumento non usa dati esterni: calcola con i valori che inserisci, come spiegato in «Come si calcola».',
    reviewed: 'Metodo verificato il', related: 'Strumenti correlati', faq: 'Domande', moreOptions: 'Altre opzioni', loading: 'Caricamento del calcolatore…', loadingPlaces: 'Caricamento di aeroporti e città…',
    checkValue: 'Controlla questo valore.', checkValues: 'Controlla i valori qui sopra.', addRow: 'Aggiungi riga', removeRow: 'Rimuovi riga', useLocation: 'Usa la mia posizione', locating: 'Ricerca della tua posizione…',
    yourLocation: 'La tua posizione', noGeo: 'La posizione non è disponibile in questo browser.', geoDenied: 'Posizione non disponibile. Scrivi un luogo.', city: 'Città', yes: 'sì', no: 'no', row: 'riga', rows: 'righe',
    simulation: 'Una simulazione matematica con i tuoi dati, non una consulenza finanziaria, fiscale o legale. Gli importi vincolanti sono quelli della tua banca, del finanziatore o dell\'amministrazione fiscale.',
    resultOf: (n) => `Risultato: ${n}`, inCity: '{label} a {city}', languages: 'Lingue',
    cta: { pulse: ['Apri Pulse', 'Cosa succede adesso nella tua città.'], areas: ['Scopri i quartieri', 'I quartieri e com\'è viverci.'], work: ['Trova lavoro', 'Offerte di lavoro recenti per città.'], stay: ['Trova un alloggio', 'Alloggi per quartiere.'], move: ['Pianifica gli spostamenti', 'Aeroporti, treni e metro con lo stato delle linee.'], walkingTour: ['Guarda le passeggiate', 'Video dalle strade delle città LIVDAR.'] },
  },
};

// Words for result formats. Plural forms follow Intl.PluralRules categories.
export const WORDS = {
  de: { year: { one: 'Jahr', other: 'Jahre' }, day: { one: 'Tag', other: 'Tage' }, week: { one: 'Woche', other: 'Wochen' }, month: { one: 'Monat', other: 'Monate' }, h: 'Std.', min: 'Min.', sameTime: 'Gleiche Uhrzeit', sameDay: 'Gleicher Tag', nextDay: 'Nächster Tag', prevDay: 'Vortag', daysShift: 'Tage', cents: 'Cent', tempFeel: { freezing: 'Unter null', cold: 'Kalt', cool: 'Kühl', mild: 'Mild', warm: 'Warm', hot: 'Heiß' }, fits: 'Passt', tooBig: 'Zu groß', none: 'Keine' },
  es: { year: { one: 'año', other: 'años' }, day: { one: 'día', other: 'días' }, week: { one: 'semana', other: 'semanas' }, month: { one: 'mes', other: 'meses' }, h: 'h', min: 'min', sameTime: 'Misma hora', sameDay: 'Mismo día', nextDay: 'Día siguiente', prevDay: 'Día anterior', daysShift: 'días', cents: 'céntimos', tempFeel: { freezing: 'Bajo cero', cold: 'Frío', cool: 'Fresco', mild: 'Templado', warm: 'Cálido', hot: 'Caluroso' }, fits: 'Cabe', tooBig: 'Demasiado grande', none: 'Ninguna' },
  pl: { year: { one: 'rok', few: 'lata', many: 'lat', other: 'roku' }, day: { one: 'dzień', few: 'dni', many: 'dni', other: 'dnia' }, week: { one: 'tydzień', few: 'tygodnie', many: 'tygodni', other: 'tygodnia' }, month: { one: 'miesiąc', few: 'miesiące', many: 'miesięcy', other: 'miesiąca' }, h: 'godz.', min: 'min', sameTime: 'Ta sama godzina', sameDay: 'Ten sam dzień', nextDay: 'Następny dzień', prevDay: 'Poprzedni dzień', daysShift: 'dni', cents: 'groszy', tempFeel: { freezing: 'Mróz', cold: 'Zimno', cool: 'Chłodno', mild: 'Łagodnie', warm: 'Ciepło', hot: 'Gorąco' }, fits: 'Mieści się', tooBig: 'Za duży', none: 'Brak' },
  pt: { year: { one: 'ano', other: 'anos' }, day: { one: 'dia', other: 'dias' }, week: { one: 'semana', other: 'semanas' }, month: { one: 'mês', other: 'meses' }, h: 'h', min: 'min', sameTime: 'Mesmo horário', sameDay: 'Mesmo dia', nextDay: 'Dia seguinte', prevDay: 'Dia anterior', daysShift: 'dias', cents: 'centavos', tempFeel: { freezing: 'Abaixo de zero', cold: 'Frio', cool: 'Fresco', mild: 'Ameno', warm: 'Quente', hot: 'Muito quente' }, fits: 'Cabe', tooBig: 'Grande demais', none: 'Nenhum' },
  ja: { year: { other: '年' }, day: { other: '日' }, week: { other: '週' }, month: { other: 'か月' }, h: '時間', min: '分', sameTime: '同じ時刻', sameDay: '同じ日', nextDay: '翌日', prevDay: '前日', daysShift: '日', cents: 'セント', tight: true, tempFeel: { freezing: '氷点下', cold: '寒い', cool: '涼しい', mild: '穏やか', warm: '暖かい', hot: '暑い' }, fits: '収まる', tooBig: '大きすぎる', none: 'なし' },
  id: { year: { other: 'tahun' }, day: { other: 'hari' }, week: { other: 'minggu' }, month: { other: 'bulan' }, h: 'jam', min: 'mnt', sameTime: 'Waktu sama', sameDay: 'Hari yang sama', nextDay: 'Hari berikutnya', prevDay: 'Hari sebelumnya', daysShift: 'hari', cents: 'sen', tempFeel: { freezing: 'Di bawah nol', cold: 'Dingin', cool: 'Sejuk', mild: 'Sedang', warm: 'Hangat', hot: 'Panas' }, fits: 'Muat', tooBig: 'Terlalu besar', none: 'Tidak ada' },
  ko: { year: { other: '년' }, listSep: ' ', day: { other: '일' }, week: { other: '주' }, month: { other: '개월' }, h: '시간', min: '분', sameTime: '같은 시각', sameDay: '같은 날', nextDay: '다음 날', prevDay: '전날', daysShift: '일', cents: '센트', tight: true, tempFeel: { freezing: '영하', cold: '추움', cool: '선선함', mild: '온화함', warm: '따뜻함', hot: '더움' }, fits: '들어감', tooBig: '너무 큼', none: '없음' },
  fr: { year: { one: 'an', other: 'ans' }, day: { one: 'jour', other: 'jours' }, week: { one: 'semaine', other: 'semaines' }, month: { one: 'mois', other: 'mois' }, h: 'h', min: 'min', sameTime: 'Même heure', sameDay: 'Même jour', nextDay: 'Jour suivant', prevDay: 'Veille', daysShift: 'jours', cents: 'centimes', tempFeel: { freezing: 'Sous zéro', cold: 'Froid', cool: 'Frais', mild: 'Doux', warm: 'Chaud', hot: 'Très chaud' }, fits: 'Ça rentre', tooBig: 'Trop grand', none: 'Aucune' },
  it: { year: { one: 'anno', other: 'anni' }, day: { one: 'giorno', other: 'giorni' }, week: { one: 'settimana', other: 'settimane' }, month: { one: 'mese', other: 'mesi' }, h: 'h', min: 'min', sameTime: 'Stessa ora', sameDay: 'Stesso giorno', nextDay: 'Giorno dopo', prevDay: 'Giorno prima', daysShift: 'giorni', cents: 'centesimi', tempFeel: { freezing: 'Sotto zero', cold: 'Freddo', cool: 'Fresco', mild: 'Mite', warm: 'Caldo', hot: 'Molto caldo' }, fits: 'Ci sta', tooBig: 'Troppo grande', none: 'Nessuna' },
};

// Error and warning messages, by code. A code missing here falls back to the
// English message.
const MESSAGES_REVIEWED = {
  de: { required: 'Bitte ausfüllen.', not_a_number: 'Bitte eine Zahl eingeben.', not_an_integer: 'Bitte eine ganze Zahl eingeben.', below_min: 'Der Wert ist zu klein.', above_max: 'Der Wert ist zu groß.', invalid_date: 'Bitte ein gültiges Datum eingeben.', invalid_datetime: 'Bitte gültiges Datum und Uhrzeit eingeben.', invalid_option: 'Bitte eine Option aus der Liste wählen.', invalid_place: 'Bitte eine Stadt oder einen Flughafen aus den Vorschlägen wählen.', invalid_list: 'Mindestens eine Zeile hinzufügen.', too_few_items: 'Noch eine Zeile hinzufügen.', too_many_items: 'Eine Zeile entfernen.', invalid_k: 'Anzahl eingeben.', data_unavailable: 'Die Flughafenliste wurde nicht geladen. Verbindung prüfen und erneut versuchen.', end_before_start: 'Das Ende liegt vor dem Beginn.', reserve_above_fuel: 'Die Reserve ist größer als der Tankinhalt.', same_place: 'Beide Orte sind gleich oder weniger als 1 km voneinander entfernt.' },
  es: { required: 'Rellena este campo.', not_a_number: 'Introduce un número.', not_an_integer: 'Introduce un número entero.', below_min: 'El valor es demasiado pequeño.', above_max: 'El valor es demasiado grande.', invalid_date: 'Introduce una fecha válida.', invalid_option: 'Elige una opción de la lista.', invalid_place: 'Elige una ciudad o un aeropuerto de las sugerencias.', invalid_k: 'Indica cuántos mostrar.', data_unavailable: 'No se pudo cargar la lista de aeropuertos. Revisa la conexión e inténtalo de nuevo.', end_before_start: 'El final es anterior al inicio.' },
  pl: { required: 'Uzupełnij to pole.', not_a_number: 'Wpisz liczbę.', not_an_integer: 'Wpisz liczbę całkowitą.', below_min: 'Wartość jest za mała.', above_max: 'Wartość jest za duża.', invalid_option: 'Wybierz opcję z listy.', invalid_place: 'Wybierz miasto lub lotnisko z podpowiedzi.', invalid_k: 'Wpisz, ile pokazać.', data_unavailable: 'Nie udało się wczytać listy lotnisk. Sprawdź połączenie i spróbuj ponownie.', same_place: 'Oba miejsca są takie same lub oddalone o mniej niż 1 km.' },
  pt: { required: 'Preencha este campo.', not_a_number: 'Digite um número.', not_an_integer: 'Digite um número inteiro.', below_min: 'O valor é pequeno demais.', above_max: 'O valor é grande demais.', invalid_option: 'Escolha uma opção da lista.', invalid_place: 'Escolha uma cidade ou um aeroporto das sugestões.', invalid_k: 'Informe quantos mostrar.', data_unavailable: 'Não foi possível carregar a lista de aeroportos. Verifique a conexão e tente de novo.', reserve_above_fuel: 'A reserva é maior que o combustível no tanque.', same_place: 'Os dois lugares são iguais ou estão a menos de 1 km.', fees_above_cash_price: 'As taxas são maiores que o preço em dinheiro, então pagar com pontos sai mais caro.' },
  ja: { required: '入力してください。', invalid_datetime: '有効な日時を入力してください。', invalid_zone: 'リストからタイムゾーンを選んでください。', invalid_option: 'リストから選んでください。', invalid_place: '候補から都市または空港を選んでください。', invalid_k: '表示する数を入力してください。', data_unavailable: '空港リストを読み込めませんでした。接続を確認して、もう一度お試しください。', nonexistent_local_time: 'この日時は存在しません。夏時間で時計が進む時間帯です。1時間後の時刻を選んでください。', ambiguous_local_time: 'この日は時計が戻るため、この時刻が2回あります。1回目を使っています。その他のオプションで変更できます。' },
  id: { required: 'Isi kolom ini.', invalid_place: 'Pilih kota atau bandara dari saran.', invalid_k: 'Masukkan jumlah yang ditampilkan.', not_an_integer: 'Masukkan bilangan bulat.', below_min: 'Nilainya terlalu kecil.', above_max: 'Nilainya terlalu besar.', data_unavailable: 'Daftar bandara tidak termuat. Periksa koneksi lalu coba lagi.' },
  ko: { required: '입력하세요.', invalid_datetime: '올바른 날짜와 시간을 입력하세요.', invalid_zone: '목록에서 시간대를 선택하세요.', invalid_option: '목록에서 선택하세요.', nonexistent_local_time: '이 날짜에는 존재하지 않는 시각입니다. 서머타임으로 시계가 앞당겨집니다. 한 시간 뒤의 시각을 선택하세요.', ambiguous_local_time: '이 날은 시계가 뒤로 가서 이 시각이 두 번 있습니다. 첫 번째를 사용했으며 추가 옵션에서 바꿀 수 있습니다.' },
};

// The reviewed strings above win over the complete set in messages.js.
export const MESSAGES_L10N = Object.fromEntries(Object.keys(MESSAGES_FULL).map((l) => [l, { ...MESSAGES_FULL[l], ...(MESSAGES_REVIEWED[l] || {}) }]));
