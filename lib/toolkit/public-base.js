// Where the browser loads the Toolkit's own public files (illustrations, the place index).
// The Next app serves them from /toolkit (public/toolkit). The Cloudflare static export sets
// NEXT_PUBLIC_TOOLKIT_PUBLIC_BASE=/toolkit-assets/toolkit and ships the same files there,
// because /toolkit-assets/* is the only asset path the production Worker answers: the pages
// then load nothing from a Vercel served path. Read with a static process.env access so
// Next inlines it in client code at build time.
export const TOOLKIT_PUBLIC_BASE = process.env.NEXT_PUBLIC_TOOLKIT_PUBLIC_BASE || '/toolkit';
export const toolkitPublic = (file) => `${TOOLKIT_PUBLIC_BASE}/${file}`;
