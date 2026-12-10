import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { home } from '../lib/content/home.js';
import { ui, shopStrings } from '../lib/content/ui.js';
import { faqSchema } from '../lib/seo.js';
import { EVENTS, KEY_EVENTS, ORDINARY_EVENTS, RETIRED_ESIM_EVENTS } from '../lib/analytics.js';
import { V41_RETIRED_COPY } from '../lib/content/v41-copy.js';
import {
  V41_FOOTER,
  V41_INLINE_SCRIPTS,
  V41_MARKETPLACE_MARKUP,
  V41_RUNTIME_I18N_PATCH,
  V41_RUNTIME_LITERAL_FIXES,
  V41_NOTIFY_CONFIRM,
  V41_SOURCE,
  V41_STYLES,
  V41_ORPHAN_STYLE_RULES,
  enhanceV41Markup,
  enhanceV41RuntimeSource,
} from '../lib/v41-source.js';

// Residuals after #101/#102/#103. The eSIM product is retired (PR #58): nothing is sold
// and no launch is promised. No visible copy, FAQ answer (or its FAQPage JSON-LD), plan
// modal, shop sheet or analytics event may imply that eSIM plans are or will be sold.

const LOCALES = ['en', 'de', 'ro'];
// A launch promise or a "not yet" framing of sales.
const LAUNCH = {
  en: /not yet|\byet\b|go(es)? live|first plans we sell|first to know|hear when|on the list|before we connect|when it can be purchased|purchased later/i,
  de: /noch nicht|\bnoch\b|live sind|als Erste|zuerst anbinden|bevor wir einen Anbieter|davon als Erster/i,
  ro: /încă nu|\bîncă\b|afli primul|apar planuri|conectăm primii|înainte să conectăm|primele planuri vândute/i,
};
// Purchase-flow wording on a button or heading.
const CHECKOUT = { en: /checkout|buy\b/i, de: /kasse|checkout|kauf/i, ro: /finalizare|checkout|cumpăr/i };

test('home FAQ says plainly that no eSIM plans are sold, and the FAQPage JSON-LD matches it', () => {
  for (const l of LOCALES) {
    const faq = home[l].faq;
    const schema = faqSchema(faq);
    assert.equal(schema['@type'], 'FAQPage');
    assert.equal(schema.mainEntity.length, faq.length, l + ' FAQ schema item count');
    faq.forEach((f, i) => {
      assert.equal(schema.mainEntity[i].name, f.q, l + ' schema question ' + i);
      assert.equal(schema.mainEntity[i].acceptedAnswer.text, f.a, l + ' schema answer ' + i);
    });
    const salesQs = faq.slice(0, 3).filter((f) => /sell|buy|verkauf|kauf|vând|vind|cumpăr/i.test(f.q));
    assert.equal(salesQs.length, 2, l + ' expected the two sales questions');
    for (const f of salesQs) {
      assert.ok(!LAUNCH[l].test(f.q + ' ' + f.a), l + ' FAQ implies a coming sale: ' + f.q + ' / ' + f.a);
      assert.match(f.a, /^(No|Nein|Nu)\./, l + ' FAQ answer does not say no: ' + f.a);
      assert.match(f.a, /retired|eingestellt|retrasă/, l + ' FAQ answer does not say the offer is retired');
    }
    const json = JSON.stringify(schema);
    assert.ok(!/first plans we sell|goes live|hörst du davon|afli primul/.test(json), l + ' JSON-LD keeps the old promise');
  }
});

test('home "why" section does not sell an eSIM purchase', () => {
  const SELL = /other eSIM sites|not to buy|before you spend|vor dem Kauf|andere eSIM-Seiten|dai bani|alte site-uri de eSIM/i;
  for (const l of LOCALES) {
    const why = home[l].sections.why;
    const text = [why.heading, ...why.items.flatMap((i) => [i.title, i.body])].join(' | ');
    assert.ok(!SELL.test(text), l + ' why section sells a purchase: ' + text);
  }
});

test('eSIM hub plan and checkout strings make no purchase or launch claim', () => {
  for (const l of LOCALES) {
    const t = ui(l);
    const s = shopStrings(l);
    assert.ok(!CHECKOUT[l].test(t.continueToCheckout), l + ' continueToCheckout: ' + t.continueToCheckout);
    assert.equal(s.continueToCheckout, t.continueToCheckout);
    for (const key of ['notifyMe', 'notConnectedBody', 'checkoutUnavailableTitle', 'checkoutUnavailableBody', 'planSlotAria', 'planSlotNote', 'valueNotSet']) {
      assert.ok(!LAUNCH[l].test(t[key]), l + ' ' + key + ' implies a coming sale: ' + t[key]);
    }
    assert.ok(!LAUNCH[l].test(t.shop.demoNoticeBody), l + ' demo notice implies a coming sale: ' + t.shop.demoNoticeBody);
    assert.match(t.checkoutUnavailableBody + ' ' + t.notConnectedBody, /retired|eingestellt|retrasă/, l + ' does not say the offer is retired');
  }
});

test('the retired plan buttons emit no ecommerce checkout events', () => {
  const values = Object.values(EVENTS);
  assert.ok(!values.includes('begin_checkout'), 'EVENTS still defines begin_checkout');
  assert.ok(!values.includes('checkout_intent'), 'EVENTS still defines checkout_intent');
  assert.equal(EVENTS.esimArchiveInterest, 'esim_archive_interest');
  assert.ok(!KEY_EVENTS.includes(EVENTS.esimArchiveInterest), 'archive interest must not be a key event');
  assert.ok(ORDINARY_EVENTS.includes(EVENTS.esimArchiveInterest));
  for (const file of ['components/PlanShop.jsx', 'components/shop/ShopBrowser.jsx']) {
    const src = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.ok(!/beginCheckout|checkoutIntent|begin_checkout|checkout_intent/.test(src), file + ' still emits a checkout event');
    assert.match(src, /EVENTS\.esimArchiveInterest/, file + ' lost the archive interest event');
  }
});

test('served V41 runtime: no checkout events, no waiting list, no delivery promise', () => {
  const src = V41_INLINE_SCRIPTS.join('\n');
  for (const [from] of V41_RUNTIME_LITERAL_FIXES) {
    assert.equal(src.split(from).length - 1, 1, 'runtime fix no longer matches the artifact exactly once: ' + from);
  }
  const runtime = V41_INLINE_SCRIPTS.map(enhanceV41RuntimeSource).join('\n');
  assert.ok(!/begin_checkout|checkout_intent/.test(runtime), 'served runtime still pushes ecommerce checkout events');
  assert.ok(runtime.includes('track("esim_archive_interest",x);'));
  for (const bad of ["You're on the list", 'secure checkout', 'delivered digitally', 'Buy your eSIM', '>View eSIM plans<']) {
    assert.ok(!runtime.includes(bad), 'served runtime still says ' + bad);
  }
});

test('plan modal copy is replaced in the server markup and in every switcher language', () => {
  for (const l of LOCALES) {
    const html = enhanceV41Markup(V41_MARKETPLACE_MARKUP + V41_FOOTER, l);
    for (const key of ['notAvailable', 'notifyText', 'notifyMe']) {
      const text = V41_RETIRED_COPY[l].i18n[key];
      assert.ok(text, l + ' has no ' + key + ' override');
      assert.ok(html.includes('data-i18n="' + key + '"'), 'artifact no longer has data-i18n=' + key);
      assert.ok(html.includes('>' + text + '<'), l + ' markup does not render ' + key);
      assert.ok(!LAUNCH[l].test(text), l + ' ' + key + ' implies a coming sale: ' + text);
    }
    assert.ok(!/available for purchase yet|when it can be purchased/.test(html), l + ' markup keeps the old modal text');
  }

  const src = V41_INLINE_SCRIPTS.join('\n');
  const data = src.slice(src.indexOf('const I18N='), src.indexOf('let currentLang='));
  const I18N = new Function(data + '\n' + V41_RUNTIME_I18N_PATCH + '\nreturn I18N;')();
  const languages = Object.keys(I18N);
  assert.ok(languages.length >= 30, 'expected the full switcher language set, got ' + languages.length);
  const en = V41_RETIRED_COPY.en.i18n;
  for (const l of languages) {
    const own = V41_RETIRED_COPY[l] && V41_RETIRED_COPY[l].i18n;
    for (const key of ['notAvailable', 'notifyText', 'notifyMe']) {
      assert.equal(I18N[l][key], (own && own[key]) || en[key], l + ' runtime ' + key);
    }
  }
  // QA reproduced French on #103: none of its purchase wording survives in the modal.
  assert.ok(!/achat|acheter|prévenu/i.test([I18N.fr.notAvailable, I18N.fr.notifyText, I18N.fr.notifyMe].join(' ')));
});

test('plan modal collects no email and promises no contact (served runtime and markup)', () => {
  // The artifact did collect one; the served page must not.
  assert.ok(V41_SOURCE.includes('<input id="email"'), 'artifact changed: re-check the email removal');
  for (const l of [...LOCALES, 'fr']) {
    const html = enhanceV41Markup(V41_MARKETPLACE_MARKUP + V41_FOOTER, l);
    assert.ok(!/<input[^>]*id="email"/.test(html), l + ' markup still renders the email input');
    assert.ok(!/you@example\.com/.test(html), l + ' markup still asks for an email');
    assert.match(html, /<div class="mail"><button data-i18n="notifyMe" onclick="notifyMe\(\)">/, l + ' modal button missing');
  }
  const runtime = V41_INLINE_SCRIPTS.map(enhanceV41RuntimeSource).join('\n');
  const fn = (runtime.match(/function notifyMe\(\)\{[^\n]*\}/) || [])[0];
  assert.ok(fn, 'served runtime has no notifyMe');
  assert.ok(!/email\.value|getElementById\("email"\)/.test(fn), 'notifyMe still reads an email: ' + fn);
  assert.ok(!runtime.includes('Enter an email address first'), 'served runtime still demands an email');
  assert.ok(!/has_email:!!/.test(runtime), 'has_email is still derived from user input');
  assert.match(fn, /has_email:false/);
  for (const l of LOCALES) {
    const msg = V41_NOTIFY_CONFIRM[l];
    assert.ok(fn.includes(JSON.stringify(msg).slice(1, -1)), l + ' confirmation missing from runtime');
    assert.match(msg, /email|E-Mail/, l + ' confirmation does not say no email is collected');
    assert.ok(!LAUNCH[l].test(msg), l + ' confirmation implies a launch: ' + msg);
  }
  assert.ok(fn.includes('||' + JSON.stringify(V41_NOTIFY_CONFIRM.en)), 'other languages must fall back to English');
  assert.ok(!/pick the best option/.test(runtime), 'How it works still says pick the best option');
});

test('retired eSIM interactions are ordinary events, never key events', () => {
  for (const e of [EVENTS.selectPlan, EVENTS.notifySignup, EVENTS.esimArchiveInterest]) {
    assert.ok(RETIRED_ESIM_EVENTS.includes(e), e + ' is not listed as retired');
    assert.ok(ORDINARY_EVENTS.includes(e), e + ' must stay an ordinary event');
  }
  for (const e of RETIRED_ESIM_EVENTS) {
    assert.ok(!KEY_EVENTS.includes(e), e + ' is a retired eSIM interaction and must not be a key event');
  }
  for (const e of KEY_EVENTS) assert.ok(!ORDINARY_EVENTS.includes(e), e + ' is both key and ordinary');
  // The historical names are kept so older GA4 rows stay comparable.
  assert.equal(EVENTS.selectPlan, 'select_plan');
  assert.equal(EVENTS.notifySignup, 'notify_signup');
  assert.deepEqual(KEY_EVENTS, [EVENTS.toolComplete]);
});

test('served stylesheet drops the orphan plan-modal email input rule', () => {
  const raw = [...V41_SOURCE.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  for (const rule of V41_ORPHAN_STYLE_RULES) {
    assert.equal(raw.split(rule).length - 1, 1, 'orphan rule no longer matches the artifact exactly once: ' + rule);
    assert.ok(!V41_STYLES.includes(rule), 'served stylesheet still ships ' + rule);
  }
  assert.ok(!/\.mail input\{/.test(V41_STYLES), 'served stylesheet still styles the removed email input');
  // The modal button and its container keep their styling.
  assert.ok(V41_STYLES.includes('.mail{display:grid;'), '.mail container rule lost');
  assert.ok(V41_STYLES.includes('.mail button{'), '.mail button rule lost');
});
