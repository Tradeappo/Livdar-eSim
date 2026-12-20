// Glyphs drawn for the Toolkit where the vendored Phosphor set has none. They follow the
// Phosphor duotone grid: a 256 unit square, 16 unit strokes with round ends, and a 0.2
// opacity fill for the secondary tone. Each entry is SVG markup in that grid; the icon
// builder sets the colour through currentColor.
const S = 'fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"';

export const CUSTOM_GLYPHS = {
  'chart-bell': `<path d="M32 200C80 200 96 56 128 56s48 144 96 144Z" fill="currentColor" opacity="0.2"/><path d="M32 200C80 200 96 56 128 56s48 144 96 144" ${S}/><path d="M24 216h208" ${S}/>`,
  cone: `<path d="M56 192 128 40l72 152Z" fill="currentColor" opacity="0.2"/><path d="M56 192 128 40l72 152" ${S}/><ellipse cx="128" cy="192" rx="72" ry="24" ${S}/>`,
  trapezoid: `<path d="M80 64h96l48 128H32Z" fill="currentColor" opacity="0.2"/><path d="M80 64h96l48 128H32Z" ${S}/>`,
  fence: `<path d="M48 216V80l20-28 20 28v136Zm60 0V80l20-28 20 28v136Zm60 0V80l20-28 20 28v136Z" fill="currentColor" opacity="0.2"/><path d="M48 216V80l20-28 20 28v136M108 216V80l20-28 20 28v136M168 216V80l20-28 20 28v136M32 112h192M32 176h192" ${S}/>`,
  seesaw: `<path d="M128 136 96 200h64Z" fill="currentColor" opacity="0.2"/><path d="M128 136 96 200h64ZM32 152 224 112M24 216h208" ${S}/><circle cx="64" cy="112" r="20" fill="currentColor"/>`,
  parabola: `<path d="M48 48Q128 336 208 48" fill="currentColor" opacity="0.2"/><path d="M48 48Q128 336 208 48M24 208h208M128 32v192" ${S}/>`,
  delta: `<path d="M128 40 224 208H32Z" fill="currentColor" opacity="0.2"/><path d="M128 40 224 208H32Z" ${S}/>`,
};
