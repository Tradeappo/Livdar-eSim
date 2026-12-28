// Localized engine tool pages: /{lang}/toolkit/{localized-slug}/.
//
// Which tool gets which language follows the measured search demand of the
// private SEO register: a tool is localized for a market only where a keyword
// with its exact intent was measured in that market's language. No other page
// is generated: one page per tool and language, never one per city.
//
// Publication: a localized page is routed on preview builds only, noindex,
// and is never in the sitemap or the hub, until its language version is
// listed in APPROVED_LOCALIZATIONS (empty today) and its English tool is
// APPROVED. The English pages are not changed by anything in this folder.

import { engineToolBySlug } from '../tools.js';
import { isProductionBuild, previewRoutesOn } from '../routing.js';
import { TOOL_LOCALES, UI } from './ui.js';
import { clientL10n, LOCALE_PACKS, localizeTool, translateAssumption, messageFor, memoryFaq } from './client.js';
import { FUEL_L10N, FUEL_EN_SLUG } from './toolkit-fuel.js';
import { getTool } from '../../toolkit/registry.js';

export { TOOL_LOCALES, UI, LOCALE_PACKS, localizeTool, translateAssumption, messageFor, clientL10n, memoryFaq };
export const TOOLKIT_SEGMENT_L10N = 'toolkit';

// `${lang}:${englishSlug}` of each localized page the owner approved for
// publication. Empty: nothing localized is published.
export { APPROVED_LOCALIZATIONS } from './edge-paths.js';
import { APPROVED_LOCALIZATIONS } from './edge-paths.js';

export const localizedPath = (lang, slug) => `/${lang}/${TOOLKIT_SEGMENT_L10N}/${slug}/`;
export const localizedHubPath = (lang) => `/${lang}/${TOOLKIT_SEGMENT_L10N}/`;

// Localized versions of published Toolkit tools (their own component, not the
// engine): { enSlug: { lang: pack } }.
export const TOOLKIT_L10N = { [FUEL_EN_SLUG]: FUEL_L10N };

// Hub strings for a language: the engine UI pack, or, for a language that has
// only localized Toolkit tools (hu, ro), the hub strings of its Toolkit pack.
export function hubUi(lang) {
  if (UI[lang]) return UI[lang];
  const t = Object.values(TOOLKIT_L10N).map((l) => l[lang]).find(Boolean);
  return t ? { hubTitle: t.hub.title, hubDescription: t.hub.description, hubH1: t.hub.h1, hubIntro: t.hub.intro, allTools: t.ui.allTools, tools: t.ui.tools, previewHold: t.ui.previewHold, continueIn: t.ui.continueIn, languages: t.ui.languages } : null;
}

// Every localized page: { lang, enSlug, slug, kind, generated? }. kind 'engine' is an
// engine tool translated by LOCALE_PACKS; kind 'toolkit' a published Toolkit
// tool translated by TOOLKIT_L10N. generated names the family generator of a
// page built by i18n/auto rather than written by hand.
export const LOCALIZED_PAGES = [
  ...Object.entries(LOCALE_PACKS).flatMap(([lang, pack]) =>
    Object.entries(pack.tools).map(([enSlug, t]) => ({ lang, enSlug, slug: t.slug, kind: 'engine', ...(t.auto ? { generated: t.auto } : {}) }))),
  ...Object.entries(TOOLKIT_L10N).flatMap(([enSlug, langs]) =>
    Object.entries(langs).map(([lang, t]) => ({ lang, enSlug, slug: t.slug, kind: 'toolkit' }))),
];

// Name, line and link of a localized page, for cards in hubs and related lists.
export function localizedCard(p) {
  if (p.kind === 'toolkit') { const t = TOOLKIT_L10N[p.enSlug][p.lang]; return { slug: p.slug, enSlug: p.enSlug, name: t.name, line: t.line, href: localizedPath(p.lang, p.slug) }; }
  const t = localizeTool(engineToolBySlug(p.enSlug), p.lang);
  return { slug: p.slug, enSlug: p.enSlug, name: t.name, line: t.line, href: localizedPath(p.lang, p.slug) };
}

export const localizedPage = (lang, slug) => LOCALIZED_PAGES.find((p) => p.lang === lang && p.slug === slug) || null;
export const localizedVersions = (enSlug) => LOCALIZED_PAGES.filter((p) => p.enSlug === enSlug);

export function isLocalizationApproved(p) {
  // A Toolkit tool is published as soon as it is in the registry; an engine
  // tool must be APPROVED.
  const baseOk = p.kind === 'toolkit' ? Boolean(getTool(p.enSlug)) : engineToolBySlug(p.enSlug)?.status === 'APPROVED';
  return Boolean(baseOk && APPROVED_LOCALIZATIONS.includes(`${p.lang}:${p.enSlug}`));
}

// Routed: approved ones on production; every one on previews (noindex).
export function routedLocalizedPages(env = process.env) {
  return LOCALIZED_PAGES.filter((p) => (isProductionBuild(env) ? isLocalizationApproved(p) : previewRoutesOn(env) || isLocalizationApproved(p)));
}
export const localizedRobots = (p, env = process.env) => (isProductionBuild(env) && isLocalizationApproved(p) ? { index: true, follow: true } : { index: false, follow: true });


// hreflang cluster for a tool: the English page and its localized versions,
// limited to the versions that are routed and indexable in this build. Empty
// when there is no indexable localized version, so the English pages keep
// their head unchanged until a localized version is published.
export function toolAlternates(enSlug, enPath, env = process.env) {
  const versions = localizedVersions(enSlug).filter((p) => routedLocalizedPages(env).some((r) => r.lang === p.lang && r.slug === p.slug));
  const live = isProductionBuild(env) ? versions.filter(isLocalizationApproved) : versions;
  if (!live.length) return null;
  return [['en', enPath], ...live.map((p) => [p.lang, localizedPath(p.lang, p.slug)])];
}

// The other language versions of a tool page and of the hub, routed in this
// build, as plain links for the page body. `lang` is the page's own language.
export function toolVersionLinks(enSlug, enPath, lang = 'en', env = process.env) {
  const routed = routedLocalizedPages(env).filter((p) => p.enSlug === enSlug).map((p) => ({ lang: p.lang, href: localizedPath(p.lang, p.slug) }));
  return [{ lang: 'en', href: enPath }, ...routed].filter((v) => v.lang !== lang);
}
export const hubVersionLinks = (enPath, lang = 'en', env = process.env) => [{ lang: 'en', href: enPath }, ...routedLocalizedLangs(env).map((l) => ({ lang: l, href: localizedHubPath(l) }))].filter((v) => v.lang !== lang);

// Languages with at least one routed localized page: they get a hub page.
export const routedLocalizedLangs = (env = process.env) => [...new Set(routedLocalizedPages(env).map((p) => p.lang))];
// Languages with at least one published (approved, production) page: they get
// a sitemap file of their own.
export const publishedLocalizedLangs = (env = process.env) => (isProductionBuild(env) ? [...new Set(routedLocalizedPages(env).filter(isLocalizationApproved).map((p) => p.lang))] : []);

// The hreflang cluster a sitemap may declare: approved versions only, on any
// build, so a preview sitemap never points at a noindex page.
export function publishedToolAlternates(enSlug, enPath) {
  const live = localizedVersions(enSlug).filter(isLocalizationApproved);
  return live.length ? [['en', enPath], ...live.map((p) => [p.lang, localizedPath(p.lang, p.slug)])] : null;
}
