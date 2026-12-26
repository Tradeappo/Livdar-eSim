// The two "Continue in LIVDAR" buttons of an original tool, the same buttons
// the engine tools have. The sections come from lib/tools-engine/ctas.js.
import AppLink from './AppLink.jsx';
import { CTA_BY_SLUG, ctaView } from '../../lib/tools-engine/ctas.js';
import { UI } from '../../lib/tools-engine/i18n/ui.js';

// Romanian and Hungarian have one tool each (fuel cost) and no interface pack.
const EXTRA = {
  ro: { move: ['Planifică deplasările', 'Aeroporturi, tren și metrou, cu starea liniilor.'], stay: ['Găsește cazare', 'Locuri de cazare, pe cartiere.'] },
  hu: { move: ['Közlekedés tervezése', 'Repterek, vasút és metró, a vonalak állapotával.'], stay: ['Szállás keresése', 'Szállások városrészenként.'] },
};
export const continueWords = (lang) => (lang === 'en' ? null : UI[lang]?.cta || EXTRA[lang] || null);

export default function ContinueButtons({ slug, lang = 'en', pagePath }) {
  const words = continueWords(lang);
  return (CTA_BY_SLUG[slug] || []).map((key, i) => {
    const cta = ctaView(key, lang, words);
    return (
      <p className="tk-engine-cta" key={key}>
        <AppLink slug={slug} pagePath={pagePath} path={cta.path} label={cta.label} className={i ? 'tk-btn tk-btn-ghost' : 'tk-btn'}>{cta.label}</AppLink>
        <span className="tk-hint">{cta.line}</span>
      </p>
    );
  });
}
