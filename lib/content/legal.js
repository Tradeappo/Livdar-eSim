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
// Second, Livdar is currently a project and not an incorporated company. The
// policies say so plainly rather than dressing an MVP up as a registered
// entity. There is no company number here, no VAT id and no registered office,
// because there is none to state, and inventing one would mislead exactly the
// people the policy exists to protect. When the company is registered, fill
// IDENTITY below and extend the wording; the gate will then require it.

export const IDENTITY = {
  // The name the project uses publicly. Not a company name.
  publicName: 'Livdar MVP',
  // The address the privacy policy gives. livdar.com mail goes through
  // Cloudflare Email Routing (MX route1-3.mx.cloudflare.net) to the owner.
  contactEmail: 'hello@livdar.com',
  // Flip to true only when there is a real registration to state, and add the
  // registration fields alongside it. The quality gate reads this flag.
  incorporated: false,
};

// Patterns that must never reach a published policy.
//
// These match shapes, not topics. A sentence that says "there is no company
// number to quote" is exactly what we want a policy to say while the project is
// unincorporated, so scanning for the phrase "company number" would block the
// honest wording and let a fabricated number through. What gets blocked here is
// an actual identifier shaped value, an unfilled template token, or a filler
// string that only ever appears in an unfinished document.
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

// While IDENTITY.incorporated is false, the privacy policy must contain an
// explicit statement that Livdar is a project and not a registered company.
// This is the positive half of the rule: it is not enough to avoid fake
// numbers, the reader has to be told what they are dealing with. One marker per
// market, matched case insensitively.
export const NOT_INCORPORATED_MARKERS = {
  en: 'not an incorporated company',
  de: 'kein eingetragenes Unternehmen',
  ro: 'nu o societate inregistrata', // compared with diacritics stripped, so the written form is "nu o societate inregistrata" with them
};

// What the site does today, stated once and reused by both policies in all
// markets so the two documents can never contradict each other.
export const PROCESSING = {
  analytics: {
    tool: 'Google Analytics 4 via Google Tag Manager',
    measurementId: 'G-DY02HH34DT',
    containerId: 'GTM-WKGXHXWC',
    account: 'livdarlive@gmail.com',
    lawfulBasis: 'consent',
    // Set in the GA4 property (2 or 14 months for standard properties) and not
    // visible from this repository, so the policies name no figure.
    retention: 'the period set in the Google Analytics property; not stated in the policies until confirmed',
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
