// LIVDAR Tools hub, /en/toolkit/. Localized hubs (/{lang}/toolkit/) list the
// localized engine tools and exist only where such tools are routed (previews
// today, noindex).
import '../../toolkit.css';
import { notFound } from 'next/navigation';
import ToolkitHub, { HUB } from '../../../components/toolkit/ToolkitHub.jsx';
import { TOOLKIT_BASE, TOOLKIT_LOCALE } from '../../../lib/toolkit/registry.js';
import { buildMetadata } from '../../../lib/seo.js';
import LocalizedHub from '../../../components/toolkit/engine/LocalizedHub.jsx';
import { routedLocalizedLangs, publishedLocalizedLangs, localizedHubPath, hubUi } from '../../../lib/tools-engine/i18n/index.js';

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: TOOLKIT_LOCALE }, ...routedLocalizedLangs().map((lang) => ({ lang }))];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (lang !== TOOLKIT_LOCALE) {
    if (!routedLocalizedLangs().includes(lang)) return {};
    const robots = publishedLocalizedLangs().includes(lang) ? { index: true, follow: true } : { index: false, follow: true };
    return buildMetadata({ title: hubUi(lang).hubTitle, description: hubUi(lang).hubDescription, path: localizedHubPath(lang), locale: lang, robots });
  }
  return buildMetadata({ title: HUB.title, description: HUB.description, path: TOOLKIT_BASE, locale: TOOLKIT_LOCALE });
}

export default async function Page({ params }) {
  const { lang } = await params;
  if (lang !== TOOLKIT_LOCALE) {
    if (!routedLocalizedLangs().includes(lang)) notFound();
    return <LocalizedHub lang={lang} />;
  }
  return <ToolkitHub />;
}
