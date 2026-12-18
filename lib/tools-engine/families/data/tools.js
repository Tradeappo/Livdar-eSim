// Family data: tool definitions (owned by its builder).
// Data size units and download time, for travellers sizing an eSIM data plan
// or a download before a trip. Every entry is HOLD until the owner approves
// it. No research figure is repeated here (public repository).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 16,
  engineId: 'EVERYDAY', category: 'travel', family: 'data', sourceIds: [], sources: [],
  ...o,
});

const UNIT_NAMES = [
  ['bit', 'bits (bit)'], ['B', 'bytes (B)'],
  ['kB', 'kilobytes (kB)'], ['MB', 'megabytes (MB)'], ['GB', 'gigabytes (GB)'], ['TB', 'terabytes (TB)'],
  ['KiB', 'kibibytes (KiB)'], ['MiB', 'mebibytes (MiB)'], ['GiB', 'gibibytes (GiB)'], ['TiB', 'tebibytes (TiB)'],
];
const UNIT_TERMS = {
  bit: 'Bit', B: 'Byte (B)', kB: 'Kilobyte (kB)', MB: 'Megabyte (MB)', GB: 'Gigabyte (GB)', TB: 'Terabyte (TB)',
  KiB: 'Kibibyte (KiB)', MiB: 'Mebibyte (MiB)', GiB: 'Gibibyte (GiB)', TiB: 'Tebibyte (TiB)',
  bits: 'Bits', decimal: 'Decimal (1000)', binary: 'Binary (1024)',
};

export function TOOLS() {
  return [
    base({
      id: 'DS001', slug: 'data-size-converter', fn: 'dsDataSize',
      name: 'Data Size Converter', line: 'MB to GB, GB to GiB and every other data unit',
      title: 'MB to GB Converter: Data Size in Decimal and Binary Units | LIVDAR',
      description: 'Convert MB to GB, GB to MB and any data size between bits, bytes, kB, MB, GB, TB and the binary KiB, MiB, GiB and TiB, and see why the same data can show two sizes.',
      h1: 'Data size converter: MB to GB and more',
      intro: 'Type an amount of data and pick its unit. The result shows it in every unit, decimal and binary.',
      terms: UNIT_TERMS,
      inputs: [
        f('value', 'number', { label: 'Amount of data', default: 1500, exclusiveMin: 0, max: 1e12 }),
        f('unit', 'select', {
          label: 'Unit', default: 'MB', options: opts(UNIT_NAMES),
          presets: { bit: { value: 8000 }, B: { value: 1024 }, kB: { value: 500 }, MB: { value: 1500 }, GB: { value: 1 }, TB: { value: 1 }, KiB: { value: 512 }, MiB: { value: 512 }, GiB: { value: 64 }, TiB: { value: 1 } },
        }),
      ],
      output: {
        headline: { path: 'best', format: 'qty', label: 'In the most readable unit' },
        stats: [
          { path: 'gb', format: 'qty', label: 'In GB (1 GB = 1000 MB)' },
          { path: 'gib', format: 'qty', label: 'In GiB (1 GiB = 1024 MiB)' },
          { path: 'binary', format: 'qty', label: 'Readable binary unit (KiB, MiB, GiB)' },
          { path: 'bytes', format: 'qty', label: 'Bytes' },
          { path: 'bits', format: 'qty', label: 'Bits' },
        ],
        table: {
          path: 'rows',
          columns: [
            { path: 'unit', label: 'Unit', format: 'term' },
            { path: 'system', label: 'System', format: 'term' },
            { path: 'value', label: 'Amount', format: 'qty' },
          ],
        },
      },
      answer: '1,500 MB is 1.5 GB in decimal units, where 1 GB = 1,000 MB, and about 1.4 GiB in binary units, where 1 GiB = 1,024 MiB. Both systems are in use: storage makers count in thousands, some operating systems count in 1,024s but still write GB, and carriers and eSIM sellers differ, with many billing 1 GB as 1,024 MB. If a plan counts 1 GB as 1,000 MB, a phone that reports binary units shows it as about 0.93 GB. Check your plan\'s terms.',
      method: [
        'Every amount is turned into bits first: 1 byte = 8 bits.',
        'Decimal (SI) units multiply by 1000: 1 kB = 1000 bytes, 1 MB = 1000 kB, 1 GB = 1000 MB, 1 TB = 1000 GB.',
        'Binary (IEC) units multiply by 1024: 1 KiB = 1024 bytes, 1 MiB = 1024 KiB, 1 GiB = 1024 MiB, 1 TiB = 1024 GiB.',
        'The headline uses the largest unit of the same system in which the amount is at least 1. Units in which the amount is below 0.000001 are left out of the table.',
      ],
      limits: [
        'How a plan counts its data is set in its terms, and practice varies: many carriers and eSIM sellers bill 1 GB as 1,024 MB, others as 1,000 MB. Check your plan\'s terms if the difference matters.',
        'A phone or app may round the figure, count only some traffic, or reset on a different day from the carrier, so its counter can differ from the carrier\'s.',
      ],
      examples: [
        { id: 'mb-gb', title: '1,500 MB in GB', input: { value: 1500, unit: 'MB' } },
        { id: 'plan', title: 'A 1 GB data plan in binary units', input: { value: 1, unit: 'GB' } },
        { id: 'storage', title: '64 GiB shown by a computer, in GB', input: { value: 64, unit: 'GiB' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['travel-data-usage-calculator', 'download-time-calculator'],
    }),
    base({
      id: 'DS002', slug: 'download-time-calculator', fn: 'dsDownloadTime',
      name: 'Download Time Calculator', line: 'How long a file takes at your connection speed',
      title: 'Download Time Calculator: File Size and Internet Speed | LIVDAR',
      description: 'Work out how long a download takes from the file size and your connection speed in kbps, Mbps, Gbps or MB/s, with a typical protocol overhead and 3G to fibre speeds.',
      h1: 'Download time calculator',
      intro: 'Enter the size of the file and the speed of your connection, for example from a speed test.',
      terms: { g3: '3G (about 2 Mbps)', g4: '4G (about 20 Mbps)', g5: '5G (about 100 Mbps)', fibre: 'Home fibre (about 300 Mbps)' },
      inputs: [
        f('size', 'number', { label: 'File size', default: 5, exclusiveMin: 0, max: 1e6 }),
        f('sizeUnit', 'select', {
          label: 'Size unit', default: 'GB', options: opts(UNIT_NAMES.filter(([u]) => u !== 'bit' && u !== 'B')),
          presets: { kB: { size: 500 }, MB: { size: 250 }, GB: { size: 5 }, TB: { size: 1 }, KiB: { size: 512 }, MiB: { size: 512 }, GiB: { size: 4 }, TiB: { size: 1 } },
        }),
        f('speed', 'number', { label: 'Connection speed', default: 100, exclusiveMin: 0, max: 1e6 }),
        f('speedUnit', 'select', {
          label: 'Speed unit', default: 'Mbps',
          // A MB/s figure from a download manager is already file data: no overhead.
          presets: { kbps: { speed: 512, overheadPct: 10 }, Mbps: { speed: 100, overheadPct: 10 }, Gbps: { speed: 1, overheadPct: 10 }, MBps: { speed: 12.5, overheadPct: 0 } },
          options: opts([['kbps', 'kbps (kilobits per second)'], ['Mbps', 'Mbps (megabits per second)'], ['Gbps', 'Gbps (gigabits per second)'], ['MBps', 'MB/s (megabytes per second)']]),
        }),
        f('overheadPct', 'number', { label: 'Protocol overhead', suffix: '%', default: 10, min: 0, max: 50, hint: 'The share of the speed used by the network itself. Use 0 for a MB/s figure a download manager shows.' }),
      ],
      output: {
        headline: { path: 'time', format: 'text', label: 'Download time' },
        stats: [
          { path: 'seconds', format: 'num1', label: 'In seconds' },
          { path: 'minutes', format: 'num2', label: 'In minutes' },
          { path: 'effectiveMbps', format: 'num2', label: 'Speed left for the file (Mbps)' },
          { path: 'effectiveMBps', format: 'num2', label: 'Speed left for the file (MB/s)' },
          { path: 'megabits', format: 'num2', label: 'File size in megabits' },
        ],
        table: {
          path: 'table',
          columns: [
            { path: 'connection', label: 'Illustrative connection', format: 'term' },
            { path: 'mbps', label: 'Speed (Mbps)', format: 'int' },
            { path: 'time', label: 'Download time', format: 'text' },
          ],
        },
      },
      answer: 'Download time is the file size in bits divided by the speed left for file data. A 5 GB file is 40,000 megabits. On a 100 Mbps connection with a typical 10% protocol overhead, 90 Mbps carry the file, so it takes 40,000 / 90 = 444 seconds, about 7 min 24 s. Speeds are in megabits (Mbps) and file sizes in megabytes (MB): 1 MB/s is 8 Mbps.',
      method: [
        'File size in bits = size x bytes per unit x 8 (1 GB = 1,000,000,000 bytes, 1 GiB = 1,073,741,824 bytes).',
        'Speed in bits per second: 1 kbps = 1000, 1 Mbps = 1,000,000, 1 Gbps = 1,000,000,000 and 1 MB/s = 8,000,000.',
        'Time = file bits / (speed x (1 - overhead / 100)). The 10% default is a common rule of thumb for TCP/IP and other protocol overhead, not a measured value.',
        'The comparison table uses round illustrative speeds for 3G, 4G, 5G and home fibre, not measurements of any network.',
      ],
      limits: [
        'Real speeds change with the network, the signal, the time of day and the server you download from, so a speed test only gives a snapshot.',
        'Mobile and hotel networks often deliver much less than the advertised speed, and some eSIM plans slow down after a set amount of data.',
        'If you enter the MB/s a download manager shows, that is already file data: set the overhead to 0.',
      ],
      examples: [
        { id: 'game', title: '5 GB at 100 Mbps', input: { size: 5, sizeUnit: 'GB', speed: 100, speedUnit: 'Mbps', overheadPct: 10 } },
        { id: 'maps', title: 'Offline maps: 250 MB on 4G at 20 Mbps', input: { size: 250, sizeUnit: 'MB', speed: 20, speedUnit: 'Mbps', overheadPct: 10 } },
        { id: 'backup', title: '100 GB at 12.5 MB/s', input: { size: 100, sizeUnit: 'GB', speed: 12.5, speedUnit: 'MBps', overheadPct: 0 } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['travel-data-usage-calculator', 'data-size-converter'],
    }),
  ];
}

export const ART = {
  'data-size-converter': ['units of digital data stacked from small to large', 'clay blocks stacked in growing sizes beside a smartphone, a memory card and a small SIM card'],
  'download-time-calculator': ['a file downloading over a fast connection', 'a clay smartphone and laptop, a download arrow, an hourglass and a wifi signal tower'],
};
