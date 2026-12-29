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
      'Livdar is an early stage Urban Life OS for walking tours, city information, travel and relocation. It has no shop: nothing is sold, no bookings or payments are taken and no customer data goes to a travel supplier, which means this policy describes far less processing than a comparable shop would.',
      'We would rather publish an accurate short policy now and extend it when the site changes than publish a long one that describes things we do not do.',
    ],
    sections: {
      controller: {
        heading: 'Who is responsible',
        body: [
          'Livdar MVP is the controller of the small amount of personal data described below. We want to be exact about what that means: Livdar MVP is an early stage project, not an incorporated company. There is no company number to quote, no VAT identification and no registered office, because none exists yet.',
          'We say that plainly rather than filling those fields with something plausible. A policy that implies a legal entity where there is none misleads exactly the person it is supposed to protect.',
          'For any question about this policy or about your data, write to hello@livdar.com. That address is read by the people who run the project.',
          'When Livdar is incorporated, this section will name the company, its registration and its registered office, and it will be updated before anything is sold on the site.',
        ],
      },
      what: {
        heading: 'What we collect',
        body: [
          'A cookie named livdar_consent, which stores only your choice about statistics and marketing cookies. It contains no identifier, it is written only after you answer the banner, and it lasts 180 days. This one is necessary for the site to respect your choice, so it does not itself require consent.',
          'A cookie named livdar_media, which stores only your choice about videos from outside platforms in the Livdar app. It contains no identifier, is written only after you choose, and lasts 180 days. Without it the question would come back at every visit.',
          'Measurement data through Google Analytics 4, collected only if you allow statistics cookies. Without that consent the Google tag is not loaded at all and no measurement data is sent to Google, as described under Analytics and Consent Mode below. With it, this includes pages viewed, approximate location derived from your IP address, device and browser type, the language of the page and the actions you take on it such as searching for a destination or opening a plan panel.',
          'Server logs kept by our hosting provider for security and availability, which include IP addresses.',
          'Session replay and heatmap data through Microsoft Clarity, only if you allow statistics cookies: how you click, scroll and move through a page.',
          'If you allow marketing cookies, cookies set by the Travelpayouts affiliate script to attribute bookings made through partner links.',
          'Your account, only if you create one: your name, your email address, a one-way hash of your password (never the password itself), the time you signed up, and the places and trip plans you save while signed in. Trip plans you saved in this browser before signing in are added to your account when you sign in. The cookie livdar_session keeps you signed in for 30 days; we store only a hash of it. We send emails only about the account itself: confirming the address, resetting or changing the password, deleting the account.',
          'Protection against abuse: when somebody signs up, signs in or asks for a new password, we count the attempts under a hash made from the email address, the IP address or both, or from the account number when you confirm your password inside your account.',
          'A place you suggest: if you use the suggestion field in the app, the text you type and the time are sent to us through the form service Formspree.',
          'What you search for or ask in the app: your words and the chosen city are sent to our server to answer you; we do not store them in your account.',
          'Your position, only if you press a location button in the app and you have allowed it in your browser. It is used on your device to centre the map, to sort by distance or to plan a route; we do not receive or store it. When a map moves there, its provider, OpenStreetMap or OpenFreeMap, delivers that part of the map and so learns roughly which area you are looking at.',
          'Page views and page speed through Cloudflare Web Analytics, only for visitors from outside the European Economic Area, the United Kingdom and Switzerland: the page opened, the page you came from, loading times and the type of browser and device, without cookies and without storage in your browser.',
          'That is the complete list today. We do not have a newsletter, we do not run advertising pixels and we do not sell or share data with data brokers.',
        ],
      },
      analytics: {
        heading: 'Analytics and Consent Mode',
        body: [
          'Analytics runs through Google Tag Manager, container GTM-WKGXHXWC, which loads Google Analytics 4 property G-DY02HH34DT. The Google account behind both belongs to Livdar and is not shared with any other project.',
          'Google Tag Manager, and through it Google Analytics, is loaded only after you allow statistics cookies, in the banner or on an earlier visit. Before you answer the banner, after you reject, or if you allow marketing cookies only, the tag manager is not requested at all, so no measurement data reaches Google, with or without cookies. No analytics or advertising cookies are set before you consent. Google Consent Mode v2 is implemented as a second safeguard: analytics storage, advertising storage, advertising user data and advertising personalisation are all set to denied before anything else runs, so nothing can start ahead of your choice.',
          'If you accept statistics cookies, the tag manager loads, analytics storage is granted and Google Analytics sets its own cookies to recognise a returning session. If you reject, neither is loaded and no analytics cookies are set. If you withdraw statistics consent later, the page reloads at once: the tag manager is no longer requested and the Google Analytics cookies on this site are deleted. Other pages of this site that are already open keep measuring until you reload or close them.',
          'Microsoft Clarity is active. Its script loads only after you allow statistics cookies, in the banner or on an earlier visit; without that consent no Clarity script is requested at all. Clarity records how visitors use a page, such as clicks, scrolling and mouse movement, to produce session replays and heatmaps, and sets its own cookies to group a visit. If you withdraw statistics consent, the page reloads without Clarity and its cookies on this site are deleted.',
          'Microsoft also stores cookies on its own domains, such as clarity.ms and bing.com; those can only be deleted in your browser.',
          'The legal basis for analytics is your consent, which you can withdraw at any time with the link "Your choice on cookies" at the bottom of every page of this site, or under Privacy settings in the Livdar app. The link opens the banner again on your current settings.',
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
          'Providers that deliver parts of the page, whatever you choose in the banner: Unsplash for photos and jsDelivr for a script, each on the pages that use it. In the app also OpenStreetMap, OpenFreeMap and, for the satellite map of Miami, the U.S. Geological Survey for maps, and for pictures Pexels, Wikimedia Commons, Zürich Tourism, Panoramax for street photos and the event organisers, city sites and event calendars whose pictures are shown. Your browser requests these files directly, so the provider receives your IP address and browser information, as with any web request.',
          'Cloudflare, our hosting provider, which serves the pages, keeps server logs and records page views and page speed as described above.',
          'Neon, which runs the database with the accounts.',
          'Resend, which delivers the emails about your account and receives your email address and the text of the email for that.',
          'Formspree, only if you suggest a place in the app: it receives the text you send and your IP address.',
          'Microsoft, as the provider of Clarity, only if you allow statistics cookies.',
          'Travelpayouts, a travel affiliate partner, only if you allow marketing cookies: its script then loads and may set cookies to attribute bookings made through partner links. Without marketing consent it does not load.',
          'YouTube (Google), Vimeo, Dailymotion, TikTok, Facebook, X and Pinterest, only if you allow outside videos in the Livdar app, and only the platform whose video or preview picture is shown: it receives your IP address and browser information and may set its own cookies.',
          'Nobody else. There are no advertising networks and no third party chat tools active on this site.',
          'Google may process data outside the European Economic Area.',
        ],
      },
      retention: {
        heading: 'How long we keep things',
        body: [
          'The two cookies with your choices: 180 days, or until you delete them.',
          'Your account and what you saved in it: until you delete the account, which you can do yourself on your profile page. Sign-ins end after 30 days.',
          'Counted sign-in, sign-up and password attempts: they count for one hour at most. Entries older than a day are cleared from time to time when new attempts are counted.',
          'Analytics data in Google Analytics: for the period set in our Google Analytics account.',
          'Server logs: for the period set by the hosting provider.',
        ],
      },
      rights: {
        heading: 'Your rights',
        body: [
          'Under the General Data Protection Regulation you have the right to access your data, to have it corrected, to have it erased, to restrict or object to its processing, and to receive it in a portable format. Where processing rests on consent, you may withdraw that consent at any time without affecting what was lawful before.',
          'If you have an account, write to us from its email address; you can delete it yourself on your profile page. If you have none, we usually cannot identify you from the data we hold, which is by design rather than an excuse. If you exercise a right, we may ask for information that lets us locate the relevant records, and if we genuinely cannot identify you we will say so rather than guess.',
          'Write to hello@livdar.com. If you are not satisfied with our answer, the General Data Protection Regulation lets you lodge a complaint with the data protection authority of the country where you live, where you work, or where you believe the problem occurred.',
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
        a: 'No analytics or advertising cookies are set, and neither Google Tag Manager nor Microsoft Clarity is loaded, so nothing is sent to them. The fonts are served from this site, not from Google. Videos from outside platforms are not loaded either. Our hosting provider\'s server log records the request itself, as with any website, and the providers that deliver parts of the page are contacted. For visitors from outside the European Economic Area, the United Kingdom and Switzerland, Cloudflare Web Analytics also records page views and page speed, without cookies.',
      },
      {
        q: 'Can I use the site if I reject everything?',
        a: 'Yes, completely. Rejecting only means that analytics and marketing scripts and videos from outside platforms are not loaded; in place of such a video you see a picture and can still allow it later. Every page, the destination search and the language switcher work identically.',
      },
      {
        q: 'How do I withdraw consent later?',
        a: 'Use the link "Your choice on cookies" at the bottom of any page of this site. It opens the banner on your current settings: switch statistics and marketing off and save. The statistics cookies on this site are then deleted. This does not end a permission for outside videos: for that, use Privacy settings in the Livdar app, where you can change every choice at any time, or delete the livdar_media cookie. If you withdraw it in the app, the players close at once.',
      },
      {
        q: 'Do you sell my data?',
        a: 'No. We do not sell your data, and there are no advertising networks or data brokers on this site. If you allow marketing cookies, a Travelpayouts affiliate script loads to attribute bookings made through partner links; without marketing consent it does not load.',
      },
    ],
  },

  cookies: {
    angle: 'Which cookies are necessary, and which are set only if you allow them',
    h1: 'Cookie policy',
    title: 'Cookie policy | Livdar',
    metaDescription:
      'Every cookie this site can set, what it does and how long it lasts. Three are necessary, the rest exist only if you allow them.',
    sectionOrder: ['intro', 'necessary', 'statistics', 'marketing', 'videos', 'control', 'faq'],
    intro: [
      'This page lists the cookies this site can actually set. It is short, because there is no advertising, an account is optional, and videos from outside platforms load only if you allow them.',
      'Cookies are grouped the same way the banner groups them, so what you choose there maps one to one onto what is described here.',
      'Outside videos have their own question in the Livdar app.',
    ],
    sections: {
      necessary: {
        heading: 'Necessary',
        body: [
          'livdar_consent. Stores your answer to the banner, so the site can respect it and stop asking. It holds two true or false values, one for statistics and one for marketing, plus a version number and a timestamp. It contains no identifier and nothing that describes you. It lasts 180 days and is set by Livdar itself, not by a third party.',
          'livdar_media. Stores your answer about videos from outside platforms in the Livdar app, that is the home page, the walking tour and the pages around them. It holds one true or false value, plus a version number and a timestamp. It contains no identifier and nothing that describes you. It lasts 180 days and is set by Livdar itself. If you choose Only this visit, no cookie is set: the answer stays in the storage of the browser tab until you close it.',
          'livdar_session. Only if you create an account or sign in. It keeps you signed in, contains a random identifier, cannot be read by scripts in the page and lasts 30 days. It is deleted when you sign out.',
          'These are the only cookies Livdar sets without asking for your consent first: two of them store a choice you made, the third appears only when you sign in. Without them the questions would come back on every page and you could not stay signed in.',
          'The app also keeps some things in your browser\'s own storage, not in cookies: for example your currency, your last city, the sound setting, figures you enter in the budget planner, your interests if you set them, and what you save, follow or draft without an account. They stay on your device until you delete the site data in your browser, some only until you close the tab. We do not collect them; the app only sends us what it needs to answer a request, such as the city or the stops of a plan you open. The places you save while signed in are also kept in your account; places saved on this device before are added to it when you first sign in.',
        ],
      },
      statistics: {
        heading: 'Statistics, only if you allow them',
        body: [
          'Google Analytics 4, loaded through Google Tag Manager, sets cookies in the _ga family. They distinguish one visit from another and one returning browser from a new one, so we can tell how many people read a page rather than how many times it was loaded.',
          'These are set only after you accept statistics. If you reject, Consent Mode keeps analytics storage denied and the cookies are not written.',
          'Microsoft Clarity also falls into this group. It loads only after you accept statistics and then sets its own cookies to recognise a visit for session replays and heatmaps. If you reject, it does not load; if you withdraw consent later, the page reloads without it and its cookies on this site are deleted.',
          'With Clarity, Microsoft also stores cookies on its own domains, such as clarity.ms and bing.com. We cannot delete those; you can do it in your browser.',
        ],
      },
      marketing: {
        heading: 'Marketing',
        body: [
          'Travelpayouts, a travel affiliate partner. If you allow marketing cookies, its script loads and may set cookies to attribute bookings made through partner links. Without marketing consent it does not load.',
          'There are no advertising networks on this site. If another marketing tool is ever added, this page changes before it goes live.',
        ],
      },
      videos: {
        heading: 'Outside videos, only if you allow them',
        body: [
          'Some videos in the Livdar app come from YouTube, Vimeo, Dailymotion, TikTok, Facebook, X or Pinterest. Until you allow them, nothing is loaded from these platforms: you see a picture and a Play button. Once you allow them, the platform receives your IP address and may set its own cookies under its own policy. If you withdraw, the players close and the picture returns; cookies a platform has already stored can only be deleted in your browser.',
        ],
      },
      control: {
        heading: 'How to control them',
        body: [
          'Use the banner. Accept all, Reject, or Preferences if you want to choose statistics and marketing separately.',
          'To change your mind later, use the link "Your choice on cookies" at the bottom of any page of this site: it opens the banner again on your current settings. Deleting the livdar_consent cookie in your browser settings has the same effect.',
          'In the Livdar app, you can change all your choices at any time under Privacy settings, videos included. Reject in the banner of this page also switches videos off; Accept all here is not a permission for videos. Deleting livdar_consent alone does not end a permission for videos: for that, delete livdar_media too.',
          'Every major browser also lets you block or delete cookies wholesale under its privacy settings. The site works with all of them blocked: it asks you again on each visit, and signing in is not possible.',
        ],
      },
    },
    faq: [
      {
        q: 'How many cookies does Livdar set by itself?',
        a: 'At most three: livdar_consent and livdar_media, each only after you answer, and livdar_session, only if you sign in.',
      },
      {
        q: 'What happens if I click Reject?',
        a: 'No analytics cookies are written and Consent Mode stays denied. Videos from outside platforms stay off. Only your answers are stored, so the site knows not to ask again.',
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
