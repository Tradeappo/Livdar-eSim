// /en/toolkit/embed/: the embeddable tools and their code (lib/toolkit/embeds.js).
// noindex until the owner decides to publish it; not in the sitemap.
import '../../../toolkit.css';
import '../../../toolkit-embed.css';
import { notFound } from 'next/navigation';
import EmbedGallery from '../../../../components/toolkit/embed/EmbedGallery.jsx';
import { TOOLKIT_LOCALE } from '../../../../lib/toolkit/registry.js';
import { EMBED_BASE } from '../../../../lib/toolkit/embeds.js';
import { buildMetadata } from '../../../../lib/seo.js';

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: TOOLKIT_LOCALE }];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (lang !== TOOLKIT_LOCALE) return {};
  return buildMetadata({
    title: 'Free tools for your website | LIVDAR',
    description: 'Embed free LIVDAR calculators and converters in your site: time zones, jet lag, flight distance, sizes and more. No cookies, no tracking, no account.',
    path: EMBED_BASE,
    locale: TOOLKIT_LOCALE,
    robots: { index: false, follow: true },
  });
}

export default async function Page({ params }) {
  const { lang } = await params;
  if (lang !== TOOLKIT_LOCALE) notFound();
  return <EmbedGallery />;
}
