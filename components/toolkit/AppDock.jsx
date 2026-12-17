// The LIVDAR app's bottom navigation, reproduced on the Toolkit pages only:
// the same five sections, order, labels and icons as livdar.com
// (#livdar-restored-bottom-nav), the same dark translucent bar, 51 px plus the
// safe area. Each button opens that section of the app on livdar.com.
import AppLink from './AppLink.jsx';
import { APP_TABS } from './catalog.js';
import { chrome } from '../../lib/tools-engine/i18n/chrome.js';

export default function AppDock({ slug = 'hub', lang = 'en', pagePath }) {
  const c = chrome(lang);
  return (
    <nav className="tk-dock" aria-label={c.sections}>
      {APP_TABS.map((t) => (
        <AppLink key={t.tab} slug={slug} pagePath={pagePath} path={t.path} label={t.tab} className="tk-dock-btn" ariaLabel={c.tabs[t.tab]}>
          <svg aria-hidden="true" focusable="false" className="tk-dock-icon" viewBox="0 0 40 40" dangerouslySetInnerHTML={{ __html: t.icon }} />
          <span>{c.tabs[t.tab]}</span>
        </AppLink>
      ))}
    </nav>
  );
}
