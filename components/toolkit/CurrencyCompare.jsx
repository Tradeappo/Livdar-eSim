'use client';

// The result of a money tool in other currencies, for readers comparing
// prices across countries. Only through the dated reference rates of
// lib/tools-engine/data/fx-rates.js, with their source and date on screen;
// a currency without a published reference rate is not converted at all.
// Closed by default, so the tool's own result stays first.

import { useEffect, useMemo, useState } from 'react';
import { compareIn, hasRate, FX, POPULAR, currencyLabel, isCurrencyCode, PREFERENCE_KEY } from '../../lib/tools-engine/currencies.js';
import { formatMoney as formatAmount } from '../../lib/toolkit/money.js';
import { StandIn } from './ui.jsx';

// Rupees on the English pages are grouped in lakh and crore, as in the tools' own results (format.js).
const formatMoney = (value, currency, { locale }) => formatAmount(value, currency, { locale: currency === 'INR' && locale === 'en-GB' ? 'en-IN' : locale });

const WORDS = {
  en: { ecb: 'ECB', title: 'In other currencies', note: (src, date) => `At the European Central Bank reference rates of ${date}. Reference rates are for information; banks and card schemes apply their own rates and fees.`, none: 'No reference rate is published for this currency, so it is not converted.', add: 'Add a currency', rate: 'rate', remove: 'Remove' },
  de: { ecb: 'EZB', title: 'In anderen Währungen', note: (src, date) => `Zu den Referenzkursen der Europäischen Zentralbank vom ${date}. Referenzkurse dienen der Information; Banken und Kartenanbieter verwenden eigene Kurse und Gebühren.`, none: 'Für diese Währung gibt es keinen Referenzkurs, daher wird nicht umgerechnet.', add: 'Währung hinzufügen', rate: 'Kurs', remove: 'Entfernen' },
  es: { ecb: 'BCE', title: 'En otras monedas', note: (src, date) => `Con los tipos de cambio de referencia del Banco Central Europeo del ${date}. Son informativos; bancos y tarjetas aplican sus propios tipos de cambio y comisiones.`, none: 'No hay tipo de referencia para esta moneda, así que no se convierte.', add: 'Añadir una moneda', rate: 'tipo', remove: 'Quitar' },
  pl: { ecb: 'EBC', title: 'W innych walutach', note: (src, date) => `Według kursów referencyjnych Europejskiego Banku Centralnego z ${date}. Kursy referencyjne mają charakter informacyjny; banki i karty stosują własne kursy i opłaty.`, none: 'Dla tej waluty nie ma kursu referencyjnego, więc nie jest przeliczana.', add: 'Dodaj walutę', rate: 'kurs', remove: 'Usuń' },
  pt: { ecb: 'BCE', title: 'Em outras moedas', note: (src, date) => `Conversão pelas taxas de referência do Banco Central Europeu de ${date}. São informativas; bancos e cartões aplicam taxas e tarifas próprias.`, none: 'Não há taxa de referência para esta moeda, então ela não é convertida.', add: 'Adicionar moeda', rate: 'taxa', remove: 'Remover' },
  ja: { ecb: 'ECB', title: '他の通貨で', note: (src, date) => `${date} の欧州中央銀行の参照レートによる換算です。参照レートは情報提供用で、銀行やカード会社は独自のレートと手数料を適用します。`, none: 'この通貨には参照レートが公表されていないため、換算しません。', add: '通貨を追加', rate: 'レート', remove: '削除' },
  id: { ecb: 'ECB', title: 'Dalam mata uang lain', note: (src, date) => `Dengan kurs referensi Bank Sentral Eropa tanggal ${date}. Kurs referensi hanya untuk informasi; bank dan kartu memakai kurs dan biaya sendiri.`, none: 'Tidak ada kurs referensi untuk mata uang ini, jadi tidak dikonversi.', add: 'Tambah mata uang', rate: 'kurs', remove: 'Hapus' },
  ko: { ecb: 'ECB', title: '다른 통화로', note: (src, date) => `${date} 유럽중앙은행 기준환율로 환산했습니다. 기준환율은 참고용이며 은행과 카드사는 자체 환율과 수수료를 적용합니다.`, none: '이 통화는 기준환율이 공표되지 않아 환산하지 않습니다.', add: '통화 추가', rate: '환율', remove: '삭제' },
  fr: { ecb: 'BCE', title: 'Dans d\'autres devises', note: (src, date) => `Aux taux de référence de la Banque centrale européenne du ${date}. Les taux de référence sont donnés à titre indicatif ; les banques et les réseaux de cartes appliquent leurs propres taux et frais.`, none: 'Aucun taux de référence n\'est publié pour cette devise, elle n\'est donc pas convertie.', add: 'Ajouter une devise', rate: 'taux', remove: 'Retirer' },
  it: { ecb: 'BCE', title: 'In altre valute', note: (src, date) => `Ai tassi di cambio di riferimento della Banca centrale europea del ${date}. Sono indicativi; banche e circuiti di carte applicano tassi di cambio e commissioni propri.`, none: 'Per questa valuta non è pubblicato un tasso di riferimento, quindi non viene convertita.', add: 'Aggiungi una valuta', rate: 'tasso', remove: 'Rimuovi' },
};
const INTL = { en: 'en-GB', de: 'de-DE', es: 'es-ES', pl: 'pl-PL', pt: 'pt-BR', ja: 'ja-JP', id: 'id-ID', ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT' };
const COMPARE_KEY = PREFERENCE_KEY + '.compare';

const DEFAULT_TARGETS = ['EUR', 'USD', 'GBP', 'JPY'];
// At most six lines; at six the add list is hidden, and any line can be removed.
const MAX_TARGETS = 6;
const targetsFrom = (list, from) => list.filter((c) => c !== from && hasRate(c)).slice(0, MAX_TARGETS);

function savedTargets() {
  try { return JSON.parse(window.localStorage.getItem(COMPARE_KEY) || '[]').filter(isCurrencyCode); } catch { return []; }
}

// `blank`: the amount was computed for a stand-in date (StandIn in ui.jsx).
export default function CurrencyCompare({ amount, from, lang = 'en', hidden = false, blank = false }) {
  const w = WORDS[lang] || WORDS.en;
  const locale = INTL[lang] || 'en-GB';
  // The server and the first render in the browser show the same default list (no hydration mismatch);
  // the reader's saved list replaces it once the page is running.
  const [targets, setTargets] = useState(() => targetsFrom(DEFAULT_TARGETS, from));
  useEffect(() => {
    const saved = savedTargets();
    setTargets(targetsFrom(saved.length ? saved : DEFAULT_TARGETS, from));
  }, [from]);
  const rows = useMemo(() => (Number.isFinite(amount) ? compareIn(amount, from, targets) : []), [amount, from, targets]);
  const addable = POPULAR.filter((c) => hasRate(c) && c !== from && !targets.includes(c));
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(FX.date + 'T00:00:00Z'));
  const save = (next) => {
    setTargets(next);
    try { window.localStorage.setItem(COMPARE_KEY, JSON.stringify(next)); } catch { /* private mode */ }
  };
  const add = (c) => save([...targets, c].slice(0, MAX_TARGETS));
  const remove = (c) => save(targets.filter((t) => t !== c));
  if (!Number.isFinite(amount)) return null;

  return (
    <details className="tk-fold tk-fx" aria-hidden={hidden ? 'true' : undefined} style={hidden ? { visibility: 'hidden' } : undefined}>
      <summary><h3>{w.title}</h3></summary>
      <div className="tk-fold-body">
        {hasRate(from) ? (
          <>
            <ul className="tk-engine-lines">
              {rows.map((r) => (
                <li key={r.currency}>
                  <span title={currencyLabel(r.currency, lang)}>{r.currency}</span>
                  <span className="tk-fx-value">
                    <strong>{blank ? <StandIn text={formatMoney(r.value, r.currency, { locale })} /> : formatMoney(r.value, r.currency, { locale })}</strong>
                    <button type="button" className="tk-fx-remove" aria-label={`${w.remove} ${r.currency}`} title={`${w.remove} ${r.currency}`} onClick={() => remove(r.currency)}>×</button>
                  </span>
                </li>
              ))}
            </ul>
            {addable.length && targets.length < MAX_TARGETS ? (
              <label className="tk-fx-add">
                <span>{w.add}</span>
                <select value="" onChange={(e) => e.target.value && add(e.target.value)}>
                  <option value="">…</option>
                  {addable.map((c) => <option key={c} value={c}>{currencyLabel(c, lang)} ({c})</option>)}
                </select>
              </label>
            ) : null}
            <p className="tk-hint">{w.note(FX.source, date)} <a href={FX.url} rel="noopener" target="_blank">{w.ecb}</a></p>
          </>
        ) : (
          <p className="tk-hint">{w.none}</p>
        )}
      </div>
    </details>
  );
}
