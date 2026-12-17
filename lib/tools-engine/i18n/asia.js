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
  assumptions: { ...AIRPORT_ASSUMPTIONS.ja, [ZONE_EN]: ZONE.ja }, patterns: [],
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
