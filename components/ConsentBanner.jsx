'use client';

import { useEffect, useRef, useState } from 'react';
import { readConsent, writeConsent, applyConsent, CONSENT_OPEN_HASH } from '../lib/analytics.js';

// Consent gate. The default state is written before the tag container loads,
// in the layout, so nothing can fire ahead of a decision. This component only
// records the decision and pushes the update.

// The server renders the banner in its first state, hidden by CSS unless the
// inline script of the layout found no recorded choice (html[data-consent=ask]),
// so it paints with the page instead of after hydration. The browser then
// decides as before: a stored choice hides it, otherwise it stays.
//
// Withdrawal must be as easy as giving consent (GDPR art. 7(3)), so the banner can
// be opened again at any time on the preferences view, pre-filled with the stored
// choice: by any link to #cookie-settings (the footers and the cookie policy carry
// one) or any element with data-consent-open. The listener is delegated on the
// document, so the links need no script of their own and work on the Atlas Worker
// pages, where this component is an island, exactly as on the Next.js pages.
function isOpener(target) {
  const el = target && target.closest ? target.closest('a[href],[data-consent-open]') : null;
  if (!el) return null;
  if (el.hasAttribute('data-consent-open')) return el;
  const href = el.getAttribute('href') || '';
  return href.endsWith(CONSENT_OPEN_HASH) ? el : null;
}

export default function ConsentBanner({ strings }) {
  const [state, setState] = useState('ssr');
  const [stats, setStats] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const dialog = useRef(null);
  const reopened = useRef(false);

  useEffect(() => {
    const stored = readConsent();
    if (stored) {
      applyConsent(stored);
      setState('hidden');
    } else {
      setState('ask');
    }

    const reopen = () => {
      const current = readConsent();
      setStats(!!(current && current.statistics === true));
      setMarketing(!!(current && current.marketing === true));
      reopened.current = true;
      setState('prefs');
    };
    const onClick = (e) => {
      if (!isOpener(e.target)) return;
      e.preventDefault();
      reopen();
    };
    const onHash = () => {
      if (window.location.hash === CONSENT_OPEN_HASH) reopen();
    };
    document.addEventListener('click', onClick);
    window.addEventListener('hashchange', onHash);
    onHash();
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  // Opened again on request: move focus into the dialog so keyboard and screen
  // reader users land on the choices they asked for.
  useEffect(() => {
    if (state === 'prefs' && reopened.current && dialog.current) {
      reopened.current = false;
      dialog.current.focus();
    }
  }, [state]);

  const decide = (choice) => {
    const before = readConsent();
    writeConsent(choice);
    applyConsent(choice);
    setState('hidden');
    // Opened from a link that carries the fragment: drop it, so a reload does not
    // open the preferences again.
    if (window.location.hash === CONSENT_OPEN_HASH) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    // A script that already runs cannot be unloaded from the page, so a permission
    // taken back ends it by loading the page again without it.
    if (isWithdrawal(before, choice)) window.location.reload();
  };

  if (state === 'hidden') return null;

  return (
    <div ref={dialog} tabIndex={-1} className="consent" role="dialog" aria-label={strings.consentTitle} data-ssr={state === 'ssr' ? '' : undefined}>
      <h2>{strings.consentTitle}</h2>
      <p>{strings.consentBody}</p>

      {state === 'prefs' ? (
        <div className="consent-prefs">
          <label className="consent-row">
            <input type="checkbox" checked readOnly disabled />
            <div>
              <strong>{strings.consentFunctional}</strong>
              <span>{strings.consentFunctionalNote}</span>
            </div>
          </label>
          <label className="consent-row">
            <input type="checkbox" checked={stats} onChange={(e) => setStats(e.target.checked)} />
            <div><strong>{strings.consentStats}</strong></div>
          </label>
          <label className="consent-row">
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
            <div><strong>{strings.consentMarketing}</strong></div>
          </label>
        </div>
      ) : null}

      <div className="consent-actions">
        {state === 'prefs' ? (
          <button type="button" className="btn btn-primary" onClick={() => decide({ statistics: stats, marketing })}>
            {strings.consentSave}
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => decide({ statistics: true, marketing: true })}>
            {strings.consentAccept}
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={() => decide({ statistics: false, marketing: false })}>
          {strings.consentReject}
        </button>
        {state === 'ask' || state === 'ssr' ? (
          <button type="button" className="btn btn-ghost" onClick={() => setState('prefs')}>
            {strings.consentSettings}
          </button>
        ) : null}
      </div>
    </div>
  );
}

// True when the new choice takes back something the stored one allowed.
export function isWithdrawal(before, choice) {
  return ['statistics', 'marketing'].some((k) => !!before && before[k] === true && !(choice && choice[k] === true));
}
