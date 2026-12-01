import '../globals.css';
import '../shop.css';
import Script from 'next/script';
import { contentLocales, ui } from '../../lib/content/index.js';
import { consentStrings } from '../../lib/content/ui.js';
import { localeDir, getLocale } from '../../lib/i18n.js';
import { CONSENT_DEFAULT, GTM_ID, CLARITY_ID, CONSENT_COOKIE, CONSENT_VERSION } from '../../lib/analytics.js';
import ConsentBanner from '../../components/ConsentBanner.jsx';
import { SITE_URL } from '../../lib/routes.js';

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
  const t = ui(locale);

  // Consent defaults are written synchronously, before anything else can run.
  const consentBoot = [
    'window.dataLayer=window.dataLayer||[];',
    'function gtag(){dataLayer.push(arguments);}',
    'gtag("consent","default",' + JSON.stringify(CONSENT_DEFAULT) + ');',
    'gtag("set","ads_data_redaction",true);',
    'gtag("set","url_passthrough",true);',
  ].join('');

  return (
    <html lang={locale} dir={localeDir(locale)}>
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
        <a className="skip" href="#main">{t.skipToContent}</a>
        {children}
        <ConsentBanner strings={consentStrings(locale)} />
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
          <Script id="livdar-clarity" strategy="afterInteractive">
            {`(function(){var id="${CLARITY_ID}",loaded=false;function sig(c){window.clarity&&window.clarity("consentv2",{ad_Storage:c&&c.marketing?"granted":"denied",analytics_Storage:"granted"});}function load(c){if(loaded)return;loaded=true;(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",id);sig(c);}var stopped=false;window.__livdarClarity=function(c){if(c&&c.statistics){if(stopped&&window.clarity){window.clarity("start");stopped=false;}load(c);sig(c);}else{stop();}};function stop(){if(window.clarity){stopped=true;window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"denied"});window.clarity("stop");}purge();setTimeout(purge,1000);setTimeout(purge,3000);}function purge(){var h=location.hostname.split("."),ds=["",location.hostname];if(h.length>1)ds.push("."+h.slice(-2).join("."));["_clck","_clsk","CLID","ANONCHK","MR","MUID","SM"].forEach(function(n){ds.forEach(function(d){document.cookie=n+"=; Max-Age=0; path=/"+(d?"; domain="+d:"");});});}try{var m=document.cookie.split("; ").find(function(r){return r.indexOf("${CONSENT_COOKIE}=")===0});if(m){var v=JSON.parse(decodeURIComponent(m.split("=").slice(1).join("=")));if(v&&v.v===${CONSENT_VERSION}&&v.statistics)load(v);}}catch(e){}})();`}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
