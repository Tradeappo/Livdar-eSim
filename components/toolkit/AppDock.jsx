// The LIVDAR app's bottom navigation, reproduced on the Toolkit pages only:
// the same five sections, order, labels and icons as livdar.com
// (#livdar-restored-bottom-nav), the same dark translucent bar, 51 px plus the
// safe area. Each button opens that section of the app on livdar.com.
import AppLink from './AppLink.jsx';
import { APP_TABS } from './catalog.js';

export default function AppDock({ slug = 'hub' }) {
  return (
    <nav className="tk-dock" aria-label="LIVDAR sections">
      {APP_TABS.map((t) => (
        <AppLink key={t.tab} slug={slug} path={t.path} label={t.tab} className="tk-dock-btn" ariaLabel={t.tab}>
          <svg aria-hidden="true" focusable="false" className="tk-dock-icon" viewBox="0 0 40 40" dangerouslySetInnerHTML={{ __html: t.icon }} />
          <span>{t.tab}</span>
        </AppLink>
      ))}
    </nav>
  );
}
