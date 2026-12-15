// One LIVDAR tool, /en/toolkit/<slug>/. Statically generated from the registry.
import '../../../toolkit.css';
import { notFound } from 'next/navigation';
import ToolPage from '../../../../components/toolkit/ToolPage.jsx';
import { TOOL_SLUGS, TOOLKIT_LOCALE, getTool, toolPath } from '../../../../lib/toolkit/registry.js';
import { buildMetadata } from '../../../../lib/seo.js';

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOL_SLUGS.map((slug) => ({ lang: TOOLKIT_LOCALE, slug }));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const tool = getTool(slug);
  if (lang !== TOOLKIT_LOCALE || !tool) return {};
  return buildMetadata({ title: tool.title, description: tool.description, path: toolPath(slug), locale: TOOLKIT_LOCALE });
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  if (lang !== TOOLKIT_LOCALE || !getTool(slug)) notFound();
  return <ToolPage slug={slug} />;
}
