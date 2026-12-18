import { cp, mkdir, mkdtemp, rm, writeFile, readFile, readdir, symlink, stat } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Local-only isolated Next.js export. Does not deploy or provision resources.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const temp = await mkdtemp(join(root, '.toolkit-export-'));
const out = join(root, 'artifacts', 'toolkit-static');
// Never run in a hosted deployment or CI runner: quota is not verified here.
if (process.env.CI || process.env.VERCEL || process.env.CF_PAGES) { await rm(temp,{recursive:true,force:true}); throw new Error('Local execution only'); }
const env = { ...process.env, VERCEL_ENV: 'production', LIVDAR_ENGINE_PREVIEW: '0',
  NEXT_PUBLIC_ALLOW_INDEXING: 'false', NEXT_PUBLIC_SITE_URL: 'https://livdar.com',
  NEXT_TELEMETRY_DISABLED: '1',
  // Illustrations and the place index load from /toolkit-assets/toolkit, the asset path the
  // production Worker serves, never from a path that only Vercel answers.
  NEXT_PUBLIC_TOOLKIT_PUBLIC_BASE: '/toolkit-assets/toolkit' };
async function copy(src, dest = src) {
  await mkdir(dirname(join(temp, dest)), {recursive:true});
  await cp(join(root, src), join(temp, dest), {recursive:true});
}
try {
  for (const dir of ['lib','components','public']) await copy(dir);
  for (const file of ['package.json','app/globals.css','app/shop.css','app/toolkit.css','app/[lang]/layout.jsx','app/[lang]/toolkit','data/publication-registry.json']) await copy(file);
  // Static export rules: every dynamic segment must be closed. The [lang] layout
  // keeps dynamicParams = true for Atlas in the main build; only this isolated
  // copy is closed. The lab is a preview-only route with no params on a
  // production build, which output:'export' refuses, so it is left out.
  const layout = join(temp, 'app/[lang]/layout.jsx');
  await writeFile(layout, (await readFile(layout, 'utf8')).replace('export const dynamicParams = true;', 'export const dynamicParams = false;'));
  await rm(join(temp, 'app/[lang]/toolkit/lab'), { recursive: true, force: true });
  await symlink(join(root,'node_modules'), join(temp,'node_modules'), 'dir');
  await writeFile(join(temp,'next.config.mjs'), `export default {output:'export', trailingSlash:true, images:{unoptimized:true}, assetPrefix:'/toolkit-assets', poweredByHeader:false};\n`);
  const result = spawnSync(process.execPath,[join(root,'node_modules/next/dist/bin/next'),'build'],{cwd:temp,env,stdio:'inherit'});
  if(result.status !== 0) throw new Error('Toolkit build failed: '+(result.error ?? result.status));
  const built = join(temp,'out');
  const hub = join(built,'en','toolkit','index.html');
  if (!(await stat(hub)).isFile()) throw new Error('Missing Toolkit hub');
  const html = await readFile(hub,'utf8');
  if (!/noindex/i.test(html)) throw new Error('Staging must remain noindex');
  // Copy only the generated toolkit routes, static chunks and original public assets.
  // Never publish the complete isolated export over the main site.
  const stage = join(temp,'deliverable');
  await mkdir(stage,{recursive:true});
  for (const lang of await readdir(built)) {
    if (!/^[a-z]{2}(?:-[a-zA-Z]{2})?$/.test(lang)) continue;
    const source = join(built,lang,'toolkit');
    try { if (!(await stat(source)).isDirectory()) continue; } catch(e) { if(e.code==='ENOENT') continue; throw e; }
    await mkdir(join(stage,lang),{recursive:true});
    await cp(source,join(stage,lang,'toolkit'),{recursive:true});
  }
  await mkdir(join(stage,'toolkit-assets'),{recursive:true});
  await cp(join(built,'_next'),join(stage,'toolkit-assets','_next'),{recursive:true});
  await cp(join(root,'public','toolkit'),join(stage,'toolkit-assets','toolkit'),{recursive:true});
  // Keep public assets used by the existing toolkit, including its illustrations and social cards.
  await cp(join(root,'public'),stage,{recursive:true,filter:(src)=>!src.endsWith('/robots.txt')&&!/\/sitemap[^/]*\.xml$/.test(src)});
  // Staging is intentionally closed to crawlers. Production indexing is a separate reviewed release.
  await writeFile(join(stage,'_headers'),'/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n');
  await mkdir(dirname(out),{recursive:true});
  try { await stat(out); throw new Error('Output already exists; move the previous artifact before rebuilding: '+out); }
  catch(e) { if(e.code!=='ENOENT') throw e; }
  await cp(stage,out,{recursive:true,errorOnExist:true,force:false});
  console.log('Staging artifact:',out);
} finally { await rm(temp,{recursive:true,force:true}); }
