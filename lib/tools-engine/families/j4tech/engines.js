// Family j4tech: engine functions (owned by its builder).
//
// Computing, media, text and audio tools: RAID capacity, uptime and
// downtime, video file size, streaming bitrate, time lapse planning, reverse
// and upside down text, text case conversion, reading, speaking and typing
// speed, sealed speaker boxes, bass reflex port length, room reverberation
// time and streaming royalties. Pure functions; every input is checked here.
// Every rate, payout and material value is the reader's input; constants are
// SI definitions or cited standards.

import { EngineInputError } from '../../core.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pick = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const qty = (n, u) => (u ? { n: Object.is(n, -0) ? 0 : n, u } : { n: Object.is(n, -0) ? 0 : n });
const ceil = (x) => Math.ceil(x - 1e-9);
const textIn = (v, field, max) => {
  if (typeof v !== 'string' || !v.trim()) throw err('required', field);
  if (v.length > max) throw err('too_long', field);
  return v;
};

// Speed of sound in dry air at 20 °C, c = √(γRT/M) with γ = 1.4,
// R = 8.314462618 J/(mol K), M = 28.9644 g/mol (US Standard Atmosphere 1976).
export const J4T_C = Math.sqrt((1.4 * 8.314462618 * 293.15) / 0.0289644);
// 1 TiB = 2^40 bytes (IEC binary prefixes, NIST); 1 TB = 10^12 bytes.
export const J4T_TB_TIB = 1e12 / 2 ** 40;
export const J4T_IN_CM = 2.54;
export const J4T_FT_M = 0.3048;

// ---- 1. RAID capacity ------------------------------------------------------------------

export const J4T_RAID_MIN = { 0: 2, 1: 2, 5: 3, 6: 4, 10: 4 };

export function tcRaid({ level = '5', drives, size }) {
  pick(level, ['0', '1', '5', '6', '10'], 'level');
  need(drives, 'drives', { min: 2, max: 128, int: true });
  need(size, 'size', { min: 0.1, max: 1000 });
  if (drives < J4T_RAID_MIN[level]) throw err('below_min', 'drives');
  let data, tolerance, best, spare = 0;
  if (level === '0') { data = drives; tolerance = 0; best = 0; }
  else if (level === '1') { data = 1; tolerance = drives - 1; best = drives - 1; }
  else if (level === '5') { data = drives - 1; tolerance = 1; best = 1; }
  else if (level === '6') { data = drives - 2; tolerance = 2; best = 2; }
  else { spare = drives % 2; const pairs = (drives - spare) / 2; data = pairs; tolerance = 1; best = pairs; }
  const usable = data * size;
  const raw = drives * size;
  return {
    values: {
      usable: qty(usable, 'TB'), usableTiB: qty(usable * J4T_TB_TIB, 'TiB'), raw: qty(raw, 'TB'),
      efficiency: qty((usable / raw) * 100, '%'), overhead: qty(raw - usable - spare * size, 'TB'),
      tolerance, best, spare, dataDrives: data,
    },
    assumptions: [
      'All drives are the same size; with mixed sizes most arrays use the smallest one for every drive.',
      'TB is 10^12 bytes as on drive labels; operating systems often show TiB (2^40 bytes) and file system overhead takes a little more.',
    ],
  };
}

// ---- 2. Uptime and downtime -----------------------------------------------------------

const DAY = 86400;
export const J4T_PERIOD = { day: DAY, week: 7 * DAY, month: (365 * DAY) / 12, year: 365 * DAY };
const dur = (sec) => (sec < 120 ? qty(sec, 's') : sec < 7200 ? qty(sec / 60, 'min') : sec < 2 * DAY ? qty(sec / 3600, 'h') : qty(sec / DAY, 'd'));

export function tcUptime({ mode = 'availability', availability, downtime, dUnit = 'min', period = 'month' }) {
  pick(mode, ['availability', 'downtime'], 'mode');
  let a;
  if (mode === 'availability') {
    a = need(availability, 'availability', { min: 0, max: 100 }) / 100;
  } else {
    need(downtime, 'downtime', { min: 0, max: 1e6 });
    pick(dUnit, ['s', 'min', 'h'], 'dUnit');
    pick(period, ['day', 'week', 'month', 'year'], 'period');
    const sec = downtime * { s: 1, min: 60, h: 3600 }[dUnit];
    if (sec > J4T_PERIOD[period]) throw err('above_max', 'downtime');
    a = 1 - sec / J4T_PERIOD[period];
  }
  const down = (p) => dur((1 - a) * J4T_PERIOD[p]);
  return {
    values: {
      perYear: down('year'), perMonth: down('month'), perWeek: down('week'), perDay: down('day'),
      availability: qty(a * 100, '%'), nines: a < 1 ? qty(-Math.log10(1 - a)) : null,
      uptimeYear: dur(a * J4T_PERIOD.year),
    },
    assumptions: ['A year of 365 days and a month of one twelfth of it (30.42 days); a service level agreement may define its own measuring period.'],
  };
}

// ---- 3. Video file size ------------------------------------------------------------------

export function tcVideoSize({ mode = 'size', video, audio, minutes, size, sizeUnit = 'GB' }) {
  pick(mode, ['size', 'bitrate', 'duration'], 'mode');
  pick(sizeUnit, ['MB', 'GB'], 'sizeUnit');
  need(audio, 'audio', { min: 0, max: 1536 });
  const unitBytes = sizeUnit === 'GB' ? 1e9 : 1e6;
  let vMbps = mode !== 'bitrate' ? need(video, 'video', { min: 0.01, max: 1000 }) : null;
  let sec = mode !== 'duration' ? need(minutes, 'minutes', { min: 0.01, max: 100000 }) * 60 : null;
  let bytes = mode !== 'size' ? need(size, 'size', { min: 0.001, max: 1e6 }) * unitBytes : null;
  if (mode === 'size') bytes = ((vMbps * 1e6 + audio * 1e3) * sec) / 8;
  if (mode === 'bitrate') {
    const total = (bytes * 8) / sec;
    vMbps = (total - audio * 1e3) / 1e6;
    if (vMbps <= 0) throw err('above_max', 'audio');
  }
  if (mode === 'duration') sec = (bytes * 8) / (vMbps * 1e6 + audio * 1e3);
  const totalMbps = vMbps + audio / 1000;
  const gb = bytes / 1e9;
  const result = mode === 'size' ? (gb >= 1 ? qty(gb, 'GB') : qty(bytes / 1e6, 'MB')) : mode === 'bitrate' ? qty(vMbps, 'Mbps') : qty(sec / 60, 'min');
  return {
    values: {
      result, size: gb >= 1 ? qty(gb, 'GB') : qty(bytes / 1e6, 'MB'), sizeBinary: gb >= 1 ? qty(bytes / 2 ** 30, 'GiB') : qty(bytes / 2 ** 20, 'MiB'),
      videoBitrate: qty(vMbps, 'Mbps'), totalBitrate: qty(totalMbps, 'Mbps'), duration: qty(sec / 60, 'min'),
      perMinute: qty((totalMbps * 1e6 * 60) / 8 / 1e6, 'MB'), perHour: qty((totalMbps * 1e6 * 3600) / 8 / 1e9, 'GB'),
    },
    assumptions: ['Size = bitrate x duration / 8, with 1 MB = 10^6 bytes; the container adds about 1% that is not counted, and variable bitrate files vary around the average.'],
  };
}

// ---- 4. Streaming bitrate ------------------------------------------------------------------

export const J4T_FORMATS = { '720p30': [1280, 720, 30], '720p60': [1280, 720, 60], '1080p30': [1920, 1080, 30], '1080p60': [1920, 1080, 60], '1440p60': [2560, 1440, 60], '2160p30': [3840, 2160, 30], '2160p60': [3840, 2160, 60] };

// YouTube Help, "Choose live encoder settings, bitrates, and resolutions", read
// 27 December 2026: the minimum and recommended video bitrate in Mbps for each
// ingestion resolution and frame rate, as [AV1 or H.265 minimum, recommended,
// H.264 minimum, recommended] (sources.js youtubeLiveEncoder).
export const J4T_YOUTUBE_LIVE = {
  '720p30': [2, 6, 3, 8], '720p60': [2, 6, 3, 8], '1080p30': [4, 10, 5, 14], '1080p60': [4, 12, 6, 17],
  '1440p60': [6, 24, 8, 34], '2160p30': [8, 30, 11, 42], '2160p60': [10, 35, 14, 50],
};

// Twitch Help, "Broadcasting Guidelines", read 27 December 2026: the recommended
// video bitrate in kbps for 720p and 1080p at 30 and 60 fps, the same for x264 and
// NVENC, at a constant bitrate (CBR) with a keyframe every 2 seconds; the page
// gives no figure above 1080p. Audio: AAC, 96 kbps recommended for the widest
// compatibility, 160 kbps at most (sources.js twitchBroadcasting).
export const J4T_TWITCH = { '720p30': 3000, '720p60': 4500, '1080p30': 4500, '1080p60': 6000 };
export const J4T_TWITCH_AUDIO_MAX = 160;

export function tcStreamBitrate({ upload, share, audio, format = '1080p60', platform = 'none', codec = 'h264' }) {
  need(upload, 'upload', { min: 0.5, max: 10000 });
  need(share, 'share', { min: 10, max: 100 });
  need(audio, 'audio', { min: 32, max: 512 });
  pick(format, Object.keys(J4T_FORMATS), 'format');
  pick(platform, ['none', 'youtube', 'twitch'], 'platform');
  pick(codec, ['h264', 'av1hevc'], 'codec');
  const total = upload * 1000 * (share / 100);
  const video = total - audio;
  if (video <= 0) throw err('below_min', 'upload');
  const [w, h, fps] = J4T_FORMATS[format];
  // The platform's range for this format and codec, compared with the video bitrate.
  let platformMin = null, platformRec = null, platformFit = null;
  if (platform === 'youtube') {
    const [aMin, aRec, hMin, hRec] = J4T_YOUTUBE_LIVE[format];
    const [lo, hi] = codec === 'h264' ? [hMin * 1000, hRec * 1000] : [aMin * 1000, aRec * 1000];
    platformMin = qty(lo, 'kbps'); platformRec = qty(hi, 'kbps');
    platformFit = video < lo ? 'below' : video < hi ? 'within' : 'above';
  }
  // Twitch gives one recommended bitrate per format up to 1080p, and an audio maximum.
  let twitchRec = null, twitchFit = null, twitchAudio = null;
  if (platform === 'twitch') {
    const rec = J4T_TWITCH[format];
    if (rec) twitchRec = qty(rec, 'kbps');
    twitchFit = !rec ? 'twitchNone' : Math.abs(video - rec) < 0.5 ? 'twitchAt' : video < rec ? 'twitchUnder' : 'twitchOver';
    if (audio > J4T_TWITCH_AUDIO_MAX) twitchAudio = 'twitchAudioOver';
  }
  return {
    values: {
      video: qty(video, 'kbps'), total: qty(total, 'kbps'), spare: qty(upload * 1000 - total, 'kbps'),
      bpp: qty((video * 1000) / (w * h * fps)), pixelsPerSecond: qty((w * h * fps) / 1e6, 'Mpx/s'),
      perHour: qty((total * 1000 * 3600) / 8 / 1e9, 'GB'), width: w, height: h, fps,
      platformMin, platformRec, platformFit, twitchRec, twitchFit, twitchAudio,
    },
    assumptions: [
      'Bits per pixel = video bitrate / (width x height x frames per second); the encoder and the content decide how many bits per pixel look clean.',
      ...(platform === 'youtube' ? ['YouTube ranges as its help page gave them on 27 December 2026, for a constant bitrate (CBR) encoder; it also asks for 128 kbps audio in stereo and a keyframe every 2 seconds.'] : []),
      ...(platform === 'twitch' ? ['Twitch figures as its broadcasting guidelines gave them on 27 December 2026, for a constant bitrate (CBR) encoder with a keyframe every 2 seconds; they recommend AAC audio at 96 kbps for the widest compatibility and allow 160 kbps at most.'] : []),
    ],
  };
}

// ---- 5. Time lapse ---------------------------------------------------------------------------

export function tcTimeLapse({ mode = 'interval', event, clip, interval, fps = '30', frameMb }) {
  pick(mode, ['interval', 'clip', 'event'], 'mode');
  pick(fps, ['24', '25', '30', '60'], 'fps');
  need(frameMb, 'frameMb', { min: 0, max: 500 });
  const r = Number(fps);
  let ev = mode !== 'event' ? need(event, 'event', { min: 0.01, max: 10000 }) * 3600 : null;
  let cl = mode !== 'clip' ? need(clip, 'clip', { min: 1, max: 36000 }) : null;
  let iv = mode !== 'interval' ? need(interval, 'interval', { min: 0.1, max: 86400 }) : null;
  let frames;
  if (mode === 'interval') { frames = ceil(cl * r); iv = ev / frames; }
  else if (mode === 'clip') { frames = Math.max(1, Math.floor(ev / iv + 1e-9)); cl = frames / r; }
  else { frames = ceil(cl * r); ev = frames * iv; }
  const result = mode === 'interval' ? qty(iv, 's') : mode === 'clip' ? qty(cl, 's') : qty(ev / 3600, 'h');
  return {
    values: {
      result, frames, interval: qty(iv, 's'), clip: qty(cl, 's'), event: qty(ev / 3600, 'h'),
      speed: qty(iv * r, 'x'), storage: qty((frames * frameMb) / 1000, 'GB'),
    },
    assumptions: ['One photo per interval, played back at the frame rate you choose; the speed up is the interval times the frame rate.'],
  };
}

// ---- 6. Reverse and upside down text -------------------------------------------------------

const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null;
const graphemes = (s) => (seg ? [...seg.segment(s)].map((x) => x.segment) : [...s]);
const FLIP = {
  a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z',
  A: '∀', C: 'Ɔ', E: 'Ǝ', F: 'Ⅎ', G: '⅁', H: 'H', I: 'I', J: 'ſ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'Ԁ', S: 'S', T: '⊥', U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z',
  1: 'Ɩ', 2: 'ᄅ', 3: 'Ɛ', 4: 'ㄣ', 5: 'ϛ', 6: '9', 7: 'ㄥ', 8: '8', 9: '6', 0: '0',
  '.': '˙', ',': '\'', '\'': ',', '"': '„', '?': '¿', '!': '¡', '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', _: '‾', '&': '⅋', ';': '؛',
};
const flipChar = (ch) => FLIP[ch] ?? FLIP[ch.toLowerCase()] ?? ch;
const wordCount = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);

export function tcReverseText({ mode = 'chars', text }) {
  pick(mode, ['chars', 'words', 'eachWord', 'upside'], 'mode');
  textIn(text, 'text', 2000);
  let result;
  if (mode === 'chars') result = graphemes(text).reverse().join('');
  else if (mode === 'words') result = text.trim().split(/\s+/).reverse().join(' ');
  else if (mode === 'eachWord') result = text.split(/(\s+)/).map((w) => (/^\s+$/.test(w) ? w : graphemes(w).reverse().join(''))).join('');
  else result = graphemes(text).reverse().map(flipChar).join('');
  const plain = text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  return {
    values: {
      result, characters: graphemes(text).length, words: wordCount(text),
      palindrome: plain.length > 1 ? (plain === [...plain].reverse().join('') ? 'yes' : 'no') : 'no',
    },
    assumptions: ['Characters are counted as the letters you see (an emoji or a letter with an accent is one), so they stay whole when reversed.'],
  };
}

// ---- 7. Text case conversion ---------------------------------------------------------------

export const J4T_SMALL = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'nor', 'for', 'so', 'yet', 'as', 'at', 'by', 'in', 'of', 'off', 'on', 'per', 'to', 'up', 'via']);
const isAcronym = (w) => /^[\p{Lu}\p{N}]{2,}$/u.test(w.replace(/[^\p{L}\p{N}]/gu, '')) && /\p{Lu}/u.test(w);
const capFirst = (w) => w.replace(/\p{L}/u, (c) => c.toUpperCase());

export function tcCase({ mode = 'sentence', text, keepAcronyms = true }) {
  pick(mode, ['sentence', 'lower', 'upper', 'title', 'capital'], 'mode');
  textIn(text, 'text', 2000);
  const parts = text.split(/(\s+)/);
  // A sentence of two words or more written all in capitals is caps lock, not
  // acronyms: its words are converted too (NASA stays in "the report from NASA").
  const capsLock = new Set();
  let run = [];
  const close = () => {
    const ws = run.filter((k) => /\p{L}/u.test(parts[k]));
    if (ws.length >= 2 && !/\p{Ll}/u.test(ws.map((k) => parts[k]).join(''))) ws.forEach((k) => capsLock.add(k));
    run = [];
  };
  parts.forEach((w, i) => {
    if (/^\s+$/.test(w) || !w) return;
    run.push(i);
    if (/[.!?]["')\]]*$/.test(w)) close();
  });
  close();
  // The rest of the text written mostly in capitals has no acronyms to keep either: every word is converted.
  const letters = parts.filter((w, i) => !capsLock.has(i)).join('').match(/\p{L}/gu) || [];
  const upper = letters.filter((c) => c !== c.toLowerCase()).length;
  const keep = keepAcronyms === true && upper <= letters.length / 2;
  const kept = (i) => keep && !capsLock.has(i) && isAcronym(parts[i]);
  let result;
  if (mode === 'lower') result = text.toLowerCase();
  else if (mode === 'upper') result = text.toUpperCase();
  else if (mode === 'capital') result = parts.map((w, i) => (/^\s+$/.test(w) || kept(i) ? w : capFirst(w.toLowerCase()))).join('');
  else if (mode === 'title') {
    const idx = parts.map((w, i) => (/^\s+$/.test(w) || !w ? -1 : i)).filter((i) => i >= 0);
    const first = idx[0], last = idx[idx.length - 1];
    result = parts.map((w, i) => {
      if (/^\s+$/.test(w) || !w) return w;
      if (kept(i)) return w;
      const low = w.toLowerCase();
      const bare = low.replace(/[^\p{L}\p{N}']/gu, '');
      const prev = parts[i - 2] || '';
      const afterColon = /[:.!?]$/.test(prev);
      if (i !== first && i !== last && !afterColon && J4T_SMALL.has(bare)) return low;
      return capFirst(low);
    }).join('');
  } else {
    let start = true;
    result = parts.map((w, i) => {
      if (/^\s+$/.test(w) || !w) return w;
      let out = kept(i) ? w : w.toLowerCase();
      if (/^i([.,!?;:'’]|$)/.test(out)) out = 'I' + out.slice(1);
      if (start && /\p{L}/u.test(out)) { out = capFirst(out); start = false; }
      if (/[.!?]["')\]]*$/.test(w)) start = true;
      return out;
    }).join('');
  }
  const sentences = (text.match(/[^.!?]+([.!?]+|$)/g) || []).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
  return {
    values: { result, characters: graphemes(text).length, words: wordCount(text), sentences, changed: [...result].filter((c, i) => c !== [...text][i]).length },
    assumptions: ['Upper and lower case follow the Unicode case mapping of each letter; names and brands in sentence case need a capital letter added by hand.'],
  };
}

// ---- 8. Words per minute: reading, speaking and typing --------------------------------------

export const J4T_RATES = { silent: 238, fiction: 260, aloud: 183 };

export function tcWpm({ mode = 'time', words, wpm, minutes, seconds = 0, chars, errors = 0 }) {
  pick(mode, ['time', 'speed', 'words', 'typing'], 'mode');
  if (mode === 'time') {
    need(words, 'words', { min: 1, max: 1e7, int: true });
    need(wpm, 'wpm', { min: 1, max: 2000 });
    const min = words / wpm;
    return {
      values: { result: qty(min, 'min'), minutes: qty(min, 'min'), seconds: qty(min * 60, 's'), words, wpm: qty(wpm, 'wpm'), gross: null, net: null, accuracy: null },
      assumptions: ['Time = words / words per minute; pauses, slides and questions add time when you speak.'],
    };
  }
  if (mode === 'words') {
    need(wpm, 'wpm', { min: 1, max: 2000 });
    need(minutes, 'minutes', { min: 0, max: 100000 });
    need(seconds, 'seconds', { min: 0, max: 59 });
    const min = minutes + seconds / 60;
    const w = wpm * min;
    return {
      values: { result: qty(w), minutes: qty(min, 'min'), seconds: qty(min * 60, 's'), words: Math.round(w), wpm: qty(wpm, 'wpm'), gross: null, net: null, accuracy: null },
      assumptions: ['Words = words per minute x minutes.'],
    };
  }
  need(minutes, 'minutes', { min: 0, max: 100000 });
  need(seconds, 'seconds', { min: 0, max: 59 });
  const min = minutes + seconds / 60;
  if (min <= 0) throw err('below_min', 'minutes');
  if (mode === 'speed') {
    need(words, 'words', { min: 1, max: 1e7, int: true });
    const rate = words / min;
    return {
      values: { result: qty(rate, 'wpm'), minutes: qty(min, 'min'), seconds: qty(min * 60, 's'), words, wpm: qty(rate, 'wpm'), gross: null, net: null, accuracy: null },
      assumptions: ['Speed = words / minutes.'],
    };
  }
  need(chars, 'chars', { min: 1, max: 1e7, int: true });
  need(errors, 'errors', { min: 0, max: 1e7, int: true });
  if (errors > chars) throw err('above_max', 'errors');
  const gross = chars / 5 / min;
  const net = Math.max(0, gross - errors / min);
  return {
    values: {
      result: qty(net, 'wpm'), minutes: qty(min, 'min'), seconds: qty(min * 60, 's'), words: Math.round(chars / 5), wpm: qty(net, 'wpm'),
      gross: qty(gross, 'wpm'), net: qty(net, 'wpm'), accuracy: qty(((chars - errors) / chars) * 100, '%'),
    },
    assumptions: ['Typing tests count 5 characters, spaces included, as one word; net speed takes one word off per uncorrected error per minute.'],
  };
}

// ---- 9. Sealed speaker box --------------------------------------------------------------------

const inCm = (unit) => (unit === 'in' ? J4T_IN_CM : 1);

export function tcSpeakerBox({ unit = 'cm', width, height, depth, thickness, displacement, vas, qts, fs }) {
  pick(unit, ['cm', 'in'], 'unit');
  for (const [v, k] of [[width, 'width'], [height, 'height'], [depth, 'depth']]) need(v, k, { min: 1, max: 300 });
  need(thickness, 'thickness', { min: 0, max: 10 });
  need(displacement, 'displacement', { min: 0, max: 500 });
  need(vas, 'vas', { min: 0.1, max: 2000 });
  need(qts, 'qts', { min: 0.1, max: 2 });
  need(fs, 'fs', { min: 5, max: 500 });
  const k = inCm(unit);
  const inner = [width, height, depth].map((d) => (d - 2 * thickness) * k);
  if (inner.some((d) => d <= 0)) throw err('above_max', 'thickness');
  const gross = (inner[0] * inner[1] * inner[2]) / 1000;
  const net = gross - displacement;
  if (net <= 0) throw err('above_max', 'displacement');
  const alpha = vas / net;
  const s = Math.sqrt(alpha + 1);
  const qtc = qts * s;
  const fc = fs * s;
  const x = 1 / (2 * qtc * qtc) - 1;
  const f3 = fc * Math.sqrt(x + Math.sqrt(x * x + 1));
  const ft3 = (l) => l / (J4T_FT_M ** 3 * 1000);
  return {
    values: {
      net: qty(net, 'L'), netFt3: qty(ft3(net), 'ft³'), gross: qty(gross, 'L'), qtc: qty(qtc), fc: qty(fc, 'Hz'), f3: qty(f3, 'Hz'), alpha: qty(alpha),
      innerWidth: qty(inner[0] / k, unit), innerHeight: qty(inner[1] / k, unit), innerDepth: qty(inner[2] / k, unit),
    },
    assumptions: ['Sealed box without stuffing or losses (Small 1972); damping material makes the box act a little larger, so the real Qtc comes out slightly lower.'],
  };
}

// ---- 10. Bass reflex port length --------------------------------------------------------------

export const J4T_END = { one: 8 / (3 * Math.PI) + 0.6133, both: 16 / (3 * Math.PI), none: 2 * 0.6133 };

export function tcPortLength({ unit = 'cm', volume, tuning, diameter, ports = 1, ends = 'one' }) {
  pick(unit, ['cm', 'in'], 'unit');
  pick(ends, ['one', 'both', 'none'], 'ends');
  need(volume, 'volume', { min: 1, max: 2000 });
  need(tuning, 'tuning', { min: 10, max: 200 });
  need(diameter, 'diameter', { min: 0.5, max: 50 });
  need(ports, 'ports', { min: 1, max: 8, int: true });
  const k = inCm(unit);
  const r = (diameter * k) / 200; // m
  const S = Math.PI * r * r;
  const V = volume / 1000;
  const leff = (J4T_C ** 2 * ports * S) / (4 * Math.PI ** 2 * tuning ** 2 * V); // m
  const corr = J4T_END[ends] * r;
  const L = leff - corr;
  if (L <= 0) throw err('above_max', 'tuning');
  const toU = (m) => (m * 100) / k;
  return {
    values: {
      length: qty(toU(L), unit), effective: qty(toU(leff), unit), correction: qty(toU(corr), unit),
      area: qty((ports * S * 1e4) / k ** 2, unit === 'cm' ? 'cm²' : 'in²'), portVolume: qty(ports * S * L * 1000, 'L'),
      lengthOther: unit === 'cm' ? qty((L * 100) / J4T_IN_CM, 'in') : qty(L * 100, 'cm'),
    },
    assumptions: ['Helmholtz resonance of the box with the speed of sound at 20 °C (343.24 m/s); the end correction is 0.849 r for a flanged end and 0.613 r for a free end.'],
  };
}

// ---- 11. Reverberation time --------------------------------------------------------------------

// UFC 3-450-01 (2022), Table C-4: sound absorption coefficients of general
// building materials at 125, 250, 500, 1000, 2000 and 4000 Hz (part A), and
// of an audience in upholstered seats per unit of floor area (part B)
// (sources.js ufc345001).
export const J4T_ABSORB_BANDS = ['125', '250', '500', '1000', '2000', '4000'];
export const J4T_ABSORB = {
  brick: [0.03, 0.03, 0.03, 0.04, 0.05, 0.07],
  brickPainted: [0.01, 0.01, 0.02, 0.02, 0.02, 0.03],
  blockPorous: [0.36, 0.44, 0.31, 0.29, 0.39, 0.25],
  blockPainted: [0.10, 0.05, 0.06, 0.07, 0.09, 0.08],
  concrete: [0.01, 0.01, 0.015, 0.02, 0.02, 0.02],
  resilient: [0.02, 0.03, 0.03, 0.03, 0.03, 0.02],
  wood: [0.15, 0.11, 0.10, 0.07, 0.06, 0.07],
  parquet: [0.04, 0.04, 0.07, 0.06, 0.06, 0.07],
  marble: [0.01, 0.01, 0.01, 0.01, 0.02, 0.02],
  carpet: [0.02, 0.06, 0.14, 0.37, 0.60, 0.65],
  carpetPad: [0.08, 0.24, 0.57, 0.69, 0.71, 0.73],
  carpetLatex: [0.08, 0.27, 0.39, 0.34, 0.48, 0.63],
  velourLight: [0.03, 0.04, 0.11, 0.17, 0.24, 0.35],
  velourMedium: [0.07, 0.31, 0.49, 0.75, 0.70, 0.60],
  velourHeavy: [0.14, 0.35, 0.55, 0.72, 0.70, 0.65],
  glassPlate: [0.18, 0.06, 0.04, 0.03, 0.02, 0.02],
  glassWindow: [0.35, 0.25, 0.18, 0.12, 0.07, 0.04],
  gypsum: [0.29, 0.10, 0.05, 0.04, 0.07, 0.09],
  plasterSmooth: [0.013, 0.015, 0.02, 0.03, 0.04, 0.05],
  plasterRough: [0.14, 0.10, 0.06, 0.05, 0.04, 0.03],
  plasterLath: [0.14, 0.10, 0.06, 0.04, 0.04, 0.03],
  plywood: [0.28, 0.22, 0.17, 0.09, 0.10, 0.11],
  water: [0.008, 0.008, 0.013, 0.015, 0.020, 0.025],
  audience: [0.60, 0.74, 0.88, 0.96, 0.93, 0.85],
};

export function tcReverb({ unit = 'm', length, width, height, floor, ceiling, walls, target, floorMat = 'custom', ceilingMat = 'custom', wallsMat = 'custom', band = '500' }) {
  pick(unit, ['m', 'ft'], 'unit');
  for (const [v, k] of [[length, 'length'], [width, 'width'], [height, 'height']]) need(v, k, { min: 1, max: 300 });
  pick(band, J4T_ABSORB_BANDS, 'band');
  const mats = ['custom', ...Object.keys(J4T_ABSORB)];
  // A material takes its coefficient for the band from the table; "custom"
  // keeps the coefficient typed in.
  const coef = (mat, v, key) => {
    pick(mat, mats, `${key}Mat`);
    return mat === 'custom' ? need(v, key, { min: 0.01, max: 1 }) : J4T_ABSORB[mat][J4T_ABSORB_BANDS.indexOf(band)];
  };
  floor = coef(floorMat, floor, 'floor'); ceiling = coef(ceilingMat, ceiling, 'ceiling'); walls = coef(wallsMat, walls, 'walls');
  need(target, 'target', { min: 0.1, max: 10 });
  const k = unit === 'ft' ? J4T_FT_M : 1;
  const L = length * k, W = width * k, H = height * k;
  const V = L * W * H;
  const sF = L * W, sW = 2 * (L + W) * H;
  const S = 2 * sF + sW;
  const A = sF * floor + sF * ceiling + sW * walls;
  const abar = A / S;
  const K = (24 * Math.LN10) / J4T_C;
  const sabine = (K * V) / A;
  const eyring = abar < 1 ? (K * V) / (-S * Math.log(1 - abar)) : 0;
  const needA = (K * V) / target;
  const area2 = unit === 'ft' ? (x) => qty(x / J4T_FT_M ** 2, 'ft²') : (x) => qty(x, 'm²');
  return {
    values: {
      sabine: qty(sabine, 's'), eyring: qty(eyring, 's'), volume: unit === 'ft' ? qty(V / J4T_FT_M ** 3, 'ft³') : qty(V, 'm³'),
      surface: area2(S), absorption: area2(A), meanAlpha: qty(abar), needed: area2(needA), extra: area2(Math.max(0, needA - A)),
      rows: [['floor', sF, floor], ['ceiling', sF, ceiling], ['walls', sW, walls]].map(([surface, area, alpha]) => ({ surface, area: area2(area), alpha: qty(alpha), absorption: area2(area * alpha) })),
    },
    assumptions: ['A diffuse sound field with the absorption spread over the room; people, furniture and air absorption at high frequencies add absorption, and each coefficient applies to one frequency band.'],
  };
}

// ---- 12. Streaming royalties --------------------------------------------------------------------

export const J4T_MONEY_MAX = 1e12;

export function tcRoyalties({ streams, per1000, share, split, target }) {
  need(streams, 'streams', { min: 0, max: 1e12, int: true });
  need(per1000, 'per1000', { min: 0, max: 1000 });
  need(share, 'share', { min: 0, max: 100 });
  need(split, 'split', { min: 0, max: 100 });
  need(target, 'target', { min: 0, max: J4T_MONEY_MAX });
  const gross = (streams / 1000) * per1000;
  const keep = (share / 100) * (split / 100);
  const yours = gross * keep;
  const perStream = (per1000 / 1000) * keep;
  return {
    values: {
      yours, gross, perStream, perThousand: per1000 * keep, others: gross - yours,
      needed: perStream > 0 ? ceil(target / perStream) : null,
    },
    assumptions: ['One average payout for every stream or view; real statements mix countries, subscription tiers and months, and the platform decides what counts as a paid play.'],
  };
}

export const ENGINES = { EVERYDAY: { tcRaid, tcUptime, tcVideoSize, tcStreamBitrate, tcTimeLapse, tcReverseText, tcCase, tcWpm, tcSpeakerBox, tcPortLength, tcReverb, tcRoyalties } };
