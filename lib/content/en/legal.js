// Privacy and cookie policy, English market.

export const legal = {
  privacy: {
    angle: 'What this site collects today, which is less than most',
    h1: 'Privacy policy',
    title: 'Privacy policy | Livdar',
    metaDescription:
      'What Livdar collects, why, for how long, and the rights you have over it. Written from what the site actually does, not from a template.',
    sectionOrder: ['intro', 'controller', 'what', 'analytics', 'waitlist', 'future', 'sharing', 'retention', 'rights', 'changes', 'faq'],
    intro: [
      'Livdar is an early stage Urban Life OS for walking tours, city information, travel and relocation. It has no shop: nothing is sold, no payments are taken and no supplier is connected, which means this policy describes far less processing than a comparable shop would.',
      'We would rather publish an accurate short policy now and extend it when the site changes than publish a long one that describes things we do not do.',
    ],
    sections: {
      controller: {
        heading: 'Who is responsible',
        body: [
          'Livdar MVP is the controller of the small amount of personal data described below. We want to be exact about what that means: Livdar MVP is an early stage project, not an incorporated company. There is no company number to quote, no VAT identification and no registered office, because none exists yet.',
          'We say that plainly rather than filling those fields with something plausible. A policy that implies a legal entity where there is none misleads exactly the person it is supposed to protect.',
          'For any question about this policy or about your data, write to livdarlive@gmail.com. That address is read by the people who run the project.',
          'When Livdar is incorporated, this section will name the company, its registration and its registered office, and it will be updated before anything is sold on the site.',
        ],
      },
      what: {
        heading: 'What we collect',
        body: [
          'A cookie named livdar_consent, which stores only your choice about statistics and marketing cookies. It contains no identifier, it is written only after you answer the banner, and it lasts 180 days. This one is necessary for the site to respect your choice, so it does not itself require consent.',
          'Measurement data through Google Analytics 4, collected only if you allow statistics cookies. Without that consent the Google tag is not loaded at all and no measurement data is sent to Google, as described under Analytics and Consent Mode below. With it, this includes pages viewed, approximate location derived from your IP address, device and browser type, the language of the page and the actions you take on it such as searching for a destination or opening a plan panel.',
          'Server logs kept by our hosting provider for security and availability, which include IP addresses for a short period.',
          'Session replay and heatmap data through Microsoft Clarity, only if you allow statistics cookies: how you click, scroll and move through a page.',
          'If you allow marketing cookies, cookies set by the Travelpayouts affiliate script to attribute bookings made through partner links.',
          'That is the complete list today. We do not have accounts, we do not have a newsletter, we do not run advertising pixels and we do not sell or share data with data brokers.',
        ],
      },
      analytics: {
        heading: 'Analytics and Consent Mode',
        body: [
          'Analytics runs through Google Tag Manager, container GTM-WKGXHXWC, which loads Google Analytics 4 property G-DY02HH34DT. The Google account behind both belongs to Livdar and is not shared with any other project.',
          'Google Tag Manager, and through it Google Analytics, is loaded only after you allow statistics cookies, in the banner or on an earlier visit. Before you answer the banner, after you reject, or if you allow marketing cookies only, the tag manager is not requested at all, so no measurement data reaches Google, with or without cookies. No analytics or advertising cookies are set before you consent. Google Consent Mode v2 is implemented as a second safeguard: analytics storage, advertising storage, advertising user data and advertising personalisation are all set to denied before anything else runs, so nothing can start ahead of your choice.',
          'If you accept statistics cookies, the tag manager loads, analytics storage is granted and Google Analytics sets its own cookies to recognise a returning session. If you reject, neither is loaded and no analytics cookies are set. If you withdraw statistics consent later, this takes effect the next time a page loads: the tag manager is no longer requested and the Google Analytics cookies on this site are deleted. Pages that are already open keep measuring until you reload or close them.',
          'Microsoft Clarity is active. Its script loads only after you allow statistics cookies, in the banner or on an earlier visit; without that consent no Clarity script is requested at all. Clarity records how visitors use a page, such as clicks, scrolling and mouse movement, to produce session replays and heatmaps, and sets its own cookies to group a visit. If you withdraw statistics consent, Clarity no longer loads from the next page load on and its cookies on this site are deleted.',
          'The legal basis for analytics is your consent, which you can withdraw at any time by clearing the livdar_consent cookie in your browser and answering the banner again.',
        ],
      },
      waitlist: {
        heading: 'No notification service or waitlist',
        body: [
          'Livdar no longer runs a notification service or a waitlist. The eSIM offer is retired, so the site does not offer to tell you when plans for a destination become available and collects no new signups.',
          'The retired plan view has a button that notes your destination. It has no email field, it collects no email address or other contact details, and nobody will contact you. The click is sent to analytics only if you allowed statistics cookies, under the rules described above; without that consent nothing about the click is sent to Google.',
          'An earlier version of the plan view showed an email field. The address typed into it was never stored or sent anywhere.',
        ],
      },
      future: {
        heading: 'No shop, payments or supplier',
        body: [
          'Livdar sells nothing. The eSIM offer is retired, no eSIM supplier is connected and no customer data is passed to any supplier.',
          'No payments are taken and no payment provider is connected, so the site processes no card or payment details.',
          'The legacy checkout stays disabled in code, and the build fails if anyone attempts to enable it while no supplier is connected. If a paid feature is ever added, this policy will be updated before it goes live and will name any supplier or payment provider involved.',
        ],
      },
      sharing: {
        heading: 'Who else sees the data',
        body: [
          'Google, as the provider of Analytics and Tag Manager, only for the data described above and only with your consent to statistics cookies.',
          'Providers that deliver parts of the page, whatever you choose in the banner: Google Fonts for the typefaces, Unsplash for photos and, on some pages, jsDelivr for a script. Your browser requests these files directly, so the provider receives your IP address and browser information, as with any web request.',
          'Our hosting provider, which serves the pages and keeps short lived server logs.',
          'Microsoft, as the provider of Clarity, only if you allow statistics cookies.',
          'Travelpayouts, a travel affiliate partner, only if you allow marketing cookies: its script then loads and may set cookies to attribute bookings made through partner links. Without marketing consent it does not load.',
          'Nobody else. There are no advertising networks and no third party chat tools active on this site.',
          'Google may process data outside the European Economic Area. Those transfers rely on the European Commission adequacy decision for the United States and on standard contractual clauses where it does not apply.',
        ],
      },
      retention: {
        heading: 'How long we keep things',
        body: [
          'The consent cookie: 180 days, or until you delete it.',
          'Analytics data in Google Analytics: 14 months from collection, after which it is deleted automatically by the retention setting on the property.',
          'Server logs: a short period set by the hosting provider, typically measured in days rather than months.',
        ],
      },
      rights: {
        heading: 'Your rights',
        body: [
          'Under the General Data Protection Regulation you have the right to access your data, to have it corrected, to have it erased, to restrict or object to its processing, and to receive it in a portable format. Where processing rests on consent, you may withdraw that consent at any time without affecting what was lawful before.',
          'Because this site has no accounts, we usually cannot identify you from the data we hold, which is by design rather than an excuse. If you exercise a right, we may ask for information that lets us locate the relevant records, and if we genuinely cannot identify you we will say so rather than guess.',
          'Write to livdarlive@gmail.com. If you are not satisfied with our answer, the General Data Protection Regulation lets you lodge a complaint with the data protection authority of the country where you live, where you work, or where you believe the problem occurred.',
        ],
      },
      changes: {
        heading: 'Changes to this policy',
        body: [
          'This policy will change when the site changes, for example if a new measurement or partner tool is added or if a paid feature is ever added. Each of those is a real change in what happens to your data and each will be reflected here before it goes live rather than after.',
        ],
      },
    },
    faq: [
      {
        q: 'Do you collect anything before I answer the cookie banner?',
        a: 'No analytics or advertising cookies are set, and neither Google Tag Manager nor Microsoft Clarity is loaded, so nothing is sent to them. Your hosting server log records the request itself, as any web server does.',
      },
      {
        q: 'Can I use the site if I reject everything?',
        a: 'Yes, completely. Rejecting only means that analytics and marketing scripts are not loaded. Every page, the destination search and the language switcher work identically.',
      },
      {
        q: 'How do I withdraw consent later?',
        a: 'Delete the livdar_consent cookie in your browser settings. The banner will ask again on your next visit.',
      },
      {
        q: 'Do you sell my data?',
        a: 'No. We do not sell your data, and there are no advertising networks or data brokers on this site. If you allow marketing cookies, a Travelpayouts affiliate script loads to attribute bookings made through partner links; without marketing consent it does not load.',
      },
    ],
  },

  cookies: {
    angle: 'Two sources of cookies, and one of them is optional',
    h1: 'Cookie policy',
    title: 'Cookie policy | Livdar',
    metaDescription:
      'Every cookie this site can set, what it does and how long it lasts. One is necessary, the rest only exist if you allow statistics.',
    sectionOrder: ['intro', 'necessary', 'statistics', 'marketing', 'control', 'faq'],
    intro: [
      'This page lists the cookies this site can actually set. It is short, because the site does very little: there are no accounts, no advertising and no embedded third party widgets.',
      'Cookies are grouped the same way the banner groups them, so what you choose there maps one to one onto what is described here.',
    ],
    sections: {
      necessary: {
        heading: 'Necessary',
        body: [
          'livdar_consent. Stores your answer to the banner, so the site can respect it and stop asking. It holds two true or false values, one for statistics and one for marketing, plus a version number and a timestamp. It contains no identifier and nothing that describes you. It lasts 180 days and is set by Livdar itself, not by a third party.',
          'This is the only cookie set before you make a choice, and it is set because you made one. Necessary cookies do not require consent under the ePrivacy rules, since without this one the banner would reappear on every page.',
        ],
      },
      statistics: {
        heading: 'Statistics, only if you allow them',
        body: [
          'Google Analytics 4, loaded through Google Tag Manager, sets cookies in the _ga family. They distinguish one visit from another and one returning browser from a new one, so we can tell how many people read a page rather than how many times it was loaded.',
          'These are set only after you accept statistics. If you reject, Consent Mode keeps analytics storage denied and the cookies are not written.',
          'Microsoft Clarity also falls into this group. It loads only after you accept statistics and then sets its own cookies to recognise a visit for session replays and heatmaps. If you reject, it does not load; if you withdraw consent later, it no longer loads from the next page load on and its cookies on this site are deleted.',
        ],
      },
      marketing: {
        heading: 'Marketing',
        body: [
          'Travelpayouts, a travel affiliate partner. If you allow marketing cookies, its script loads and may set cookies to attribute bookings made through partner links. Without marketing consent it does not load.',
          'There are no advertising networks on this site. If another marketing tool is ever added, this page changes before it goes live.',
        ],
      },
      control: {
        heading: 'How to control them',
        body: [
          'Use the banner. Accept all, Reject, or Preferences if you want to choose statistics and marketing separately.',
          'To change your mind later, delete the livdar_consent cookie in your browser settings and reload the site. The banner will ask again.',
          'Every major browser also lets you block or delete cookies wholesale under its privacy settings. The site works with all of them blocked, it simply asks you about the banner on each visit.',
        ],
      },
    },
    faq: [
      {
        q: 'How many cookies does Livdar set by itself?',
        a: 'One, livdar_consent, and only after you answer the banner.',
      },
      {
        q: 'What happens if I click Reject?',
        a: 'No analytics cookies are written and Consent Mode stays denied. Only the consent cookie itself is stored, so the banner knows not to ask again.',
      },
      {
        q: 'Are there advertising cookies?',
        a: 'No advertising network cookies. The only marketing tool is the Travelpayouts affiliate script, which loads only if you allow marketing cookies.',
      },
      {
        q: 'Do you use cookies for the shopping basket?',
        a: 'No. There is no shop and no basket: the eSIM offer is retired and nothing is sold. If a paid feature is ever added, this page will list any cookie it needs before it goes live.',
      },
    ],
  },
};
