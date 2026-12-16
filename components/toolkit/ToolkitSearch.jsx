'use client';

// Search box for the LIVDAR Tools hub. Progressive enhancement: every card is
// in the server HTML; this only hides the cards (and empty groups) that do not
// match. No request, no storage, no analytics event.

import { useState } from 'react';
import ToolIcon from './icons.jsx';

function apply(query) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let shown = 0;
  document.querySelectorAll('[data-tk-group]').forEach((group) => {
    let inGroup = 0;
    group.querySelectorAll('[data-tk-search]').forEach((li) => {
      const text = li.getAttribute('data-tk-search') || '';
      const ok = words.every((w) => text.includes(w));
      li.hidden = !ok;
      if (ok) inGroup += 1;
    });
    group.hidden = inGroup === 0;
    shown += inGroup;
  });
  return shown;
}

export default function ToolkitSearch() {
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(null);
  const onChange = (e) => {
    const q = e.target.value;
    setQuery(q);
    setShown(q.trim() ? apply(q) : (apply(''), null));
  };
  const clear = () => { setQuery(''); apply(''); setShown(null); };
  return (
    <div className="tk-search" role="search">
      <label htmlFor="tk-search-input" className="tk-visually-hidden">Search tools</label>
      <span className="tk-search-icon"><ToolIcon name="search" size={18} strokeWidth={2} /></span>
      <input
        id="tk-search-input"
        type="search"
        placeholder="Search tools, e.g. visa, rent, weather"
        autoComplete="off"
        value={query}
        onChange={onChange}
        onKeyDown={(e) => { if (e.key === 'Escape') clear(); }}
      />
      {query ? <button type="button" className="tk-search-clear" onClick={clear} aria-label="Clear search">×</button> : null}
      <p className="tk-search-status" aria-live="polite">
        {shown === null ? '' : shown === 0 ? 'No tool matches. Try another word.' : `${shown} ${shown === 1 ? 'tool' : 'tools'}`}
      </p>
    </div>
  );
}
