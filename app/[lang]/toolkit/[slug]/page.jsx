// One LIVDAR tool, /en/toolkit/<slug>/. Statically generated from the registry.
//
// The ten published tools come from lib/toolkit/registry.js. Engine tools
// (lib/tools-engine/tools.js) are added only as lib/tools-engine/routing.js
// allows: on a production build, approved ones only (none today); on
// previews, the held ones too, noindex.
import '../../../toolkit.css';
import { notFound } from 'next/navigation';
import ToolPage from '../../../../components/toolkit/ToolPage.jsx';
import EngineToolPage from '../../../../components/toolkit/engine/EngineToolPage.jsx';
import { TOOL_SLUGS, TOOLKIT_LOCALE, getTool, toolPath } from '../../../../lib/toolkit/registry.js';
import { engineToolBySlug } from '../../../../lib/tools-engine/tools.js';
import { routedEngineTools, isRoutedEngineSlug, engineRobots } from '../../../../lib/tools-engine/routing.js';
import { buildMetadata } from '../../../../lib/seo.js';

export const dynamicParams = false;

export function generateStaticParams() {
  return [...TOOL_SLUGS, ...routedEngineTools().map((t) => t.slug)].map((slug) => ({ lang: TOOLKIT_LOCALE, slug }));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  if (lang !== TOOLKIT_LOCALE) return {};
  const tool = getTool(slug);
  if (tool) return buildMetadata({ title: tool.title, description: tool.description, path: toolPath(slug), locale: TOOLKIT_LOCALE });
  if (!isRoutedEngineSlug(slug)) return {};
  const e = engineToolBySlug(slug);
  return buildMetadata({ title: e.title, description: e.description, path: toolPath(slug), locale: TOOLKIT_LOCALE, robots: engineRobots(e) });
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  if (lang !== TOOLKIT_LOCALE) notFound();
  if (getTool(slug)) return <ToolPage slug={slug} />;
  if (isRoutedEngineSlug(slug)) return <EngineToolPage slug={slug} />;
  notFound();
}
