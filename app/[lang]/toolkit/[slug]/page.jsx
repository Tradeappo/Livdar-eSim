// One LIVDAR tool, /en/toolkit/<slug>/. Statically generated from the registry.
//
// The ten published tools come from lib/toolkit/registry.js. Engine tools
// (lib/tools-engine/tools.js) are added only as lib/tools-engine/routing.js
// allows: on a production build, approved ones only (none today); on
// previews, the held ones too, noindex.
//
// Localized engine tools (/{lang}/toolkit/{localized-slug}/, see
// lib/tools-engine/i18n) are routed the same way: on previews, noindex; on
// production only once approved (none today).
import '../../../toolkit.css';
import { notFound } from 'next/navigation';
import ToolPage from '../../../../components/toolkit/ToolPage.jsx';
import EngineToolPage from '../../../../components/toolkit/engine/EngineToolPage.jsx';
import { TOOL_SLUGS, TOOLKIT_LOCALE, getTool, toolPath } from '../../../../lib/toolkit/registry.js';
import { engineToolBySlug } from '../../../../lib/tools-engine/tools.js';
import { routedEngineTools, isRoutedEngineSlug, engineRobots } from '../../../../lib/tools-engine/routing.js';
import { buildMetadata } from '../../../../lib/seo.js';
import { routedLocalizedPages, localizeTool, localizedPath, localizedRobots, toolAlternates } from '../../../../lib/tools-engine/i18n/index.js';
import { getLocale } from '../../../../lib/i18n.js';
import { absolute } from '../../../../lib/routes.js';

const routedLocal = (lang, slug) => routedLocalizedPages().find((p) => p.lang === lang && p.slug === slug) || null;
const hreflang = (pairs) => (pairs ? Object.fromEntries([...pairs.map(([l, path]) => [getLocale(l).hreflang, absolute(path)]), ['x-default', absolute(pairs[0][1])]]) : undefined);

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...[...TOOL_SLUGS, ...routedEngineTools().map((t) => t.slug)].map((slug) => ({ lang: TOOLKIT_LOCALE, slug })),
    ...routedLocalizedPages().map((p) => ({ lang: p.lang, slug: p.slug })),
  ];
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  if (lang !== TOOLKIT_LOCALE) {
    const p = routedLocal(lang, slug);
    if (!p) return {};
    const t = localizeTool(engineToolBySlug(p.enSlug), lang);
    return buildMetadata({ title: t.title, description: t.description, path: localizedPath(lang, slug), locale: lang, robots: localizedRobots(p), alternates: hreflang(toolAlternates(p.enSlug, toolPath(p.enSlug))) });
  }
  const tool = getTool(slug);
  if (tool) return buildMetadata({ title: tool.title, description: tool.description, path: toolPath(slug), locale: TOOLKIT_LOCALE });
  if (!isRoutedEngineSlug(slug)) return {};
  const e = engineToolBySlug(slug);
  const alternates = hreflang(toolAlternates(slug, toolPath(slug)));
  return buildMetadata({ title: e.title, description: e.description, path: toolPath(slug), locale: TOOLKIT_LOCALE, robots: engineRobots(e), ...(alternates ? { alternates } : {}) });
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  if (lang !== TOOLKIT_LOCALE) {
    const p = routedLocal(lang, slug);
    if (!p) notFound();
    return <EngineToolPage slug={p.enSlug} lang={lang} />;
  }
  if (getTool(slug)) return <ToolPage slug={slug} />;
  if (isRoutedEngineSlug(slug)) return <EngineToolPage slug={slug} />;
  notFound();
}
