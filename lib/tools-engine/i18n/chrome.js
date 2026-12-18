// The words around every Toolkit page: the menu, the search button, the two
// cards into the app, the app's five sections in the dock, and the footer.
// One entry per language; English is what the published pages show today, and
// a language without an entry falls back to English. Analytics keep the
// English label (cta_label) so reports compare like with like.
//
// To add a language: add an entry with every key of `en` (the test
// tests/tools-engine-scale.test.mjs checks the keys).

export const CHROME = {
  en: {
    openMenu: 'Open menu', searchTools: 'Search tools', explore: 'Explore LIVDAR', close: 'Close', toolkit: 'Toolkit', footer: 'Footer',
    allTools: 'All tools', privacy: 'Privacy', cookies: 'Cookies', sections: 'LIVDAR sections',
    quick: { walkingTour: ['Walking Tour', 'Explore cities on video'], explore: ['Explore Cities', 'Discover local life'] },
    footerExplore: 'Explore',
    tabs: { Pulse: 'Pulse', Areas: 'Areas', Work: 'Work', Stay: 'Stay', Move: 'Move' },
  },
  de: {
    openMenu: 'Menü öffnen', searchTools: 'Tools suchen', explore: 'LIVDAR entdecken', close: 'Schließen', toolkit: 'Tools', footer: 'Fußzeile',
    allTools: 'Alle Tools', privacy: 'Datenschutz', cookies: 'Cookies', sections: 'LIVDAR-Bereiche',
    quick: { walkingTour: ['Walking Tour', 'Städte im Video erkunden'], explore: ['Städte entdecken', 'Das Leben vor Ort kennenlernen'] },
    footerExplore: 'Entdecken',
    tabs: { Pulse: 'Pulse', Areas: 'Viertel', Work: 'Arbeit', Stay: 'Wohnen', Move: 'Unterwegs' },
  },
  es: {
    openMenu: 'Abrir menú', searchTools: 'Buscar herramientas', explore: 'Explorar LIVDAR', close: 'Cerrar', toolkit: 'Herramientas', footer: 'Pie de página',
    allTools: 'Todas las herramientas', privacy: 'Privacidad', cookies: 'Cookies', sections: 'Secciones de LIVDAR',
    quick: { walkingTour: ['Walking Tour', 'Recorre ciudades en vídeo'], explore: ['Explorar ciudades', 'Descubre la vida local'] },
    footerExplore: 'Explorar',
    tabs: { Pulse: 'Pulse', Areas: 'Barrios', Work: 'Trabajo', Stay: 'Alojamiento', Move: 'Moverse' },
  },
  pl: {
    openMenu: 'Otwórz menu', searchTools: 'Szukaj narzędzi', explore: 'Odkryj LIVDAR', close: 'Zamknij', toolkit: 'Narzędzia', footer: 'Stopka',
    allTools: 'Wszystkie narzędzia', privacy: 'Prywatność', cookies: 'Pliki cookie', sections: 'Sekcje LIVDAR',
    quick: { walkingTour: ['Walking Tour', 'Zwiedzaj miasta na wideo'], explore: ['Odkrywaj miasta', 'Poznaj lokalne życie'] },
    footerExplore: 'Odkrywaj',
    tabs: { Pulse: 'Pulse', Areas: 'Dzielnice', Work: 'Praca', Stay: 'Nocleg', Move: 'Podróż' },
  },
  pt: {
    openMenu: 'Abrir menu', searchTools: 'Buscar ferramentas', explore: 'Explorar o LIVDAR', close: 'Fechar', toolkit: 'Ferramentas', footer: 'Rodapé',
    allTools: 'Todas as ferramentas', privacy: 'Privacidade', cookies: 'Cookies', sections: 'Seções do LIVDAR',
    quick: { walkingTour: ['Walking Tour', 'Explore cidades em vídeo'], explore: ['Explorar cidades', 'Descubra a vida local'] },
    footerExplore: 'Explorar',
    tabs: { Pulse: 'Pulse', Areas: 'Bairros', Work: 'Trabalho', Stay: 'Hospedagem', Move: 'Deslocamento' },
  },
  ja: {
    openMenu: 'メニューを開く', searchTools: 'ツールを検索', explore: 'LIVDARを見る', close: '閉じる', toolkit: 'ツール', footer: 'フッター',
    allTools: 'すべてのツール', privacy: 'プライバシー', cookies: 'Cookie', sections: 'LIVDARのセクション',
    quick: { walkingTour: ['Walking Tour', '動画で街を歩く'], explore: ['街を探す', '地元の暮らしを知る'] },
    footerExplore: '探す',
    tabs: { Pulse: 'Pulse', Areas: 'エリア', Work: '仕事', Stay: '滞在', Move: '移動' },
  },
  id: {
    openMenu: 'Buka menu', searchTools: 'Cari alat', explore: 'Jelajahi LIVDAR', close: 'Tutup', toolkit: 'Alat', footer: 'Footer',
    allTools: 'Semua alat', privacy: 'Privasi', cookies: 'Cookie', sections: 'Bagian LIVDAR',
    quick: { walkingTour: ['Walking Tour', 'Jelajahi kota lewat video'], explore: ['Jelajahi kota', 'Kenali kehidupan lokal'] },
    footerExplore: 'Jelajahi',
    tabs: { Pulse: 'Pulse', Areas: 'Kawasan', Work: 'Kerja', Stay: 'Menginap', Move: 'Perjalanan' },
  },
  ko: {
    openMenu: '메뉴 열기', searchTools: '도구 검색', explore: 'LIVDAR 둘러보기', close: '닫기', toolkit: '도구', footer: '푸터',
    allTools: '모든 도구', privacy: '개인정보', cookies: '쿠키', sections: 'LIVDAR 섹션',
    quick: { walkingTour: ['Walking Tour', '영상으로 도시 걷기'], explore: ['도시 둘러보기', '현지 생활 알아보기'] },
    footerExplore: '둘러보기',
    tabs: { Pulse: 'Pulse', Areas: '동네', Work: '일자리', Stay: '숙소', Move: '이동' },
  },
  fr: {
    openMenu: 'Ouvrir le menu', searchTools: 'Rechercher un outil', explore: 'Explorer LIVDAR', close: 'Fermer', toolkit: 'Outils', footer: 'Pied de page',
    allTools: 'Tous les outils', privacy: 'Confidentialité', cookies: 'Cookies', sections: 'Rubriques LIVDAR',
    quick: { walkingTour: ['Walking Tour', 'Explorer les villes en vidéo'], explore: ['Explorer les villes', 'Découvrir la vie locale'] },
    footerExplore: 'Explorer',
    tabs: { Pulse: 'Pulse', Areas: 'Quartiers', Work: 'Emploi', Stay: 'Logement', Move: 'Trajets' },
  },
  it: {
    openMenu: 'Apri il menu', searchTools: 'Cerca strumenti', explore: 'Esplora LIVDAR', close: 'Chiudi', toolkit: 'Strumenti', footer: 'Piè di pagina',
    allTools: 'Tutti gli strumenti', privacy: 'Privacy', cookies: 'Cookie', sections: 'Sezioni di LIVDAR',
    quick: { walkingTour: ['Walking Tour', 'Esplora le città in video'], explore: ['Esplora le città', 'Scopri la vita locale'] },
    footerExplore: 'Esplora',
    tabs: { Pulse: 'Pulse', Areas: 'Quartieri', Work: 'Lavoro', Stay: 'Alloggio', Move: 'Spostamenti' },
  },
  hu: {
    openMenu: 'Menü megnyitása', searchTools: 'Eszközök keresése', explore: 'A LIVDAR felfedezése', close: 'Bezárás', toolkit: 'Eszközök', footer: 'Lábléc',
    allTools: 'Összes eszköz', privacy: 'Adatvédelem', cookies: 'Sütik', sections: 'LIVDAR részlegek',
    quick: { walkingTour: ['Walking Tour', 'Városok videón'], explore: ['Városok felfedezése', 'Ismerje meg a helyi életet'] },
    footerExplore: 'Felfedezés',
    tabs: { Pulse: 'Pulse', Areas: 'Környékek', Work: 'Munka', Stay: 'Szállás', Move: 'Közlekedés' },
  },
  ro: {
    openMenu: 'Deschide meniul', searchTools: 'Caută instrumente', explore: 'Explorează LIVDAR', close: 'Închide', toolkit: 'Instrumente', footer: 'Subsol',
    allTools: 'Toate instrumentele', privacy: 'Confidențialitate', cookies: 'Cookie-uri', sections: 'Secțiunile LIVDAR',
    quick: { walkingTour: ['Walking Tour', 'Explorează orașe în video'], explore: ['Explorează orașe', 'Descoperă viața locală'] },
    footerExplore: 'Explorează',
    tabs: { Pulse: 'Pulse', Areas: 'Cartiere', Work: 'Muncă', Stay: 'Cazare', Move: 'Transport' },
  },
};

export const chrome = (lang) => CHROME[lang] || CHROME.en;
