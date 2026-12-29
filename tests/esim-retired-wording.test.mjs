import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLlmsText } from '../app/llms.txt/route.js';
import { ui } from '../lib/content/ui.js';

// The eSIM product is retired (PR #58). Nothing is sold and no launch is planned, so
// neither llms.txt nor the unavailable-plan strings may describe an active shop or a
// coming launch ("not on sale yet", "no supplier is connected yet").

test('llms.txt describes the legacy eSIM hub as a retired reference, not a shop', () => {
  for (const text of [buildLlmsText(), buildLlmsText({ full: true })]) {
    assert.ok(!text.includes('the shop and the full destination index'),
      'llms.txt still calls the eSIM hub the shop');
    assert.ok(!/\bThe shop shows\b/.test(text), 'llms.txt still says "The shop shows" sample rows');
    assert.ok(!/No supplier is connected yet/.test(text), 'llms.txt implies a supplier is coming');
    assert.ok(!/no offer to publish yet/.test(text), 'llms.txt implies an offer is coming');
    assert.match(text, /retired legacy eSIM reference index of destinations; no plans are sold/);
    // The sample-catalogue disclosure must stay.
    assert.match(text, /illustrative placeholders/);
    assert.match(text, /must not be\s+quoted as prices/);
  }
});

test('unavailable-plan title says plans are not sold, without implying a launch', () => {
  const YET = { en: /\byet\b/i, de: /\bnoch\b/i, ro: /\bîncă\b/i };
  for (const l of ['en', 'de', 'ro']) {
    const title = ui(l).notConnectedTitle;
    assert.equal(typeof title, 'string', l + ' has no notConnectedTitle');
    assert.ok(!/not on sale yet/i.test(title), l + ' still says not on sale yet: ' + title);
    assert.ok(!YET[l].test(title), l + ' title implies a coming launch: ' + title);
  }
  assert.equal(ui('en').notConnectedTitle, 'Plans are not sold');
});

// After PRs #104/#105 the retired plan view collects no email and its clicks are no
// longer key events, so llms.txt must not claim a signup or active demand measurement.
test('llms.txt does not claim a signup or active demand measurement for the retired eSIM', () => {
  for (const text of [buildLlmsText(), buildLlmsText({ full: true })]) {
    assert.ok(!/notification signup/i.test(text), 'llms.txt still offers a notification signup');
    assert.ok(!/placeholders used to measure/i.test(text), 'llms.txt still says the samples measure demand');
    assert.ok(!/only thing a visitor can complete/i.test(text), 'llms.txt still describes a completable action');
    assert.match(text, /cannot buy a plan or sign up for anything/);
    assert.match(text, /collects no email or contact details/);
  }
});

// EK-F1: the privacy policy must not offer a notify-me / waitlist service. The retired
// plan view has no email field, collects no contact details and nobody contacts the
// visitor (#104/#106), so no locale may say the interface offers a notification.
test('privacy policy in every locale describes no notify-me or waitlist offer', async () => {
  const { readdirSync, existsSync } = await import('node:fs');
  const { PROCESSING } = await import('../lib/content/legal.js');
  const dir = new URL('../lib/content/', import.meta.url);
  const LEGAL_CONTENT = {};
  for (const l of readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
    if (!existsSync(new URL(l + '/legal.js', dir))) continue;
    LEGAL_CONTENT[l] = (await import(new URL(l + '/legal.js', dir).href)).legal;
  }
  const OFFER = [
    /offers to tell you/i,
    /bietet an, Sie zu informieren/i,
    /îți oferă să te anunțe/i,
    /If and when we start collecting an email/i,
    /Sobald dafür eine E.?Mail.?Adresse erhoben wird/i,
    /Dacă și când vom colecta o adresă de email/i,
    // Since strict consent (lib/gtm-consent.js) the click IS consent-gated: GTM is not
    // loaded without statistics consent, so "only if you allowed statistics cookies" is
    // now the true statement and is required below, not forbidden here.
    /Analyse Ereignis/,
  ];
  const NO_CONTACT = {
    en: /collects no email address or other contact details/,
    de: /erhebt weder eine E-Mail-Adresse noch andere Kontaktdaten/,
    ro: /nu colectează nicio adresă de email și nicio altă dată de contact/,
  };
  const locales = Object.keys(LEGAL_CONTENT);
  assert.ok(locales.length >= 3, 'expected en, de and ro legal content');
  for (const l of locales) {
    const privacy = LEGAL_CONTENT[l] && LEGAL_CONTENT[l].privacy;
    if (!privacy) continue;
    const text = JSON.stringify(privacy);
    for (const re of OFFER) {
      assert.ok(!re.test(text), l + ' privacy policy still offers a notification: ' + re);
    }
    if (NO_CONTACT[l]) assert.match(text, NO_CONTACT[l], l + ' privacy policy must say no contact details are collected');
  }
  assert.ok(!/consent-gated/i.test(PROCESSING.waitlist.state), 'PROCESSING.waitlist.state claims a consent gate');
  assert.ok(!/notify a visitor when plans/i.test(PROCESSING.waitlist.purpose),
    'PROCESSING.waitlist.purpose still describes a notification purpose');
});

// EL-F1 / EL-F2, revised for strict consent: GTM (and through it GA4) is loaded only
// after statistics consent (lib/gtm-consent.js), so no cookieless ping is sent before a
// choice. The policies must say exactly that, must no longer describe cookieless pings,
// and must offer the in-page withdrawal link rather than "delete the cookie". The eSIM
// shop is retired, so neither policy may describe a future supplier, checkout or basket.
test('privacy and cookie policies describe strict consent loading and no future eSIM shop', async () => {
  const legalOf = async (l) => (await import('../lib/content/' + l + '/legal.js')).legal;
  const FALSE_CLAIMS = {
    en: [/Nothing measurement related runs ahead of your choice/, /travel connectivity site/,
      /When an eSIM supplier is connected/, /When checkout is built/, /There is no basket yet/,
      /when we start selling/i, /notify me service/, /only if you allow statistics cookies\. This includes/,
      /Rejecting only stops measurement/, /No analytics\. Consent Mode/],
    de: [/Vor Ihrer Entscheidung läuft nichts/, /Reisekonnektivität/, /Sobald ein eSIM Anbieter angebunden ist/,
      /Wenn der Checkout gebaut wird/, /noch keinen Warenkorb/, /Verkaufsstart/,
      /und nur wenn Sie Statistik erlauben/, /stoppt nur die Messung/, /Keine Analyse\. Die Consent Mode/],
    ro: [/Nimic legat de măsurare nu rulează înaintea alegerii tale/, /conectivitate pentru călătorii/,
      /Când un furnizor de eSIM va fi conectat/, /Când se construiește checkout-ul/, /Nu există încă un coș/,
      /când începem să vindem/, /și doar dacă permiți cookie-urile/, /oprește doar măsurarea/, /Nimic de analiză\./],
  };
  const REQUIRED = {
    en: [/the tag manager is not requested at all/, /The click is sent to analytics only if you allowed statistics cookies/,
      /No analytics or advertising cookies are set before you consent/, /Your choice on cookies/,
      /Google Analytics cookies on this site are deleted/, /Livdar sells nothing\. The eSIM offer is retired/,
      /If a paid feature is ever added, this policy will be updated before it goes live/, /There is no shop and no basket/,
      /Urban Life OS/, /notification service or a waitlist/],
    de: [/wird der Tag Manager gar nicht angefordert/, /nur dann an die Analyse übermittelt, wenn Sie Statistik erlaubt haben/,
      /Vor Ihrer Einwilligung werden keine Analyse- oder Werbe-Cookies gesetzt/, /Deine Cookie Entscheidung/,
      /Livdar verkauft nichts\. Das eSIM-Angebot ist eingestellt/,
      /Sollte jemals eine kostenpflichtige Funktion hinzukommen, wird diese Erklärung aktualisiert, bevor sie live geht/,
      /keinen Shop und keinen Warenkorb/, /Urban Life OS/],
    ro: [/managerul de etichete nu este cerut deloc/, /Clicul este transmis către analiză doar dacă ai permis cookie-urile de statistică/,
      /Înainte de acordul tău nu se setează niciun cookie de analiză sau de publicitate/, /Alegerea ta despre cookie-uri/,
      /Livdar nu vinde nimic\. Oferta eSIM a fost retrasă/,
      /Dacă se va adăuga vreodată o funcție plătită, politica va fi actualizată înainte de lansarea ei/,
      /Nu există magazin și nici coș/, /Urban Life OS/],
  };
  // The old advanced-mode wording must be gone: it would now overstate what is sent.
  const STALE = [/cookieless/i, /cookielose/i, /ping-uri de măsurare fără cookie-uri/, /delete the livdar_consent cookie in your browser settings\. The banner will ask/i];
  for (const l of ['en', 'de', 'ro']) {
    const legal = await legalOf(l);
    const text = JSON.stringify({ privacy: legal.privacy, cookies: legal.cookies });
    for (const re of STALE) assert.ok(!re.test(text), l + ' legal text still describes advanced mode: ' + re);
  }
  for (const l of ['en', 'de', 'ro']) {
    const legal = await legalOf(l);
    const text = JSON.stringify({ privacy: legal.privacy, cookies: legal.cookies });
    for (const re of FALSE_CLAIMS[l]) assert.ok(!re.test(text), l + ' legal text still contains: ' + re);
    for (const re of REQUIRED[l]) assert.match(text, re, l + ' legal text is missing: ' + re);
  }
});

// QA of #108: Clarity ships with a configured id and loads only after statistics consent
// (lib/clarity-consent.js), and the livdar.com Worker loads a Travelpayouts affiliate
// script only with marketing consent. The policies must not call Clarity inactive or say
// the marketing category is unused, and must name both recipients with their consent gate.
test('privacy and cookie policies describe active Clarity and the Travelpayouts marketing script', async () => {
  const legalOf = async (l) => (await import('../lib/content/' + l + '/legal.js')).legal;
  const { PROCESSING } = await import('../lib/content/legal.js');
  const FALSE_CLAIMS = {
    en: [/prepared in the codebase but inactive/, /prepared in the code but not active/, /if Clarity is activated/,
      /no affiliate trackers/, /heatmap tools active/, /None today\./, /no practical effect/,
      /not because anything currently uses it/, /an anonymous event/],
    de: [/vorbereitet, aber nicht aktiv/, /Aktivierung von Clarity/, /keine Affiliate Tracker/, /Heatmap Werkzeuge eingebunden/,
      /Derzeit keine\./, /keine praktische Wirkung/, /nicht weil etwas sie nutzt/, /anonymes (Ereignis|Analyseereignis)/],
    ro: [/pregătit în cod, dar inactiv/, /se activează Clarity/, /trackere de afiliere/, /hărți de căldura active/,
      /Niciunul azi\./, /nu are efect practic/, /nu pentru că o folosește ceva/, /eveniment anonim/, /o politica scurtă/],
  };
  const REQUIRED = {
    en: [/Microsoft Clarity is active\. Its script loads only after you allow statistics cookies/,
      /Microsoft, as the provider of Clarity, only if you allow statistics cookies/,
      /Travelpayouts, a travel affiliate partner, only if you allow marketing cookies/,
      /Without marketing consent it does not load/, /We do not sell your data/,
      /nothing about the click is sent to Google/],
    de: [/Microsoft Clarity ist aktiv\. Das Skript lädt erst, nachdem Sie Statistik erlaubt haben/,
      /Microsoft als Anbieter von Clarity, nur wenn Sie Statistik erlauben/,
      /Travelpayouts, ein Reise-Affiliate-Partner/, /Ohne Einwilligung in Marketing lädt es nicht/,
      /Wir verkaufen Ihre Daten nicht/, /nichts über den Klick an Google gesendet/],
    ro: [/Microsoft Clarity este activ\. Scriptul se încarcă doar după ce permiți cookie-urile de statistică/,
      /Microsoft, ca furnizor de Clarity, doar dacă permiți cookie-urile de statistică/,
      /Travelpayouts, un partener de afiliere pentru călătorii/, /Fără acordul tău pentru marketing nu se încarcă/,
      /Nu vindem datele tale/, /nu se trimite către Google nimic despre clic/, /o politică scurtă/],
  };
  for (const l of ['en', 'de', 'ro']) {
    const legal = await legalOf(l);
    const text = JSON.stringify({ privacy: legal.privacy, cookies: legal.cookies });
    for (const re of FALSE_CLAIMS[l]) assert.ok(!re.test(text), l + ' legal text still contains: ' + re);
    for (const re of REQUIRED[l]) assert.match(text, re, l + ' legal text is missing: ' + re);
  }
  assert.ok(!/not active/.test(PROCESSING.clarity.state), 'PROCESSING.clarity.state still says Clarity is not active');
});
