import { segment, DEFAULT_LOCALE } from './i18n.js';
import { destinationSlug, getDestination } from './destinations.js';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://livdar.com').replace(/\/$/, '');

const join = (...parts) => '/' + parts.filter(Boolean).join('/') + '/';

export const routes = {
  home: (locale) => join(locale),
  esimHub: (locale) => join(locale, segment('esim', locale)),
  destination: (locale, destinationOrId) => {
    const dest = typeof destinationOrId === 'string' ? getDestination(destinationOrId) : destinationOrId;
    if (!dest) return join(locale, segment('esim', locale));
    return join(locale, segment('esim', locale), destinationSlug(dest, locale));
  },
  regionsHub: (locale) => join(locale, segment('regions', locale)),
  region: (locale, regionId) => join(locale, segment('regions', locale), regionId),
  guidesHub: (locale) => join(locale, segment('guides', locale)),
  guide: (locale, slug) => join(locale, segment('guides', locale), slug),
  compareHub: (locale) => join(locale, segment('compare', locale)),
  compatibility: (locale) => join(locale, segment('compatibility', locale)),
  privacy: (locale) => join(locale, segment('privacy', locale)),
  // Who operates LIVDAR (lib/content/operator.js): a part of the privacy page.
  legalNotice: (locale) => join(locale, segment('privacy', locale)) + '#operator',
  cookies: (locale) => join(locale, segment('cookies', locale)),
};

export const absolute = (path) => SITE_URL + path;

// The LIVDAR Walking Tour. It is not a page of this Next.js app: on livdar.com the Cloudflare
// worker routes /walking-tour to the LIVDAR app, where it answers 200. Linked from the site
// chrome in place of the retired eSIM navigation.
export const WALKING_TOUR_PATH = '/walking-tour';

// The products LIVDAR is built around that are served outside this Next.js app, and
// whether each one is reachable on livdar.com today. `published` is the single place that
// answers that question: /llms.txt generates both its availability sentence and its URL
// list from this object, so a product cannot be described as unpublished while the worker
// routes its path to the LIVDAR app, and cannot be described as published before it does.
// Walking Tour is published (the worker routes WALKING_TOUR_PATH to the app, where it
// answers 200). Pulse has no public route yet, so it has no path.
export const EXTERNAL_SURFACES = {
  walkingTour: { name: 'Walking Tour', path: WALKING_TOUR_PATH, published: true },
  pulse: { name: 'Pulse', path: null, published: false },
};

export const defaultPath = () => routes.home(DEFAULT_LOCALE);
