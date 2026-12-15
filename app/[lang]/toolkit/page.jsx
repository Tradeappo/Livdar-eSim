// LIVDAR Tools hub, /en/toolkit/. English only in phase 1.
import '../../toolkit.css';
import { notFound } from 'next/navigation';
import ToolkitHub, { HUB } from '../../../components/toolkit/ToolkitHub.jsx';
import { TOOLKIT_BASE, TOOLKIT_LOCALE } from '../../../lib/toolkit/registry.js';
import { buildMetadata } from '../../../lib/seo.js';

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: TOOLKIT_LOCALE }];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (lang !== TOOLKIT_LOCALE) return {};
  return buildMetadata({ title: HUB.title, description: HUB.description, path: TOOLKIT_BASE, locale: TOOLKIT_LOCALE });
}

export default async function Page({ params }) {
  const { lang } = await params;
  if (lang !== TOOLKIT_LOCALE) notFound();
  return <ToolkitHub />;
}
