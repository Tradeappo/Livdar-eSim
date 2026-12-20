// The icon tile of an engine tool page, built by scripts/tools-engine/build-icons.mjs into
// public/toolkit/icons/<slug>.svg. Static files, so pages and cards reference them with
// <img> and the browser caches one small file per tool.
import { toolkitPublic } from '../public-base.js';

export const TOOL_ICON_SIZE = 96;
export const toolIconSrc = (slug) => toolkitPublic(`icons/${slug}.svg`);
