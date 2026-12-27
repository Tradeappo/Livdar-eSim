// The arithmetic behind the tools' own controls (components/toolkit/engine/
// widgets.jsx), kept apart so tests can run it without a browser.

// ---- Chmod: read, write and execute for owner, group and others ------------
// The permissions as [special, owner, group, others] digits, read from the
// field the reader is using (the same rules as qfChmod), or null.
const SPECIAL_X = ['s', 's', 't'];
export function chmodBits(state) {
  if (state.from === 'symbolic') {
    let t = String(state.symbolic || '').trim();
    if (t.length === 10 && /^[-dlbcps]/.test(t)) t = t.slice(1);
    if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(t)) return null;
    const d = [0, 0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const [r, w, x] = t.slice(i * 3, i * 3 + 3);
      d[i + 1] = (r === 'r' ? 4 : 0) + (w === 'w' ? 2 : 0) + (/[xst]/.test(x) ? 1 : 0);
      if (/[sStT]/.test(x)) d[0] += [4, 2, 1][i];
    }
    return d;
  }
  const t = String(state.octal || '').trim();
  return /^[0-7]{3,4}$/.test(t) ? t.padStart(4, '0').split('').map(Number) : null;
}

// The same permissions written back in the reader's form: 644 or 4755, or the
// nine letters with s, S, t or T for the special bits.
export function chmodFields(d, from) {
  if (from === 'symbolic') {
    return {
      symbolic: [1, 2, 3].map((i) => {
        const has = (d[0] & [4, 2, 1][i - 1]) !== 0; const sp = SPECIAL_X[i - 1];
        const x = d[i] & 1 ? (has ? sp : 'x') : has ? sp.toUpperCase() : '-';
        return `${d[i] & 4 ? 'r' : '-'}${d[i] & 2 ? 'w' : '-'}${x}`;
      }).join(''),
    };
  }
  return { octal: `${d[0] ? d[0] : ''}${d[1]}${d[2]}${d[3]}` };
}

// One bit of the grid turned on or off: digit i (0 special, 1 owner, 2 group,
// 3 others), bit 4, 2 or 1; the fields to write.
export function chmodToggle(state, i, bit, on) {
  const d = chmodBits(state) || [0, 0, 0, 0];
  d[i] = on ? d[i] | bit : d[i] & ~bit;
  return chmodFields(d, state.from === 'symbolic' ? 'symbolic' : 'octal');
}

// ---- Tap tempo ---------------------------------------------------------------
// Tap times in milliseconds; a pause of more than 2 seconds starts a new
// series, and the last 32 taps are kept so a change of tempo shows soon.
export const TAP_RESET_MS = 2000;
export function tapAdd(taps, now) {
  const last = taps[taps.length - 1];
  return last !== undefined && now - last > 0 && now - last <= TAP_RESET_MS ? [...taps, now].slice(-32) : [now];
}

// The tempo of a series: (taps - 1) beats over the time from the first tap to
// the last, BPM = beats x 60 / seconds; and the fields to write: the beats and
// seconds when the tool counts beats, the tempo when it gives note lengths.
export function tapFields(taps, mode) {
  if (taps.length < 2) return null;
  const seconds = (taps[taps.length - 1] - taps[0]) / 1000;
  if (!(Math.round(seconds * 1000) > 0)) return null;
  const beats = taps.length - 1;
  const bpm = (beats * 60) / seconds;
  if (mode === 'delay') return bpm >= 1 && bpm <= 2000 ? { bpm, fields: { bpm: String(Math.round(bpm * 10) / 10) } } : null;
  return { bpm, fields: { beats: String(beats), seconds: String(Math.round(seconds * 1000) / 1000) } };
}

// ---- Typical appliance -------------------------------------------------------
// A list row for a preset ({ value, running, starting }) under its name in the
// page's language; numbers as the form holds them (text), one of it.
export function presetRow(preset, name) {
  return { name, running: String(preset.running), starting: String(preset.starting), qty: '1' };
}
