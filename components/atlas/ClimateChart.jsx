// Two small charts on one month axis: mean temperature as a line, rainfall as bars.
// Two charts and not one with two scales, because a reader compares heights and a
// second axis makes that comparison meaningless. Every value is in the table below,
// so the labels here mark only the extremes.

const W = 640;
const LEFT = 48;
const RIGHT = 14;
const STEP = (W - LEFT - RIGHT) / 12;
const x = (i) => LEFT + STEP * i + STEP / 2;

const ticksFor = (lo, hi) => {
  const span = hi - lo;
  const step = [1, 2, 5, 10, 20, 50, 100, 200].find((s) => span / s <= 4) || 500;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(v);
  return out;
};

export default function ClimateChart({ chart }) {
  if (!chart) return null;
  const { temp, rain, monthsShort, months, labels, tempText, rainText } = chart;
  const TH = 150;
  const tLo = Math.floor(Math.min(...temp) - 3);
  const tHi = Math.ceil(Math.max(...temp) + 2);
  const ty = (v) => 14 + (TH - 14) * (1 - (v - tLo) / (tHi - tLo));
  const RH = 130;
  // A desert's wettest month is a few millimetres. The scale never drops below 20 mm,
  // so such a year looks as dry as it is instead of filling the chart.
  const rHi = Math.max(20, ...rain) * 1.12;
  const ry = (v) => 14 + (RH - 14) * (1 - v / rHi);
  const hot = temp.indexOf(Math.max(...temp));
  const cold = temp.indexOf(Math.min(...temp));
  const wet = rain.indexOf(Math.max(...rain));
  const bw = Math.min(26, STEP - 8);
  // A label on December would run off the right edge on a phone, where the type is larger.
  const mx = (i) => Math.max(LEFT + 22, Math.min(W - 44, x(i)));
  const axis = (h) => monthsShort.map((m, i) => <text key={i} x={x(i)} y={h + 16} textAnchor="middle">{m}</text>);
  return (
    <figure className="atlas-climate">
      <figcaption>{labels.temp}</figcaption>
      <svg viewBox={'0 0 ' + W + ' ' + (TH + 22)} role="img" aria-label={labels.tempAlt}>
        {ticksFor(tLo, tHi).map((v) => <g key={v}><line className="grid" x1={LEFT} x2={W - RIGHT} y1={ty(v)} y2={ty(v)} /><text x={LEFT - 6} y={ty(v) + 4} textAnchor="end">{v}</text></g>)}
        <polyline className="temp" points={temp.map((v, i) => x(i) + ',' + ty(v).toFixed(1)).join(' ')} />
        {temp.map((v, i) => <circle key={i} className="dot" cx={x(i)} cy={ty(v)} r="4.5"><title>{months[i] + ': ' + tempText[i]}</title></circle>)}
        {[hot, cold].map((i) => <text key={i} className="mark" x={mx(i)} y={i === hot ? ty(temp[i]) - 9 : ty(temp[i]) + 20} textAnchor="middle">{tempText[i]}</text>)}
        {axis(TH)}
      </svg>
      <figcaption>{labels.rain}</figcaption>
      <svg viewBox={'0 0 ' + W + ' ' + (RH + 22)} role="img" aria-label={labels.rainAlt}>
        {ticksFor(0, rHi).map((v) => <g key={v}><line className="grid" x1={LEFT} x2={W - RIGHT} y1={ry(v)} y2={ry(v)} /><text x={LEFT - 6} y={ry(v) + 4} textAnchor="end">{v}</text></g>)}
        {rain.map((v, i) => <rect key={i} className="rain" x={x(i) - bw / 2} y={ry(v)} width={bw} height={Math.max(1, RH - ry(v))} rx="3"><title>{months[i] + ': ' + rainText[i]}</title></rect>)}
        <text className="mark" x={mx(wet)} y={ry(rain[wet]) - 6} textAnchor="middle">{rainText[wet]}</text>
        {axis(RH)}
      </svg>
    </figure>
  );
}
