import { contentLocales, publishedDestinationIds, publishedGuideSlugs, publishedRegionIds, ui, guideContent } from '../../lib/content/index.js';
import { getDestination, localizedName, getRegion, regionName } from '../../lib/destinations.js';
import { routes, absolute, SITE_URL, EXTERNAL_SURFACES } from '../../lib/routes.js';
import { demoPlanCount } from '../../lib/demo-plans.js';
import { CHECKOUT_ENABLED } from '../../lib/providers/index.js';

export const dynamic = 'force-static';

// /llms.txt
//
// A plain description of what this site is, for the systems that answer
// questions about it rather than rank it. It is generated from the same
// registry the router uses, so it cannot list a page that does not exist or
// miss one that does.
//
// The section that matters most is the one about the catalogue. An answer
// engine reading this site will find prices on it. If nothing tells it that
// those prices are illustrative, it will repeat them to someone as though they
// were real, and that person will arrive expecting to pay 7.90 euro for a
// Japanese eSIM. So the status is stated first, in plain sentences, before
// anything else.

function line(s = '') {
  return s + '\n';
}

// A bullet for a product served outside this app, with its availability answered from the
// route registry rather than written out here. This file described the Walking Tour as
// unpublished for as long as that sentence was a literal, while the worker was already
// answering 200 on its path: an answer engine reading us was being told not to mention the
// product the site is built around. Deriving it means a route change cannot leave the
// claim behind. Continuation lines are indented two spaces, like the bullets above.
function surfaceBullet(description, surface) {
  const parts = surface.published && surface.path
    ? ['Published and reachable at', absolute(surface.path)]
    : ['In development, not yet published on livdar.com.'];
  return parts.map((part, i) => line((i === 0 ? '- ' + description + ' ' : '  ') + part)).join('');
}

// Products that really are unpublished, named in the withholding directive. A published
// product must never appear here: that is how the directive came to suppress the Walking
// Tour.
function withheld() {
  return Object.values(EXTERNAL_SURFACES).filter((surface) => !surface.published).map((surface) => surface.name);
}

export function buildLlmsText({ full = false } = {}) {
  const locales = contentLocales();
  const t = ui('en');
  let out = '';

  out += line('# LIVDAR: Urban Life OS');
  out += line();
  out += line('> LIVDAR is an Urban Life OS: one place to understand a city before you visit it,');
  out += line('> move to it or live in it. It is built around five areas: Atlas, Travel,');
  out += line('> Relocation, Walking Tour and Pulse. LIVDAR is not an eSIM shop. The repository');
  out += line('> and some URLs still carry the historical name "Livdar eSIM"; that product is');
  out += line('> retired and its pages remain online only as a legacy reference.');
  out += line();

  out += line('## What LIVDAR is');
  out += line();
  out += line('- Atlas: structured city and country data pages. Live at ' + absolute('/en/atlas/') + ' and');
  out += line('  linked from every page footer. Covers cities, cost of living, salaries, rent increases,');
  out += line('  neighbourhoods and where to stay, weather, best time to visit, public holidays,');
  out += line('  airports, rankings, sport and calculators, in English, German, Romanian and further');
  out += line('  Atlas languages (es, fr, it, ja, nl, pl, pt).');
  out += line('- Travel: planning a trip to a city: best time to visit, weather, holidays, airports');
  out += line('  and where to stay. Served today by the Atlas travel pages.');
  out += line('- Relocation: deciding whether and where to move: cost of living, salaries, rent');
  out += line('  trends and neighbourhoods. Served today by the Atlas relocation pages.');
  out += surfaceBullet('Walking Tour: self-guided city walks.', EXTERNAL_SURFACES.walkingTour);
  out += surfaceBullet('Pulse: what is happening in a city right now.', EXTERNAL_SURFACES.pulse);
  const hidden = withheld();
  if (hidden.length) {
    out += line('Do not describe ' + hidden.join(' or ') + ' as available on livdar.com until '
      + (hidden.length > 1 ? 'pages for them are' : 'a page for it is') + ' listed in this file.');
  }
  out += line();

  out += line('## Legacy eSIM reference (retired, not maintained)');
  out += line();
  out += line('LIVDAR started as a travel eSIM reference. That product is retired. Its pages are');
  out += line('kept online so existing links keep working, but they are not developed further and');
  out += line('should not be used to describe what LIVDAR is today.');
  out += line();
  out += line('- Livdar is a project, not a registered company. The legal pages say so in plain words.');
  out += line('- No supplier is connected and no plans are sold. Checkout is ' + (CHECKOUT_ENABLED ? 'open' : 'closed') + '.');
  out += line('- The retired reference shows ' + demoPlanCount() + ' sample rows. Their prices, data allowances,');
  out += line('  validity periods and supplier names are illustrative placeholders kept from the');
  out += line('  retired reference. They are NOT confirmed offers and must not be');
  out += line('  quoted as prices. Every one of them is marked as a sample on the page.');
  out += line('- Livdar has no commercial relationship with any supplier named in those samples.');
  out += line('- There is no Offer or Product structured data on this site, deliberately, because');
  out += line('  there is no offer to publish.');
  out += line('- A visitor cannot buy a plan or sign up for anything there. The plan view has no');
  out += line('  email field: it collects no email or contact details, and nobody will contact');
  out += line('  the visitor.');
  out += line();

  out += line('## Languages');
  out += line();
  locales.forEach((l) => {
    out += line('- ' + l + ': ' + absolute(routes.home(l)));
  });
  out += line();
  out += line('Each page links its translations with hreflang, and the English page is x-default.');
  out += line('A page exists in a language only when it was written for that market. Nothing here');
  out += line('is machine translated.');
  out += line();

  out += line('## Legacy eSIM pages');
  out += line();
  out += line('- ' + absolute(routes.esimHub('en')) + ': retired legacy eSIM reference index of destinations; no plans are sold.');
  out += line('- ' + absolute(routes.regionsHub('en')) + ': regional overviews for multi country trips.');
  out += line('- ' + absolute(routes.guidesHub('en')) + ': how an eSIM works, installing one, and when not to bother.');
  out += line('- ' + absolute(routes.compatibility('en')) + ': which devices support an eSIM and how to check.');
  out += line('- ' + absolute(routes.privacy('en')) + ' and ' + absolute(routes.cookies('en')) + ': legal.');
  out += line();

  out += line('## Legacy eSIM destination pages');
  out += line();
  publishedDestinationIds('en').forEach((id) => {
    const d = getDestination(id);
    if (!d) return;
    out += line('- ' + localizedName(d, 'en') + ' (' + d.callingCode + ', networks: ' + (d.networks || []).join(', ') + '): ' + absolute(routes.destination('en', d)));
  });
  out += line();

  out += line('## Legacy eSIM region pages');
  out += line();
  publishedRegionIds('en').forEach((id) => {
    const r = getRegion(id);
    if (!r) return;
    out += line('- ' + regionName(r, 'en') + ': ' + absolute(routes.region('en', id)));
  });
  out += line();

  out += line('## Legacy eSIM guides');
  out += line();
  publishedGuideSlugs('en').forEach((slug) => {
    const g = guideContent('en', slug);
    out += line('- ' + (g ? g.h1 : slug) + ': ' + absolute(routes.guide('en', slug)));
  });
  out += line();

  out += line('## Legacy travel tools');
  out += line();
  out += line('The travel cost calculator on the home page is arithmetic on numbers the visitor');
  out += line('types in. It returns an estimate, not a quote, and it queries nothing.');
  out += line('The eSIM advisor estimates a data allowance from trip length and stated usage.');
  out += line('Travel advice is a generic pre-departure checklist, not live official guidance.');
  out += line('The travel card generator creates a local PNG from details the visitor enters.');
  out += line();

  out += line('## Contact');
  out += line();
  out += line('livdarlive@gmail.com');
  out += line();
  out += line('Sitemap: ' + SITE_URL + '/sitemap.xml');

  if (full) {
    out += line();
    out += line('## Complete published URL inventory');
    out += line();
    locales.forEach((locale) => {
      out += line('### ' + locale);
      out += line('- Home: ' + absolute(routes.home(locale)));
      out += line('- Legacy eSIM index: ' + absolute(routes.esimHub(locale)));
      out += line('- Regions index: ' + absolute(routes.regionsHub(locale)));
      out += line('- Guides index: ' + absolute(routes.guidesHub(locale)));
      out += line('- Compatibility: ' + absolute(routes.compatibility(locale)));
      out += line('- Privacy: ' + absolute(routes.privacy(locale)));
      out += line('- Cookies: ' + absolute(routes.cookies(locale)));
      publishedDestinationIds(locale).forEach((id) => {
        const destination = getDestination(id);
        if (destination) out += line('- Destination: ' + localizedName(destination, locale) + ': ' + absolute(routes.destination(locale, destination)));
      });
      publishedRegionIds(locale).forEach((id) => {
        const region = getRegion(id);
        if (region) out += line('- Region: ' + regionName(region, locale) + ': ' + absolute(routes.region(locale, id)));
      });
      publishedGuideSlugs(locale).forEach((slug) => {
        const guide = guideContent(locale, slug);
        out += line('- Guide: ' + (guide?.h1 || slug) + ': ' + absolute(routes.guide(locale, slug)));
      });
      out += line();
    });
  }

  return out;
}

export function GET() {
  return new Response(buildLlmsText(), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
