// Locale settings and number words, the part of the interface strings the
// formatter needs. Apart from ui.js so the tool in the browser loads these
// and not the interface and message texts of every language.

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

export const WORDS = {
  de: { year: { one: 'Jahr', other: 'Jahre' }, day: { one: 'Tag', other: 'Tage' }, week: { one: 'Woche', other: 'Wochen' }, month: { one: 'Monat', other: 'Monate' }, h: 'Std.', min: 'Min.', sameTime: 'Gleiche Uhrzeit', sameDay: 'Gleicher Tag', nextDay: 'Nächster Tag', prevDay: 'Vortag', daysShift: 'Tage', cents: 'Cent', tempFeel: { freezing: 'Unter null', cold: 'Kalt', cool: 'Kühl', mild: 'Mild', warm: 'Warm', hot: 'Heiß' }, fits: 'Passt', tooBig: 'Zu groß', none: 'Keine' },
  es: { year: { one: 'año', other: 'años' }, day: { one: 'día', other: 'días' }, week: { one: 'semana', other: 'semanas' }, month: { one: 'mes', other: 'meses' }, h: 'h', min: 'min', sameTime: 'Misma hora', sameDay: 'Mismo día', nextDay: 'Día siguiente', prevDay: 'Día anterior', daysShift: 'días', cents: 'céntimos', tempFeel: { freezing: 'Bajo cero', cold: 'Frío', cool: 'Fresco', mild: 'Templado', warm: 'Cálido', hot: 'Caluroso' }, fits: 'Cabe', tooBig: 'Demasiado grande', none: 'Ninguna' },
  pl: { year: { one: 'rok', few: 'lata', many: 'lat', other: 'roku' }, day: { one: 'dzień', few: 'dni', many: 'dni', other: 'dnia' }, week: { one: 'tydzień', few: 'tygodnie', many: 'tygodni', other: 'tygodnia' }, month: { one: 'miesiąc', few: 'miesiące', many: 'miesięcy', other: 'miesiąca' }, h: 'godz.', min: 'min', sameTime: 'Ta sama godzina', sameDay: 'Ten sam dzień', nextDay: 'Następny dzień', prevDay: 'Poprzedni dzień', daysShift: 'dni', cents: 'groszy', tempFeel: { freezing: 'Mróz', cold: 'Zimno', cool: 'Chłodno', mild: 'Łagodnie', warm: 'Ciepło', hot: 'Gorąco' }, fits: 'Mieści się', tooBig: 'Za duży', none: 'Brak' },
  pt: { year: { one: 'ano', other: 'anos' }, day: { one: 'dia', other: 'dias' }, week: { one: 'semana', other: 'semanas' }, month: { one: 'mês', other: 'meses' }, h: 'h', min: 'min', sameTime: 'Mesmo horário', sameDay: 'Mesmo dia', nextDay: 'Dia seguinte', prevDay: 'Dia anterior', daysShift: 'dias', cents: 'centavos', tempFeel: { freezing: 'Abaixo de zero', cold: 'Frio', cool: 'Fresco', mild: 'Ameno', warm: 'Quente', hot: 'Muito quente' }, fits: 'Cabe', tooBig: 'Grande demais', none: 'Nenhum' },
  ja: { year: { other: '年' }, ageYear: { other: '歳' }, day: { other: '日' }, week: { other: '週' }, month: { other: 'か月' }, h: '時間', min: '分', sameTime: '同じ時刻', sameDay: '同じ日', nextDay: '翌日', prevDay: '前日', daysShift: '日', cents: 'セント', tight: true, tempFeel: { freezing: '氷点下', cold: '寒い', cool: '涼しい', mild: '穏やか', warm: '暖かい', hot: '暑い' }, fits: '収まる', tooBig: '大きすぎる', none: 'なし' },
  id: { year: { other: 'tahun' }, day: { other: 'hari' }, week: { other: 'minggu' }, month: { other: 'bulan' }, h: 'jam', min: 'mnt', sameTime: 'Waktu sama', sameDay: 'Hari yang sama', nextDay: 'Hari berikutnya', prevDay: 'Hari sebelumnya', daysShift: 'hari', cents: 'sen', tempFeel: { freezing: 'Di bawah nol', cold: 'Dingin', cool: 'Sejuk', mild: 'Sedang', warm: 'Hangat', hot: 'Panas' }, fits: 'Muat', tooBig: 'Terlalu besar', none: 'Tidak ada', hijriMonths: ['Muharram', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jumadilawal', 'Jumadilakhir', 'Rajab', 'Syakban', 'Ramadan', 'Syawal', 'Zulkaidah', 'Zulhijah'], hijriEra: 'H' },
  ko: { year: { other: '년' }, ageYear: { other: '세' }, listSep: ' ', day: { other: '일' }, week: { other: '주' }, month: { other: '개월' }, h: '시간', min: '분', sameTime: '같은 시각', sameDay: '같은 날', nextDay: '다음 날', prevDay: '전날', daysShift: '일', cents: '센트', tight: true, tempFeel: { freezing: '영하', cold: '추움', cool: '선선함', mild: '온화함', warm: '따뜻함', hot: '더움' }, fits: '들어감', tooBig: '너무 큼', none: '없음' },
  fr: { year: { one: 'an', other: 'ans' }, day: { one: 'jour', other: 'jours' }, week: { one: 'semaine', other: 'semaines' }, month: { one: 'mois', other: 'mois' }, h: 'h', min: 'min', sameTime: 'Même heure', sameDay: 'Même jour', nextDay: 'Jour suivant', prevDay: 'Veille', daysShift: 'jours', cents: 'centimes', tempFeel: { freezing: 'Sous zéro', cold: 'Froid', cool: 'Frais', mild: 'Doux', warm: 'Chaud', hot: 'Très chaud' }, fits: 'Ça rentre', tooBig: 'Trop grand', none: 'Aucune' },
  it: { year: { one: 'anno', other: 'anni' }, day: { one: 'giorno', other: 'giorni' }, week: { one: 'settimana', other: 'settimane' }, month: { one: 'mese', other: 'mesi' }, h: 'h', min: 'min', sameTime: 'Stessa ora', sameDay: 'Stesso giorno', nextDay: 'Giorno dopo', prevDay: 'Giorno prima', daysShift: 'giorni', cents: 'centesimi', tempFeel: { freezing: 'Sotto zero', cold: 'Freddo', cool: 'Fresco', mild: 'Mite', warm: 'Caldo', hot: 'Molto caldo' }, fits: 'Ci sta', tooBig: 'Troppo grande', none: 'Nessuna' },
};
