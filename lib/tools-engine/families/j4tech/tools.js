// Family j4tech: tool definitions (owned by its builder).
// Computing, media, text and audio tools: RAID capacity, uptime, video file
// size, streaming bitrate, time lapse, reverse text, text case, words per
// minute, sealed speaker boxes, bass reflex ports, reverberation time and
// streaming royalties. Ids use the QL prefix, batch 34. HOLD until the owner
// approves them. Payouts, absorption coefficients and driver data are the
// reader's inputs. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { J4T_MONEY_MAX } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = {
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_J_MEASURED', riskClass: 'low', batch: 34, engineId: 'EVERYDAY',
  family: 'j4tech', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'pulse',
};
const MONEY = { ...common, category: 'finance', simulation: true, cta: 'work', cta2: 'areas' };
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const term = (path, label) => ({ path, format: 'term', label });
const txt = (path, label) => ({ path, format: 'text', label });
const money = (path, label) => ({ path, format: 'money', label });

// ---- Sources --------------------------------------------------------------------
const NIST_BIN = { name: 'NIST: Prefixes for binary multiples (1 TiB = 2^40 bytes, while 1 TB = 10^12 bytes), accessed 19 December 2026', url: 'https://physics.nist.gov/cuu/Units/binary.html' };
const SNIA = { name: 'SNIA Common RAID Disk Data Format (DDF): the standard description of RAID levels 0, 1, 5, 6 and 10', url: 'https://www.snia.org/tech_activities/standards/curr_standards/ddf' };
const ITU_E800 = { name: 'ITU-T Recommendation E.800: definitions of terms related to quality of service (availability)', url: 'https://www.itu.int/rec/T-REC-E.800' };
const SI = { name: 'BIPM: The International System of Units (SI Brochure): decimal prefixes (mega = 10^6, giga = 10^9)', url: 'https://www.bipm.org/en/publications/si-brochure' };
const UNICODE = { name: 'The Unicode Standard, chapter 3.13: Default case algorithms (upper, lower and title case mappings)', url: 'https://www.unicode.org/versions/latest/' };
const UAX29 = { name: 'Unicode Standard Annex #29: Unicode text segmentation (grapheme clusters, the characters a reader sees)', url: 'https://www.unicode.org/reports/tr29/' };
const BRYSBAERT = { name: 'Brysbaert (2019), How many words do we read per minute? A review and meta-analysis of reading rate, Journal of Memory and Language 109: 104047 (238 wpm silent non-fiction, 260 fiction, 183 aloud), accessed 19 December 2026', url: 'https://doi.org/10.1016/j.jml.2019.104047' };
const SMALL = { name: 'R. H. Small (1972), Closed-Box Loudspeaker Systems, Part 1: Analysis, Journal of the Audio Engineering Society 20: 798 to 808', url: 'https://www.aes.org/e-lib/' };
const ATM = { name: 'U.S. Standard Atmosphere 1976 (NOAA, NASA, USAF): speed of sound c = √(γRT/M), γ = 1.4, M = 28.9644 g/mol', url: 'https://ntrs.nasa.gov/citations/19770009539' };
const LEVINE = { name: 'Levine and Schwinger (1948), On the radiation of sound from an unflanged circular pipe, Physical Review 73: 383 to 406 (end correction 0.6133 r)', url: 'https://doi.org/10.1103/PhysRev.73.383' };
const TWITCH_BG = { name: 'Twitch Help: Broadcasting Guidelines (recommended video bitrate by resolution and frame rate, audio limits), accessed 27 December 2026', url: 'https://help.twitch.tv/s/article/broadcasting-guidelines' };
const YT_LIVE = { name: 'YouTube Help: Choose live encoder settings, bitrates, and resolutions (minimum and recommended bitrate by codec, resolution and frame rate), accessed 27 December 2026', url: 'https://support.google.com/youtube/answer/2853702?hl=en' };
const UFC_ABSORB = { name: 'UFC 3-450-01 Noise and Vibration Control (US Department of Defense, 2022), Table C-4: sound absorption coefficients of general building materials and furnishings, 125 Hz to 4 kHz', url: 'https://www.wbdg.org/FFC/DOD/UFC/ufc_3_450_01_2022.pdf' };
// Materials of UFC 3-450-01 Table C-4 (engine J4T_ABSORB), in the table's terms.
const ABSORB_MATERIALS = opts([
  ['custom', 'Enter a coefficient'],
  ['brick', 'Brick, unglazed'], ['brickPainted', 'Brick, unglazed, painted'],
  ['blockPorous', 'Concrete block, light, porous'], ['blockPainted', 'Concrete block, dense, painted'],
  ['concrete', 'Concrete or terrazzo floor'], ['resilient', 'Linoleum, asphalt, rubber or cork tile on concrete'],
  ['wood', 'Wood floor'], ['parquet', 'Wood parquet on concrete'], ['marble', 'Marble or glazed tile'],
  ['carpet', 'Heavy carpet on concrete'], ['carpetPad', 'Heavy carpet on felt or foam rubber'], ['carpetLatex', 'Heavy carpet with latex backing on felt or foam rubber'],
  ['velourLight', 'Light velour curtain, hung flat on the wall'], ['velourMedium', 'Medium velour curtain, draped to half area'], ['velourHeavy', 'Heavy velour curtain, draped to half area'],
  ['glassPlate', 'Large panes of heavy plate glass'], ['glassWindow', 'Ordinary window glass'],
  ['gypsum', 'Gypsum board, 1/2 in, on studs'], ['plasterSmooth', 'Plaster, smooth, on tile or brick'], ['plasterRough', 'Plaster, rough, on lath'], ['plasterLath', 'Plaster, smooth, on lath'],
  ['plywood', 'Plywood panelling, 3/8 in'], ['water', 'Water surface, as in a pool'], ['audience', 'Audience in upholstered seats (floor area)'],
]);
const EYRING = { name: 'Eyring (1930), Reverberation time in "dead" rooms, Journal of the Acoustical Society of America 1: 217 to 241 (Sabine and Eyring formulas)', url: 'https://doi.org/10.1121/1.1915175' };

export function TOOLS(currency) {
  return [
    // ---- 1. RAID -------------------------------------------------------------------------
    {
      ...common, id: 'QL001', slug: 'raid-calculator', fn: 'tcRaid', sources: [SNIA, NIST_BIN],
      name: 'RAID Calculator', line: 'Usable space and fault tolerance of RAID 0, 1, 5, 6 and 10',
      title: 'RAID Calculator: Usable Capacity for RAID 0, 1, 5, 6, 10 | LIVDAR',
      description: 'Work out the usable capacity of a RAID array from the number of drives and their size, with the space lost to parity or mirrors and how many drives can fail.',
      h1: 'RAID calculator',
      intro: 'Choose the RAID level, the number of drives and the size of one drive in TB as printed on the label. The usable space is also shown in TiB, the unit most operating systems report.',
      terms: {},
      inputs: [
        f('level', 'select', { label: 'RAID level', default: '5', options: opts([['0', 'RAID 0 (striping, no redundancy)'], ['1', 'RAID 1 (mirror)'], ['5', 'RAID 5 (single parity)'], ['6', 'RAID 6 (double parity)'], ['10', 'RAID 10 (striped mirrors)']]) }),
        f('drives', 'integer', { label: 'Number of drives', default: 4, min: 2, max: 128, crossCheck: true, hint: 'RAID 5 needs at least 3 drives, RAID 6 and RAID 10 at least 4.' }),
        f('size', 'number', { label: 'Size of one drive', suffix: 'TB', default: 4, min: 0.1, max: 1000 }),
      ],
      output: {
        headline: q('usable', 'Usable capacity'),
        stats: [q('usableTiB', 'Usable capacity in TiB'), q('raw', 'Raw capacity'), q('efficiency', 'Share of raw space usable'), q('overhead', 'Space used for parity or mirrors'), int('tolerance', 'Drives that can fail, any of them'), int('best', 'Drives that can fail at best'), int('spare', 'Drives left as a hot spare')],
      },
      answer: 'RAID 5 keeps one drive of parity, so n drives give n - 1 drives of space. Four 4 TB drives in RAID 5 give 3 x 4 = 12 TB usable, 75% of the 16 TB raw, and survive one failed drive; a computer shows that as 10.91 TiB because it counts in powers of 2. RAID 6 with six 8 TB drives gives 32 TB and survives two failures.',
      method: [
        'Usable drives: RAID 0 all n; RAID 1 one (n copies); RAID 5 n - 1; RAID 6 n - 2; RAID 10 n / 2 mirrored pairs (an odd drive left over becomes a spare).',
        'Usable capacity = usable drives x drive size; 1 TB = 10^12 bytes and 1 TiB = 2^40 bytes, so TiB = TB x 0.9095 (NIST binary prefixes).',
      ],
      limits: [
        'RAID is not a backup: deleted or encrypted files are lost on every drive at once.',
        'File systems, hot spares you set aside and vendor formats such as SHR or RAID Z use their own layouts and some extra space.',
      ],
      examples: [
        { id: 'raid5', title: 'Four 4 TB drives in RAID 5', input: { level: '5', drives: 4, size: 4 } },
        { id: 'raid6', title: 'Six 8 TB drives in RAID 6', input: { level: '6', drives: 6, size: 8 } },
        { id: 'raid10', title: 'Five 2 TB drives in RAID 10', input: { level: '10', drives: 5, size: 2 } },
      ],
      related: ['data-size-converter', 'uptime-calculator', 'download-time-calculator'],
    },
    // ---- 2. Uptime ---------------------------------------------------------------------------
    {
      ...common, id: 'QL002', slug: 'uptime-calculator', fn: 'tcUptime', sources: [ITU_E800],
      name: 'Uptime Calculator', line: 'Allowed downtime for an SLA percentage, or uptime from downtime',
      title: 'Uptime Calculator: SLA Percentage to Downtime | LIVDAR',
      description: 'Turn an uptime or SLA percentage such as 99.9% into the downtime it allows per day, week, month and year, or work out the uptime from an outage you had.',
      h1: 'Uptime and SLA downtime calculator',
      intro: 'Enter an availability percentage to see how much downtime it allows, or enter the downtime you had and the period it happened in to get the availability and its number of nines.',
      inputs: [
        f('mode', 'select', { label: 'I know', default: 'availability', options: opts([['availability', 'The availability: find the downtime'], ['downtime', 'The downtime: find the availability']]) }),
        f('availability', 'number', { label: 'Availability (uptime)', suffix: '%', default: 99.9, min: 0, max: 100, step: 0.001, ...show('mode', 'availability') }),
        f('downtime', 'number', { label: 'Downtime', default: 30, min: 0, max: 1000000, crossCheck: true, ...show('mode', 'downtime') }),
        f('dUnit', 'select', { label: 'Downtime unit', default: 'min', options: opts([['s', 'seconds'], ['min', 'minutes'], ['h', 'hours']]), ...show('mode', 'downtime') }),
        f('period', 'select', { label: 'Over', default: 'month', options: opts([['day', 'one day'], ['week', 'one week'], ['month', 'one month'], ['year', 'one year']]), ...show('mode', 'downtime') }),
      ],
      output: {
        headline: q('perYear', 'Downtime per year'),
        stats: [q('perMonth', 'Downtime per month'), q('perWeek', 'Downtime per week'), q('perDay', 'Downtime per day'), q('availability', 'Availability'), q('nines', 'Number of nines'), q('uptimeYear', 'Uptime per year')],
      },
      answer: 'Downtime allowed = (1 - availability) x the period. At 99.9% ("three nines") a service may be down 0.1% of the time: 0.001 x 365 days = 8.76 hours a year, 43.8 minutes a month and 86.4 seconds a day. Going the other way, 30 minutes of downtime in a 30.42 day month is 99.93% availability.',
      method: [
        'Availability A = uptime / (uptime + downtime) (ITU-T E.800); downtime per period = (1 - A) x period.',
        'Periods: a day of 86,400 s, a week of 7 days, a year of 365 days and a month of one twelfth of a year. Nines = -log10(1 - A).',
      ],
      limits: [
        'An SLA defines its own measuring period, what counts as downtime and planned maintenance; read the contract.',
        'Availability of parts in series multiplies: two services at 99.9% each give about 99.8% together.',
      ],
      examples: [
        { id: 'three', title: '99.9% availability', input: { mode: 'availability', availability: 99.9 } },
        { id: 'four', title: '99.99% availability', input: { mode: 'availability', availability: 99.99 } },
        { id: 'outage', title: '30 minutes of downtime in a month', input: { mode: 'downtime', downtime: 30, dUnit: 'min', period: 'month' } },
      ],
      related: ['raid-calculator', 'time-calculator', 'percentage-calculator'],
    },
    // ---- 3. Video file size -------------------------------------------------------------------
    {
      ...common, id: 'QL003', slug: 'video-file-size-calculator', fn: 'tcVideoSize', sources: [SI, NIST_BIN],
      name: 'Video File Size Calculator', line: 'File size from bitrate and length, or the bitrate for a size',
      title: 'Video File Size Calculator: Bitrate and Duration | LIVDAR',
      description: 'Estimate a video file size from its video and audio bitrate and running time, or find the bitrate that fits a target size, or how long a recording a card holds.',
      h1: 'Video file size calculator',
      intro: 'Pick what to find. Bitrates are in megabits per second for video and kilobits per second for audio, as cameras and encoders show them; sizes use 1 GB = 1,000 MB.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'size', options: opts([['size', 'File size'], ['bitrate', 'Video bitrate for a file size'], ['duration', 'Recording time that fits a size']]) }),
        f('video', 'number', { label: 'Video bitrate', suffix: 'Mbps', default: 10, min: 0.01, max: 1000, ...show('mode', 'size', 'duration') }),
        f('audio', 'number', { label: 'Audio bitrate', suffix: 'kbps', default: 192, min: 0, max: 1536, crossCheck: true }),
        f('minutes', 'number', { label: 'Duration', suffix: 'min', default: 60, min: 0.01, max: 100000, ...show('mode', 'size', 'bitrate') }),
        f('sizeUnit', 'select', { label: 'Size unit', default: 'GB', options: opts([['GB', 'gigabytes (GB)'], ['MB', 'megabytes (MB)']]), presets: { GB: { size: 4.7 }, MB: { size: 700 } }, ...show('mode', 'bitrate', 'duration') }),
        f('size', 'number', { label: 'File or card size', default: 4.7, min: 0.001, max: 1000000, ...show('mode', 'bitrate', 'duration') }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('size', 'File size'), q('sizeBinary', 'As a computer shows it'), q('videoBitrate', 'Video bitrate'), q('totalBitrate', 'Total bitrate'), q('duration', 'Duration'), q('perMinute', 'Size per minute'), q('perHour', 'Size per hour')],
      },
      answer: 'File size = total bitrate x seconds / 8. One hour of 10 Mbps video with 192 kbps audio is 10.192 x 3,600 / 8 = 4,586 MB, or 4.59 GB, which a computer lists as 4.27 GiB. To fit 90 minutes into 4.7 GB, the total bitrate can be 4.7 x 8,000 / 5,400 = 6.96 Mbps, so 6.83 Mbps for the video next to 128 kbps of audio.',
      method: [
        'Bytes = (video bitrate x 10^6 + audio bitrate x 10^3) x seconds / 8, with 8 bits to a byte and SI prefixes (1 MB = 10^6 bytes, 1 GB = 10^9 bytes).',
        'Bitrate for a size = size x 8 / seconds, minus the audio; duration for a size = size x 8 / total bitrate. GiB = bytes / 2^30.',
      ],
      limits: [
        'Variable bitrate files differ from the average; the container and subtitles add roughly 1%.',
        'Cards and drives show less free space than their label because of formatting.',
      ],
      examples: [
        { id: 'hour', title: 'One hour at 10 Mbps with 192 kbps audio', input: { mode: 'size', video: 10, audio: 192, minutes: 60 } },
        { id: 'dvd', title: 'Bitrate to fit 90 minutes in 4.7 GB', input: { mode: 'bitrate', audio: 128, minutes: 90, sizeUnit: 'GB', size: 4.7 } },
        { id: 'card', title: 'Recording time on a 32 GB card at 8 Mbps', input: { mode: 'duration', video: 8, audio: 0, sizeUnit: 'GB', size: 32 } },
      ],
      related: ['streaming-bitrate-calculator', 'data-size-converter', 'download-time-calculator'],
    },
    // ---- 4. Streaming bitrate ------------------------------------------------------------------
    {
      ...common, id: 'QL004', slug: 'streaming-bitrate-calculator', fn: 'tcStreamBitrate', sources: [SI, YT_LIVE, TWITCH_BG], sourceIds: ['youtubeLiveEncoder', 'twitchBroadcasting'],
      name: 'Streaming Bitrate Calculator', line: 'Video bitrate your upload speed allows for a live stream',
      title: 'Streaming Bitrate Calculator: Bitrate from Upload | LIVDAR',
      description: 'Find the video bitrate to stream at from your upload speed and audio bitrate, with the bits per pixel of your resolution and the data you upload per hour.',
      h1: 'Streaming bitrate calculator',
      intro: 'Run a speed test and enter the upload speed. Using only part of it for the stream leaves room for drops in your connection; the platform you stream to may cap the bitrate lower.',
      inputs: [
        f('upload', 'number', { label: 'Upload speed', suffix: 'Mbps', default: 10, min: 0.5, max: 10000, crossCheck: true }),
        f('share', 'number', { label: 'Share of the upload used for the stream', suffix: '%', default: 75, min: 10, max: 100 }),
        f('audio', 'number', { label: 'Audio bitrate', suffix: 'kbps', default: 160, min: 32, max: 512 }),
        f('format', 'select', { label: 'Resolution and frame rate', default: '1080p60', options: opts([['720p30', '720p at 30 fps'], ['720p60', '720p at 60 fps'], ['1080p30', '1080p at 30 fps'], ['1080p60', '1080p at 60 fps'], ['1440p60', '1440p at 60 fps'], ['2160p30', '4K at 30 fps'], ['2160p60', '4K at 60 fps']]) }),
        f('platform', 'select', { label: 'Compare with a platform', default: 'none', advanced: true, options: opts([['none', 'No comparison'], ['youtube', 'YouTube Live'], ['twitch', 'Twitch']]) }),
        f('codec', 'select', { label: 'Video codec', default: 'h264', advanced: true, options: opts([['h264', 'H.264'], ['av1hevc', 'AV1 or H.265 (HEVC)']]), ...show('platform', 'youtube') }),
      ],
      output: {
        headline: q('video', 'Video bitrate'),
        stats: [q('total', 'Total stream bitrate'), q('spare', 'Upload left spare'), q('bpp', 'Bits per pixel'), q('pixelsPerSecond', 'Pixels per second'), q('perHour', 'Data uploaded per hour'), q('platformMin', 'YouTube minimum'), q('platformRec', 'YouTube recommended'), term('platformFit', 'Against the YouTube range'), q('twitchRec', 'Twitch recommended'), term('twitchFit', 'Against the Twitch recommendation'), term('twitchAudio', 'Audio for Twitch')],
      },
      terms: { below: 'Below the minimum', within: 'Within the range', above: 'Recommended or more', twitchUnder: 'Below the recommended bitrate', twitchAt: 'At the recommended bitrate', twitchOver: 'Above the recommended bitrate', twitchNone: 'No figure for this format', twitchAudioOver: 'Above the 160 kbps maximum' },
      answer: 'Keep part of the upload free, then take the audio off. With a 10 Mbps upload and 75% used, the stream gets 7,500 kbps; minus 160 kbps of audio leaves 7,340 kbps for the video. At 1080p and 60 fps that is 7,340,000 / (1,920 x 1,080 x 60) = 0.059 bits per pixel, and an hour of streaming uploads 3.4 GB.',
      method: [
        'Stream bitrate = upload x share; video bitrate = stream bitrate - audio bitrate.',
        'Bits per pixel = video bitrate / (width x height x frames per second); data per hour = stream bitrate x 3,600 / 8 (1 GB = 10^9 bytes).',
        'YouTube Live: its help page gives a minimum and a recommended video bitrate for each resolution and frame rate, for H.264 and for AV1 or H.265. The tool compares your video bitrate with them; below the minimum, pick a lower resolution or frame rate.',
        'Twitch: its broadcasting guidelines recommend 3,000 kbps for 720p at 30 fps, 4,500 kbps for 720p at 60 fps and for 1080p at 30 fps, and 6,000 kbps for 1080p at 60 fps, with audio at 160 kbps at most, and give no figure above 1080p. The tool compares your video and audio bitrates with them.',
      ],
      limits: [
        'A speed test shows the best case; Wi-Fi and busy evenings lower it, so keep a margin.',
        'How many bits per pixel look clean depends on the codec and the content: fast games need more than a talking head.',
        'The YouTube ranges and the Twitch recommendations were read on 27 December 2026 and can change; other platforms set their own limits, so check their help pages.',
      ],
      examples: [
        { id: 'hd60', title: '10 Mbps upload, 1080p at 60 fps', input: { upload: 10, share: 75, audio: 160, format: '1080p60' } },
        { id: 'slow', title: '5 Mbps upload, 720p at 30 fps', input: { upload: 5, share: 70, audio: 128, format: '720p30' } },
        { id: 'fast', title: '50 Mbps upload, 4K at 60 fps', input: { upload: 50, share: 80, audio: 320, format: '2160p60' } },
        { id: 'youtube', title: '10 Mbps upload, 1440p at 60 fps, against YouTube', input: { upload: 10, share: 75, audio: 160, format: '1440p60', platform: 'youtube', codec: 'h264' } },
        { id: 'twitch', title: '10 Mbps upload, 1080p at 60 fps, against Twitch', input: { upload: 10, share: 75, audio: 160, format: '1080p60', platform: 'twitch' } },
      ],
      related: ['video-file-size-calculator', 'streaming-royalties-calculator', 'download-time-calculator'],
    },
    // ---- 5. Time lapse -------------------------------------------------------------------------
    {
      ...common, id: 'QL005', slug: 'time-lapse-calculator', fn: 'tcTimeLapse', sources: [],
      name: 'Time Lapse Calculator', line: 'Shooting interval, clip length or shooting time',
      title: 'Time Lapse Calculator: Interval, Frames and Clip Length | LIVDAR',
      description: 'Plan a time lapse: the interval between photos for the clip length you want, the clip a shoot gives, or how long to shoot, with frames, speed up and storage.',
      h1: 'Time lapse calculator',
      intro: 'Pick what to find, then enter the other two. Each photo becomes one frame of the clip, so the playback frame rate links the shooting time and the clip length.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'interval', options: opts([['interval', 'The interval between photos'], ['clip', 'The clip length'], ['event', 'How long to shoot']]) }),
        f('event', 'number', { label: 'Shooting time', suffix: 'h', default: 2, min: 0.01, max: 10000, step: 0.25, ...show('mode', 'interval', 'clip') }),
        f('clip', 'number', { label: 'Clip length', suffix: 's', default: 20, min: 1, max: 36000, ...show('mode', 'interval', 'event') }),
        f('interval', 'number', { label: 'Interval between photos', suffix: 's', default: 5, min: 0.1, max: 86400, ...show('mode', 'clip', 'event') }),
        f('fps', 'select', { label: 'Playback frame rate', default: '30', options: opts([['24', '24 fps'], ['25', '25 fps'], ['30', '30 fps'], ['60', '60 fps']]) }),
        f('frameMb', 'number', { label: 'Size of one photo', suffix: 'MB', default: 25, min: 0, max: 500, hint: 'About 25 MB for a raw file, 5 to 10 MB for a JPEG' }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [int('frames', 'Photos (frames)'), q('interval', 'Interval'), q('clip', 'Clip length'), q('event', 'Shooting time'), q('speed', 'Speed up'), q('storage', 'Storage needed')],
      },
      answer: 'Frames = clip length x frame rate, and the interval = shooting time / frames. For a 20 second clip at 30 fps you need 600 photos; spread over a 2 hour sunset (7,200 s) that is one photo every 12 seconds, so time runs 12 x 30 = 360 times faster. Six hundred 25 MB raw files fill 15 GB.',
      method: [
        'Frames = clip seconds x frames per second; interval = shooting seconds / frames; clip = frames / frames per second.',
        'Speed up = interval x frames per second; storage = frames x photo size (1 GB = 1,000 MB).',
      ],
      limits: [
        'The camera needs time to save each photo: the interval should be longer than the exposure plus the write time.',
        'Battery life and card speed are not counted.',
      ],
      examples: [
        { id: 'sunset', title: '20 s clip of a 2 hour sunset', input: { mode: 'interval', event: 2, clip: 20, fps: '30', frameMb: 25 } },
        { id: 'clouds', title: '2 hours at one photo every 5 s, 24 fps', input: { mode: 'clip', event: 2, interval: 5, fps: '24', frameMb: 25 } },
        { id: 'build', title: '10 s clip at 30 s intervals, 25 fps', input: { mode: 'event', clip: 10, interval: 30, fps: '25', frameMb: 8 } },
      ],
      related: ['video-file-size-calculator', 'time-calculator', 'image-file-size-calculator'],
    },
    // ---- 6. Reverse text ---------------------------------------------------------------------
    {
      ...common, id: 'QL006', slug: 'reverse-text-generator', fn: 'tcReverseText', sources: [UAX29],
      name: 'Reverse Text Generator', line: 'Write text backwards, reverse the words or flip it upside down',
      title: 'Reverse Text Generator: Backwards and Upside Down | LIVDAR',
      description: 'Reverse text letter by letter, reverse the order of the words, mirror each word or flip the text upside down, and see whether it reads the same both ways.',
      h1: 'Reverse text generator',
      intro: 'Type or paste your text and choose how to reverse it. Emoji and accented letters stay whole. Line breaks become spaces.',
      terms: { yes: 'Yes', no: 'No' },
      inputs: [
        f('mode', 'select', { label: 'Reverse', default: 'chars', options: opts([['chars', 'Every letter (backwards text)'], ['words', 'The order of the words'], ['eachWord', 'Each word, keeping the order'], ['upside', 'Upside down']]) }),
        f('text', 'text', { label: 'Text', default: 'Hello, world!', maxLength: 2000 }),
      ],
      output: {
        headline: txt('result', 'Reversed text'),
        stats: [int('characters', 'Characters'), int('words', 'Words'), term('palindrome', 'Reads the same backwards')],
      },
      answer: 'Backwards text reverses the characters: Hello, world! becomes !dlrow ,olleH. Reversing the word order gives world! Hello, and mirroring each word gives ,olleH !dlrow. Upside down text reverses the letters and swaps each one for a look alike turned over, such as ǝ for e. Never odd or even reads the same both ways.',
      method: [
        'Text is split into grapheme clusters (Unicode Annex #29), the characters a reader sees, so an emoji with a skin tone or an e with an accent is reversed as one.',
        'Upside down: the order is reversed and each letter, digit and bracket is replaced by a Unicode character that looks like it rotated half a turn; others stay as they are.',
      ],
      limits: [
        'Some upside down letters are rare symbols that a few fonts and apps do not show.',
        'Up to 2,000 characters; line breaks become spaces.',
      ],
      examples: [
        { id: 'backwards', title: 'Hello, world! backwards', input: { mode: 'chars', text: 'Hello, world!' } },
        { id: 'upside', title: 'Upside down text', input: { mode: 'upside', text: 'Hello World?' } },
        { id: 'palindrome', title: 'A palindrome', input: { mode: 'chars', text: 'Never odd or even' } },
      ],
      related: ['sentence-case-converter', 'character-counter', 'binary-to-text-converter'],
    },
    // ---- 7. Case converter --------------------------------------------------------------------
    {
      ...common, id: 'QL007', slug: 'sentence-case-converter', fn: 'tcCase', sources: [UNICODE],
      name: 'Sentence Case Converter', line: 'Sentence case, title case, lower and upper case',
      title: 'Sentence Case Converter: Title, Lower and Upper Case | LIVDAR',
      description: 'Convert text to sentence case, title case, lower case, upper case or capitalised words, with an option that keeps acronyms such as NASA or UK in capitals.',
      h1: 'Sentence case and title case converter',
      intro: 'Paste text written in the wrong case, such as with caps lock on, and choose the case you need. Names and brands need a capital added by hand in sentence case.',
      inputs: [
        f('mode', 'select', { label: 'Convert to', default: 'sentence', options: opts([['sentence', 'Sentence case'], ['title', 'Title case'], ['lower', 'lower case'], ['upper', 'UPPER CASE'], ['capital', 'Capitalise Each Word']]) }),
        f('text', 'text', { label: 'Text', default: 'THE QUICK BROWN FOX. it jumps over the lazy dog! i think so.', maxLength: 2000 }),
        f('keepAcronyms', 'boolean', { label: 'Keep words in capitals (NASA, UK)', default: true, hint: 'Not applied to a sentence written all in capitals, or when most of the text is in capitals.' }),
      ],
      output: {
        headline: txt('result', 'Converted text'),
        stats: [int('characters', 'Characters'), int('words', 'Words'), int('sentences', 'Sentences'), int('changed', 'Letters changed')],
      },
      answer: 'Sentence case puts a capital on the first letter of each sentence and on the word I, and lower case everywhere else: THE QUICK BROWN FOX. it jumps! becomes The quick brown fox. It jumps! Title case capitalises every word except short articles, conjunctions and prepositions in the middle: The Lord of the Rings: The Return of the King.',
      method: [
        'Letters change case with the Unicode case mappings, so accented and non Latin letters convert too.',
        'Sentence case starts a sentence after . ! or ?; title case keeps a, an, the, and, but, or, nor, for, so, yet, as, at, by, in, of, off, on, per, to, up and via in lower case unless first, last or after a colon.',
        'Words in capitals are kept as acronyms only among lower case words: a sentence of two words or more written all in capitals is taken as caps lock and converted.',
      ],
      limits: [
        'Proper nouns cannot be told from ordinary words: check names after converting to sentence case.',
        'Style guides differ on title case (AP capitalises words of four letters or more); this tool follows the common short word rule.',
      ],
      examples: [
        { id: 'caps', title: 'Caps lock text to sentence case', input: { mode: 'sentence', text: 'THE QUICK BROWN FOX. it jumps over the lazy dog! i think so.' } },
        { id: 'title', title: 'A book title in title case', input: { mode: 'title', text: 'the lord of the rings: the return of the king' } },
        { id: 'acronym', title: 'Sentence case keeping NASA', input: { mode: 'sentence', text: 'the report from NASA is late. i will check.', keepAcronyms: true } },
      ],
      related: ['reverse-text-generator', 'character-counter', 'words-per-minute-calculator'],
    },
    // ---- 8. Words per minute ------------------------------------------------------------------
    {
      ...common, id: 'QL008', slug: 'words-per-minute-calculator', fn: 'tcWpm', sources: [BRYSBAERT],
      name: 'Words per Minute Calculator', line: 'Reading, speaking and typing speed and time',
      title: 'Words per Minute Calculator: Reading and Speaking Time | LIVDAR',
      description: 'Work out reading or speaking time from a word count, your words per minute from a timed read, the words that fit a speech, or your net typing speed and accuracy.',
      h1: 'Words per minute calculator',
      intro: 'Pick what to work out. Average adult reading speeds from a review of 190 studies fill the speed for you; enter your own rate if you know it.',
      inputs: [
        f('mode', 'select', { label: 'Work out', default: 'time', options: opts([['time', 'Reading or speaking time for a text'], ['speed', 'My words per minute'], ['words', 'Words that fit a time (speech length)'], ['typing', 'Typing speed from a typing test']]) }),
        f('activity', 'select', { label: 'Speed', default: 'silent', options: opts([['silent', 'Reading silently, non-fiction (238 wpm)'], ['fiction', 'Reading silently, fiction (260 wpm)'], ['aloud', 'Reading aloud or a speech (183 wpm)'], ['custom', 'My own speed']]), presets: { silent: { wpm: 238 }, fiction: { wpm: 260 }, aloud: { wpm: 183 } }, ...show('mode', 'time', 'words') }),
        f('wpm', 'number', { label: 'Words per minute', default: 238, min: 1, max: 2000, ...show('mode', 'time', 'words') }),
        f('words', 'integer', { label: 'Words', default: 2000, min: 1, max: 10000000, ...show('mode', 'time', 'speed') }),
        f('minutes', 'number', { label: 'Minutes', default: 5, min: 0, max: 100000, crossCheck: true, ...show('mode', 'speed', 'words', 'typing') }),
        f('seconds', 'number', { label: 'Seconds', default: 0, min: 0, max: 59, ...show('mode', 'speed', 'words', 'typing') }),
        f('chars', 'integer', { label: 'Characters typed, spaces included', default: 1500, min: 1, max: 10000000, ...show('mode', 'typing') }),
        f('errors', 'integer', { label: 'Uncorrected errors', default: 6, min: 0, max: 10000000, crossCheck: true, ...show('mode', 'typing') }),
      ],
      output: {
        headline: q('result', 'Result'),
        stats: [q('minutes', 'Time in minutes'), q('seconds', 'Time in seconds'), int('words', 'Words'), q('wpm', 'Words per minute'), q('gross', 'Gross typing speed'), q('accuracy', 'Accuracy')],
      },
      answer: 'Reading time = words / words per minute. A 2,000 word article at the average silent reading speed of 238 wpm takes 2,000 / 238 = 8.4 minutes; read aloud at 183 wpm it takes 10.9 minutes, so a 5 minute speech fits about 915 words. In a typing test, 1,500 characters in 5 minutes is 300 words, 60 wpm gross, and 6 errors bring it to 58.8 wpm net.',
      method: [
        'Time = words / wpm; speed = words / minutes; words = wpm x minutes. Average adult rates: 238 wpm silent non-fiction, 260 fiction, 183 aloud (Brysbaert 2019).',
        'Typing: 5 characters, spaces included, count as one word; gross wpm = characters / 5 / minutes; net wpm = gross - uncorrected errors / minutes; accuracy = correct characters / characters.',
      ],
      limits: [
        'Speeds vary widely between readers and texts: technical text and a second language are slower.',
        'Speech time does not include pauses, applause or slides; rehearse with a timer.',
      ],
      examples: [
        { id: 'article', title: 'Reading time of a 2,000 word article', input: { mode: 'time', activity: 'silent', wpm: 238, words: 2000 } },
        { id: 'speech', title: 'Words for a 5 minute speech', input: { mode: 'words', activity: 'aloud', wpm: 183, minutes: 5, seconds: 0 } },
        { id: 'typing', title: '1,500 characters in 5 minutes, 6 errors', input: { mode: 'typing', chars: 1500, errors: 6, minutes: 5, seconds: 0 } },
        { id: 'myspeed', title: '600 words read in 2 min 30 s', input: { mode: 'speed', words: 600, minutes: 2, seconds: 30 } },
      ],
      related: ['character-counter', 'sentence-case-converter', 'time-calculator'],
    },
    // ---- 9. Speaker box -----------------------------------------------------------------------
    {
      ...common, id: 'QL009', slug: 'speaker-box-calculator', fn: 'tcSpeakerBox', sources: [SMALL],
      name: 'Speaker Box Calculator', line: 'Sealed box volume, Qtc, resonance and bass cutoff',
      title: 'Speaker Box Calculator: Sealed Box Volume and Qtc | LIVDAR',
      description: 'Find the net internal volume of a sealed speaker or subwoofer box from its outside size and panel thickness, then the system Qtc, resonance and -3 dB bass cutoff.',
      h1: 'Sealed speaker box calculator',
      intro: 'Enter the outside size of the box, the panel thickness and the room the driver and bracing take. The driver\'s Vas, Qts and fs are on its data sheet.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'cm', options: opts([['cm', 'centimetres'], ['in', 'inches']]), presets: { cm: { width: 35, height: 50, depth: 30, thickness: 1.8 }, in: { width: 14, height: 20, depth: 12, thickness: 0.75 } } }),
        f('width', 'number', { label: 'Outside width', default: 35, min: 1, max: 300 }),
        f('height', 'number', { label: 'Outside height', default: 50, min: 1, max: 300 }),
        f('depth', 'number', { label: 'Outside depth', default: 30, min: 1, max: 300 }),
        f('thickness', 'number', { label: 'Panel thickness', default: 1.8, min: 0, max: 10, crossCheck: true }),
        f('displacement', 'number', { label: 'Driver and bracing displacement', suffix: 'L', default: 1.5, min: 0, max: 500, crossCheck: true }),
        f('vas', 'number', { label: 'Driver Vas', suffix: 'L', default: 40, min: 0.1, max: 2000 }),
        f('qts', 'number', { label: 'Driver Qts', default: 0.38, min: 0.1, max: 2, step: 0.01 }),
        f('fs', 'number', { label: 'Driver resonance fs', suffix: 'Hz', default: 32, min: 5, max: 500 }),
      ],
      output: {
        headline: q('net', 'Net internal volume'),
        stats: [q('netFt3', 'Net volume in ft³'), q('gross', 'Gross internal volume'), q('qtc', 'System Qtc'), q('fc', 'Box resonance fc'), q('f3', 'Bass cutoff f3 (-3 dB)'), q('alpha', 'Compliance ratio Vas / Vb'), q('innerWidth', 'Inside width'), q('innerHeight', 'Inside height'), q('innerDepth', 'Inside depth')],
      },
      answer: 'Take two panel thicknesses off each outside size: a 35 x 50 x 30 cm box of 1.8 cm board is 31.4 x 46.4 x 26.4 cm inside, 38.46 L, or 36.96 L after 1.5 L for the driver. With Vas 40 L the ratio is 1.08, so Qtc = 0.38 x √2.08 = 0.548, fc = 32 x √2.08 = 46.2 Hz and the bass is 3 dB down at 63 Hz.',
      method: [
        'Net volume Vb = (W - 2t)(H - 2t)(D - 2t) - displacement; compliance ratio α = Vas / Vb.',
        'Qtc = Qts √(α + 1) and fc = fs √(α + 1) (Small 1972).',
        'f3 = fc √(x + √(x² + 1)) with x = 1 / (2 Qtc²) - 1, the -3 dB point of a second order high pass.',
      ],
      limits: [
        'Stuffing makes the box act larger, and leaks and room gain change the real bass response.',
        'A Qtc near 0.707 gives the flattest response; the driver data sheet values have tolerances of 10% or more.',
      ],
      examples: [
        { id: 'sub', title: '35 x 50 x 30 cm box, Vas 40 L, Qts 0.38, fs 32 Hz', input: { unit: 'cm', width: 35, height: 50, depth: 30, thickness: 1.8, displacement: 1.5, vas: 40, qts: 0.38, fs: 32 } },
        { id: 'inches', title: '14 x 20 x 12 in box of 3/4 in board', input: { unit: 'in', width: 14, height: 20, depth: 12, thickness: 0.75, displacement: 1, vas: 60, qts: 0.45, fs: 28 } },
        { id: 'small', title: 'Small bookshelf box', input: { unit: 'cm', width: 20, height: 32, depth: 24, thickness: 1.5, displacement: 0.3, vas: 12, qts: 0.35, fs: 50 } },
      ],
      related: ['port-length-calculator', 'reverberation-time-calculator', 'speed-of-sound-calculator'],
    },
    // ---- 10. Port length ----------------------------------------------------------------------
    {
      ...common, id: 'QL010', slug: 'port-length-calculator', fn: 'tcPortLength', sources: [ATM, LEVINE],
      name: 'Port Length Calculator', line: 'Bass reflex port length for a tuning frequency',
      title: 'Port Length Calculator: Bass Reflex Box Tuning | LIVDAR',
      description: 'Work out the length of a round bass reflex port that tunes a vented speaker box to the frequency you want, from the box volume, port diameter and number of ports.',
      h1: 'Bass reflex port length calculator',
      intro: 'Enter the net box volume, the tuning frequency and the inside diameter of the port tube. A port with one end flush with the baffle (flanged) needs less length than a free pipe end.',
      inputs: [
        f('unit', 'select', { label: 'Port units', default: 'cm', options: opts([['cm', 'centimetres'], ['in', 'inches']]), presets: { cm: { diameter: 7.5 }, in: { diameter: 3 } } }),
        f('volume', 'number', { label: 'Net box volume', suffix: 'L', default: 50, min: 1, max: 2000, hint: '1 ft³ = 28.32 L' }),
        f('tuning', 'number', { label: 'Tuning frequency Fb', suffix: 'Hz', default: 35, min: 10, max: 200, crossCheck: true }),
        f('diameter', 'number', { label: 'Port inside diameter', default: 7.5, min: 0.5, max: 50 }),
        f('ports', 'integer', { label: 'Number of ports', default: 1, min: 1, max: 8 }),
        f('ends', 'select', { label: 'Port ends', default: 'one', options: opts([['one', 'One end flush with the baffle, one free'], ['both', 'Both ends flanged'], ['none', 'Both ends free']]) }),
      ],
      output: {
        headline: q('length', 'Port length to cut'),
        stats: [q('lengthOther', 'In the other unit'), q('effective', 'Acoustic length'), q('correction', 'End correction'), q('area', 'Total port area'), q('portVolume', 'Volume the ports take')],
      },
      answer: 'A port and the box form a Helmholtz resonator: the acoustic length is c² x port area / (4π² x Fb² x V). A 50 L box tuned to 35 Hz with one 7.5 cm port (44.2 cm²) needs 343.24² x 0.00442 / (4π² x 35² x 0.05) = 21.5 cm of air column; take off the end correction of 1.46 x 3.75 cm and cut the tube 16.0 cm long.',
      method: [
        'Acoustic length Lv = c² N S / (4π² Fb² Vb), the Helmholtz resonator formula, with c = 343.24 m/s, the speed of sound in dry air at 20 °C, N ports of area S each.',
        'Tube length = Lv - k r: k = 0.849 for each flanged end (8 / 3π) and 0.613 for each free end (Levine and Schwinger 1948).',
      ],
      limits: [
        'Ports too narrow for the driver make chuffing noise at high volume; a larger diameter needs a longer port.',
        'Add the port volume to the box; port tubes close to a wall tune a little lower.',
      ],
      examples: [
        { id: 'sub', title: '50 L box at 35 Hz, one 7.5 cm port', input: { unit: 'cm', volume: 50, tuning: 35, diameter: 7.5, ports: 1, ends: 'one' } },
        { id: 'inches', title: '2 ft³ box at 32 Hz, two 3 in ports', input: { unit: 'in', volume: 56.6, tuning: 32, diameter: 3, ports: 2, ends: 'one' } },
        { id: 'bookshelf', title: '15 L box at 50 Hz, 5 cm port, flared both ends', input: { unit: 'cm', volume: 15, tuning: 50, diameter: 5, ports: 1, ends: 'both' } },
      ],
      related: ['speaker-box-calculator', 'speed-of-sound-calculator', 'musical-note-frequency-calculator'],
    },
    // ---- 11. Reverberation time ----------------------------------------------------------------
    {
      ...common, id: 'QL011', slug: 'reverberation-time-calculator', fn: 'tcReverb', sources: [EYRING, ATM, UFC_ABSORB], sourceIds: ['ufc345001'],
      name: 'Reverberation Time Calculator', line: 'RT60 of a room by the Sabine and Eyring formulas',
      title: 'Reverberation Time Calculator: RT60 by Sabine and Eyring | LIVDAR',
      description: 'Estimate the reverberation time RT60 of a room from its size and the absorption of floor, ceiling and walls, and how much absorption to add to reach a target.',
      h1: 'Reverberation time (RT60) calculator',
      intro: 'Enter the room size, then pick the material of the floor, the ceiling and the walls, or enter an absorption coefficient from the data sheet (0 reflects all sound, 1 absorbs all). Use the values for 500 Hz or 1 kHz.',
      inputs: [
        f('unit', 'select', { label: 'Units', default: 'm', options: opts([['m', 'metres'], ['ft', 'feet']]), presets: { m: { length: 6, width: 5, height: 3 }, ft: { length: 20, width: 16, height: 10 } } }),
        f('length', 'number', { label: 'Room length', default: 6, min: 1, max: 300 }),
        f('width', 'number', { label: 'Room width', default: 5, min: 1, max: 300 }),
        f('height', 'number', { label: 'Room height', default: 3, min: 1, max: 300 }),
        f('floorMat', 'select', { label: 'Floor material', default: 'custom', options: ABSORB_MATERIALS }),
        f('floor', 'number', { label: 'Floor absorption coefficient', default: 0.1, min: 0.01, max: 1, step: 0.01, ...show('floorMat', 'custom') }),
        f('ceilingMat', 'select', { label: 'Ceiling material', default: 'custom', options: ABSORB_MATERIALS }),
        f('ceiling', 'number', { label: 'Ceiling absorption coefficient', default: 0.6, min: 0.01, max: 1, step: 0.01, ...show('ceilingMat', 'custom') }),
        f('wallsMat', 'select', { label: 'Walls material', default: 'custom', options: ABSORB_MATERIALS }),
        f('walls', 'number', { label: 'Walls absorption coefficient', default: 0.05, min: 0.01, max: 1, step: 0.01, ...show('wallsMat', 'custom') }),
        f('target', 'number', { label: 'Target reverberation time', suffix: 's', default: 0.5, min: 0.1, max: 10, step: 0.1 }),
        f('band', 'select', { label: 'Frequency band for the materials', default: '500', advanced: true, hint: 'The table gives each material a coefficient per octave band; typed coefficients are used as entered.', options: opts([['125', '125 Hz'], ['250', '250 Hz'], ['500', '500 Hz'], ['1000', '1 kHz'], ['2000', '2 kHz'], ['4000', '4 kHz']]) }),
      ],
      output: {
        headline: q('sabine', 'RT60 (Sabine)'),
        stats: [q('eyring', 'RT60 (Eyring)'), q('volume', 'Room volume'), q('surface', 'Surface area'), q('absorption', 'Absorption area'), q('meanAlpha', 'Mean absorption coefficient'), q('needed', 'Absorption area for the target'), q('extra', 'Absorption to add')],
        table: { path: 'rows', columns: [term('surface', 'Surface'), q('area', 'Area'), q('alpha', 'Coefficient'), q('absorption', 'Absorption')] },
      },
      terms: { floor: 'Floor', ceiling: 'Ceiling', walls: 'Walls' },
      answer: 'Sabine\'s formula is RT60 = 0.161 V / A. A 6 x 5 x 3 m room holds 90 m³; a floor at 0.1, an acoustic ceiling at 0.6 and walls at 0.05 give A = 30 x 0.1 + 30 x 0.6 + 66 x 0.05 = 24.3 m², so RT60 = 0.161 x 90 / 24.3 = 0.60 s, or 0.54 s by Eyring. For 0.5 s you need 29.0 m², so add about 4.7 m² of absorption.',
      method: [
        'Sabine: T = 24 ln(10) V / (c A) = 0.161 V / A in metres, with A = Σ S α the absorption area and c = 343.24 m/s, the speed of sound in dry air at 20 °C (24 ln(10) / 343.24 = 0.16100).',
        'Eyring: T = 0.161 V / (-S ln(1 - ᾱ)), with S the total surface and ᾱ = A / S, closer for rooms with a lot of absorption (Eyring 1930).',
        'Absorption for a target time = 0.161 V / target.',
        'Material coefficients come from UFC 3-450-01 (2022), Table C-4, for the band you pick. It has no general value for acoustic ceiling tiles and other special products: take those from the maker\'s data sheet.',
      ],
      limits: [
        'Both formulas assume sound spread evenly; long, flat or very absorbent rooms differ, and people and furniture add absorption.',
        'Coefficients change with frequency: pick another band under more options, or enter the coefficients for that band, and run it again.',
      ],
      examples: [
        { id: 'office', title: '6 x 5 x 3 m room with an acoustic ceiling', input: { unit: 'm', length: 6, width: 5, height: 3, floor: 0.1, ceiling: 0.6, walls: 0.05, target: 0.5 } },
        { id: 'hard', title: 'Bare room, hard surfaces everywhere', input: { unit: 'm', length: 6, width: 5, height: 3, floor: 0.03, ceiling: 0.03, walls: 0.03, target: 0.6 } },
        { id: 'feet', title: '20 x 16 x 10 ft home studio', input: { unit: 'ft', length: 20, width: 16, height: 10, floor: 0.3, ceiling: 0.7, walls: 0.2, target: 0.3 } },
        { id: 'living', title: 'Living room: carpet on underlay, plaster ceiling, plasterboard walls', input: { unit: 'm', length: 6, width: 5, height: 2.5, floorMat: 'carpetPad', ceilingMat: 'plasterLath', wallsMat: 'gypsum', band: '500', target: 0.5 } },
      ],
      related: ['speaker-box-calculator', 'speed-of-sound-calculator', 'square-footage-calculator'],
    },
    // ---- 12. Streaming royalties ------------------------------------------------------------
    {
      ...MONEY, id: 'QL012', slug: 'streaming-royalties-calculator', fn: 'tcRoyalties', sources: [],
      name: 'Streaming Royalties Calculator', line: 'Earnings from streams or views at your payout rate',
      title: 'Streaming Royalties Calculator: Earnings per Stream | LIVDAR',
      description: 'Estimate what streams or views earn you from the payout per 1,000 in your statement, your share and your split, and the streams you need for an income goal.',
      h1: 'Streaming royalties calculator',
      intro: 'Enter your plays and the payout per 1,000 plays from your own distributor, label or channel statement: rates differ by platform, country and month. Your share and split take off what others keep.',
      inputs: [
        f('streams', 'integer', { label: 'Streams or views', default: 250000, min: 0, max: 1000000000000 }),
        f('per1000', 'number', { label: 'Payout per 1,000 streams or views', default: 4, min: 0, max: 1000, step: 0.01, hint: 'From your statement: total paid / plays x 1,000' }),
        f('share', 'number', { label: 'Your share after the label or distributor', suffix: '%', default: 80, min: 0, max: 100 }),
        f('split', 'number', { label: 'Your split with co-writers or band members', suffix: '%', default: 100, min: 0, max: 100 }),
        f('target', 'number', { label: 'Income goal', default: 1000, min: 0, max: J4T_MONEY_MAX }),
        currency(),
      ],
      output: {
        headline: money('yours', 'Your earnings'),
        stats: [money('gross', 'Paid out for these plays'), { path: 'perStream', format: 'money4', label: 'You earn per play' }, money('perThousand', 'You earn per 1,000 plays'), money('others', 'Kept by others'), int('needed', 'Plays for your income goal')],
      },
      answer: 'Earnings = plays / 1,000 x the payout per 1,000 x your share x your split. At 4.00 per 1,000, 250,000 streams pay 1,000; if your distributor or label passes on 80%, you keep 800, or 0.0032 a stream. To earn 1,000 yourself you need 1,000 / 0.0032 = 312,500 streams.',
      method: [
        'Payout = plays / 1,000 x payout per 1,000; your earnings = payout x share x split.',
        'Per play = payout per 1,000 / 1,000 x share x split; plays for a goal = goal / per play, rounded up.',
      ],
      limits: [
        'Your payout per 1,000 is your own input: platforms pay from a pool that changes every month, by country and by subscription.',
        'Songwriting and publishing royalties are paid separately from recording royalties; taxes and fees are not included.',
      ],
      examples: [
        { id: 'release', title: '250,000 streams at 4.00 per 1,000, 80% share', input: { streams: 250000, per1000: 4, share: 80, split: 100, target: 1000 } },
        { id: 'band', title: 'Band of four, 1 million streams', input: { streams: 1000000, per1000: 3.5, share: 50, split: 25, target: 500 } },
        { id: 'video', title: '100,000 video views at 2.50 per 1,000', input: { streams: 100000, per1000: 2.5, share: 55, split: 100, target: 1000 } },
      ],
      related: ['roi-calculator', 'percentage-calculator', 'streaming-bitrate-calculator'],
    },
  ];
}

export const ART = {
  'raid-calculator': ['drives combined in a RAID array', 'a clay storage server with four drive bays, one drive half pulled out, mirror arrows between them'],
  'uptime-calculator': ['service uptime and downtime', 'a clay server rack with green status lights and a large clock face beside it'],
  'video-file-size-calculator': ['the size of a video file', 'a clay video camera beside a memory card and a stack of film frames'],
  'streaming-bitrate-calculator': ['live streaming from home', 'a clay desk with a microphone, a camera on a tripod and a router with signal waves'],
  'time-lapse-calculator': ['shooting a time lapse', 'a clay camera on a tripod facing a sunset with a row of small photo frames'],
  'reverse-text-generator': ['writing text backwards', 'clay letter tiles in a row with a mirror reflecting them backwards'],
  'sentence-case-converter': ['changing the case of text', 'clay capital and small letter blocks with a caps lock key'],
  'words-per-minute-calculator': ['reading and typing speed', 'a clay open book, a keyboard and a stopwatch'],
  'speaker-box-calculator': ['building a sealed speaker box', 'a clay subwoofer box with one panel open showing the driver and a tape measure'],
  'port-length-calculator': ['tuning a bass reflex port', 'a clay speaker cabinet with a round port tube beside a ruler'],
  'reverberation-time-calculator': ['echo in a room', 'a clay room with acoustic panels on the walls and sound wave rings'],
  'streaming-royalties-calculator': ['earning from music streams', 'a clay phone playing music with a small pile of coins and headphones'],
};
