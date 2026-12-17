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
import { TOOL_LOCALES, UI, MESSAGES_L10N } from './ui.js';
import * as de from './de.js';
import * as es from './es.js';
import * as pl from './pl.js';
import * as pt from './pt.js';
import { ja, id, ko } from './asia.js';
import { FUEL_L10N, FUEL_EN_SLUG } from './toolkit-fuel.js';
import { getTool } from '../../toolkit/registry.js';

export { TOOL_LOCALES, UI };
export const LOCALE_PACKS = { de, es, pl, pt, ja, id, ko };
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
  return t ? { hubTitle: t.hub.title, hubDescription: t.hub.description, hubH1: t.hub.h1, hubIntro: t.hub.intro, allTools: t.ui.allTools, tools: t.ui.tools, previewHold: t.ui.previewHold, continueIn: t.ui.continueIn } : null;
}

// Every localized page: { lang, enSlug, slug, kind }. kind 'engine' is an
// engine tool translated by LOCALE_PACKS; kind 'toolkit' a published Toolkit
// tool translated by TOOLKIT_L10N.
export const LOCALIZED_PAGES = [
  ...Object.entries(LOCALE_PACKS).flatMap(([lang, pack]) =>
    Object.entries(pack.tools).map(([enSlug, t]) => ({ lang, enSlug, slug: t.slug, kind: 'engine' }))),
  ...Object.entries(TOOLKIT_L10N).flatMap(([enSlug, langs]) =>
    Object.entries(langs).map(([lang, t]) => ({ lang, enSlug, slug: t.slug, kind: 'toolkit' }))),
];

// Name, line and link of a localized page, for cards in hubs and related lists.
export function localizedCard(p) {
  if (p.kind === 'toolkit') { const t = TOOLKIT_L10N[p.enSlug][p.lang]; return { slug: p.slug, name: t.name, line: t.line, href: localizedPath(p.lang, p.slug) }; }
  const t = localizeTool(engineToolBySlug(p.enSlug), p.lang);
  return { slug: p.slug, name: t.name, line: t.line, href: localizedPath(p.lang, p.slug) };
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

// Translates an English tool definition into the page's language. Fields the
// pack does not translate stay as they are (numbers, units, codes, sources).
export function localizeTool(tool, lang) {
  const pack = LOCALE_PACKS[lang];
  const t = pack && pack.tools[tool.slug];
  if (!t) return tool;
  const L = TOOL_LOCALES[lang];
  const inputs = tool.inputs.map((f) => {
    const g = { ...f, label: t.labels?.[f.name] ?? f.label };
    if (t.placeholders?.[f.name]) g.placeholder = t.placeholders[f.name];
    if (f.options && t.options?.[f.name]) g.options = f.options.map((o) => ({ ...o, label: t.options[f.name][o.value] ?? o.label }));
    if (f.name === 'currency' && f.options?.some((o) => o.value === L.currency)) g.default = L.currency;
    if (f.item) {
      g.item = f.item.map((i) => {
        const h = { ...i, label: t.items?.[f.name]?.[i.name] ?? i.label };
        const io = t.itemOptions?.[f.name]?.[i.name];
        if (i.options && io) h.options = i.options.map((o) => ({ ...o, label: io[o.value] ?? o.label }));
        return h;
      });
    }
    return g;
  });
  const lab = (s) => ({ ...s, label: t.out?.[Array.isArray(s.path) ? s.path.join(',') : s.path] ?? s.label });
  const o = tool.output;
  const output = {
    ...o,
    ...(o.headline ? { headline: lab(o.headline) } : {}),
    ...(o.stats ? { stats: o.stats.map(lab) } : {}),
    ...(o.table ? { table: { ...o.table, columns: o.table.columns.map((c) => ({ ...c, label: t.cols?.[c.path] ?? c.label })) } } : {}),
  };
  return {
    ...tool,
    lang,
    enSlug: tool.slug,
    slug: t.slug,
    name: t.name, line: t.line, title: t.title, description: t.description, h1: t.h1, intro: t.intro,
    answer: t.answer, method: t.method, limits: t.limits,
    inputs, output,
    examples: (tool.examples || []).map((e) => ({ ...e, title: t.examples?.[e.id] ?? e.title })),
  };
}

export function translateAssumption(lang, text) {
  const pack = LOCALE_PACKS[lang];
  if (!pack) return text;
  if (pack.assumptions[text]) return pack.assumptions[text];
  for (const [re, fn] of pack.patterns || []) {
    const m = text.match(re);
    if (m) return fn(m);
  }
  return text;
}

export const messageFor = (lang, code, english) => (MESSAGES_L10N[lang] && MESSAGES_L10N[lang][code]) || english;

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
