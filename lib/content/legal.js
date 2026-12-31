// Shared facts behind the privacy and cookie policies.
//
// Two rules govern this file.
//
// First, nothing here is invented. Every processing purpose, every cookie and
// every third party named in the policies exists in this codebase and can be
// verified by reading it: the consent defaults in lib/analytics.js, the single
// cookie written by components/ConsentBanner.jsx, the Tag Manager container
// loaded in app/[lang]/layout.jsx and the Clarity snippet that only loads when
// an id is set. The policies also describe the Livdar app served on the same
// host (Tradeappo/city-pulse-app): its accounts, its cookies livdar_session and
// livdar_media and the outside videos it shows only after a yes. Those facts
// are verified in that repository, not here.
//
// Second, the company that operates LIVDAR is not written in this public
// repository: lib/content/operator.js reads it at build time and only the
// privacy pages show it. An identifier typed into the policies by hand is
// still blocked below.
import { controllerText } from './operator.js';

export const IDENTITY = {
  // The name of the service.
  publicName: 'LIVDAR',
  // The address the privacy policy gives. livdar.com mail goes through
  // Cloudflare Email Routing (MX route1-3.mx.cloudflare.net) to the owner.
  contactEmail: 'hello@livdar.com',
};

export const CONTROLLER = Object.fromEntries(['en', 'de', 'ro'].map((l) => [l, controllerText(l, IDENTITY.contactEmail)]));

// Patterns that must never reach a published policy.
//
// These match shapes, not topics: an actual identifier shaped value, an unfilled
// template token, or a filler string that only appears in an unfinished document.
export const FORBIDDEN_LEGAL_PATTERNS = [
  { name: 'unfilled template token', re: /\{\{\s*[A-Za-z0-9_]+\s*\}\}/ },
  { name: 'Romanian trade register number', re: /\bJ\s?\d{1,2}\s?\/\s?\d{1,7}\s?\/\s?\d{4}\b/ },
  { name: 'Romanian VAT or fiscal code', re: /\bRO\s?\d{6,10}\b/ },
  { name: 'German VAT id', re: /\bDE\s?\d{9}\b/ },
  { name: 'generic EU VAT id', re: /\b(AT|BE|BG|CY|CZ|DK|EE|EL|ES|FI|FR|HR|HU|IE|IT|LT|LU|LV|MT|NL|PL|PT|SE|SI|SK)\s?\d{8,12}\b/ },
  { name: 'filler text', re: /lorem ipsum|XXXXX|placeholder|TBD|TODO/i },
  { name: 'sample address', re: /Str\.?\s?Exemplu|Example Street|Musterstrasse|123 Fake/i },
  { name: 'test registration', re: /TEST[- ]?(ADDRESS|REGISTRATION|VAT|COMPANY)/i },
];

// What the site does today, stated once and reused by both policies in all
// markets so the two documents can never contradict each other.
export const PROCESSING = {
  analytics: {
    tool: 'Google Analytics 4 via Google Tag Manager',
    measurementId: 'G-DY02HH34DT',
    containerId: 'GTM-WKGXHXWC',
    account: 'livdarlive@gmail.com',
    lawfulBasis: 'consent',
    // A standard GA4 property keeps user and event data for 2 or 14 months, so
    // the longer one is stated as the maximum.
    retention: 'at most 14 months',
    state: 'strict consent: the loader in lib/gtm-consent.js requests the container only after statistics consent; nothing, not even a cookieless ping, is sent before a choice or after a refusal; withdrawal sets Consent Mode back to denied and deletes the _ga cookies',
  },
  clarity: {
    tool: 'Microsoft Clarity',
    state: 'active when NEXT_PUBLIC_CLARITY_ID is set; the loader in lib/clarity-consent.js requests clarity.ms only after statistics consent and stops it and deletes its cookies on withdrawal',
    lawfulBasis: 'consent',
  },
  consentCookie: {
    name: 'livdar_consent',
    purpose: 'stores the visitor choice on statistics and marketing cookies',
    lifetime: '180 days',
    lawfulBasis: 'necessary, no consent required',
  },
  waitlist: {
    purpose: 'none: the notification service and waitlist are discontinued with the retired eSIM offer',
    state: 'the retired plan view only notes a destination as an analytics click, sent only after statistics consent (lib/gtm-consent.js); it has no email field and collects no contact details; the earlier email field never stored or sent the address',
  },
};
