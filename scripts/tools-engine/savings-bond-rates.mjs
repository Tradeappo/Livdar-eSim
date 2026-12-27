#!/usr/bin/env node
// Refreshes lib/tools-engine/data/savings-bond-rates.js, the rate history the
// savings bond calculator uses to value a bond someone holds, and checks it.
//
// 1. Reads the two TreasuryDirect rate pages: I bond fixed rates and
//    semiannual inflation rates since September 1998, EE bond fixed rates
//    since May 2005.
// 2. Checks every row of the Fiscal Data dataset "I Bonds Interest Rates"
//    (Bureau of the Fiscal Service: fixed, inflation and composite rate of
//    each issue month in each earning period) against those tables and the
//    composite rate formula of 31 CFR 359.14.
// 3. Writes the module (or, with --check, says whether it is current).
// 4. With --check or --values, runs the engine on the Fiscal Data dataset
//    "Savings Bonds Value Files" (Treasury's redemption values of a 25 dollar
//    I bond and of an EE bond of 12.50 dollar principal for each issue month
//    and redemption month) and lists every value that differs by a cent:
//    a difference means Treasury changed a rule (for instance a new rate for
//    the last 10 years of EE bonds that turn 20), and the engine must follow
//    before the new rates are used. --all-months checks every redemption
//    month published since 1998 instead of the last 12.
//
// Treasury announces new rates on 1 May and 1 November: run this script after
// each announcement and commit the module with the engine tests. If a page
// can no longer be parsed, the script stops without writing anything: update
// the module by hand from the same pages and run --check.
//
// Free public pages and APIs, no key, a few requests per run. Works of the US
// government, public domain (17 U.S.C. 105).
//
// Usage: node scripts/tools-engine/savings-bond-rates.mjs [--check] [--values] [--all-months]
import { writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'lib/tools-engine/data/savings-bond-rates.js');
export const PAGES = {
  iBond: 'https://www.treasurydirect.gov/savings-bonds/i-bonds/i-bonds-interest-rates/',
  eeBond: 'https://www.treasurydirect.gov/savings-bonds/ee-bonds/may-2005-and-later/',
};
const FISCAL_DATA = 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service';
export const DATASETS = {
  iRates: `${FISCAL_DATA}/v1/accounting/od/i_bonds_interest_rates`,
  values: `${FISCAL_DATA}/v2/accounting/od/sb_value`,
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// The visible text of a page: no scripts, styles or tags, entities decoded,
// white space collapsed, a minus sign or dash written as a hyphen (a negative
// inflation rate reads -2.78%).
export function pageText(html) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', ndash: '-', mdash: '-', minus: '-' };
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (m, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => named[n.toLowerCase()] ?? m)
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s+/g, ' ');
}

// "November 1, 2026 1.40%" pairs of a table, as ['2026-11', 1.4], newest first
// as the pages list them.
function datedRates(segment) {
  const out = [];
  const re = new RegExp(`(${MONTHS.join('|')}) 1, (\\d{4}) (-?\\d+\\.\\d\\d)%`, 'g');
  for (const m of segment.matchAll(re)) out.push([`${m[2]}-${String(MONTHS.indexOf(m[1]) + 1).padStart(2, '0')}`, Number(m[3])]);
  return out;
}
function between(text, from, to) {
  const a = text.indexOf(from);
  const b = a < 0 ? -1 : text.indexOf(to, a + from.length);
  if (a < 0 || b < 0) throw new Error(`page layout changed: "${from}" ... "${to}" not found`);
  return text.slice(a + from.length, b);
}
const monthIndex = (ym) => { const [y, m] = ym.split('-').map(Number); return y * 12 + m - 1; };

// The announcement months must run every 6 months (May and November), from
// the first one, with no gap.
function checkSequence(list, first) {
  if (!list.length || list[0][0] !== first) throw new Error(`the table does not start in ${first}`);
  for (let i = 1; i < list.length; i += 1) {
    const step = monthIndex(list[i][0]) - monthIndex(list[i - 1][0]);
    if (step !== 6 && !(list[i - 1][0] === '1998-09' && step === 2)) throw new Error(`gap in the rates after ${list[i - 1][0]}`);
  }
}

export function parseIBondPage(html) {
  const text = pageText(html);
  const fixed = datedRates(between(text, 'Date the fixed rate was set', 'Date the inflation rate was set')).reverse();
  const inflation = datedRates(between(text, 'Date the inflation rate was set', 'Current composite rates')).reverse();
  checkSequence(fixed, '1998-09');
  if (fixed.length !== inflation.length || fixed.some(([ym], i) => inflation[i][0] !== ym)) throw new Error('the I bond fixed and inflation tables do not cover the same months');
  return fixed.map(([ym, f], i) => [ym, f, inflation[i][1]]);
}

export function parseEeBondPage(html) {
  const text = pageText(html);
  const fixed = datedRates(between(text, 'Date we set the fixed rate for EE bonds', 'Here to Help')).reverse();
  checkSequence(fixed, '2005-05');
  return fixed;
}

// Composite rate of 31 CFR 359.14 in hundredths of a percent, rounded half up
// to 4 decimals and never below zero (the engine uses the same arithmetic).
const compositeBp = (fixedBp, inflBp) => {
  const n = fixedBp * 10000 + 2 * inflBp * 10000 + fixedBp * inflBp;
  return n <= 0 ? 0 : Math.floor((n + 5000) / 10000);
};
const bp = (x) => Math.round(Number(x) * 100);

// Every row of "I Bonds Interest Rates": the fixed rate of the issue month,
// the inflation rate of the earning period and their composite rate.
export function checkAgainstFiscalData(iBond, rows) {
  const at = (ym) => { let hit = null; for (const r of iBond) if (r[0] <= ym) hit = r; return hit; };
  const bad = [];
  for (const r of rows) {
    const issue = at(r.issue_year_month);
    const period = iBond.find((x) => x[0] === r.earning_period);
    const ok = issue && period && bp(r.fixed_rate) === bp(issue[1]) && bp(r.semi_annual_inflation_rate) === bp(period[2])
      && bp(r.combined_rate) === compositeBp(bp(issue[1]), bp(period[2]));
    if (!ok) bad.push(r);
  }
  return bad;
}

export function render({ retrieved, iBond, eeBond }) {
  const i = iBond.map(([ym, f, infl]) => `    ['${ym}', ${f.toFixed(2)}, ${infl.toFixed(2)}],`).join('\n');
  const ee = eeBond.map(([ym, f]) => `    ['${ym}', ${f.toFixed(2)}],`).join('\n');
  return `// US savings bond rates announced by the US Treasury: the Series I fixed
// rates and semiannual inflation rates since September 1998, and the fixed
// rates of Series EE bonds issued since May 2005.
// Sources: TreasuryDirect, "I bonds interest rates"
// (${PAGES.iBond}),
// and "EE bonds, May 2005 and later"
// (${PAGES.eeBond}),
// read on ${retrieved}.
// Every row of the Fiscal Data dataset "I Bonds Interest Rates" (Bureau of the
// Fiscal Service) was checked against the I bond rates.
// Licence: works of the US government, public domain (17 U.S.C. 105).
// Generated by scripts/tools-engine/savings-bond-rates.mjs; do not edit by
// hand. Treasury announces new rates on 1 May and 1 November: run the script
// after each announcement. Imported only by the engine
// (lib/tools-engine/families/natfin/engines.js).
export const SAVINGS_BOND_RATES = {
  retrieved: '${retrieved}',
  // [month of the announcement, fixed rate of the I bonds issued from that
  // month until the next announcement (% a year), semiannual inflation rate
  // announced that month (%)]
  iBond: [
${i}
  ],
  // [month of the announcement, fixed rate of the EE bonds issued from that
  // month until the next announcement (% a year)]
  eeBond: [
${ee}
  ],
};
`;
}

async function get(url, as = 'text') {
  const res = await fetch(url, { headers: { 'user-agent': 'toolkit-rates-refresh' } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return as === 'json' ? res.json() : res.text();
}

async function allRows(base, query) {
  const rows = [];
  for (let page = 1; ; page += 1) {
    const json = await get(`${base}?${query}&page[size]=10000&page[number]=${page}`, 'json');
    rows.push(...json.data);
    if (page >= json.meta['total-pages']) return rows;
  }
}

const ISSUE_COLUMNS = ['issue_jan_amt', 'issue_feb_amt', 'issue_mar_amt', 'issue_apr_amt', 'issue_may_amt', 'issue_jun_amt', 'issue_jul_amt', 'issue_aug_amt', 'issue_sep_amt', 'issue_oct_amt', 'issue_nov_amt', 'issue_dec_amt'];

// Every published value of an I bond (series I) and of an EE bond issued from
// May 2005 (series N), against the engine. A 0.00 in the files is a bond that
// cannot be cashed yet; the engine gives null there.
export async function checkValues({ allMonths = false } = {}) {
  const { savingsBondUnitValue, BOND_FIRST_ISSUE, BOND_LAST_ISSUE_MONTH, BOND_LAST_VALUE_MONTH } = await import('../../lib/tools-engine/families/natfin/engines.js');
  const from = allMonths ? '1998-09' : (() => { const t = monthIndex(BOND_LAST_VALUE_MONTH) - 11; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; })();
  const rows = await allRows(DATASETS.values, `filter=series_cd:in:(I,N),redemp_period:gte:${from}`);
  let compared = 0;
  const differ = [];
  for (const r of rows) {
    const series = r.series_cd === 'I' ? 'I' : 'EE';
    const at = `${r.redemption_year}-${String(r.redemption_month).padStart(2, '0')}`;
    if (at > BOND_LAST_VALUE_MONTH) continue;
    ISSUE_COLUMNS.forEach((col, i) => {
      const v = r[col];
      if (v == null || v === 'null' || v === '') return;
      const issue = `${r.issue_year}-${String(i + 1).padStart(2, '0')}`;
      // A bond issued after the last announcement has no fixed rate yet: the
      // files show 0.00 for it (it cannot be cashed), and the engine refuses it.
      if (issue < BOND_FIRST_ISSUE[series] || issue > at || issue > BOND_LAST_ISSUE_MONTH) return;
      const mine = savingsBondUnitValue(series, issue, at);
      const theirs = Number(v);
      compared += 1;
      if ((mine ?? 0) !== theirs) differ.push(`${series} issued ${issue}, valued ${at}: Treasury ${v}, engine ${mine}`);
    });
  }
  return { compared, differ, from };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes('--check');
  const values = check || process.argv.includes('--values');
  const allMonths = process.argv.includes('--all-months');
  const iBond = parseIBondPage(await get(PAGES.iBond));
  const eeBond = parseEeBondPage(await get(PAGES.eeBond));
  if (iBond[iBond.length - 1][0] !== eeBond[eeBond.length - 1][0]) throw new Error('the I bond and EE bond pages end with different announcements; try again later');
  const bad = checkAgainstFiscalData(iBond, await allRows(DATASETS.iRates, 'sort=earning_period'));
  if (bad.length) {
    console.error(`${bad.length} rows of "I Bonds Interest Rates" disagree with TreasuryDirect, for example ${JSON.stringify(bad[0])}`);
    process.exit(1);
  }
  const retrieved = new Date().toISOString().slice(0, 10);
  const text = render({ retrieved, iBond, eeBond });
  const strip = (s) => s.replace(/read on \d{4}-\d{2}-\d{2}/, '').replace(/retrieved: '[^']*'/, '');
  if (check) {
    const cur = readFileSync(OUT, 'utf8');
    console.log(strip(cur) === strip(text) ? `savings bond rates are current (last announcement ${iBond[iBond.length - 1][0]})` : `savings bond rates differ from TreasuryDirect (last announcement ${iBond[iBond.length - 1][0]}): run without --check`);
  } else {
    writeFileSync(OUT, text);
    console.log(`savings bond rates written: ${iBond.length} I bond and ${eeBond.length} EE bond announcements, the last of ${iBond[iBond.length - 1][0]}`);
  }
  if (values) {
    const { compared, differ, from } = await checkValues({ allMonths });
    console.log(`${compared} published redemption values from ${from} compared with the engine, ${differ.length} differ`);
    for (const d of differ.slice(0, 20)) console.log('  ' + d);
    if (differ.length) process.exit(1);
  }
}
