'use client';

// The currency picker of every Toolkit tool that handles money: all active
// ISO 4217 currencies, searched by code, name (in the page language) or
// symbol, popular ones first. Keyboard: arrows move, Enter picks, Escape
// closes. The choice is remembered in this browser (lib/tools-engine/
// currencies.js) and nothing is sent anywhere.

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Field } from './ui.jsx';
import { currencyOptions, searchCurrencies, currencyLabel, storeCurrency, storedCurrency, detectCurrency, isCurrencyCode, initialCurrency } from '../../lib/tools-engine/currencies.js';
import { languageOf } from '../../lib/tools-engine/i18n/locales.js';

const WORDS = {
  en: { search: 'Search by name or code', none: 'No currency found', relabel: (c) => `Amounts are now read in ${c}. Nothing is converted: replace the example figures with your own.` },
  de: { search: 'Nach Name oder Code suchen', none: 'Keine Währung gefunden', relabel: (c) => `Beträge gelten jetzt in ${c}. Es wird nichts umgerechnet: Ersetzen Sie die Beispielwerte durch Ihre eigenen.` },
  es: { search: 'Buscar por nombre o código', none: 'No se encontró la moneda', relabel: (c) => `Los importes se leen ahora en ${c}. No se convierte nada: sustituye las cifras de ejemplo por las tuyas.` },
  pl: { search: 'Szukaj po nazwie lub kodzie', none: 'Nie znaleziono waluty', relabel: (c) => `Kwoty są teraz w ${c}. Nic nie jest przeliczane: zastąp przykładowe liczby własnymi.` },
  pt: { search: 'Buscar por nome ou código', none: 'Nenhuma moeda encontrada', relabel: (c) => `Os valores agora estão em ${c}. Nada é convertido: troque os números de exemplo pelos seus.` },
  ja: { search: '名前またはコードで検索', none: '通貨が見つかりません', relabel: (c) => `金額は${c}として計算されます。換算はしません。例の数値をご自身の金額に置き換えてください。` },
  id: { search: 'Cari nama atau kode', none: 'Mata uang tidak ditemukan', relabel: (c) => `Jumlah kini dibaca dalam ${c}. Tidak ada yang dikonversi: ganti angka contoh dengan angka Anda.` },
  ko: { search: '이름 또는 코드로 검색', none: '통화를 찾을 수 없습니다', relabel: (c) => `금액은 이제 ${c}(으)로 계산됩니다. 환산하지 않으니 예시 숫자를 직접 입력한 금액으로 바꾸세요.` },
  fr: { search: 'Rechercher par nom ou code', none: 'Aucune devise trouvée', relabel: (c) => `Les montants sont maintenant lus en ${c}. Rien n'est converti : remplacez les chiffres de l'exemple par les vôtres.` },
  it: { search: 'Cerca per nome o codice', none: 'Nessuna valuta trovata', relabel: (c) => `Gli importi ora sono in ${c}. Non viene convertito nulla: sostituisci le cifre di esempio con le tue.` },
  hu: { search: 'Keresés név vagy kód alapján', none: 'Nincs ilyen pénznem', relabel: (c) => `Az összegek most ${c} pénznemben értendők. Semmi sincs átváltva: cserélje a példaszámokat a saját összegeire.` },
  ro: { search: 'Caută după nume sau cod', none: 'Nicio monedă găsită', relabel: (c) => `Sumele sunt acum în ${c}. Nu se face nicio conversie: înlocuiește cifrele din exemplu cu ale tale.` },
};

// The currency a hand-built tool should open on, by the global rule
// (initialCurrency in lib/tools-engine/currencies.js): the reader's explicit
// choice, else the market of a localized page, else (pages with no market)
// the browser region, else the tool's default. Calls onPick only when that
// differs from the default.
export function useInitialCurrency(onPick, { enabled = true, lang = 'en', fallback = 'EUR' } = {}) {
  const done = useRef(false);
  useEffect(() => {
    if (!enabled || done.current || typeof window === 'undefined') return;
    done.current = true;
    const L = lang && lang !== 'en' ? languageOf(lang) : null;
    const pick = initialCurrency({
      stored: storedCurrency(window.localStorage),
      marketCurrency: L && L.market ? L.currency : null,
      detected: detectCurrency(navigator.languages || [navigator.language]),
      fallback,
    });
    if (pick && pick !== fallback) onPick(pick);
  }, [enabled]);
}

// Changing the currency of a calculation only changes what the amounts are
// read in; it is not a conversion (CurrencyCompare converts, with dated
// reference rates). `pageCurrency` is the currency the example figures were
// written in: when the reader picks another, the hint says so.
export default function CurrencyPicker({ label, value, onChange, lang = 'en', error, hint, pageCurrency }) {
  const w = WORDS[lang] || WORDS.en;
  if (!hint && pageCurrency && value && value !== pageCurrency) hint = w.relabel(value);
  const options = useMemo(() => currencyOptions(lang), [lang]);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const list = useMemo(() => (open ? searchCurrencies(options, q, 40) : []), [options, q, open]);
  const listId = 'cur' + useId().replace(/:/g, '');
  const wrap = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const choose = (code) => {
    if (!isCurrencyCode(code)) return;
    onChange(code);
    if (typeof window !== 'undefined') storeCurrency(window.localStorage, code);
    setOpen(false);
    setQ('');
  };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, Math.max(list.length - 1, 0))); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && open && list[active]) { e.preventDefault(); choose(list[active].value); }
    else if (e.key === 'Escape') { setOpen(false); setQ(''); }
  };
  const shown = open ? q : value ? `${currencyLabel(value, lang)} (${value})` : '';

  return (
    <Field label={label} hint={hint} error={error}>
      {({ id, describedBy, invalid }) => (
        <div className="tk-place tk-currency" ref={wrap}>
          <input
            id={id}
            type="text"
            role="combobox"
            aria-expanded={open && list.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && list[active] ? listId + '-' + list[active].value : undefined}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            autoComplete="off"
            spellCheck={false}
            placeholder={w.search}
            value={shown}
            onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
            onFocus={() => { setOpen(true); setQ(''); setActive(0); }}
            onKeyDown={onKey}
          />
          {open ? (
            <ul className="tk-place-list" id={listId} role="listbox" aria-label={label}>
              {list.length ? list.map((o, i) => (
                <li
                  key={o.value}
                  id={listId + '-' + o.value}
                  role="option"
                  aria-selected={o.value === value}
                  className={i === active ? 'is-active' : undefined}
                  onPointerDown={(e) => { e.preventDefault(); choose(o.value); }}
                  onMouseEnter={() => setActive(i)}
                >
                  <span className="tk-place-kind">{o.value}</span>
                  <span>{o.name}</span>
                  {o.symbol && o.symbol !== o.value ? <small>{o.symbol}</small> : null}
                </li>
              )) : <li role="option" aria-disabled="true" aria-selected="false">{w.none}</li>}
            </ul>
          ) : null}
        </div>
      )}
    </Field>
  );
}
