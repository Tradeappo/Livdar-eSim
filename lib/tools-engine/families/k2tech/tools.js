// Family k2tech: tool definitions (owned by its builder).
// Computing, media, quality and number tools: journal impact factor, numbers
// in millions and crores, RAM latency, audio file size, DPMO, IPv4 address
// forms, Morse code, resolution scale, camera field of view and duty cycle.
// Ids use the QT prefix, batch 36. HOLD until the owner approves them. No
// research figures here (this repository is public).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const show = (field, ...values) => ({ showWhen: { field, in: values } });
const common = {
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_K_MEASURED', riskClass: 'low', batch: 36, engineId: 'EVERYDAY',
  family: 'k2tech', category: 'everyday', sourceIds: [], sources: [], cta: 'work', cta2: 'pulse',
};
const q = (path, label) => ({ path, format: 'qty', label });
const int = (path, label) => ({ path, format: 'int', label });
const txt = (path, label) => ({ path, format: 'text', label });
const term = (path, label) => ({ path, format: 'term', label });

// ---- Sources --------------------------------------------------------------------
const GARFIELD = { name: 'E. Garfield (2006), The history and meaning of the journal impact factor, JAMA 295(1): 90 to 93 (citations in a year to items of the two previous years / citable items of those years)', url: 'https://doi.org/10.1001/jama.295.1.90' };
const MW = { name: 'Merriam-Webster Dictionary: lakh (100,000) and crore (ten million), accessed 19 December 2026', url: 'https://www.merriam-webster.com/dictionary/crore' };
const JEDEC = { name: 'JEDEC JESD79-4 (DDR4) and JESD79-5 (DDR5) SDRAM standards: CAS latency and other timings in clock cycles, two data transfers per clock', url: 'https://www.jedec.org/' };
const NIST_BIN = { name: 'NIST: Prefixes for binary multiples (1 MiB = 2^20 bytes, while 1 MB = 10^6 bytes), accessed 19 December 2026', url: 'https://physics.nist.gov/cuu/Units/binary.html' };
const IEC60908 = { name: 'IEC 60908, Audio recording: Compact disc digital audio system (44.1 kHz sampling, 16 bit, two channels)', url: 'https://webstore.iec.ch/' };
const ASQ = { name: 'ASQ: What is Six Sigma? (3.4 defects per million opportunities, with the 1.5 sigma shift), accessed 19 December 2026', url: 'https://asq.org/quality-resources/six-sigma' };
const RFC791 = { name: 'IETF RFC 791, Internet Protocol (32 bit IPv4 addresses), RFC 4291 section 2.5.5.2 (IPv4 mapped IPv6 addresses) and RFC 1035 section 3.5 (IN-ADDR.ARPA)', url: 'https://www.rfc-editor.org/rfc/rfc791' };
const RFC6890 = { name: 'IETF RFC 6890, Special-Purpose IP Address Registries (private, loopback, link local, shared and reserved ranges)', url: 'https://www.rfc-editor.org/rfc/rfc6890' };
const ITU_MORSE = { name: 'ITU-R Recommendation M.1677-1 (10/2009), International Morse code', url: 'https://www.itu.int/rec/R-REC-M.1677-1-200910-I/' };

export function TOOLS() {
  return [
    // ---- 1. Impact factor ---------------------------------------------------------------
    {
      ...common, id: 'QT001', slug: 'impact-factor-calculator', fn: 'ktImpactFactor', sources: [GARFIELD],
      name: 'Impact Factor Calculator', line: 'Journal impact factor from citations and items',
      title: 'Impact Factor Calculator: Journal Impact Factor | LIVDAR',
      description: 'Work out a journal impact factor from the citations this year to items of the two previous years and the citable items of those years, plus the 5 year value.',
      h1: 'Journal impact factor calculator',
      intro: 'Enter, for one census year, the citations to items the journal published in each of the two previous years, and the citable items (articles and reviews) it published in those years.',
      inputs: [
        f('cites1', 'integer', { label: 'Citations to items from last year', default: 1200, min: 0, max: 100000000 }),
        f('cites2', 'integer', { label: 'Citations to items from the year before', default: 1050, min: 0, max: 100000000 }),
        f('items1', 'integer', { label: 'Citable items published last year', default: 300, min: 0, max: 10000000 }),
        f('items2', 'integer', { label: 'Citable items published the year before', default: 290, min: 0, max: 10000000 }),
        f('cites5', 'integer', { label: 'Citations to the last five years (optional)', default: 0, min: 0, max: 1000000000 }),
        f('items5', 'integer', { label: 'Citable items of the last five years (optional)', default: 0, min: 0, max: 100000000 }),
      ],
      output: {
        headline: q('jif', 'Impact factor'),
        stats: [int('cites', 'Citations counted'), int('items', 'Citable items'), q('perItem1', 'Citations per item, last year'), q('perItem2', 'Citations per item, year before'), q('five', '5 year impact factor')],
      },
      answer: 'Impact factor = citations this year to items of the two previous years / citable items of those years. A journal whose 2024 and 2023 items drew 1,200 and 1,050 citations in 2025, from 300 and 290 citable items, has an impact factor of 2,250 / 590 = 3.814 for 2025.',
      method: [
        'JIF(Y) = (citations in Y to items of Y-1 and Y-2) / (citable items published in Y-1 and Y-2) (Garfield 2006).',
        'The 5 year impact factor uses the five previous years instead of two.',
      ],
      limits: [
        'Official values come from the citation index; your own counts depend on which items are citable and which citations are found.',
        'Fields cite at very different rates, so compare journals only within a field.',
      ],
      examples: [
        { id: 'journal', title: '2,250 citations to 590 items', input: { cites1: 1200, cites2: 1050, items1: 300, items2: 290, cites5: 0, items5: 0 } },
        { id: 'five', title: 'Small journal with a 5 year count', input: { cites1: 140, cites2: 95, items1: 60, items2: 55, cites5: 610, items5: 280 } },
      ],
      related: ['cell-doubling-time-calculator', 'number-to-million-converter', 'dpmo-calculator'],
    },
    // ---- 2. Million, billion, lakh, crore --------------------------------------------------
    {
      ...common, id: 'QT002', slug: 'number-to-million-converter', fn: 'ktMillion', sources: [MW],
      name: 'Number to Million Converter', line: 'Millions, billions, lakhs and crores',
      title: 'Number to Million Converter: Billion, Lakh, Crore | LIVDAR',
      description: 'Convert a number to millions, billions and trillions, or between lakhs and crores and millions, with the full number written in international and Indian digit grouping.',
      h1: 'Number to million and billion converter',
      intro: 'Type a number and choose its unit: 25,000,000 as a plain number, or 2.5 crore, or 25 million. Every other unit and both ways of grouping the digits are shown.',
      inputs: [
        f('value', 'number', { label: 'Number', default: 2.5, min: -1000000000000000, max: 1000000000000000, crossCheck: true, hint: 'The converted number must stay within 10 to the power 18.' }),
        f('from', 'select', { label: 'Unit', default: 'crore', options: opts([['one', 'Plain number'], ['thousand', 'Thousand'], ['lakh', 'Lakh (100,000)'], ['million', 'Million'], ['crore', 'Crore (10 million)'], ['billion', 'Billion (1,000 million)'], ['trillion', 'Trillion']]) }),
      ],
      output: {
        headline: q('million', 'Millions'),
        stats: [q('billion', 'Billions'), q('trillion', 'Trillions'), q('thousand', 'Thousands'), q('lakh', 'Lakhs'), q('crore', 'Crores'), txt('intl', 'Written out (international)'), txt('indian', 'Written out (Indian)'), int('digits', 'Digits before the decimal point')],
      },
      answer: 'A million is 1,000,000, a billion 1,000 million, a lakh 100,000 and a crore 100 lakh, which is 10 million. So 2.5 crore = 25,000,000 = 25 million, written 2,50,00,000 in Indian grouping; 1.5 billion = 150 crore.',
      method: [
        'Value in a unit = number / size of the unit: thousand 10³, lakh 10⁵, million 10⁶, crore 10⁷, billion 10⁹, trillion 10¹² (short scale).',
        'Indian grouping puts a comma after the last three digits and then after every two.',
      ],
      limits: [
        'Short scale only: in some languages a billion (milliard, Milliarde) means 10⁹ but a billion in the long scale means 10¹².',
      ],
      examples: [
        { id: 'crore', title: '2.5 crore in millions', input: { value: 2.5, from: 'crore' } },
        { id: 'plain', title: '1,500,000,000 in billions and crores', input: { value: 1500000000, from: 'one' } },
        { id: 'lakh', title: '75 lakh', input: { value: 75, from: 'lakh' } },
      ],
      related: ['place-value-calculator', 'number-to-words-converter', 'scientific-notation-converter'],
    },
    // ---- 3. RAM latency ----------------------------------------------------------------------
    {
      ...common, id: 'QT003', slug: 'ram-latency-calculator', fn: 'ktRamLatency', sources: [JEDEC],
      name: 'RAM Latency Calculator', line: 'True latency in nanoseconds from speed and CAS latency',
      title: 'RAM Latency Calculator: True Latency in ns | LIVDAR',
      description: 'Convert RAM speed and CAS latency into true latency in nanoseconds, compare two memory kits such as DDR4-3200 CL16 and DDR5-6000 CL30, with tRCD, tRP and bandwidth.',
      h1: 'RAM latency calculator',
      intro: 'Memory timings count clock cycles, and faster memory has shorter cycles. Enter the data rate (the number after DDR4 or DDR5) and the timings, and a second kit to compare.',
      inputs: [
        f('rate', 'number', { label: 'Data rate', suffix: 'MT/s', default: 3200, min: 100, max: 20000 }),
        f('cl', 'number', { label: 'CAS latency (CL)', default: 16, min: 1, max: 200 }),
        f('trcd', 'number', { label: 'tRCD', default: 18, min: 0, max: 200 }),
        f('trp', 'number', { label: 'tRP', default: 18, min: 0, max: 200 }),
        f('rate2', 'number', { label: 'Second kit: data rate', suffix: 'MT/s', default: 6000, min: 100, max: 20000 }),
        f('cl2', 'number', { label: 'Second kit: CAS latency', default: 30, min: 1, max: 200 }),
      ],
      output: {
        headline: q('latency', 'True CAS latency'),
        stats: [q('latency2', 'Second kit latency'), q('diff', 'Second kit minus first'), q('clock', 'Memory clock'), q('cycle', 'One clock cycle'), q('trcdNs', 'tRCD in ns'), q('trpNs', 'tRP in ns'), q('firstWord', 'tRCD + CL'), q('bandwidth', 'Peak bandwidth per channel')],
      },
      answer: 'True latency (ns) = CL x 2,000 / data rate in MT/s, because DDR memory transfers twice per clock. DDR4-3200 CL16 has 16 x 2,000 / 3,200 = 10 ns, and DDR5-6000 CL30 also 10 ns, while DDR5-5600 CL40 has 14.3 ns. DDR4-3200 moves up to 3,200 x 8 bytes = 25.6 GB/s per channel.',
      method: [
        'Clock (MHz) = data rate / 2; one cycle = 2,000 / data rate ns; any timing in ns = cycles x 2,000 / data rate (JEDEC DDR4 and DDR5).',
        'Peak bandwidth = data rate x 8 bytes for a 64 bit channel.',
      ],
      limits: [
        'True latency is one part of memory speed: bandwidth, subtimings and the memory controller also matter, so benchmarks can differ.',
      ],
      examples: [
        { id: 'ddr', title: 'DDR4-3200 CL16 against DDR5-6000 CL30', input: { rate: 3200, cl: 16, trcd: 18, trp: 18, rate2: 6000, cl2: 30 } },
        { id: 'ddr5', title: 'DDR5-5600 CL40 against DDR5-6400 CL32', input: { rate: 5600, cl: 40, trcd: 40, trp: 40, rate2: 6400, cl2: 32 } },
      ],
      related: ['data-transfer-rate-converter', 'frequency-converter', 'audio-file-size-calculator'],
    },
    // ---- 4. Audio file size --------------------------------------------------------------------
    {
      ...common, id: 'QT004', slug: 'audio-file-size-calculator', fn: 'ktAudioSize', sources: [NIST_BIN, IEC60908],
      name: 'Audio File Size Calculator', line: 'Size of WAV, MP3 or any audio recording',
      title: 'Audio File Size Calculator: WAV and MP3 Size | LIVDAR',
      description: 'Work out the size of an audio file from its duration and either the sample rate, bit depth and channels of uncompressed WAV or AIFF, or the bit rate of an MP3 or AAC.',
      h1: 'Audio file size calculator',
      intro: 'For uncompressed audio (WAV, AIFF) enter the sample rate, bit depth and channels; for compressed audio (MP3, AAC, Opus) enter the bit rate. Then enter the length of the recording.',
      inputs: [
        f('mode', 'select', { label: 'Audio type', default: 'pcm', options: opts([['pcm', 'Uncompressed (WAV, AIFF)'], ['bitrate', 'Compressed at a bit rate (MP3, AAC)']]) }),
        f('sampleRate', 'number', { label: 'Sample rate', suffix: 'Hz', default: 44100, min: 1000, max: 768000, ...show('mode', 'pcm') }),
        f('bitDepth', 'select', { label: 'Bit depth', default: '16', options: opts([['16', '16 bit'], ['24', '24 bit'], ['32', '32 bit'], ['8', '8 bit']]), ...show('mode', 'pcm') }),
        f('channels', 'integer', { label: 'Channels', default: 2, min: 1, max: 64, ...show('mode', 'pcm') }),
        f('bitrate', 'number', { label: 'Bit rate', suffix: 'kbit/s', default: 320, min: 1, max: 100000, ...show('mode', 'bitrate') }),
        f('hours', 'integer', { label: 'Hours', default: 0, min: 0, max: 1000 }),
        f('minutes', 'integer', { label: 'Minutes', default: 4, min: 0, max: 59, crossCheck: true, hint: 'The total length must be above zero.' }),
        f('seconds', 'number', { label: 'Seconds', default: 0, min: 0, max: 59.999 }),
      ],
      output: {
        headline: q('mb', 'File size'),
        stats: [q('mib', 'In MiB'), q('gb', 'In GB'), q('kbps', 'Bit rate'), q('perMinute', 'Size per minute'), q('perHour', 'Size per hour')],
      },
      answer: 'Uncompressed size = sample rate x bit depth x channels x seconds / 8 bytes. CD quality, 44,100 Hz, 16 bit stereo, runs at 1,411.2 kbit/s, so a 4 minute song takes 42.3 MB (40.4 MiB). The same song as a 320 kbit/s MP3 is 320,000 / 8 x 240 = 9.6 MB.',
      method: [
        'PCM bit rate = sample rate x bit depth x channels; compressed audio uses its stated bit rate.',
        'Size in bytes = bit rate / 8 x duration; 1 MB = 10⁶ bytes and 1 MiB = 2²⁰ bytes (NIST); CD audio is 44.1 kHz, 16 bit, two channels (IEC 60908).',
      ],
      limits: [
        'File headers, cover art and metadata add a little; variable bit rate files vary around the average.',
      ],
      examples: [
        { id: 'cd', title: 'CD quality WAV, 4 minutes', input: { mode: 'pcm', sampleRate: 44100, bitDepth: '16', channels: 2, hours: 0, minutes: 4, seconds: 0 } },
        { id: 'mp3', title: '320 kbit/s MP3, 4 minutes', input: { mode: 'bitrate', bitrate: 320, hours: 0, minutes: 4, seconds: 0 } },
        { id: 'studio', title: '96 kHz, 24 bit stereo, one hour', input: { mode: 'pcm', sampleRate: 96000, bitDepth: '24', channels: 2, hours: 1, minutes: 0, seconds: 0 } },
      ],
      related: ['video-file-size-calculator', 'ram-latency-calculator', 'data-size-converter'],
    },
    // ---- 5. DPMO ----------------------------------------------------------------------------------
    {
      ...common, id: 'QT005', slug: 'dpmo-calculator', fn: 'ktDpmo', sources: [ASQ],
      name: 'DPMO Calculator', line: 'Defects per million opportunities and sigma level',
      title: 'DPMO Calculator: Defects per Million and Sigma Level | LIVDAR',
      description: 'Work out defects per million opportunities (DPMO), defects per unit, the yield and the six sigma level from the defects, the units checked and the opportunities.',
      h1: 'DPMO and sigma level calculator',
      intro: 'Count the defects found, the units inspected and the number of ways each unit can be defective (opportunities). The sigma level uses the usual 1.5 sigma shift; set it to 0 for the short term value.',
      inputs: [
        f('defects', 'integer', { label: 'Defects found', default: 25, min: 0, max: 1000000000000, crossCheck: true, hint: 'At most units x opportunities.' }),
        f('units', 'integer', { label: 'Units inspected', default: 500, min: 1, max: 1000000000000 }),
        f('opportunities', 'integer', { label: 'Opportunities per unit', default: 10, min: 1, max: 1000000 }),
        f('shift', 'number', { label: 'Sigma shift', default: 1.5, min: 0, max: 3, step: 0.1 }),
      ],
      output: {
        headline: q('dpmo', 'DPMO'),
        stats: [q('sigma', 'Sigma level'), q('yieldPct', 'Yield'), q('dpu', 'Defects per unit'), q('dpo', 'Defects per opportunity'), int('opportunitiesTotal', 'Total opportunities'), q('z', 'Z value before the shift')],
      },
      answer: 'DPMO = defects / (units x opportunities) x 1,000,000. Twenty five defects in 500 units with 10 opportunities each is 25 / 5,000 = 0.005, or 5,000 DPMO and a yield of 99.5%. The normal quantile of 0.995 is 2.576, so with the 1.5 shift the process runs at 4.08 sigma; 3.4 DPMO is six sigma.',
      method: [
        'DPU = defects / units; DPO = defects / (units x opportunities); DPMO = DPO x 10⁶; yield = 1 - DPO.',
        'Sigma level = Φ⁻¹(1 - DPO) + 1.5, the inverse standard normal of the yield plus the long term shift (ASQ: six sigma = 3.4 DPMO).',
      ],
      limits: [
        'The opportunities per unit must be defined the same way each time, or DPMO values cannot be compared.',
        'With no defects the sigma level is shown at the top of the scale; count more units for a real figure.',
      ],
      examples: [
        { id: 'line', title: '25 defects, 500 units, 10 opportunities', input: { defects: 25, units: 500, opportunities: 10, shift: 1.5 } },
        { id: 'six', title: '34 defects in 10 million opportunities', input: { defects: 34, units: 1000000, opportunities: 10, shift: 1.5 } },
      ],
      related: ['percentage-calculator', 'z-score-calculator', 'impact-factor-calculator'],
    },
    // ---- 6. IP address converter --------------------------------------------------------------------
    {
      ...common, id: 'QT006', slug: 'ip-address-converter', fn: 'ktIpConvert', sources: [RFC791, RFC6890],
      name: 'IP Address Converter', line: 'IPv4 to decimal, binary, hex and back',
      title: 'IP Address Converter: IPv4 to Decimal, Binary, Hex | LIVDAR',
      description: 'Convert an IPv4 address between dotted decimal, one decimal number, hexadecimal and binary, with its IPv4 mapped IPv6 form, reverse DNS name and address range.',
      h1: 'IP address converter',
      intro: 'Type an IPv4 address in any form: 192.168.1.10, the number 3232235786, the hex 0xC0A8010A or 32 binary digits. Every other form is shown.',
      terms: { private: 'Private (RFC 1918)', loopback: 'Loopback', linkLocal: 'Link local', shared: 'Shared address space (carrier grade NAT)', multicast: 'Multicast', reserved: 'Reserved', thisNetwork: '"This network"', public: 'Public (global)' },
      inputs: [
        f('address', 'text', { label: 'IPv4 address or number', default: '192.168.1.10', maxLength: 64 }),
      ],
      output: {
        headline: txt('decimal', 'As a decimal number'),
        stats: [txt('dotted', 'Dotted decimal'), txt('hex', 'Hexadecimal'), txt('hexDotted', 'Hex per byte'), txt('binary', 'Binary'), txt('octal', 'Octal per byte'), txt('mapped', 'IPv4 mapped IPv6'), txt('reverse', 'Reverse DNS name'), term('scope', 'Address range')],
      },
      answer: 'An IPv4 address is one 32 bit number written as four bytes. 192.168.1.10 is 192 x 256³ + 168 x 256² + 1 x 256 + 10 = 3,232,235,786, or 0xC0A8010A in hex and 11000000.10101000.00000001.00001010 in binary. As an IPv6 address it is ::ffff:192.168.1.10, and its reverse DNS name is 10.1.168.192.in-addr.arpa.',
      method: [
        'Decimal = a x 256³ + b x 256² + c x 256 + d for the address a.b.c.d (RFC 791); hex and binary write the same 32 bits in base 16 and base 2.',
        'IPv4 mapped IPv6 = ::ffff: followed by the address (RFC 4291); reverse DNS reverses the bytes under in-addr.arpa (RFC 1035); the range follows the IANA special purpose registry (RFC 6890).',
      ],
      limits: [
        'IPv4 only; for networks and masks use the IP subnet calculator.',
        'Leading zeros in dotted form are read as decimal, not octal.',
      ],
      examples: [
        { id: 'home', title: '192.168.1.10', input: { address: '192.168.1.10' } },
        { id: 'number', title: 'The number 134744072', input: { address: '134744072' } },
        { id: 'hex', title: 'Hex 0x7F000001', input: { address: '0x7F000001' } },
      ],
      related: ['ip-subnet-calculator', 'number-base-converter', 'morse-code-translator'],
    },
    // ---- 7. Morse code ---------------------------------------------------------------------------------
    {
      ...common, id: 'QT007', slug: 'morse-code-translator', fn: 'ktMorse', sources: [ITU_MORSE],
      name: 'Morse Code Translator', line: 'Text to Morse code and Morse code to text',
      title: 'Morse Code Translator: Text to Morse and Back | LIVDAR',
      description: 'Translate text into International Morse code or decode dots and dashes back into text, with the length of the message in dot units and seconds at your speed.',
      h1: 'Morse code translator',
      intro: 'Type text to encode it, or paste Morse code to decode it: dots and dashes, letters separated by spaces and words by a slash. The speed sets how long the message takes to send.',
      inputs: [
        f('mode', 'select', { label: 'Translate', default: 'encode', options: opts([['encode', 'Text to Morse code'], ['decode', 'Morse code to text']]) }),
        f('text', 'text', { label: 'Text or Morse code', default: 'SOS', maxLength: 2000 }),
        f('wpm', 'number', { label: 'Speed', suffix: 'wpm', default: 20, min: 1, max: 100 }),
      ],
      output: {
        headline: txt('result', 'Translation'),
        stats: [int('characters', 'Characters translated'), int('unknown', 'Characters not in the code'), int('units', 'Length in dot units'), q('duration', 'Time to send'), q('dotMs', 'Length of one dot')],
        tones: { path: 'tones', label: 'Play the code', stop: 'Stop' },
      },
      answer: 'SOS is ... --- ...: three dots, three dashes, three dots. A dash lasts three dots, letters are three dots apart and words seven, so SOS is 27 dot units long. At 20 words per minute a dot lasts 1,200 / 20 = 60 ms, and SOS takes 1.6 s to send.',
      method: [
        'Letters, digits and punctuation from ITU-R M.1677-1; a dash is 3 dots, the gap inside a letter 1, between letters 3 and between words 7.',
        'Speed: the word PARIS is 50 dot units, so a dot lasts 1,200 / wpm milliseconds.',
        'Play the code sounds it at that speed as a 600 Hz tone made in the browser, only when you press it.',
      ],
      limits: [
        'Only the characters in the ITU code are translated; accented letters and most symbols are skipped or shown as ?.',
      ],
      examples: [
        { id: 'sos', title: 'SOS', input: { mode: 'encode', text: 'SOS', wpm: 20 } },
        { id: 'hello', title: 'Hello world', input: { mode: 'encode', text: 'Hello world', wpm: 15 } },
        { id: 'decode', title: 'Decode .... .. / - .... . .-. .', input: { mode: 'decode', text: '.... .. / - .... . .-. .', wpm: 20 } },
      ],
      related: ['binary-to-text-converter', 'reverse-text-generator', 'ip-address-converter'],
    },
    // ---- 8. Resolution scale ---------------------------------------------------------------------------
    {
      ...common, id: 'QT008', slug: 'resolution-scale-calculator', fn: 'ktResScale', sources: [],
      name: 'Resolution Scale Calculator', line: 'Render resolution and pixel count at a scale',
      title: 'Resolution Scale Calculator: Render Resolution | LIVDAR',
      description: 'Find the render resolution for a resolution scale such as 75% of 1920 x 1080, the share of pixels it draws, or the scale needed for a target width, for games and video.',
      h1: 'Resolution scale calculator',
      intro: 'Enter your output resolution and the scale from the game or app settings, or the width you want to render at. The scale applies to each side, so the pixel count falls faster than the scale.',
      inputs: [
        f('width', 'integer', { label: 'Output width', suffix: 'px', default: 1920, min: 1, max: 100000 }),
        f('height', 'integer', { label: 'Output height', suffix: 'px', default: 1080, min: 1, max: 100000 }),
        f('mode', 'select', { label: 'Start from', default: 'scale', options: opts([['scale', 'A resolution scale'], ['target', 'A target render width']]) }),
        f('scale', 'number', { label: 'Resolution scale', suffix: '%', default: 75, min: 1, max: 400, ...show('mode', 'scale') }),
        f('target', 'integer', { label: 'Target render width', suffix: 'px', default: 1280, min: 1, max: 100000, ...show('mode', 'target') }),
      ],
      output: {
        headline: txt('resolution', 'Render resolution'),
        stats: [q('scale', 'Scale per side'), q('pixelShare', 'Share of the pixels drawn'), q('saving', 'Pixels saved'), int('pixels', 'Pixels drawn'), int('fullPixels', 'Pixels at full resolution'), q('megapixels', 'Megapixels drawn')],
      },
      answer: 'Each side is multiplied by the scale, so the pixel count changes by its square. At 75% scale a 1920 x 1080 output renders 1440 x 810, which is 0.75² = 56.25% of the pixels. Rendering 3840 x 2160 at 1280 wide needs a scale of 33.3%, just 11.1% of the pixels.',
      method: [
        'Render width = output width x scale and render height = output height x scale, rounded to whole pixels.',
        'Share of pixels = (render width x render height) / (output width x output height), about scale²; scale for a target width = target / output width.',
      ],
      limits: [
        'Some apps define the scale by pixel count instead of per side, and upscalers round to their own sizes.',
      ],
      examples: [
        { id: 'fhd', title: '1920 x 1080 at 75%', input: { width: 1920, height: 1080, mode: 'scale', scale: 75 } },
        { id: 'uhd', title: '3840 x 2160 rendered 1280 wide', input: { width: 3840, height: 2160, mode: 'target', target: 1280 } },
      ],
      related: ['aspect-ratio-calculator', 'ppi-calculator', 'camera-field-of-view-calculator'],
    },
    // ---- 9. Camera field of view ---------------------------------------------------------------------
    {
      ...common, id: 'QT009', slug: 'camera-field-of-view-calculator', fn: 'ktFov', sources: [],
      name: 'Camera Field of View Calculator', line: 'Angle of view and the area covered at a distance',
      title: 'Camera Field of View Calculator: Angle and Coverage | LIVDAR',
      description: 'Work out a camera\'s horizontal, vertical and diagonal angle of view from the sensor size and focal length, and the width and height of the scene it covers at a distance.',
      h1: 'Camera field of view calculator',
      intro: 'Choose the sensor format or enter its size, then the focal length of the lens and the distance to the subject. The 35 mm equivalent focal length shows how the lens compares on full frame.',
      inputs: [
        f('sensor', 'select', { label: 'Sensor', default: 'ff', options: opts([['ff', 'Full frame (36 x 24 mm)'], ['apsc', 'APS-C (23.5 x 15.6 mm)'], ['apscCanon', 'APS-C Canon (22.3 x 14.9 mm)'], ['m43', 'Micro Four Thirds (17.3 x 13 mm)'], ['one', '1 inch (13.2 x 8.8 mm)'], ['custom', 'Custom size']]) }),
        f('sw', 'number', { label: 'Sensor width', suffix: 'mm', default: 6.17, min: 0.1, max: 100, step: 0.01, ...show('sensor', 'custom') }),
        f('sh', 'number', { label: 'Sensor height', suffix: 'mm', default: 4.55, min: 0.1, max: 100, step: 0.01, ...show('sensor', 'custom') }),
        f('focal', 'number', { label: 'Focal length', suffix: 'mm', default: 50, min: 1, max: 2000, step: 0.1 }),
        f('unit', 'select', { label: 'Distance unit', default: 'm', options: opts([['m', 'metres'], ['ft', 'feet']]) }),
        f('distance', 'number', { label: 'Distance to the subject', default: 10, min: 0.01, max: 100000 }),
      ],
      output: {
        headline: q('horizontal', 'Horizontal angle of view'),
        stats: [q('vertical', 'Vertical angle'), q('diagonal', 'Diagonal angle'), q('fieldWidth', 'Scene width covered'), q('fieldHeight', 'Scene height covered'), q('fieldDiagonal', 'Scene diagonal'), q('crop', 'Crop factor'), q('equivalent', '35 mm equivalent focal length')],
      },
      answer: 'Angle of view = 2 x atan(sensor size / (2 x focal length)). A 50 mm lens on a 36 x 24 mm full frame sensor sees 2 x atan(36 / 100) = 39.6° across, 27.0° high and 46.8° on the diagonal. At 10 m it covers 36 x 10 / 50 = 7.2 m by 4.8 m.',
      method: [
        'Angle = 2 x atan(d / (2 f)) for the sensor width, height or diagonal d and focal length f (rectilinear lens focused at a distance).',
        'Scene size at a distance = sensor size x distance / focal length; crop factor = 43.27 mm / sensor diagonal.',
      ],
      limits: [
        'Close up the lens extends and the angle narrows; fisheye and anamorphic lenses follow other formulas.',
      ],
      examples: [
        { id: 'fifty', title: '50 mm on full frame, 10 m away', input: { sensor: 'ff', focal: 50, unit: 'm', distance: 10 } },
        { id: 'wide', title: '12 mm on Micro Four Thirds, 15 ft away', input: { sensor: 'm43', focal: 12, unit: 'ft', distance: 15 } },
        { id: 'phone', title: 'Small 6.17 x 4.55 mm sensor, 4.4 mm lens', input: { sensor: 'custom', sw: 6.17, sh: 4.55, focal: 4.4, unit: 'm', distance: 5 } },
      ],
      related: ['depth-of-field-calculator', 'resolution-scale-calculator', 'angle-of-elevation-calculator'],
    },
    // ---- 10. Duty cycle -------------------------------------------------------------------------------
    {
      ...common, id: 'QT010', slug: 'duty-cycle-calculator', fn: 'ktDutyCycle', sources: [],
      name: 'Duty Cycle Calculator', line: 'Duty cycle, frequency and average voltage of a pulse',
      title: 'Duty Cycle Calculator: PWM Duty, Frequency and Voltage | LIVDAR',
      description: 'Work out the duty cycle of a pulse or PWM signal from the on time and the period, off time or frequency, with the average and RMS voltage of the waveform.',
      h1: 'Duty cycle calculator',
      intro: 'Enter how long the signal is on, and either the period, the off time or the frequency. Add the high and low voltages to see the average and RMS voltage of the waveform.',
      inputs: [
        f('mode', 'select', { label: 'Known', default: 'period', options: opts([['period', 'On time and period'], ['onoff', 'On time and off time'], ['frequency', 'On time and frequency']]) }),
        f('tUnit', 'select', { label: 'Time unit', default: 'ms', options: opts([['ms', 'milliseconds'], ['us', 'microseconds'], ['s', 'seconds']]) }),
        f('on', 'number', { label: 'On time (pulse width)', default: 2, min: 0, max: 1000000000, crossCheck: true, hint: 'At most the period.' }),
        f('period', 'number', { label: 'Period', default: 5, min: 0.000001, max: 1000000000, ...show('mode', 'period') }),
        f('off', 'number', { label: 'Off time', default: 3, min: 0, max: 1000000000, ...show('mode', 'onoff') }),
        f('frequency', 'number', { label: 'Frequency', suffix: 'Hz', default: 200, min: 0.000001, max: 1000000000000, ...show('mode', 'frequency') }),
        f('vHigh', 'number', { label: 'High level', suffix: 'V', default: 5, min: -1000000, max: 1000000 }),
        f('vLow', 'number', { label: 'Low level', suffix: 'V', default: 0, min: -1000000, max: 1000000 }),
      ],
      output: {
        headline: q('duty', 'Duty cycle'),
        stats: [q('frequency', 'Frequency'), q('period', 'Period'), q('onTime', 'On time'), q('offTime', 'Off time'), q('vAvg', 'Average voltage'), q('vRms', 'RMS voltage')],
      },
      answer: 'Duty cycle = on time / period. A pulse on for 2 ms in every 5 ms has a duty cycle of 40% and a frequency of 1 / 0.005 = 200 Hz. Switching between 0 and 5 V, it averages 0.4 x 5 = 2 V and its RMS value is √0.4 x 5 = 3.16 V.',
      method: [
        'D = t_on / T, with T = t_on + t_off or T = 1 / f.',
        'Average = V_low + D (V_high - V_low); RMS = √(D V_high² + (1 - D) V_low²) for an ideal rectangular wave.',
      ],
      limits: [
        'Real signals have rise and fall times and ringing; at very high frequencies or short pulses these change the averages.',
      ],
      examples: [
        { id: 'pwm', title: '2 ms on in a 5 ms period, 0 to 5 V', input: { mode: 'period', tUnit: 'ms', on: 2, period: 5, vHigh: 5, vLow: 0 } },
        { id: 'freq', title: '25 µs pulses at 10 kHz, 12 V', input: { mode: 'frequency', tUnit: 'us', on: 25, frequency: 10000, vHigh: 12, vLow: 0 } },
      ],
      related: ['rms-voltage-calculator', 'ohms-law-calculator', 'capacitor-energy-calculator'],
    },
  ];
}

export const ART = {
  'impact-factor-calculator': ['journal impact factor', 'a clay stack of scientific journals with citation arrows pointing to them'],
  'number-to-million-converter': ['millions, billions and crores', 'clay number blocks with long rows of zeros and comma markers'],
  'ram-latency-calculator': ['memory latency', 'a clay RAM stick on a motherboard beside a small stopwatch'],
  'audio-file-size-calculator': ['the size of an audio file', 'a clay microphone and a waveform beside a memory card'],
  'dpmo-calculator': ['counting defects on a production line', 'a clay conveyor with parts, one marked with a red cross, and a magnifier'],
  'ip-address-converter': ['IPv4 address forms', 'a clay network router with cables and floating number tiles'],
  'morse-code-translator': ['sending Morse code', 'a clay telegraph key with dots and dashes floating above it'],
  'resolution-scale-calculator': ['render resolution scaling', 'a clay monitor showing a game scene with a smaller pixel grid inside it'],
  'camera-field-of-view-calculator': ['a camera angle of view', 'a clay camera on a tripod with a cone of view widening toward a landscape'],
  'duty-cycle-calculator': ['a PWM pulse signal', 'a clay oscilloscope screen showing square pulses beside a small LED'],
};
