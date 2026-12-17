// What a page is worth, as opposed to how many people see it.
//
// The measurement on 2026-09-24 made the case better than an argument could.
// A large event term can carry a tiny cost per click while a much smaller
// hotel near venue term carries many times the value per visit (figures in
// seo-data), and a ranking that reads volume alone puts them the wrong way round.
//
// Cost per click is not revenue. It is the clearest public signal of what
// somebody else is already willing to pay for that click, and it is available
// for every keyword, which is why it is the anchor here.

export const TRANSACTIONS = {
  'stay-booking': { label: 'Hotel or short stay booking', model: 'commission', maturity: 'available', valueWeight: 0.28, evidence: 'hotels near madison square garden, cpc N cents' },
  'rental-lead': { label: 'Long stay or room rental lead', model: 'lead or listing fee', maturity: 'available', valueWeight: 0.22, evidence: 'short term rentals lisbon cpc N, pet friendly apartments austin cpc N' },
  'student-housing': { label: 'Student accommodation', model: 'lead', maturity: 'available', valueWeight: 0.32, evidence: 'student accommodation london, cpc N cents' },
  'coliving': { label: 'Coliving placement', model: 'commission', maturity: 'available', valueWeight: 0.16, evidence: 'coliving lisbon cpc N, coliving madrid N a month' },
  'coworking-booking': { label: 'Coworking day pass or membership', model: 'commission', maturity: 'available', valueWeight: 0.7, evidence: 'coworking barcelona cpc N, coworking berlin cpc N, coworking in bali cpc N' },
  'moving-service': { label: 'Removals and moving services', model: 'lead', maturity: 'available', valueWeight: 1, evidence: 'moving cost calculator, cpc N cents, the highest measured anywhere in this research' },
  'property-lead': { label: 'Property purchase lead', model: 'lead', maturity: 'later', valueWeight: 0.1, evidence: 'property affordability calculator cpc N' },
  'esim-sale': { label: 'eSIM', model: 'direct sale', maturity: 'live', valueWeight: null, evidence: 'the existing Livdar product, measured across its markets (figures in seo-data)' },
  'insurance': { label: 'Health and travel insurance', model: 'commission', maturity: 'later', valueWeight: null, evidence: 'an insurance site holds a large share of the German and French competitor sets (figures in seo-data)' },
  'banking-referral': { label: 'Account opening referral', model: 'referral', maturity: 'later', valueWeight: null, evidence: 'wise.com present in every market competitor set' },
  'ticket': { label: 'Event ticket', model: 'affiliate', maturity: 'later', valueWeight: 0.04, evidence: 'f1 las vegas tickets N a month at difficulty N, cpc N' },
  'experience-booking': { label: 'Tour, lesson or experience', model: 'commission', maturity: 'later', valueWeight: 0.1, evidence: 'sailing in croatia cpc N, paddle boarding miami cpc N, diving in tenerife cpc N' },
  'sport-rental': { label: 'Equipment rental', model: 'commission', maturity: 'later', valueWeight: 0.06, evidence: 'kayaking in dubai cpc N, surf spots in portugal cpc N' },
  'job-listing': { label: 'Job or employer listing', model: 'listing fee', maturity: 'later', valueWeight: 0.16, evidence: 'remote jobs europe cpc N' },
  'relocation-service': { label: 'Relocation and visa services', model: 'lead', maturity: 'later', valueWeight: 0.18, evidence: 'relocation checklist cpc N' },
  'promoted-listing': { label: 'Promoted local business', model: 'listing fee', maturity: 'later', valueWeight: 0.08, evidence: 'malls in dubai cpc N, best gyms in dubai cpc N' },
  'premium-tool': { label: 'Paid tool or subscription', model: 'subscription', maturity: 'later', valueWeight: null, evidence: 'no external anchor; the value is retention rather than a click' },
  none: { label: 'No transaction behind it', model: null, maturity: 'n/a', valueWeight: 0, evidence: 'recorded so the cost is visible rather than assumed away' },
};

export const TRANSACTION_IDS = Object.keys(TRANSACTIONS);

// A family declares what it leads to. This turns the declaration into a
// number the ranking can use, on the same nought to one scale as the other
// priors, anchored on the highest cost per click in the set rather than on a
// round number somebody liked.
// valueWeight is each transaction's cost per click divided by the highest one in
// the set. The absolute costs per click are commercial research and live in
// the private seo-data repository (data-research/atlas-raw/data/atlas/monetisation-cpc.json).
const MAX_ANCHOR = Math.max(...Object.values(TRANSACTIONS).map((t) => t.valueWeight || 0));

export function monetisationScore(transactionIds = []) {
  if (!transactionIds.length) return 0;
  let best = 0;
  for (const id of transactionIds) {
    const t = TRANSACTIONS[id];
    if (!t) throw new Error('unknown transaction: ' + id);
    const anchor = t.valueWeight == null ? 0.3 : t.valueWeight / MAX_ANCHOR;
    // Something Livdar can bill today is worth more than something it might
    // bill later, and the discount is stated rather than folded into a prior.
    const maturity = t.maturity === 'live' ? 1 : t.maturity === 'available' ? 0.8 : t.maturity === 'later' ? 0.45 : 0;
    best = Math.max(best, anchor * maturity);
  }
  return Math.round(Math.min(1, best) * 100) / 100;
}

// The map the brief asked for, read the other way: which surfaces feed which
// transaction. Useful for spotting a transaction with only one way into it.
export function byTransaction(families) {
  const out = {};
  for (const [id, f] of Object.entries(families)) {
    for (const t of f.leadsTo || ['none']) {
      if (!out[t]) out[t] = [];
      out[t].push(id);
    }
  }
  return out;
}
