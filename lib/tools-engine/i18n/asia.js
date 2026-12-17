// Japanese, Indonesian and Korean versions of the engine tools with measured
// demand in JP, ID and KR. Slugs are romanised (Latin slugs read better in
// the SERP and in shares; see LATIN_SLUG_LOCALES in lib/i18n.js).

const AIRPORT_ASSUMPTIONS = {
  ja: {
    'Straight-line distance, not road distance or travel time.': '直線距離です。道路距離や所要時間ではありません。',
    'Airports with scheduled service and an IATA code (OurAirports, large and medium).': '定期便とIATAコードのある空港（OurAirports、大規模と中規模）。',
  },
  id: {
    'Straight-line distance, not road distance or travel time.': 'Jarak garis lurus, bukan jarak jalan atau waktu tempuh.',
    'Airports with scheduled service and an IATA code (OurAirports, large and medium).': 'Bandara dengan penerbangan terjadwal dan kode IATA (OurAirports, besar dan menengah).',
  },
};
const ZONE = {
  ja: 'オフセットは、その日付のIANAタイムゾーンデータベースから取得し、夏時間も含みます。',
  ko: '오프셋은 해당 날짜의 IANA 시간대 데이터베이스에서 가져오며 서머타임을 포함합니다.',
};
const ZONE_EN = 'Offsets come from the IANA time zone database for that exact date, including daylight saving time.';

import { HOME_PLACES } from './home-places.js';

export const ja = {
  assumptions: {
    ...AIRPORT_ASSUMPTIONS.ja, [ZONE_EN]: ZONE.ja,
    'The start date is counted, the end date is not (the usual "days until").': '開始日を数え、終了日は数えません（一般的な「あと何日」）。',
    'Both the start and the end date are counted.': '開始日と終了日の両方を数えます。',
    'Sunrise and sunset are when the top of the sun touches a flat, clear horizon; hills, buildings and weather change what you see.': '日の出と日の入りは、太陽の上端が平らで遮るもののない地平線に接する時刻です。山や建物、天気によって見え方は変わります。',
    'Clock times on one ordinary day; a shift across a daylight saving change is one hour longer or shorter than shown.': '通常の1日の時刻です。夏時間の切り替えをまたぐシフトは、表示より1時間長くなるか短くなります。',
    'Gross pay before tax and deductions. The hours and paid weeks are yours, not a legal default.': '税金や控除を引く前の総支給額です。労働時間と有給の週数は入力値で、法定の基準ではありません。',
  },
  patterns: [
    [/^Times in (.+), from the sun's position for (\d{4}-\d{2}-\d{2}); accurate to about a minute away from the polar regions\.$/, (m) => `${m[1]}の時刻。${m[2]}の太陽の位置から計算し、極地以外ではおよそ1分の精度です。`],
  ],
  tools: {
    'time-zone-converter': {
      slug: 'jisa-keisan', name: '時差計算', line: '時刻をタイムゾーン間で変換',
      // The reader is most likely in this zone already: open on New York, not on Tokyo.
      defaults: { to: 'America/New_York' },
      title: '時差計算: 世界の時刻をタイムゾーン変換（夏時間対応） | LIVDAR',
      description: '日付と時刻を別のタイムゾーンに変換します。その日に夏時間が適用されていれば自動で反映します。無料の時差計算ツール。',
      h1: '時差計算ツール', intro: '日付と時刻、2つのタイムゾーンを選んでください。',
      labels: { datetime: '日付と時刻', from: '変換元のタイムゾーン', to: '変換先のタイムゾーン', fold: '同じ時刻が2回ある場合' },
      options: { fold: { earlier: '1回目', later: '2回目' } },
      out: { to: '変換後の時刻', from: '元の時刻', differenceMinutes: '時差', dayShift: '日付' },
      answer: '時差を計算するには、その日付での各タイムゾーンのUTCオフセット（夏時間を含む）を調べ、その差だけ時計をずらします。日本は夏時間がなく常にUTC+9ですが、相手の国は季節によってオフセットが変わるため、同じ2都市でも時期によって時差が1時間変わります。',
      method: ['オフセットは、ブラウザに組み込まれたIANAタイムゾーンデータベースから、入力した日付について取得します。夏時間が実施されていれば反映されます。', '時計が戻る日は同じ1時間が2回あり、どちらを使うかはその他のオプションで選べます。時計が進む日は存在しない1時間があり、その場合は推測せずにそう表示します。'],
      limits: ['タイムゾーンの規則は法律で変わることがあります。結果はお使いのブラウザのデータベースのバージョンに従います。', '1970年より前の日付では、現在とは異なる歴史的なオフセットが使われることがあります。'],
      examples: { 'ny-tokyo': 'ニューヨークの9時は東京で何時' },
    },
    'nearest-airport-finder': {
      slug: 'saiyori-no-kuko', name: '最寄りの空港', line: 'ある場所から近い空港',
      defaults: { place: HOME_PLACES.ja.city },
      title: '最寄りの空港検索: どの都市からでも近い空港を表示 | LIVDAR',
      description: 'どの都市からでも、または現在地から、最寄りの空港と各空港までの直線距離を表示します。定期便のある3,244空港に対応。',
      h1: '最寄りの空港を探す', intro: '都市名を入力するか現在地を使って、近い空港を一覧表示します。',
      labels: { place: '場所', k: '表示する空港の数' }, placeholders: { place: '都市、空港、または現在地' },
      cols: { iata: 'コード', name: '空港', country: '国', km: '距離' },
      answer: '最寄りの空港とは、直線距離が最も短い空港のことです。いつも出発に最適とは限りません。道路や鉄道でのアクセス、就航路線、運賃も距離と同じくらい大切です。',
      method: ['同じ国の空港だけでなく、リストのすべての空港を調べるので、国境の近くでも正しい結果になります。', '距離は、選んだ場所から各空港の座標までの大圏距離で、半径6371.0088 kmの球で計算します。', 'リストはOurAirportsのデータを、定期便があり、IATAコードを持つ大規模または中規模の空港に絞ったものです（3,244空港）。'],
      limits: ['直線距離であり、道路距離や所要時間ではありません。', '定期便のある空港でも、目的地への便があるとは限りません。航空会社でご確認ください。', '小規模な飛行場、ヘリポート、軍用基地は含まれません。', '現在地を共有した場合、このブラウザ内でのみ使われ、どこにも送信されません。'],
      examples: { barcelona: 'バルセロナから最寄りの空港' },
    },
    'days-between-dates-calculator': {
      slug: 'nissu-keisan', name: '日数計算', line: '2つの日付の間の日数・週数・月数',
      title: '日数計算: 2つの日付の間の日数を計算（何日後・何日間） | LIVDAR',
      description: '2つの日付の間の日数を、終了日を含めるかどうかを選んで計算します。同じ期間を週と日、月と日でも表示します。',
      h1: '日数計算ツール', intro: '2つの日付を選ぶと、その間の日数を数えます。',
      labels: { start: '開始日', end: '終了日', inclusive: '終了日も数える' },
      out: { days: '日数', 'weeks,weekRemainder': '週と日', 'months,monthRemainderDays': '月と日' },
      answer: '2つの日付の間の日数は、終了日から開始日を引いた数です。旅行や滞在のように初日と最終日の両方を数える場合は1日を足します。3月1日から3月31日までは30日、両日を含めると31日です。土日や祝日も含みます。平日だけを数えるには営業日計算を使ってください。',
      method: ['日付はカレンダー上で数えるため、夏時間やタイムゾーンは結果に影響しません。', '月は開始日から順に数えます。31日に始まる場合、短い月ではその月の末日になります。'],
      limits: ['すべての日付にグレゴリオ暦を使います。'],
      examples: { year: '2027年1月1日から12月31日まで（両日を含む）' },
    },
    'date-calculator': {
      slug: 'hizuke-keisan', name: '日付計算', line: '何日後・何週間後・何か月後',
      title: '日付計算: 何日後・何か月後の日付を計算 | LIVDAR',
      description: '日付に日数、週、月、年、平日を足したり引いたりして、期限や支払日、何日後の日付を求めます。',
      h1: '日付計算ツール', intro: '開始日を選び、足す・引く量を入力してください。',
      labels: { start: '開始日', direction: '足す・引く', amount: '数', unit: '単位' },
      options: { direction: { add: '足す', subtract: '引く' }, unit: { days: '日', weeks: '週', months: 'か月', years: '年', business: '平日（月〜金）' } },
      out: { date: '結果', days: '暦日での差' },
      answer: '日や週を足すときは暦日で数えます。月を足すときは同じ日付になり、1月31日の1か月後のようにその日がない場合は月末になります。平日は土曜と日曜を飛ばして数えます。',
      method: ['日と週: UTCでのカレンダー計算なので、夏時間で日付がずれることはありません。', '月と年: 同じ日付、ただしその月の末日が上限です。', '平日: 月曜から金曜を1日ずつ数え、土日は飛ばします。祝日は飛ばしません。'],
      limits: ['契約や法律では期間の数え方が異なることがあります（日本では民法第140条により、原則として初日は算入しません）。適用される条文や契約の文言に従ってください。'],
      examples: { '90d': '2027年2月1日の90日後', eom: '1月31日の1か月後' },
    },
    'sunrise-sunset-calculator': {
      slug: 'hinode-hinoiri', name: '日の出・日の入り', line: 'どの都市・どの日付でも日照時間',
      defaults: { place: HOME_PLACES.ja.city },
      title: '日の出・日の入り時刻: 世界の都市と日付で計算 | LIVDAR',
      description: '世界の都市や空港の日の出、日の入り、南中時刻、昼の長さ、薄明、ゴールデンアワーを、現地時刻で表示します。',
      h1: '日の出・日の入り時刻の計算', intro: '場所と日付を選ぶと、現地時刻での太陽の一日を表示します。',
      labels: { place: '場所', date: '日付' }, placeholders: { place: '都市または空港コード' },
      out: { daylightMinutes: '昼の長さ', sunrise: '日の出', sunset: '日の入り', noon: '南中時刻', civilDawn: '市民薄明の始まり', civilDusk: '市民薄明の終わり', goldenMorningEnd: '朝のゴールデンアワーの終わり', goldenEveningStart: '夕方のゴールデンアワーの始まり' },
      answer: '日の出と日の入りの時刻は、緯度、経度、日付で決まります。このツールは大気差を考慮して太陽の上端が地平線に接する時刻を求め、夏時間を含むその場所のタイムゾーンで表示します。',
      method: ['太陽の位置はNOAAの太陽方程式（平均近点角、中心差、黄経、赤緯、南中時刻）で求めます。', '日の出と日の入りは太陽の中心が地平線の下0.833度にある時刻、市民薄明は下6度、ゴールデンアワーは太陽の高度が6度未満の間です。', '時刻は都市のIANAタイムゾーンで換算します。空港はリストで最も近い都市のタイムゾーンを使います。'],
      limits: ['極地以外ではおよそ1分の精度です。極地の近くでは太陽が昇らない、または沈まない日があり、その場合はそう表示します。', '海面の高さで平らな、遮るもののない地平線を想定しています。山や建物、天気によって見え方は変わります。'],
      examples: { 'london-june': '6月21日のロンドン', 'lisbon-dec': '12月21日のリスボン' },
    },
    'salary-converter': {
      slug: 'jikyu-nenshu-keisan', name: '時給・年収換算', line: '時給、月給、年収を相互に換算',
      // Opens on its own worked example: 1,200 yen an hour, 2,080 hours a year.
      defaults: { amount: 1200 },
      title: '時給・年収換算: 時給から月給・年収を計算 | LIVDAR',
      description: '総支給額を時給、日給、週給、月給、年収の間で換算します。週の労働時間と有給の週数は自分で入力できます。',
      h1: '時給・年収換算ツール', intro: '金額と、それが何あたりの額かを入力すると、残りを計算します。',
      labels: { amount: '総支給額', period: '単位', hoursPerWeek: '週の労働時間', paidWeeks: '年間の有給週数', daysPerWeek: '週の勤務日数', currency: '通貨' },
      options: { period: { hour: '時給', day: '日給', week: '週給', month: '月給', year: '年収' } },
      out: { annual: '年収', monthly: '月給', weekly: '週給', daily: '日給', hourly: '時給' },
      answer: '年間の総支給額は、時給×週の労働時間×年間の有給週数です。週40時間、52週なら2,080時間なので、時給1,200円は年収2,496,000円になります。',
      method: ['すべての単位を年額を通して換算します。週の労働時間×有給週数が年間の労働時間です。', '1か月は1年の12分の1として計算するため、日数の違う月でも同じ月給になります。', '有給休暇は有給の週として数えます。休暇が有給なら52のままにしてください。'],
      limits: ['総支給額のみです。税金や社会保険料は差し引いていません。国や個人の状況によって異なります。', '残業代、賞与、手当は含みません。'],
      examples: { '25h': '時給25、週40時間、52週' },
    },
    'work-hours-calculator': {
      slug: 'kinmu-jikan-keisan', name: '勤務時間計算', line: '1回のシフトと1週間の労働時間',
      title: '勤務時間計算: 休憩を引いた労働時間を計算 | LIVDAR',
      description: '始業・終業時刻と無給の休憩から労働時間を計算します。日付をまたぐ夜勤にも対応し、1回、1週間、10進数の時間で表示します。',
      h1: '勤務時間計算ツール', intro: '1回のシフトの始業、終業、休憩を入力してください。',
      labels: { start: '始業', end: '終業', breakMinutes: '無給の休憩', days: '週のシフト数' },
      out: { minutes: '1回の労働時間', weeklyMinutes: '1週間', hours: '10進数の時間' },
      answer: '労働時間は、始業から終業までの時間から無給の休憩を引いたものです。終業が深夜0時を過ぎる場合は翌日まで続くものとして数えます。9:00から17:30で無給の休憩が30分なら8時間、22:00から6:00の夜勤は休憩前で8時間です。',
      method: ['終業時刻が始業時刻より早い場合、シフトは翌日に終わるものとします。', '10進数の時間は分を60で割ったもので、多くの勤怠表で使われる形式です。'],
      limits: ['夏時間の切り替えをまたぐシフトは、表示より1時間長くなるか短くなります。', 'どの休憩が有給かは契約や法律で決まります（日本では労働基準法）。'],
      examples: { 'nine-five': '9:00から17:30、休憩30分' },
    },
  },
};

export const id = {
  assumptions: AIRPORT_ASSUMPTIONS.id, patterns: [],
  tools: {
    'nearest-airport-finder': {
      slug: 'bandara-terdekat', name: 'Bandara terdekat', line: 'Bandara paling dekat dari suatu tempat',
      defaults: { place: HOME_PLACES.id.city },
      title: 'Bandara terdekat: cari bandara dekat kota mana pun | LIVDAR',
      description: 'Temukan bandara terdekat dari kota mana pun atau dari lokasi Anda, dengan jarak garis lurus ke masing-masing. Mencakup 3.244 bandara dengan penerbangan terjadwal.',
      h1: 'Cari bandara terdekat', intro: 'Ketik nama kota, atau gunakan lokasi Anda, untuk melihat bandara terdekat.',
      labels: { place: 'Dekat', k: 'Jumlah bandara' }, placeholders: { place: 'Kota, bandara, atau lokasi Anda' },
      cols: { iata: 'Kode', name: 'Bandara', country: 'Negara', km: 'Jarak' },
      answer: 'Bandara terdekat adalah bandara dengan jarak garis lurus terpendek. Belum tentu yang terbaik untuk terbang: akses jalan dan kereta, rute yang tersedia, dan harga sama pentingnya dengan jarak.',
      method: ['Semua bandara di daftar diperiksa, bukan hanya di negara yang sama, sehingga hasilnya tetap benar di dekat perbatasan.', 'Jarak dihitung sebagai jarak lingkaran besar dari tempat yang Anda pilih ke koordinat tiap bandara, pada bola berjari-jari 6371,0088 km.', 'Daftar ini adalah data OurAirports yang disaring ke bandara dengan penerbangan terjadwal, kode IATA, dan ukuran besar atau menengah: 3.244 bandara.'],
      limits: ['Jarak garis lurus, bukan jarak jalan atau waktu tempuh.', 'Bandara dengan penerbangan terjadwal belum tentu punya penerbangan ke tujuan Anda; periksa ke maskapai.', 'Lapangan terbang kecil, helipad, dan pangkalan militer tidak termasuk.', 'Lokasi Anda, jika dibagikan, hanya dipakai di browser ini dan tidak dikirim ke mana pun.'],
      examples: { barcelona: 'Bandara terdekat dari Barcelona' },
    },
  },
};

export const ko = {
  assumptions: { [ZONE_EN]: ZONE.ko }, patterns: [],
  tools: {
    'time-zone-converter': {
      slug: 'sicha-gyesan', name: '시차 계산기', line: '시간대 사이의 시각 변환',
      // The reader is most likely in this zone already: open on New York, not on Tokyo.
      defaults: { to: 'America/New_York' },
      title: '시차 계산기: 세계 시간대 변환, 서머타임 반영 | LIVDAR',
      description: '날짜와 시각을 다른 시간대로 변환합니다. 그 날짜에 서머타임이 적용되면 자동으로 반영하는 무료 시차 계산기입니다.',
      h1: '시차 계산기', intro: '날짜와 시각, 두 시간대를 선택하세요.',
      labels: { datetime: '날짜와 시각', from: '기준 시간대', to: '변환할 시간대', fold: '같은 시각이 두 번 있을 때' },
      options: { fold: { earlier: '첫 번째', later: '두 번째' } },
      out: { to: '변환된 시각', from: '원래 시각', differenceMinutes: '시차', dayShift: '날짜' },
      answer: '시차를 계산하려면 그 날짜의 각 시간대 UTC 오프셋(서머타임 포함)을 확인하고 그 차이만큼 시계를 옮기면 됩니다. 한국은 서머타임이 없어 늘 UTC+9이지만 상대 국가는 계절에 따라 오프셋이 바뀌므로, 같은 두 도시라도 시기에 따라 시차가 한 시간 달라집니다.',
      method: ['오프셋은 브라우저에 내장된 IANA 시간대 데이터베이스에서 입력한 날짜 기준으로 가져오므로, 서머타임이 시행 중이면 반영됩니다.', '시계가 뒤로 가는 날에는 같은 한 시간이 두 번 있으며 추가 옵션에서 어느 쪽을 쓸지 고릅니다. 시계가 앞당겨지는 날에는 존재하지 않는 한 시간이 있으며, 그 경우 추측하지 않고 그렇게 알려 줍니다.'],
      limits: ['시간대 규칙은 법에 따라 바뀔 수 있으며, 결과는 브라우저의 데이터베이스 버전을 따릅니다.', '1970년 이전 날짜는 현재와 다른 과거 오프셋이 적용될 수 있습니다.'],
      examples: { 'ny-tokyo': '뉴욕 오전 9시는 도쿄 몇 시' },
    },
  },
};
