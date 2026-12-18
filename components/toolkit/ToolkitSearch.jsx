'use client';

// "Find a tool" box of the LIVDAR Tools hub. Progressive enhancement: every
// card is in the server HTML; typing hides, at once, the cards (and the empty
// groups) that do not match. Accents and case are ignored, every word must
// match. No request, no storage, no analytics event.

import { useEffect, useRef, useState } from 'react';

const normal = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function apply(query) {
  const words = normal(query).split(' ').filter(Boolean);
  let shown = 0;
  document.querySelectorAll('[data-tk-group]').forEach((group) => {
    let inGroup = 0;
    const title = group.querySelector('h2')?.textContent || '';
    group.querySelectorAll('[data-tk-search]').forEach((li) => {
      const hay = normal(li.getAttribute('data-tk-search') + ' ' + li.textContent + ' ' + title);
      const ok = words.every((w) => hay.includes(w));
      li.hidden = !ok;
      if (ok) inGroup += 1;
    });
    group.querySelectorAll('[data-tk-sub]').forEach((sub) => {
      sub.hidden = ![...sub.querySelectorAll('[data-tk-search]')].some((li) => !li.hidden);
    });
    group.hidden = inGroup === 0;
    shown += inGroup;
  });
  document.querySelectorAll('[data-tk-pair]').forEach((pair) => {
    pair.hidden = ![...pair.querySelectorAll('[data-tk-group]')].some((g) => !g.hidden);
  });
  return shown;
}

export default function ToolkitSearch() {
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(null);
  const input = useRef(null);
  useEffect(() => {
    if (window.location.hash === '#find') { input.current?.scrollIntoView({ block: 'center' }); input.current?.focus(); }
  }, []);
  const run = (q) => { setQuery(q); setShown(q.trim() ? apply(q) : (apply(''), null)); };
  const clear = () => { run(''); input.current?.focus(); };
  return (
    <>
      <div className="tk-search" id="find" role="search">
        <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m16 16 5 5" /></svg>
        <input
          ref={input}
          id="tk-search-input"
          type="search"
          aria-label="Search tools"
          placeholder="Find a tool…"
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(e) => run(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); clear(); } }}
        />
        {query ? <button type="button" className="tk-search-clear" onClick={clear} aria-label="Clear search">×</button> : null}
      </div>
      <p className="tk-search-empty" role="status" hidden={shown !== 0}>No matching tools. Try another search.</p>
    </>
  );
}
