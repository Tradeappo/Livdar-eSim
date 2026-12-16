// Original illustrations for LIVDAR Tools: one per tool, plus the LIVDAR app
// sections the tools link to. Drawn for this site as inline SVG (no image
// requests, no licences, no cost), in one "soft 3D" style: lit gradients, a
// darker side face for depth, a highlight and a soft ground shadow.
//
// Gradient ids are prefixed per illustration (and per `uid` when the same
// illustration could appear twice on a page), so pages never repeat an id.

const lin = (id, a, b, x1 = 0, y1 = 0, x2 = 1, y2 = 1) => (
  <linearGradient key={id} id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);
const rad = (id, a, b, cx = 0.35, cy = 0.3) => (
  <radialGradient key={id} id={id} cx={cx} cy={cy} r="0.8">
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </radialGradient>
);
const shadow = (id) => (
  <radialGradient key={id} id={id} cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stopColor="#0f172a" stopOpacity="0.22" />
    <stop offset="1" stopColor="#0f172a" stopOpacity="0" />
  </radialGradient>
);

// Isometric box: front-bottom corner (x, y), width along the right axis, depth
// along the left axis, height up. Returns the three visible faces as points.
function iso(x, y, w, d, h) {
  const ax = 0.866 * w, ay = -0.5 * w, bx = -0.866 * d, by = -0.5 * d;
  const pts = (list) => list.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
  return {
    left: pts([[x, y], [x + bx, y + by], [x + bx, y + by - h], [x, y - h]]),
    right: pts([[x, y], [x + ax, y + ay], [x + ax, y + ay - h], [x, y - h]]),
    top: pts([[x, y - h], [x + ax, y + ay - h], [x + ax + bx, y + ay + by - h], [x + bx, y + by - h]]),
  };
}

const ART = {
  'schengen-calculator': (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('pf'), '#7b96ff', '#2f45c9')}
        {lin(u('ps'), '#2a3aa8', '#18227a')}
        {lin(u('cb'), '#ffffff', '#e4e9f2')}
        {lin(u('cr'), '#ff7088', '#e0304f', 0, 0, 0, 1)}
        {lin(u('ok'), '#4ade80', '#059669')}
      </defs>
      <ellipse cx="62" cy="106" rx="44" ry="7" fill={`url(#${u('sh')})`} />
      <g transform="rotate(-12 44 60)">
        <rect x="24" y="26" width="48" height="70" rx="8" fill={`url(#${u('ps')})`} />
        <rect x="20" y="22" width="48" height="70" rx="8" fill={`url(#${u('pf')})`} />
        <rect x="20" y="22" width="8" height="70" rx="4" fill="#0b1550" opacity="0.18" />
        <circle cx="47" cy="50" r="12" fill="none" stroke="#ffd56b" strokeWidth="3" />
        <ellipse cx="47" cy="50" rx="5" ry="12" fill="none" stroke="#ffd56b" strokeWidth="2.2" />
        <path d="M35 50h24" stroke="#ffd56b" strokeWidth="2.2" />
        <rect x="35" y="71" width="24" height="4" rx="2" fill="#ffd56b" />
        <rect x="39" y="79" width="16" height="3" rx="1.5" fill="#ffd56b" opacity="0.7" />
        <path d="M31 27h28" stroke="#fff" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <rect x="61" y="54" width="46" height="44" rx="9" fill="#bfc7d6" />
      <rect x="57" y="50" width="46" height="44" rx="9" fill={`url(#${u('cb')})`} />
      <path d="M57 59a9 9 0 0 1 9-9h28a9 9 0 0 1 9 9v5H57z" fill={`url(#${u('cr')})`} />
      <rect x="66" y="44" width="5" height="11" rx="2.5" fill="#39404f" />
      <rect x="89" y="44" width="5" height="11" rx="2.5" fill="#39404f" />
      {[70, 78, 86].map((y) => [63, 72, 81, 90].map((x) => (
        <rect key={x + '-' + y} x={x} y={y} width="6" height="5" rx="1.6" fill={x === 72 && y === 78 ? '#4f6cf7' : '#d3d9e4'} />
      )))}
      <circle cx="101" cy="90" r="10.5" fill={`url(#${u('ok')})`} />
      <path d="M96 90.5l3.4 3.4 6.4-7" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  'long-weekend-planner': (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('cb'), '#ffffff', '#e4e9f2')}
        {lin(u('cv'), '#b79bff', '#7c3aed', 0, 0, 0, 1)}
        {lin(u('sf'), '#ffe27a', '#f2b705')}
        {lin(u('ss'), '#d99a00', '#b07c00')}
        {lin(u('gr'), '#4ade80', '#16a34a')}
      </defs>
      <ellipse cx="62" cy="106" rx="44" ry="7" fill={`url(#${u('sh')})`} />
      <g transform="rotate(-8 44 52)">
        <rect x="21" y="29" width="52" height="52" rx="10" fill="#bfc7d6" />
        <rect x="17" y="25" width="52" height="52" rx="10" fill={`url(#${u('cb')})`} />
        <path d="M17 35a10 10 0 0 1 10-10h32a10 10 0 0 1 10 10v6H17z" fill={`url(#${u('cv')})`} />
        <rect x="27" y="19" width="5" height="11" rx="2.5" fill="#39404f" />
        <rect x="54" y="19" width="5" height="11" rx="2.5" fill="#39404f" />
        {[48, 57, 66].map((y) => [23, 32, 41, 50, 59].map((x) => {
          const on = y === 57 && x >= 41;
          return <rect key={x + '-' + y} x={x} y={y} width="6.5" height="6" rx="1.8" fill={on ? `url(#${u('gr')})` : '#d3d9e4'} />;
        }))}
      </g>
      <path d="M71 56v-7a5 5 0 0 1 5-5h12a5 5 0 0 1 5 5v7" fill="none" stroke="#7a5600" strokeWidth="4" strokeLinecap="round" />
      <rect x="62" y="58" width="44" height="42" rx="9" fill={`url(#${u('ss')})`} />
      <rect x="58" y="54" width="44" height="42" rx="9" fill={`url(#${u('sf')})`} />
      <rect x="67" y="54" width="5" height="42" fill="#a77400" opacity="0.35" />
      <rect x="88" y="54" width="5" height="42" fill="#a77400" opacity="0.35" />
      <path d="M63 59h34" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="80" cy="78" r="6" fill="#fff" opacity="0.9" />
      <path d="M80 74.5l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z" fill="#f2b705" />
    </>
  ),

  'time-zone-overlap-calculator': (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {rad(u('gl'), '#9fd6ff', '#2563eb')}
        {lin(u('la'), '#6ee7a6', '#16a34a')}
        {lin(u('r1'), '#a5b4fc', '#4f46e5')}
        {lin(u('r2'), '#f9a8d4', '#db2777')}
        {lin(u('fc'), '#ffffff', '#e8ecf4')}
        <clipPath id={u('cl')}><circle cx="44" cy="46" r="24" /></clipPath>
      </defs>
      <ellipse cx="62" cy="106" rx="44" ry="7" fill={`url(#${u('sh')})`} />
      <circle cx="44" cy="46" r="24" fill={`url(#${u('gl')})`} />
      <g clipPath={`url(#${u('cl')})`} fill={`url(#${u('la')})`}>
        <path d="M24 38c4-5 11-6 14-2 2 3-1 6 2 8 3 3 1 7-3 7-4 0-5 4-9 4-3 0-5-5-6-9 0-3 0-5 2-8z" />
        <path d="M48 28c5-2 10 0 12 4 2 4-2 5-1 9 1 3 5 4 4 8-1 3-5 5-8 2-2-3-2-7-5-8-4-2-5-5-4-9 0-3 0-5 2-6z" />
      </g>
      <ellipse cx="36" cy="34" rx="8" ry="5" fill="#fff" opacity="0.35" transform="rotate(-30 36 34)" />
      <circle cx="84" cy="76" r="25" fill={`url(#${u('r1')})`} />
      <circle cx="84" cy="74" r="19" fill={`url(#${u('fc')})`} />
      <path d="M84 74V62M84 74l8 5" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
      <circle cx="84" cy="74" r="2.4" fill="#4f46e5" />
      <circle cx="34" cy="84" r="17" fill={`url(#${u('r2')})`} />
      <circle cx="34" cy="83" r="12.5" fill={`url(#${u('fc')})`} />
      <path d="M34 83v-7M34 83l-5 3" stroke="#500724" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="34" cy="83" r="1.8" fill="#db2777" />
    </>
  ),

  'packing-list-generator': (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('bf'), '#c4b5fd', '#7c3aed')}
        {lin(u('bs'), '#6d28d9', '#4c1d95')}
        {lin(u('hd'), '#94a3b8', '#475569')}
        {lin(u('tg'), '#fef3c7', '#fcd34d')}
      </defs>
      <ellipse cx="60" cy="106" rx="38" ry="7" fill={`url(#${u('sh')})`} />
      <rect x="46" y="14" width="4" height="26" rx="2" fill={`url(#${u('hd')})`} />
      <rect x="66" y="14" width="4" height="26" rx="2" fill={`url(#${u('hd')})`} />
      <rect x="43" y="10" width="30" height="7" rx="3.5" fill="#334155" />
      <rect x="40" y="37" width="50" height="62" rx="11" fill={`url(#${u('bs')})`} />
      <rect x="34" y="34" width="50" height="62" rx="11" fill={`url(#${u('bf')})`} />
      {[46, 59, 72].map((x) => <rect key={x} x={x} y="42" width="3.5" height="46" rx="1.75" fill="#5b21b6" opacity="0.35" />)}
      <path d="M41 40h28" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
      <circle cx="42" cy="99" r="5" fill="#1f2937" />
      <circle cx="78" cy="99" r="5" fill="#1f2937" />
      <circle cx="42" cy="99" r="2" fill="#9ca3af" />
      <circle cx="78" cy="99" r="2" fill="#9ca3af" />
      <circle cx="66" cy="54" r="7" fill="#fff" opacity="0.92" />
      <path d="M62.5 54.5l2.3 2.3 4.6-5" fill="none" stroke="#7c3aed" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M84 52c6 0 10 3 12 8" fill="none" stroke="#64748b" strokeWidth="2" />
      <g transform="rotate(18 100 70)">
        <rect x="91" y="60" width="18" height="24" rx="4" fill={`url(#${u('tg')})`} />
        <circle cx="100" cy="65" r="2" fill="#fff" />
        <rect x="95" y="71" width="10" height="2.4" rx="1.2" fill="#b45309" opacity="0.55" />
        <rect x="95" y="76" width="7" height="2.4" rx="1.2" fill="#b45309" opacity="0.4" />
      </g>
    </>
  ),

  'where-to-go-by-weather': (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {rad(u('sun'), '#fff3a3', '#f5b400', 0.4, 0.35)}
        {rad(u('gl'), '#9fd6ff', '#1d5fe0')}
        {lin(u('la'), '#6ee7a6', '#16a34a')}
        {lin(u('cd'), '#ffffff', '#d6e0ee', 0, 0, 0, 1)}
        <clipPath id={u('cl')}><circle cx="52" cy="62" r="32" /></clipPath>
      </defs>
      <ellipse cx="60" cy="106" rx="44" ry="7" fill={`url(#${u('sh')})`} />
      <g transform="translate(86 32)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x="-2.5" y="-25" width="5" height="9" rx="2.5" fill="#fbbf24" transform={`rotate(${a})`} />)}
        <circle r="14" fill={`url(#${u('sun')})`} />
      </g>
      <circle cx="52" cy="62" r="32" fill={`url(#${u('gl')})`} />
      <g clipPath={`url(#${u('cl')})`} fill={`url(#${u('la')})`}>
        <path d="M24 50c5-7 15-8 19-3 3 4-1 8 3 11 4 4 1 9-4 9-5 0-7 6-12 6-4 0-7-7-8-12 0-4 0-7 2-11z" />
        <path d="M56 37c7-3 14 0 17 5 3 6-3 7-2 12 1 4 7 6 6 11-1 4-7 7-11 3-3-4-3-10-7-11-5-3-7-7-6-12 0-4 1-7 3-8z" />
        <path d="M44 84c4-2 9-1 11 2 2 3-1 6-5 6-3 0-6-1-7-4 0-2 0-3 1-4z" />
      </g>
      <ellipse cx="40" cy="44" rx="11" ry="6" fill="#fff" opacity="0.32" transform="rotate(-32 40 44)" />
      <path d="M66 98h36a11 11 0 0 0 1-22 15 15 0 0 0-28-5 10 10 0 0 0-9 27z" fill="#9fb1c9" transform="translate(3 3)" />
      <path d="M66 98h36a11 11 0 0 0 1-22 15 15 0 0 0-28-5 10 10 0 0 0-9 27z" fill={`url(#${u('cd')})`} />
      <path d="M78 74a11 11 0 0 1 12-3" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),

  'road-trip-fuel-cost-calculator': (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('pf'), '#6ee7b7', '#059669')}
        {lin(u('ps'), '#047857', '#065f46')}
        {lin(u('car'), '#ff8aa0', '#e11d48')}
        {lin(u('cs'), '#be123c', '#9f1239')}
        {lin(u('gl'), '#e0f2fe', '#93c5fd', 0, 0, 0, 1)}
        {lin(u('dr'), '#fde68a', '#f59e0b', 0, 0, 0, 1)}
      </defs>
      <ellipse cx="62" cy="106" rx="46" ry="7" fill={`url(#${u('sh')})`} />
      <rect x="23" y="26" width="30" height="64" rx="7" fill={`url(#${u('ps')})`} />
      <rect x="19" y="22" width="30" height="64" rx="7" fill={`url(#${u('pf')})`} />
      <rect x="24" y="29" width="20" height="14" rx="3.5" fill="#ecfdf5" />
      <rect x="27" y="33" width="10" height="2.5" rx="1.2" fill="#059669" />
      <rect x="27" y="37.5" width="14" height="2.5" rx="1.2" fill="#059669" opacity="0.5" />
      <path d="M24 26h18" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="16" y="84" width="36" height="8" rx="3" fill="#334155" />
      <path d="M49 40h6a4 4 0 0 1 4 4v14" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M57 32c0-3 2-5 5-5 3 0 5 2 5 5v3h-10z" fill={`url(#${u('dr')})`} />
      <path d="M62 23c2 3 4 5 4 8a4 4 0 0 1-8 0c0-3 2-5 4-8z" fill={`url(#${u('dr')})`} />
      <path d="M44 92v-9c0-4 3-7 7-8l9-2 9-11c2-2 4-3 7-3h17c3 0 6 1 8 4l7 10c4 1 7 4 7 8v11z" fill={`url(#${u('cs')})`} transform="translate(0 3)" />
      <path d="M44 92v-9c0-4 3-7 7-8l9-2 9-11c2-2 4-3 7-3h17c3 0 6 1 8 4l7 10c4 1 7 4 7 8v11z" fill={`url(#${u('car')})`} />
      <path d="M64 73l8-9c1-1 2-2 4-2h7v11zM87 62h6c2 0 4 1 5 2l6 9H87z" fill={`url(#${u('gl')})`} />
      <path d="M52 78h12" stroke="#fff" strokeOpacity="0.6" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="108" y="80" width="5" height="4" rx="1.5" fill="#fde68a" />
      <circle cx="62" cy="94" r="9" fill="#1f2937" />
      <circle cx="99" cy="94" r="9" fill="#1f2937" />
      <circle cx="62" cy="94" r="3.8" fill="#cbd5e1" />
      <circle cx="99" cy="94" r="3.8" fill="#cbd5e1" />
    </>
  ),

  'trip-expense-splitter': (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('rc'), '#ffffff', '#e8edf5', 0, 0, 0, 1)}
        {lin(u('wf'), '#5eead4', '#0d9488')}
        {lin(u('ws'), '#0f766e', '#115e59')}
        {lin(u('cn'), '#fde68a', '#eab308')}
        {lin(u('ce'), '#ca8a04', '#a16207')}
      </defs>
      <ellipse cx="62" cy="106" rx="44" ry="7" fill={`url(#${u('sh')})`} />
      <g transform="rotate(-10 48 44)">
        <path d="M30 14h36v58l-4.5-4-4.5 4-4.5-4-4.5 4-4.5-4-4.5 4-4.5-4-4.5 4z" fill="#c3cad8" transform="translate(3 3)" />
        <path d="M30 14h36v58l-4.5-4-4.5 4-4.5-4-4.5 4-4.5-4-4.5 4-4.5-4-4.5 4z" fill={`url(#${u('rc')})`} />
        {[24, 32, 40, 48].map((y, i) => <rect key={y} x="36" y={y} width={i === 3 ? 14 : 24} height="3" rx="1.5" fill={i === 3 ? '#0d9488' : '#cbd5e1'} />)}
      </g>
      <rect x="27" y="56" width="62" height="42" rx="10" fill={`url(#${u('ws')})`} />
      <rect x="23" y="52" width="62" height="42" rx="10" fill={`url(#${u('wf')})`} />
      <path d="M57 64h28v16H57a8 8 0 0 1 0-16z" fill="#0f766e" />
      <circle cx="60" cy="72" r="3.5" fill="#ccfbf1" />
      <path d="M29 57h40" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`translate(0 ${-k * 7})`}>
          <ellipse cx="96" cy="96" rx="13" ry="5" fill={`url(#${u('ce')})`} />
          <rect x="83" y="91" width="26" height="5" fill={`url(#${u('ce')})`} />
          <ellipse cx="96" cy="91" rx="13" ry="5" fill={`url(#${u('cn')})`} />
        </g>
      ))}
      <ellipse cx="96" cy="77" rx="7" ry="2.2" fill="none" stroke="#a16207" strokeWidth="1.4" opacity="0.6" />
    </>
  ),

  'rent-split-calculator': (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('fw'), '#ffffff', '#e5eaf3')}
        {lin(u('sw'), '#cdd5e3', '#aeb9cc')}
        {lin(u('rf'), '#7cb3ff', '#2563eb')}
        {lin(u('rs'), '#1d4ed8', '#1e3a8a')}
        {lin(u('dr'), '#fbbf24', '#d97706', 0, 0, 0, 1)}
        {lin(u('wn'), '#e0f2fe', '#7dd3fc', 0, 0, 0, 1)}
      </defs>
      <ellipse cx="62" cy="106" rx="46" ry="7" fill={`url(#${u('sh')})`} />
      <path d="M70 58l32-10v40l-32 12z" fill={`url(#${u('sw')})`} />
      <path d="M22 58l24-24 24 24v42H22z" fill={`url(#${u('fw')})`} />
      <path d="M46 30l34-10 26 26-34 12z" fill={`url(#${u('rs')})`} />
      <path d="M46 30l34-10 26 26-34 12z" fill={`url(#${u('rf')})`} opacity="0.75" />
      <path d="M16 60l30-31 28 30" fill="none" stroke={`url(#${u('rf')})`} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M78 64l7-2v10l-7 2zM91 60l6-2v10l-6 2z" fill={`url(#${u('wn')})`} />
      <rect x="38" y="76" width="14" height="24" rx="3" fill={`url(#${u('dr')})`} />
      <circle cx="48.5" cy="89" r="1.6" fill="#7c2d12" />
      <rect x="27" y="62" width="10" height="10" rx="2.5" fill={`url(#${u('wn')})`} />
      <rect x="55" y="62" width="10" height="10" rx="2.5" fill={`url(#${u('wn')})`} />
    </>
  ),

  'commute-cost-calculator': (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('bf'), '#67e8f9', '#0891b2')}
        {lin(u('bs'), '#0e7490', '#155e75')}
        {lin(u('gl'), '#f0f9ff', '#a5d8f3', 0, 0, 0, 1)}
        {lin(u('lt'), '#fef9c3', '#facc15')}
      </defs>
      <ellipse cx="60" cy="106" rx="40" ry="7" fill={`url(#${u('sh')})`} />
      <path d="M48 20l10 8 10-8" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="40" y="16" width="36" height="4" rx="2" fill="#475569" />
      <rect x="35" y="31" width="56" height="66" rx="15" fill={`url(#${u('bs')})`} />
      <rect x="30" y="28" width="56" height="66" rx="15" fill={`url(#${u('bf')})`} />
      <rect x="37" y="37" width="42" height="26" rx="7" fill={`url(#${u('gl')})`} />
      <path d="M41 41l12 0" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="52" y="30" width="12" height="4" rx="2" fill="#ecfeff" opacity="0.9" />
      <circle cx="42" cy="77" r="5" fill={`url(#${u('lt')})`} />
      <circle cx="74" cy="77" r="5" fill={`url(#${u('lt')})`} />
      <rect x="50" y="74" width="16" height="6" rx="3" fill="#155e75" opacity="0.6" />
      <rect x="34" y="86" width="48" height="5" rx="2.5" fill="#164e63" opacity="0.35" />
      <path d="M40 96l-6 8M76 96l6 8" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 104h76" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
    </>
  ),

  'moving-checklist-generator': (u) => {
    const a = iso(58, 102, 34, 30, 28);
    const b = iso(60, 72, 24, 22, 20);
    return (
      <>
        <defs>
          {shadow(u('sh'))}
          {lin(u('tp'), '#f8deaa', '#efc57e')}
          {lin(u('lf'), '#e6b46e', '#d39a4f')}
          {lin(u('rt'), '#c58a43', '#a86f2c')}
        </defs>
        <ellipse cx="60" cy="104" rx="44" ry="7" fill={`url(#${u('sh')})`} />
        <polygon points={a.left} fill={`url(#${u('lf')})`} />
        <polygon points={a.right} fill={`url(#${u('rt')})`} />
        <polygon points={a.top} fill={`url(#${u('tp')})`} />
        <path d="M45 66.5l29.4-17" stroke="#fff3d6" strokeWidth="5" />
        <path d="M45 66.5V94.5" stroke="#f3dcae" strokeWidth="5" />
        <polygon points={b.left} fill={`url(#${u('lf')})`} />
        <polygon points={b.right} fill={`url(#${u('rt')})`} />
        <polygon points={b.top} fill={`url(#${u('tp')})`} />
        <path d="M50.5 46.5l20.8-12" stroke="#fff3d6" strokeWidth="4.5" />
        <path d="M50.5 46.5V66.5" stroke="#f3dcae" strokeWidth="4.5" />
        <path d="M68 94l14-8" stroke="#7c4a14" strokeWidth="2.4" strokeLinecap="round" opacity="0.4" />
        <path d="M36 84l6 3.5M36 90l6 3.5" stroke="#7c4a14" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />
      </>
    );
  },

  // LIVDAR app sections.
  walkingTour: (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('ph'), '#3b4256', '#0f172a')}
        {lin(u('sc'), '#7dd3fc', '#6366f1')}
        {lin(u('pn'), '#ff7a8f', '#e11d48')}
      </defs>
      <ellipse cx="60" cy="106" rx="34" ry="6" fill={`url(#${u('sh')})`} />
      <rect x="36" y="14" width="46" height="88" rx="11" fill={`url(#${u('ph')})`} />
      <rect x="40" y="20" width="38" height="76" rx="8" fill={`url(#${u('sc')})`} />
      <path d="M40 76c10-6 18-2 26-6 5-3 9-2 12 0v18a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8z" fill="#22c55e" opacity="0.85" />
      <circle cx="59" cy="52" r="11" fill="#fff" opacity="0.95" />
      <path d="M56 46.5v11l9-5.5z" fill="#4f46e5" />
      <path d="M90 40c-7 0-12 5-12 11 0 8 12 19 12 19s12-11 12-19c0-6-5-11-12-11z" fill={`url(#${u('pn')})`} />
      <circle cx="90" cy="51" r="4.2" fill="#fff" />
    </>
  ),
  discover: (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('a'), '#a5b4fc', '#4f46e5')}
        {lin(u('b'), '#7dd3fc', '#0284c7')}
        {lin(u('c'), '#c4b5fd', '#7c3aed')}
      </defs>
      <ellipse cx="60" cy="104" rx="44" ry="6" fill={`url(#${u('sh')})`} />
      <rect x="22" y="44" width="26" height="56" rx="5" fill={`url(#${u('b')})`} />
      <rect x="44" y="18" width="30" height="82" rx="5" fill={`url(#${u('a')})`} />
      <rect x="70" y="52" width="28" height="48" rx="5" fill={`url(#${u('c')})`} />
      {[26, 38, 50, 62, 74].map((y) => [50, 62].map((x) => <rect key={x + '-' + y} x={x} y={y} width="6" height="7" rx="1.5" fill="#eef2ff" opacity="0.85" />))}
      {[52, 64, 76].map((y) => <rect key={y} x="28" y={y} width="14" height="5" rx="1.5" fill="#e0f2fe" opacity="0.85" />)}
      {[60, 72, 84].map((y) => <rect key={y} x="76" y={y} width="16" height="5" rx="1.5" fill="#ede9fe" opacity="0.85" />)}
    </>
  ),
  neighbourhoods: (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('m1'), '#bbf7d0', '#4ade80')}
        {lin(u('m2'), '#dcfce7', '#86efac')}
        {lin(u('pn'), '#ff7a8f', '#e11d48')}
      </defs>
      <ellipse cx="60" cy="104" rx="46" ry="6" fill={`url(#${u('sh')})`} />
      <path d="M16 40l28-10 32 10 28-10v62l-28 10-32-10-28 10z" fill={`url(#${u('m2')})`} />
      <path d="M44 30v62l32 10V40z" fill={`url(#${u('m1')})`} />
      <path d="M22 70c12-8 22 4 34-4s24 6 42-6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      <path d="M60 22c-8 0-14 6-14 13 0 9 14 22 14 22s14-13 14-22c0-7-6-13-14-13z" fill={`url(#${u('pn')})`} />
      <circle cx="60" cy="35" r="5" fill="#fff" />
    </>
  ),
  move: (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('bf'), '#93c5fd', '#2563eb')}
        {lin(u('gl'), '#f0f9ff', '#bfdbfe', 0, 0, 0, 1)}
      </defs>
      <ellipse cx="60" cy="104" rx="40" ry="6" fill={`url(#${u('sh')})`} />
      <rect x="30" y="20" width="60" height="76" rx="14" fill={`url(#${u('bf')})`} />
      <rect x="37" y="30" width="46" height="30" rx="6" fill={`url(#${u('gl')})`} />
      <rect x="44" y="23" width="32" height="4" rx="2" fill="#dbeafe" />
      <circle cx="42" cy="76" r="5" fill="#fef08a" />
      <circle cx="78" cy="76" r="5" fill="#fef08a" />
      <rect x="36" y="94" width="10" height="9" rx="3" fill="#1f2937" />
      <rect x="74" y="94" width="10" height="9" rx="3" fill="#1f2937" />
    </>
  ),
  jobs: (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('bf'), '#a78bfa', '#6d28d9')}
        {lin(u('bs'), '#5b21b6', '#4c1d95')}
      </defs>
      <ellipse cx="60" cy="104" rx="44" ry="6" fill={`url(#${u('sh')})`} />
      <path d="M46 40v-8a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v8" fill="none" stroke="#4c1d95" strokeWidth="5" />
      <rect x="22" y="42" width="80" height="56" rx="11" fill={`url(#${u('bs')})`} />
      <rect x="18" y="38" width="80" height="56" rx="11" fill={`url(#${u('bf')})`} />
      <rect x="18" y="58" width="80" height="6" fill="#4c1d95" opacity="0.35" />
      <rect x="52" y="54" width="12" height="14" rx="3" fill="#fde68a" />
      <path d="M26 44h40" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  places: (u) => (
    <>
      <defs>
        {shadow(u('sh'))}
        {lin(u('cp'), '#ffffff', '#e2e8f0')}
        {lin(u('cf'), '#a16207', '#713f12')}
        {lin(u('sl'), '#fda4af', '#e11d48')}
      </defs>
      <ellipse cx="58" cy="104" rx="40" ry="6" fill={`url(#${u('sh')})`} />
      <path d="M44 24c0 6 6 6 6 12M58 22c0 6 6 6 6 12" fill="none" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
      <path d="M84 58h5a10 10 0 0 1 0 20h-6" fill="none" stroke="#e2e8f0" strokeWidth="6" />
      <path d="M28 44h58l-5 46a10 10 0 0 1-10 9H43a10 10 0 0 1-10-9z" fill={`url(#${u('cp')})`} />
      <ellipse cx="57" cy="45" rx="29" ry="6" fill={`url(#${u('cf')})`} />
      <rect x="34" y="62" width="46" height="10" fill={`url(#${u('sl')})`} opacity="0.9" />
    </>
  ),
};

// Category marks for the hub headings: the tool art at a small size reads
// poorly, so each group gets the illustration of one of its tools.
export const CATEGORY_ART = { travel: 'where-to-go-by-weather', relocation: 'rent-split-calculator', work: 'time-zone-overlap-calculator' };

export default function Illustration({ name, size = 72, uid, className }) {
  const draw = ART[name];
  if (!draw) return null;
  const prefix = 'il-' + (uid || name).replace(/[^a-z0-9]/gi, '');
  const u = (k) => prefix + '-' + k;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      {draw(u)}
    </svg>
  );
}

export const ILLUSTRATIONS = Object.keys(ART);
