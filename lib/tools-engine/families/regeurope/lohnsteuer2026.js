// German wage tax for 2026: the official Programmablaufplan (PAP) for the
// machine calculation of the wage tax, the solidarity surcharge and the base
// for the church wage tax, as published by the Federal Ministry of Finance in
// its XML pseudocode (Lohnsteuer2026.xml, "Stand: 2025-10-23 12:40, ITZBund
// Berlin", read on 27 December 2026 at bmf-steuerrechner.de).
//
// Only the part a regular monthly or yearly wage needs is translated, step by
// step and with the same names, so that it can be compared line by line with
// the plan: no pension payments (Versorgungsbezüge), no relief for age 64 and
// over, no allowance or addition on the tax card and no one-off payments
// (sonstige Bezüge). The plan computes in Java BigDecimal; the class D below
// does the same exact decimal arithmetic on BigInt, with the plan's two
// rounding modes: ROUND_DOWN cuts toward zero, ROUND_UP rounds away from zero.
//
// Used by the parental benefit calculator: § 2e (1) BEEG takes the taxes of
// the Elterngeld net income from the plan in force on 1 January of the year
// before the birth, so this plan serves births in 2027.

// ---- Exact decimals: value = m / 10^s --------------------------------------------------------------
const TEN = 10n;
const pow10 = (n) => TEN ** BigInt(n);
class D {
  constructor(m, s) { this.m = m; this.s = s; }
  static of(x) {
    const str = typeof x === 'bigint' ? x.toString() : String(x);
    if (!/^-?\d+(\.\d+)?$/.test(str)) throw new Error(`not a decimal: ${str}`);
    const neg = str.startsWith('-');
    const [i, fr = ''] = (neg ? str.slice(1) : str).split('.');
    return new D(BigInt(i + fr) * (neg ? -1n : 1n), fr.length);
  }
  static align(a, b) {
    const s = Math.max(a.s, b.s);
    return [a.m * pow10(s - a.s), b.m * pow10(s - b.s), s];
  }
  add(o) { const [a, b, s] = D.align(this, o); return new D(a + b, s); }
  subtract(o) { const [a, b, s] = D.align(this, o); return new D(a - b, s); }
  multiply(o) { return new D(this.m * o.m, this.s + o.s); }
  compareTo(o) { const [a, b] = D.align(this, o); return a === b ? 0 : a > b ? 1 : -1; }
  // setScale(n, mode): mode 'down' cuts toward zero, 'up' rounds away from zero.
  setScale(n, mode) {
    if (n >= this.s) return new D(this.m * pow10(n - this.s), n);
    const div = pow10(this.s - n);
    let q = this.m / div;
    if (mode === 'up' && this.m % div !== 0n) q += this.m < 0n ? -1n : 1n;
    return new D(q, n);
  }
  // divide(o, scale, mode): the quotient with `scale` decimals.
  divide(o, scale, mode) {
    const e = scale + o.s - this.s;
    const num = e >= 0 ? this.m * pow10(e) : this.m;
    const den = e >= 0 ? o.m : o.m * pow10(-e);
    let q = num / den;
    if (mode === 'up' && num % den !== 0n) q += (num < 0n) !== (den < 0n) ? -1n : 1n;
    return new D(q, scale);
  }
  // BigDecimal.divide without a scale: the exact quotient (the plan divides by 2 and 100 only).
  divideExact(o) {
    const scale = this.s + 12;
    const e = scale + o.s - this.s;
    const num = this.m * pow10(e);
    if (num % o.m !== 0n) throw new Error('inexact division');
    return new D(num / o.m, scale);
  }
  toNumber() { return Number(this.m) / 10 ** this.s; }
  toBigInt() { return this.setScale(0, 'down').m; }
}

const Z = (x) => D.of(x);
const ZERO = Z(0);
const ZAHL1 = Z(1);
const ZAHL2 = Z(2);
const ZAHL12 = Z(12);
const ZAHL100 = Z(100);
const ZAHL10000 = Z(10000);
const max0 = (x) => (x.compareTo(ZERO) === -1 ? ZERO : x);

// ---- MPARA (PAP page 14): the parameters of 2026 ------------------------------------------------------
export const PAP2026 = {
  BBGRVALV: 101400, AVSATZAN: '0.013', RVSATZAN: '0.093', BBGKVPV: 69750, KVSATZ_BASE: '0.07',
  PVSATZAN: '0.018', PVSATZAN_SN: '0.023', PVZ_ADD: '0.006', PVA_STEP: '0.0025',
  W1STKL5: 14071, W2STKL5: 34939, W3STKL5: 222260, GFB: 12348, SOLZFREI: 20350,
  ANP: 1230, SAP: 36, EFA: 4260, KFB_FULL: 9756, KFB_HALF: 4878, VSP_HB: 1900,
};

// UPTAB26 (PAP page 34): the income tax tariff of § 32a EStG 2026 for the
// rounded taxable income X (whole euros), before the KZTAB factor.
export function tarif2026(xEuro) {
  const X = typeof xEuro === 'object' ? xEuro : Z(xEuro);
  const GFB = Z(PAP2026.GFB);
  if (X.compareTo(GFB.add(ZAHL1)) === -1) return ZERO;
  if (X.compareTo(Z(17800)) === -1) {
    const Y = X.subtract(GFB).divide(ZAHL10000, 6, 'down');
    const RW = Y.multiply(Z('914.51')).add(Z(1400));
    return RW.multiply(Y).setScale(0, 'down');
  }
  if (X.compareTo(Z(69879)) === -1) {
    const Y = X.subtract(Z(17799)).divide(ZAHL10000, 6, 'down');
    let RW = Y.multiply(Z('173.1'));
    RW = RW.add(Z(2397));
    RW = RW.multiply(Y);
    return RW.add(Z('1034.87')).setScale(0, 'down');
  }
  if (X.compareTo(Z(277826)) === -1) return X.multiply(Z('0.42')).subtract(Z('11135.63')).setScale(0, 'down');
  return X.multiply(Z('0.45')).subtract(Z('19470.38')).setScale(0, 'down');
}

// The plan for one regular wage. Input (names as in the plan):
//   LZZ 1 (year) or 2 (month); RE4 the wage of that period in cents;
//   STKL 1 to 6; ZKF child allowances (0, 0.5, 1, ...); af 1 with the factor f
//   (class IV, three decimals); R 1 with church tax; KRV 0 when compulsorily
//   insured in the statutory pension insurance or a professional scheme, 1
//   when not; ALV 0 when compulsorily insured against unemployment, 1 when
//   not; PKV 0 statutory, 1 private health insurance, with PKPV and PKPVAGZ
//   the private basic contributions and employer subsidy a month in cents;
//   KVZ the insurer's additional contribution in percent; PVS 1 in Saxony;
//   PVZ 1 with the care surcharge for the childless; PVA child reductions.
// Output in cents: LSTLZZ wage tax, SOLZLZZ solidarity surcharge, BK base of
// the church wage tax (0 without church tax), each for the period; and the
// yearly figures behind them.
export function lohnsteuer2026(input) {
  const inp = {
    LZZ: 2, RE4: 0, STKL: 1, ZKF: 0, af: 0, f: 1, R: 0, KRV: 0, ALV: 0, PKV: 0, PKPV: 0, PKPVAGZ: 0,
    KVZ: 0, PVS: 0, PVZ: 0, PVA: 0, ...input,
  };
  const { LZZ, STKL, af, R, KRV, ALV, PKV, PVS, PVZ } = inp;
  if (LZZ !== 1 && LZZ !== 2) throw new Error('LZZ 1 or 2 only');
  if (![1, 2, 3, 4, 5, 6].includes(STKL)) throw new Error('STKL 1 to 6');
  const RE4 = Z(Math.round(inp.RE4));
  const ZKF = Z(Number(inp.ZKF).toFixed(1));
  const KVZ = Z(Number(inp.KVZ).toFixed(2));
  const PVA = Z(Math.round(inp.PVA));
  const PKPV = Z(Math.round(inp.PKPV));
  const PKPVAGZ = Z(Math.round(inp.PKPVAGZ));
  let f = Z(Number(inp.f).toFixed(3));

  // MPARA
  const P = PAP2026;
  const BBGRVALV = Z(P.BBGRVALV);
  const AVSATZAN = Z(P.AVSATZAN);
  const RVSATZAN = Z(P.RVSATZAN);
  const BBGKVPV = Z(P.BBGKVPV);
  const KVSATZAN = KVZ.divideExact(ZAHL2).divideExact(ZAHL100).add(Z(P.KVSATZ_BASE));
  let PVSATZAN = PVS === 1 ? Z(P.PVSATZAN_SN) : Z(P.PVSATZAN);
  PVSATZAN = PVZ === 1 ? PVSATZAN.add(Z(P.PVZ_ADD)) : PVSATZAN.subtract(PVA.multiply(Z(P.PVA_STEP)));
  const W1STKL5 = Z(P.W1STKL5);
  const W2STKL5 = Z(P.W2STKL5);
  const W3STKL5 = Z(P.W3STKL5);
  const GFB = Z(P.GFB);
  let SOLZFREI = Z(P.SOLZFREI);

  // MRE4JL: the yearly wage (no pension payments, allowances or additions)
  const ZRE4J = LZZ === 1 ? RE4.divide(ZAHL100, 2, 'down') : RE4.multiply(ZAHL12).divide(ZAHL100, 2, 'down');
  if (af === 0) f = ZAHL1;
  // MRE4 and MRE4ALTE: no pension payments and no relief for age, so FVB, FVBZ and ALTE are 0.
  const FVBZ = ZERO;
  // MRE4ABZ
  let ZRE4 = max0(ZRE4J.setScale(2, 'down'));
  let ZRE4VP = ZRE4J;
  let ZVBEZ = ZERO;
  const mre4abz = () => { ZRE4 = max0(ZRE4J.setScale(2, 'down')); ZRE4VP = ZRE4J; ZVBEZ = ZERO; };

  // MZTABFB: the fixed allowances of the tables (without the Vorsorgepauschale)
  let ANP = ZERO;
  let EFA = ZERO;
  let SAP = ZERO;
  let KFB = ZERO;
  let KZTAB = 1;
  if (STKL < 6 && ZRE4.compareTo(ZVBEZ) === 1) {
    ANP = ZRE4.subtract(ZVBEZ).compareTo(Z(P.ANP)) === -1 ? ANP.add(ZRE4).subtract(ZVBEZ).setScale(0, 'up') : ANP.add(Z(P.ANP));
  }
  if (STKL === 1) { SAP = Z(P.SAP); KFB = ZKF.multiply(Z(P.KFB_FULL)).setScale(0, 'down'); }
  else if (STKL === 2) { EFA = Z(P.EFA); SAP = Z(P.SAP); KFB = ZKF.multiply(Z(P.KFB_FULL)).setScale(0, 'down'); }
  else if (STKL === 3) { KZTAB = 2; SAP = Z(P.SAP); KFB = ZKF.multiply(Z(P.KFB_FULL)).setScale(0, 'down'); }
  else if (STKL === 4) { SAP = Z(P.SAP); KFB = ZKF.multiply(Z(P.KFB_HALF)).setScale(0, 'down'); }
  else if (STKL === 5) { SAP = Z(P.SAP); KFB = ZERO; }
  else KFB = ZERO;
  let ZTABFB = EFA.add(ANP).add(SAP).add(FVBZ).setScale(2, 'down');

  // UPEVP, MVSPKVPV and MVSPHB: the Vorsorgepauschale (§ 39b (2) sentence 5 no. 3 EStG)
  let VSP = ZERO;
  let VSPR = ZERO;
  let VSPKVPV = ZERO;
  const upevp = () => {
    if (KRV === 1) VSPR = ZERO;
    else {
      const ZRE4VPR = ZRE4VP.compareTo(BBGRVALV) === 1 ? BBGRVALV : ZRE4VP;
      VSPR = ZRE4VPR.multiply(RVSATZAN).setScale(2, 'down');
    }
    // MVSPKVPV (letters b to d)
    const ZRE4VPR = ZRE4VP.compareTo(BBGKVPV) === 1 ? BBGKVPV : ZRE4VP;
    if (PKV > 0) {
      if (STKL === 6) VSPKVPV = ZERO;
      else {
        const PKPVAGZJ = PKPVAGZ.multiply(ZAHL12).divideExact(ZAHL100).setScale(2, 'down');
        VSPKVPV = PKPV.multiply(ZAHL12).divideExact(ZAHL100).setScale(2, 'down');
        VSPKVPV = max0(VSPKVPV.subtract(PKPVAGZJ));
      }
    } else VSPKVPV = ZRE4VPR.multiply(KVSATZAN.add(PVSATZAN)).setScale(2, 'down');
    VSP = VSPKVPV.add(VSPR).setScale(0, 'up');
    // MVSPHB (letter e: unemployment insurance, at most 1,900 EUR with letters b to d)
    if (ALV !== 1 && STKL !== 6) {
      const ZRE4VPR2 = ZRE4VP.compareTo(BBGRVALV) === 1 ? BBGRVALV : ZRE4VP;
      const VSPALV = AVSATZAN.multiply(ZRE4VPR2).setScale(2, 'down');
      let VSPHB = VSPALV.add(VSPKVPV).setScale(2, 'down');
      if (VSPHB.compareTo(Z(P.VSP_HB)) === 1) VSPHB = Z(P.VSP_HB);
      const VSPN = VSPR.add(VSPHB).setScale(0, 'up');
      if (VSPN.compareTo(VSP) === 1) VSP = VSPN;
    }
  };

  // UP5_6 and MST5_6 (classes V and VI, § 39b (2) sentence 7 EStG)
  const up56 = (ZX) => {
    const ST1 = tarif2026(ZX.multiply(Z('1.25')).setScale(0, 'down'));
    const ST2 = tarif2026(ZX.multiply(Z('0.75')).setScale(0, 'down'));
    const DIFF = ST1.subtract(ST2).multiply(ZAHL2);
    const MIST = ZX.multiply(Z('0.14')).setScale(0, 'down');
    return MIST.compareTo(DIFF) === 1 ? MIST : DIFF;
  };
  const mst56 = (X) => {
    const ZZX = X;
    let ST;
    if (ZZX.compareTo(W2STKL5) === 1) {
      ST = up56(W2STKL5);
      if (ZZX.compareTo(W3STKL5) === 1) {
        ST = ST.add(W3STKL5.subtract(W2STKL5).multiply(Z('0.42'))).setScale(0, 'down');
        ST = ST.add(ZZX.subtract(W3STKL5).multiply(Z('0.45'))).setScale(0, 'down');
      } else ST = ST.add(ZZX.subtract(W2STKL5).multiply(Z('0.42'))).setScale(0, 'down');
    } else {
      ST = up56(ZZX);
      if (ZZX.compareTo(W1STKL5) === 1) {
        const VERGL = ST;
        const HOCH = up56(W1STKL5).add(ZZX.subtract(W1STKL5).multiply(Z('0.42'))).setScale(0, 'down');
        ST = HOCH.compareTo(VERGL) === -1 ? HOCH : VERGL;
      }
    }
    return ST;
  };

  // MLSTJAHR and UPMLST: the tax for the year
  let ZVE = ZERO;
  const mlstjahr = () => {
    upevp();
    ZVE = ZRE4.subtract(ZTABFB).subtract(VSP);
    let X;
    if (ZVE.compareTo(ZAHL1) === -1) { ZVE = ZERO; X = ZERO; }
    else X = ZVE.divideExact(Z(KZTAB)).setScale(0, 'down');
    return STKL < 5 ? tarif2026(X).multiply(Z(KZTAB)) : mst56(X);
  };
  // UPANTEIL: the share of a yearly amount (in cents) for the period
  const upanteil = (JW) => (LZZ === 1 ? JW : JW.divide(ZAHL12, 0, 'down'));

  // MBERECH
  let ST = mlstjahr();
  const ZVE1 = ZVE;
  const VSP1 = VSP;
  const LSTJAHR = ST.multiply(f).setScale(0, 'down');
  const LSTLZZ = upanteil(LSTJAHR.multiply(ZAHL100));
  let JBMG;
  if (ZKF.compareTo(ZERO) === 1) {
    ZTABFB = ZTABFB.add(KFB);
    mre4abz();
    ST = mlstjahr();
    JBMG = ST.multiply(f).setScale(0, 'down');
  } else JBMG = LSTJAHR;
  // MSOLZ
  SOLZFREI = SOLZFREI.multiply(Z(KZTAB));
  let SOLZLZZ = ZERO;
  let SOLZJ = ZERO;
  if (JBMG.compareTo(SOLZFREI) === 1) {
    SOLZJ = JBMG.multiply(Z('5.5')).divideExact(ZAHL100).setScale(2, 'down');
    const SOLZMIN = JBMG.subtract(SOLZFREI).multiply(Z('11.9')).divideExact(ZAHL100).setScale(2, 'down');
    if (SOLZMIN.compareTo(SOLZJ) === -1) SOLZJ = SOLZMIN;
    SOLZLZZ = upanteil(SOLZJ.multiply(ZAHL100).setScale(0, 'down'));
  }
  const BK = R > 0 ? upanteil(JBMG.multiply(ZAHL100)) : ZERO;
  return {
    LSTLZZ: Number(LSTLZZ.toBigInt()), SOLZLZZ: Number(SOLZLZZ.toBigInt()), BK: Number(BK.toBigInt()),
    LSTJAHR: Number(LSTJAHR.toBigInt()), JBMG: Number(JBMG.toBigInt()), SOLZJ: SOLZJ.toNumber(),
    ZRE4J: ZRE4J.toNumber(), ZTABFB: ZTABFB.toNumber(), VSP: VSP1.toNumber(), ZVE: ZVE1.toNumber(),
  };
}
