// /en/toolkit/embed/<slug>/: one tool for an iframe on another site
// (lib/toolkit/embeds.js). noindex, follow; canonical to the tool page; not in
// any sitemap. English only.
import '../../../../toolkit.css';
import '../../../../toolkit-embed.css';
import { notFound } from 'next/navigation';
import EmbedToolPage from '../../../../../components/toolkit/embed/EmbedToolPage.jsx';
import { TOOLKIT_LOCALE, toolPath } from '../../../../../lib/toolkit/registry.js';
import { engineToolBySlug } from '../../../../../lib/tools-engine/tools.js';
import { EMBED_SLUGS, isEmbedSlug } from '../../../../../lib/toolkit/embeds.js';
import { buildMetadata } from '../../../../../lib/seo.js';

export const dynamicParams = false;

export function generateStaticParams() {
  return EMBED_SLUGS.map((slug) => ({ lang: TOOLKIT_LOCALE, slug }));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  if (lang !== TOOLKIT_LOCALE || !isEmbedSlug(slug)) return {};
  const t = engineToolBySlug(slug);
  return buildMetadata({ title: `${t.name} | LIVDAR`, description: t.description, path: toolPath(slug), locale: TOOLKIT_LOCALE, robots: { index: false, follow: true } });
}

export default async function Page({ params }) {
  const { lang, slug } = await params;
  if (lang !== TOOLKIT_LOCALE || !isEmbedSlug(slug)) notFound();
  return <EmbedToolPage slug={slug} />;
}
