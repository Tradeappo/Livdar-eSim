import '../globals.css';
import '../shop.css';
import Script from 'next/script';
import { contentLocales, ui } from '../../lib/content/index.js';
import { consentStrings, chromeStrings } from '../../lib/content/ui.js';
import { localeDir, getLocale } from '../../lib/i18n.js';
import { CONSENT_DEFAULT, CONSENT_COOKIE, CONSENT_VERSION, GTM_ID, CLARITY_ID } from '../../lib/analytics.js';
import { clarityConsentLoader } from '../../lib/clarity-consent.js';
import ConsentBanner from '../../components/ConsentBanner.jsx';
import { SITE_URL } from '../../lib/routes.js';
import { LOCALIZED_TOOLKIT_TOOL_SLUGS } from '../../lib/tools-engine/i18n/edge-paths.js';

// Child routes decide which paths they serve. Atlas uses dynamicParams so
// approved preview pages and published pages beyond the static build cap can
// render on demand; the eSIM catch-all and locale pages remain closed by their
// own dynamicParams=false declarations.
export const dynamicParams = true;

export function generateStaticParams() {
  return contentLocales().map((lang) => ({ lang }));
}

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'LIVDAR: Urban Life OS', template: '%s' },
  applicationName: 'LIVDAR',
  formatDetection: { telephone: false },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfaf8' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1113' },
  ],
};

export default async function LangLayout({ children, params }) {
  const { lang } = await params;
  const locale = getLocale(lang) ? lang : 'en';
  // A language with only localized toolkit pages (hu) is not a site locale:
  // the chrome stays English, the document language is the page's own.
  const htmlLang = getLocale(lang) || !LOCALIZED_TOOLKIT_TOOL_SLUGS[lang] ? locale : lang;
  const t = ui(locale);

  // Consent defaults are written synchronously, before anything else can run.
  const consentBoot = [
    'window.dataLayer=window.dataLayer||[];',
    'function gtag(){dataLayer.push(arguments);}',
    'gtag("consent","default",' + JSON.stringify(CONSENT_DEFAULT) + ');',
    'gtag("set","ads_data_redaction",true);',
    'gtag("set","url_passthrough",true);',
    // No valid recorded choice: mark the document so the banner in the server
    // HTML shows at first paint, not after the script has run (Largest
    // Contentful Paint). Same test as readConsent(); it only shows the banner,
    // it grants nothing.
    'try{var m=document.cookie.split("; ").find(function(r){return r.indexOf(' + JSON.stringify(CONSENT_COOKIE + '=') + ')===0});',
    'var c=m&&JSON.parse(decodeURIComponent(m.split("=").slice(1).join("=")));',
    'if(!c||c.v!==' + CONSENT_VERSION + ')document.documentElement.setAttribute("data-consent","ask")}',
    'catch(e){document.documentElement.setAttribute("data-consent","ask")}',
  ].join('');

  return (
    // suppressHydrationWarning: the consent script above sets data-consent on this element before hydration.
    <html lang={htmlLang} dir={localeDir(locale)} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap"
        />
        <script dangerouslySetInnerHTML={{ __html: consentBoot }} />
      </head>
      <body>
        <a className="skip" href="#main">{chromeStrings(htmlLang).skipToContent}</a>
        {children}
        <ConsentBanner strings={consentStrings(htmlLang)} />
        {GTM_ID ? (
          <Script id="livdar-gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        ) : null}
        {CLARITY_ID ? (
          // Clarity is loaded only after the visitor grants statistics consent (now or on an
          // earlier visit), and receives that choice through its ConsentV2 API. Before a choice,
          // or after a refusal, no Clarity script is requested at all. Withdrawing consent stops
          // the running session (clarity("stop")), sends consentv2 denied and deletes Clarity cookies.
          // The script comes from lib/clarity-consent.js, which the Atlas Worker prints too.
          <Script id="livdar-clarity" strategy="afterInteractive">
            {clarityConsentLoader(CLARITY_ID)}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
