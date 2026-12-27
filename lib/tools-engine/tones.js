// Tones (output.tones): a sound the result can play when the reader asks,
// for a code sent as tones and silences, such as Morse code at its speed.
//
// The engine puts the sound in its result values as plain data:
//   { unitMs: 60, seq: [1, -1, 3, -3, ...] }
// seq counts in units of unitMs milliseconds: a positive number is a tone that
// many units long, a negative one a silence. toneSchedule turns it into start
// and end times in seconds. The page (EngineTool.jsx, TonePlayer) plays it with
// the Web Audio API, a sine oscillator at TONE_HZ and nothing loaded, only when
// the reader presses its button, never by itself, and stops it on the same
// button, on a new result or when the page goes away.
//
// In the tool definition:
//   output.tones: { path: 'tones', label: 'Play the code', stop: 'Stop' }
// label and stop are the button's words while silent and while playing;
// localized pages translate them through the pack key `tones` ({ label, stop }).

export const TONE_HZ = 600;
// Each tone fades in and out over this long (s), so that it does not click.
export const TONE_RAMP = 0.004;
// The button says Stop at once; the sound is set up this long after the press (ms).
// Opening the audio device can hold the page on a cold or busy phone, and the
// press should paint first (INP). A timer under one second keeps the press as the
// reader's gesture for the autoplay rules of Safari and Firefox; Chrome counts any
// earlier press on the page.
export const TONE_DELAY_MS = 50;

// [[start, end], ...] in seconds from the first tone, and the total length.
export function toneSchedule(data) {
  const unit = Number(data?.unitMs) / 1000;
  const seq = Array.isArray(data?.seq) ? data.seq : [];
  const tones = [];
  if (!(unit > 0)) return { tones, total: 0 };
  let t = 0;
  for (const n of seq) {
    if (!Number.isFinite(n) || n === 0) continue;
    const d = Math.abs(n) * unit;
    if (n > 0) tones.push([t, t + d]);
    t += d;
  }
  return { tones, total: t };
}
