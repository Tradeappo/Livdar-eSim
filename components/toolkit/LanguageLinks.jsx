// Plain links between the language versions of a tool page or of the hub, so a
// reader and a crawler can move from English to every other language (hreflang
// alone is not a link).
import { autonym } from '../../lib/tools-engine/i18n/locales.js';

export default function LanguageLinks({ label, links }) {
  if (!links.length) return null;
  return (
    <nav className="tk-related tk-versions" aria-label={label}>
      <h2>{label}</h2>
      <p>{links.map((v, i) => <span key={v.lang}>{i ? ' · ' : ''}<a href={v.href} hrefLang={v.lang} lang={v.lang}>{autonym(v.lang)}</a></span>)}</p>
    </nav>
  );
}
