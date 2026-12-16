// Review index for engine tools that are built but not published:
// /en/toolkit/lab/. Exists on preview builds only (no route on a production
// build), noindex, not in the sitemap, not linked from the hub.
import '../../../toolkit.css';
import { notFound } from 'next/navigation';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import ToolkitHeader from '../../../../components/toolkit/ToolkitHeader.jsx';
import { TOOLKIT_BASE, TOOLKIT_LOCALE, toolPath } from '../../../../lib/toolkit/registry.js';
import { routedEngineTools, previewRoutesOn } from '../../../../lib/tools-engine/routing.js';
import { runGate } from '../../../../lib/tools-engine/quality-gate.js';
import { placeIndex } from '../../../../lib/tools-engine/places.js';
import { ENGINE_TOOLKIT_REVIEWED } from '../../../../lib/tools-engine/tools.js';
import { buildMetadata } from '../../../../lib/seo.js';

export const dynamicParams = false;

export function generateStaticParams() {
  return previewRoutesOn() ? [{ lang: TOOLKIT_LOCALE }] : [];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (lang !== TOOLKIT_LOCALE || !previewRoutesOn()) return {};
  return buildMetadata({ title: 'Toolkit lab: tools awaiting approval | LIVDAR', description: 'Preview of the engine tools that are built and tested but not published.', path: TOOLKIT_BASE + 'lab/', locale: TOOLKIT_LOCALE, robots: { index: false, follow: false } });
}

export default async function Page({ params }) {
  const { lang } = await params;
  if (lang !== TOOLKIT_LOCALE || !previewRoutesOn()) notFound();
  const places = placeIndex(JSON.parse(readFileSync(path.join(process.cwd(), 'public/toolkit/data/places.json'), 'utf8')));
  const gate = new Map(runGate({ places, today: ENGINE_TOOLKIT_REVIEWED }).map((g) => [g.id, g]));
  const tools = routedEngineTools();
  return (
    <main className="tk tk-page" id="main">
      <ToolkitHeader slug="lab" />
      <div>
        <h1>Toolkit lab</h1>
        <p className="tk-intro">Built and tested, not published. Every page here is noindex and none is in the sitemap or the hub.</p>
        <ul className="tk-lab">
          {tools.map((t) => {
            const g = gate.get(t.id);
            return (
              <li key={t.id}>
                <a href={toolPath(t.slug)}><strong>{t.name}</strong> <small>{t.line}</small></a>
                <span className={'tk-lab-tag tk-lab-' + t.status.toLowerCase()}>{t.id} · {t.status}</span>
                <span className="tk-hint">{g.passed ? 'Quality gate: all checks pass' : 'Quality gate: ' + g.failed.join(', ')}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
