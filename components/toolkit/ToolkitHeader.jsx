'use client';

// Top bar of the LIVDAR Tools pages, as in the approved design: menu, the
// LIVDAR mark, search. The menu lists the Toolkit and the real LIVDAR app
// destinations (the two quick cards and the app's five sections). Search
// focuses the hub's "Find a tool" box; on a tool page it opens the hub there.

import { useRef } from 'react';
import AppLink from './AppLink.jsx';
import { QUICK_LINKS, APP_TABS } from './catalog.js';
import { TOOLKIT_BASE } from '../../lib/toolkit/registry.js';

const SEARCH_ID = 'tk-search-input';

function Icon({ d, children }) {
  return (
    <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {d ? <path d={d} /> : children}
    </svg>
  );
}

export function Brand({ href = TOOLKIT_BASE }) {
  return (
    <a className="tk-logo" href={href} aria-label="LIVDAR Toolkit">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 32 36" width="29" height="34">
        <defs>
          <linearGradient id="tk-brand-g" x2="0.7" y2="1"><stop stopColor="#54d49c" /><stop offset="1" stopColor="#0876a3" /></linearGradient>
        </defs>
        <path d="M16 1C7 1 2 7 2 15c0 8 10 18 12 20 1 1 3 1 4 0 2-2 12-12 12-20C30 7 25 1 16 1Z" fill="url(#tk-brand-g)" />
        <circle cx="16" cy="14" r="6" fill="#ffffff" />
      </svg>
      LIVDAR
    </a>
  );
}

export default function ToolkitHeader({ slug = 'hub' }) {
  const menu = useRef(null);
  const onSearch = (e) => {
    const box = document.getElementById(SEARCH_ID);
    if (!box) return; // tool page: the link opens the hub's search
    e.preventDefault();
    box.scrollIntoView({ block: 'center' });
    box.focus();
  };
  return (
    <header className="tk-topbar">
      <div className="tk-topbar-in">
        <button type="button" className="tk-iconbtn" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          <Icon d="M4 6h16M4 12h16M4 18h16" />
        </button>
        <Brand />
        <span className="tk-push" />
        <a className="tk-iconbtn" href={TOOLKIT_BASE + '#find'} aria-label="Search tools" onClick={onSearch}>
          <Icon><circle cx="11" cy="11" r="7" /><path d="m16 16 5 5" /></Icon>
        </a>
      </div>
      <dialog
        ref={menu}
        className="tk-menu"
        aria-label="Explore LIVDAR"
        onClick={(e) => { if (e.target === menu.current || e.target.closest('a')) menu.current.close(); }}
      >
        <div className="tk-menu-head">
          <h2>Explore LIVDAR</h2>
          <button type="button" className="tk-menu-close" onClick={() => menu.current?.close()}>Close</button>
        </div>
        <nav aria-label="LIVDAR">
          <a href={TOOLKIT_BASE}>Toolkit</a>
          {QUICK_LINKS.map((q) => <AppLink key={q.key} slug={slug} path={q.path} label={q.label}>{q.label}</AppLink>)}
          {APP_TABS.map((t) => <AppLink key={t.tab} slug={slug} path={t.path} label={t.tab}>{t.tab}</AppLink>)}
        </nav>
      </dialog>
    </header>
  );
}
