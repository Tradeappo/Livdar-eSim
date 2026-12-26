// The consent-gated Google Tag Manager loader, as one inline script.
//
// Strict consent: the GTM container (and through it Google Analytics 4) is not
// requested at all until the visitor grants statistics consent, now or on an
// earlier visit. Before a choice, after a refusal, or with marketing consent
// only, no request goes to googletagmanager.com or google-analytics.com, so no
// cookieless Consent Mode ping is sent either. The container holds only the
// Google tag and GA4 events, so statistics is the consent that covers it.
//
// ONE SOURCE for both places that print it: app/[lang]/layout.jsx (Next.js) and
// cloudflare/src/render.jsx (the Atlas Worker), like lib/clarity-consent.js.
//
// Behaviour of the returned script:
//   - on load: reads the consent cookie at the CURRENT version; statistics must
//     be the boolean true exactly (a hand-edited "true" or 1 is no consent);
//   - on load without that consent: deletes _ga cookies left from an earlier grant.
//     The banner alone cannot do it: it calls applyConsent(stored) on mount, often
//     before this script has defined window.__livdarGtm, and a refusal made in the
//     City app writes the same cookie without touching _ga;
//   - window.__livdarGtm(choice), called by applyConsent in lib/analytics.js:
//     loads the container on grant; on withdrawal deletes the _ga cookies (now
//     and again after 1 s and 3 s, as the tag may still be writing). Consent
//     Mode itself is told "denied" by applyConsent, so a container that is
//     already running stops writing cookies.
//   - events pushed to dataLayer before the grant stay queued in the page and
//     are read by GTM only if it loads, that is only after the grant; a visitor
//     who refuses (or never chooses) sends nothing to Google at all.
//
// Values are embedded with scriptLiteral (see lib/clarity-consent.js), so an id
// cannot break out of the string or close the inline <script>.

import { CONSENT_COOKIE, CONSENT_VERSION } from './analytics.js';
import { scriptLiteral } from './clarity-consent.js';

export function gtmConsentLoader(id, { cookie = CONSENT_COOKIE, version = CONSENT_VERSION } = {}) {
  if (!id) return '';
  const idLit = scriptLiteral(String(id));
  const prefixLit = scriptLiteral(String(cookie) + '=');
  const versionLit = scriptLiteral(Number(version));
  return `(function(){var id=${idLit},loaded=false;function load(){if(loaded)return;loaded=true;(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',id);}function purge(){var h=location.hostname.split("."),ds=["",location.hostname];if(h.length>1)ds.push("."+h.slice(-2).join("."));document.cookie.split("; ").forEach(function(r){var n=r.split("=")[0];if(n==="_ga"||n.indexOf("_ga_")===0||n==="_gid"||n==="_gat"){ds.forEach(function(d){document.cookie=n+"=; Max-Age=0; path=/"+(d?"; domain="+d:"");});}});}window.__livdarGtm=function(c){if(c&&c.statistics===true){load();}else{purge();setTimeout(purge,1000);setTimeout(purge,3000);}};var ok=false;try{var m=document.cookie.split("; ").find(function(r){return r.indexOf(${prefixLit})===0});if(m){var v=JSON.parse(decodeURIComponent(m.split("=").slice(1).join("=")));if(v&&v.v===${versionLit}&&v.statistics===true){ok=true;load();}}}catch(e){}if(!ok){try{purge();}catch(e){}}})();`;
}
