// Loan, interest, tax, housing and retirement projection tools are mathematical simulations: each
// shows a notice under the result, in every Toolkit language, that it is not
// official financial or tax information.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { UI, LOCALE_PACKS } from '../lib/tools-engine/i18n/client.js';

const SIMULATIONS = ['mortgage-calculator', 'rent-vs-buy-calculator', 'inflation-calculator', 'loan-calculator', 'compound-interest-calculator', 'sales-tax-vat-calculator', 'roi-calculator', 'debt-payoff-calculator', 'home-affordability-calculator', 'simple-interest-calculator', 'apr-apy-calculator', 'rmd-calculator', 'credit-card-interest-calculator', 'auto-loan-calculator', 'loan-apr-calculator', 'interest-rate-calculator', 'refinance-calculator', 'debt-consolidation-calculator', 'car-lease-calculator', 'rent-affordability-calculator', 'debt-to-income-ratio-calculator', 'rental-property-cash-flow-calculator', 'home-equity-loan-calculator', 'heloc-calculator', 'mortgage-payoff-calculator', 'retirement-savings-calculator', 'present-value-calculator', 'cd-calculator', 'closing-cost-calculator', 'annuity-calculator', 'budget-calculator', 'pension-calculator', 'livret-a-calculator', 'cetes-calculator', 'cdb-cdi-calculator', 'sip-calculator', 'recurring-deposit-calculator', 'swp-calculator', 'dividend-yield-calculator', 'rent-to-income-ratio-calculator', 'savings-rate-calculator', 'break-even-calculator', 'lease-vs-buy-car-calculator', 'fire-calculator', 'retirement-runway-calculator', 'gold-value-calculator', 'eu-import-vat-calculator', 'ppf-calculator', 'savings-bond-calculator', 'tesouro-direto-calculator', 'poupanca-calculator', 'late-payment-interest-calculator', 'stamp-duty-calculator', 'take-home-pay-calculator', 'future-value-calculator', 'npv-calculator', 'depreciation-calculator', 'basis-point-calculator', 'rule-of-72-calculator', 'payback-period-calculator', 'bond-yield-calculator', 'bond-price-calculator', 'cap-rate-calculator', 'gross-rent-multiplier-calculator', 'loan-to-value-calculator', 'net-effective-rent-calculator', 'real-estate-commission-calculator', 'stock-profit-calculator', 'stock-average-calculator', 'pvifa-calculator', 'ebit-calculator', 'financial-ratios-calculator', 'gdp-calculator', 'wacc-calculator', 'moving-average-calculator', '401k-calculator', 'ira-calculator', 'fgts-calculator', 'ptu-calculator', 'ike-ikze-calculator', 'commuter-allowance-calculator', 'company-car-tax-calculator', 'parental-benefit-calculator', 'statutory-pension-calculator', 'survivor-pension-calculator', 'trade-tax-calculator', 'train-delay-compensation-calculator', 'deposit-return-deadline-calculator', '13th-month-pay-calculator', 'social-security-contributions-calculator', 'unemployment-benefit-calculator', 'vacation-pay-calculator', 'severance-pay-calculator', 'dsr-calculator', 'poland-pension-calculator', 'ppk-calculator', 'capital-gains-tax-calculator', 'car-tax-calculator', 'maternity-leave-calculator', 'sick-pay-calculator', 'etias-eta-checker', 'bike-leasing-calculator', 'plusvalia-municipal-calculator', 'mortgage-points-calculator', 'arm-mortgage-calculator', 'price-to-sales-ratio-calculator', 'revenue-calculator', 'future-salary-calculator', 'commercial-lease-calculator', 'lease-mileage-calculator'];

test('simulation notice: set on every loan, interest, tax and housing simulation', () => {
  const flagged = ENGINE_TOOLS.filter((t) => t.simulation).map((t) => t.slug).sort();
  assert.deepEqual(flagged, [...SIMULATIONS].sort());
});

test('simulation notice: worded in English and in every pack language', () => {
  const src = readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
  assert.match(src, /simulation: 'A mathematical simulation from your inputs, not financial, tax or legal advice\./);
  assert.match(src, /tool\.simulation \? <p className="tk-engine-simulation"/);
  for (const lang of Object.keys(LOCALE_PACKS)) {
    assert.ok(UI[lang]?.simulation && UI[lang].simulation.length > 30, lang);
  }
});
