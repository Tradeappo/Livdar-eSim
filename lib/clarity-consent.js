// The consent-gated Microsoft Clarity loader, as one inline script.
//
// ONE SOURCE for both places that print it: app/[lang]/layout.jsx (Next.js, via
// next/script) and cloudflare/src/render.jsx (the Atlas Worker). Before this file the
// Worker carried the plain Clarity tag, which loads unconditionally; the privacy policy
// promises Clarity sits behind the same statistics consent as everything else, so the
// two copies must not be allowed to drift again.
//
// Behaviour of the returned script:
//   - no Clarity request at all until the visitor grants statistics consent, either
//     now (window.__livdarClarity(choice), called by applyConsent in lib/analytics.js)
//     or on an earlier visit (the consent cookie at the CURRENT version with
//     statistics:true). No cookie, a stale version, or statistics:false: nothing loads.
//     Consent means the boolean `true` exactly (what writeConsent stores): a hand-edited
//     "true", 1 or any other truthy non-boolean is treated as no consent. The same
//     strict test applies to marketing for the ad_Storage signal.
//   - grant forwards the choice through Clarity's ConsentV2 API;
//   - withdrawal sends consentv2 denied, calls clarity("stop") and deletes Clarity's
//     cookies (now and again after 1s and 3s, because the tag may still be writing);
//   - a page load without that consent deletes Clarity's cookies too, for the reasons
//     given in lib/gtm-consent.js.
//
// The id and cookie name are embedded with JSON.stringify and then have <, >, U+2028
// and U+2029 escaped, so a value containing quotes or "</script>" can neither break out
// of the JS string nor close the inline <script> element it is printed in.

import { CONSENT_COOKIE, CONSENT_VERSION } from './analytics.js';

/** A JS literal for `value` that is safe inside an inline <script>. */
export function scriptLiteral(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * The inline script body (without the <script> tag) for Clarity project `id`.
 * Returns '' for an empty id, so callers can keep printing nothing in that case.
 */
export function clarityConsentLoader(id, { cookie = CONSENT_COOKIE, version = CONSENT_VERSION } = {}) {
  if (!id) return '';
  const idLit = scriptLiteral(String(id));
  const prefixLit = scriptLiteral(String(cookie) + '=');
  const versionLit = scriptLiteral(Number(version));
  return `(function(){var id=${idLit},loaded=false;function sig(c){window.clarity&&window.clarity("consentv2",{ad_Storage:c&&c.marketing===true?"granted":"denied",analytics_Storage:"granted"});}function load(c){if(loaded)return;loaded=true;(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",id);sig(c);}var stopped=false;window.__livdarClarity=function(c){if(c&&c.statistics===true){if(stopped&&window.clarity){window.clarity("start");stopped=false;}load(c);sig(c);}else{stop();}};function stop(){if(window.clarity){stopped=true;window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"denied"});window.clarity("stop");}purge();setTimeout(purge,1000);setTimeout(purge,3000);}function purge(){var h=location.hostname.split("."),ds=["",location.hostname];if(h.length>1)ds.push("."+h.slice(-2).join("."));["_clck","_clsk","CLID","ANONCHK","MR","MUID","SM"].forEach(function(n){ds.forEach(function(d){document.cookie=n+"=; Max-Age=0; path=/"+(d?"; domain="+d:"");});});}var ok=false;try{var m=document.cookie.split("; ").find(function(r){return r.indexOf(${prefixLit})===0});if(m){var v=JSON.parse(decodeURIComponent(m.split("=").slice(1).join("=")));if(v&&v.v===${versionLit}&&v.statistics===true){ok=true;load(v);}}}catch(e){}if(!ok){try{purge();}catch(e){}}})();`;
}
