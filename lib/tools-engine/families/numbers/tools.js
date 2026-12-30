// Family numbers: tool definitions (owned by its builder).
// Number bases, bytes and text, Unix timestamps, IPv4 subnets, leap years,
// character counts, numbers in words, colour codes and aspect ratios. Every
// entry is HOLD until the owner approves it. Text the reader types is read in
// the page only: it is never stored, put in a link or sent to analytics. No
// research figure is repeated here (public repository).

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 24,
  engineId: 'EVERYDAY', category: 'everyday', family: 'numbers', sourceIds: [], sources: [],
  ...o,
});

const WEEKDAYS = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
const MASK = (p) => [24, 16, 8, 0].map((s) => (((p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0) >>> s) & 255)).join('.');
const PREFIXES = Array.from({ length: 33 }, (_, p) => p);
const group3 = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export function TOOLS() {
  return [
    base({
      id: 'NB001', slug: 'number-base-converter', fn: 'nbNumberBase',
      name: 'Number Base Converter', line: 'Binary, octal, decimal, hex and any base from 2 to 36',
      title: 'Number Base Converter: Binary, Decimal, Hex, Octal | LIVDAR',
      description: 'Convert a whole number between binary, octal, decimal, hexadecimal or any base from 2 to 36, exactly for long numbers, with the place value working shown.',
      h1: 'Number base converter',
      intro: 'Type a whole number, say which base it is written in and pick the base you want. Spaces and underscores between digit groups are ignored.',
      inputs: [
        f('value', 'text', { label: 'Number', default: '255', maxLength: 100, hint: 'Up to 64 digits. A 0b, 0o or 0x prefix is read in base 2, 8 or 16.' }),
        f('from', 'integer', { label: 'Written in base', default: 10, min: 2, max: 36, hint: '2 binary, 8 octal, 10 decimal, 16 hexadecimal' }),
        f('to', 'integer', { label: 'Convert to base', default: 16, min: 2, max: 36 }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'In the chosen base' },
        stats: [
          { path: 'decimal', format: 'text', label: 'Decimal (base 10)' },
          { path: 'binary', format: 'text', label: 'Binary (base 2), in groups of 4' },
          { path: 'octal', format: 'text', label: 'Octal (base 8)' },
          { path: 'hex', format: 'text', label: 'Hexadecimal (base 16)' },
          { path: 'targetDigits', format: 'int', label: 'Digits in the result' },
          { path: 'bits', format: 'int', label: 'Bits needed' },
          { path: 'bytes', format: 'int', label: 'Bytes needed' },
        ],
        table: {
          path: 'rows',
          columns: [
            { path: 'digit', label: 'Digit', format: 'text' },
            { path: 'digitValue', label: 'Digit value', format: 'int' },
            { path: 'power', label: 'Place', format: 'text' },
            { path: 'placeValue', label: 'Place value', format: 'text' },
            { path: 'contribution', label: 'Digit x place value', format: 'text' },
          ],
        },
      },
      answer: '255 in decimal is FF in hexadecimal, 377 in octal and 11111111 in binary. Each digit is worth its value times a power of the base: 255 = 2 x 100 + 5 x 10 + 5 x 1. Going the other way, 255 = 15 x 16 + 15, and 15 is written F in hexadecimal, so 255 is FF. Eight bits, one byte, hold it.',
      method: [
        'Reading: a number with digits d(n) ... d(1) d(0) in base b is d(n) x b^n + ... + d(1) x b + d(0). The table shows this working for the number you typed.',
        'Writing: the value is divided by the target base again and again; the remainders, read from last to first, are the digits.',
        'Digits above 9 are the letters A to Z (A = 10, F = 15, Z = 35), upper or lower case.',
        'The arithmetic uses whole numbers of any size (BigInt), so long values stay exact rather than being rounded to about 16 significant digits.',
      ],
      limits: [
        'Whole numbers only: fractions such as 0.1 are not converted, because many of them never end in another base.',
        'A minus sign is kept in front of the result. Computers store negative numbers as two\'s complement in a fixed width, which this tool does not apply.',
        'Up to 64 digits in the base you type in.',
      ],
      examples: [
        { id: 'dec-hex', title: '255 in hexadecimal', input: { value: '255', from: 10, to: 16 } },
        { id: 'bin-dec', title: 'Binary 1011 0110 in decimal', input: { value: '1011 0110', from: 2, to: 10 } },
        { id: 'hex-dec', title: 'Hex DEADBEEF in decimal', input: { value: 'DEADBEEF', from: 16, to: 10 } },
      ],
      cta: 'work', cta2: 'pulse', related: ['binary-to-text-converter', 'hex-color-converter', 'data-size-converter'],
    }),
    base({
      id: 'NB002', slug: 'binary-to-text-converter', fn: 'nbBinaryText',
      name: 'Binary to Text Converter', line: 'Text to binary, hex or decimal bytes (UTF-8) and back',
      title: 'Binary to Text Converter: Text to Binary, Hex and Bytes | LIVDAR',
      description: 'Turn text into binary, hex or decimal byte codes in UTF-8, or decode byte codes back into text, with each character and its bytes shown in a table.',
      h1: 'Binary to text converter',
      intro: 'Paste byte codes and pick their format, or switch the direction to turn text into codes. Your text stays in this page: it is not saved or sent anywhere.',
      terms: { space: 'Space', control: 'Control character', invalid: 'Invalid byte', utf8ok: 'Valid UTF-8', utf8bad: 'Not valid UTF-8' },
      inputs: [
        f('mode', 'select', {
          label: 'Direction', default: 'decode',
          options: opts([['decode', 'Byte codes to text'], ['encode', 'Text to byte codes']]),
          presets: { encode: { input: 'Hi' }, decode: { input: '01001000 01101001' } },
        }),
        f('format', 'select', {
          label: 'Code format', default: 'bin',
          options: opts([['bin', 'Binary (8 bits per byte)'], ['hex', 'Hexadecimal'], ['dec', 'Decimal (0 to 255)']]),
          presets: { bin: { input: '01001000 01101001' }, hex: { input: '48 69' }, dec: { input: '72 105' } },
        }),
        f('input', 'text', { label: 'Byte codes or text', default: '01001000 01101001', maxLength: 2400, hint: 'Byte codes separated by spaces or commas, or one run of digits. Up to 256 bytes.' }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'binary', format: 'text', label: 'Binary' },
          { path: 'hex', format: 'text', label: 'Hexadecimal' },
          { path: 'decimal', format: 'text', label: 'Decimal' },
          { path: 'bytes', format: 'int', label: 'Bytes' },
          { path: 'characters', format: 'int', label: 'Characters' },
          { path: 'utf8', format: 'term', label: 'Encoding check' },
        ],
        table: {
          path: 'rows',
          columns: [
            { path: 'char', label: 'Character', format: 'term' },
            { path: 'codePoint', label: 'Unicode code point', format: 'text' },
            { path: 'hex', label: 'UTF-8 bytes (hex)', format: 'text' },
            { path: 'binary', label: 'Binary', format: 'text' },
            { path: 'decimal', label: 'Decimal', format: 'text' },
          ],
        },
      },
      answer: 'The binary 01001000 01101001 is the text "Hi". Each group of 8 bits is one byte: 01001000 = 72 (hex 48), the letter H in UTF-8, and 01101001 = 105 (hex 69), the letter i. Letters outside basic Latin take more bytes: the euro sign is U+20AC and needs three, E2 82 AC in hex or 11100010 10000010 10101100 in binary.',
      method: [
        'Text to codes: the text is encoded as UTF-8 (RFC 3629), which uses one byte for ASCII characters and two to four bytes for other characters. Each byte is written in binary (8 digits), hexadecimal (2 digits) or decimal (0 to 255).',
        'Codes to text: the codes are read as bytes and decoded as UTF-8. Separators can be spaces, commas or semicolons; prefixes such as 0x, \\x, % and 0b are ignored, and one long run of binary or hex digits is split every 8 or 2 digits.',
        'The table lists each character with its Unicode code point and its bytes, up to 64 characters.',
      ],
      limits: [
        'UTF-8 only. Text saved in older encodings (Latin-1, Windows-1252, Shift JIS) gives different bytes above code 127.',
        'Bytes that are not valid UTF-8 are shown as the replacement character and marked in the table.',
        'Up to 256 bytes at a time; line breaks typed in the box become spaces.',
      ],
      examples: [
        { id: 'hi', title: '"Hi" to binary', input: { mode: 'encode', format: 'bin', input: 'Hi' } },
        { id: 'euro', title: 'The euro sign to hex', input: { mode: 'encode', format: 'hex', input: 'Price: 5 €' } },
        { id: 'decode', title: 'Binary codes back to text', input: { mode: 'decode', format: 'bin', input: '01001100 01001001 01010110 01000100 01000001 01010010' } },
      ],
      cta: 'work', cta2: 'pulse', related: ['number-base-converter', 'character-counter', 'data-size-converter'],
    }),
    base({
      id: 'NB003', slug: 'unix-timestamp-converter', fn: 'nbUnixTime',
      name: 'Unix Timestamp Converter', line: 'Epoch seconds or milliseconds to a UTC date and back',
      title: 'Unix Timestamp Converter: Epoch Time to Date and Back | LIVDAR',
      description: 'Convert a Unix timestamp in seconds or milliseconds to a UTC date, time and weekday, or a UTC date and time to a timestamp, with your local time alongside.',
      h1: 'Unix timestamp converter',
      intro: 'Paste a timestamp in seconds or milliseconds, or switch the direction and enter a date and time in UTC.',
      terms: {
        ...WEEKDAYS,
        fits: 'Yes (until 19 January 2038)', overflows: 'No, outside the signed 32-bit range',
        iso: 'ISO 8601 (UTC)', http: 'HTTP date (RFC 9110, GMT)', unixS: 'Unix time in seconds', unixMs: 'Unix time in milliseconds',
        unixUs: 'Unix time in microseconds', days: 'Days since 1 January 1970', excel: 'Spreadsheet serial date (1900 system)',
      },
      inputs: [
        f('mode', 'select', { label: 'Convert', default: 'fromTimestamp', options: opts([['fromTimestamp', 'A timestamp to a date'], ['toTimestamp', 'A date to a timestamp']]) }),
        f('timestamp', 'integer', { label: 'Unix timestamp', default: 1767225600, min: -62135596800000, max: 253402300799999, crossCheck: true, hint: 'Seconds have 10 digits today, milliseconds 13.' }),
        f('unit', 'select', {
          label: 'Timestamp unit', default: 's', options: opts([['s', 'Seconds'], ['ms', 'Milliseconds']]),
          presets: { s: { timestamp: 1767225600 }, ms: { timestamp: 1767225600000 } },
        }),
        f('date', 'date', { label: 'Date (UTC)', default: '@today' }),
        f('time', 'time', { label: 'Time (UTC)', default: '00:00' }),
        f('seconds', 'integer', { label: 'Seconds', default: 0, min: 0, max: 59, advanced: true }),
        f('zone', 'zone', { label: 'Also show the time in', default: '@local', advanced: true }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'isoUtc', format: 'text', label: 'Date and time (ISO 8601, UTC)' },
          { path: 'seconds', format: 'text', label: 'Unix time in seconds' },
          { path: 'milliseconds', format: 'text', label: 'Unix time in milliseconds' },
          { path: 'weekday', format: 'term', label: 'Weekday (UTC)' },
          { path: 'timeUtc', format: 'text', label: 'Time (UTC)' },
          { path: 'local', format: 'text', label: 'Local time in the chosen zone' },
          { path: 'int32', format: 'term', label: 'Fits a signed 32-bit timestamp' },
        ],
        table: {
          path: 'formats',
          columns: [
            { path: 'format', label: 'Format', format: 'term' },
            { path: 'value', label: 'Value', format: 'text' },
          ],
        },
      },
      answer: 'Unix timestamp 1767225600 is 2026-01-01T00:00:00Z, midnight UTC on Thursday 1 January 2026: 1,767,225,600 seconds are exactly 20,454 days of 86,400 seconds after 1 January 1970. In milliseconds the same instant is 1767225600000. The last second a signed 32-bit timestamp can hold, 2147483647, is 19 January 2038 at 03:14:07 UTC.',
      method: [
        'Unix time counts the seconds since 1970-01-01T00:00:00Z (the epoch); before it the count is negative. Milliseconds are seconds x 1,000.',
        'Every day counts exactly 86,400 seconds, so date = epoch + timestamp / 86,400 days, in the Gregorian calendar, in UTC.',
        'The local time uses the time zone rules built into your browser (the IANA database), including daylight saving time on that date.',
        'The spreadsheet serial date counts days from 30 December 1899 (serial 1 = 1 January 1900 in the 1900 date system), with the time of day as a fraction; it is shown from 1 March 1900, where that system counts correctly.',
      ],
      limits: [
        'Leap seconds are not counted, as in Unix time itself: the 27 leap seconds added from 1972 to 2016 do not appear in the count.',
        'The date and time you enter are read as UTC. To convert a local time in a zone, use the time zone converter first.',
        'Years 1 to 9999 only. Dates before the Gregorian calendar was adopted are shown in that calendar anyway.',
      ],
      examples: [
        { id: 'new-year', title: 'Timestamp 1767225600', input: { mode: 'fromTimestamp', timestamp: 1767225600, unit: 's' } },
        { id: 'millis', title: 'Milliseconds: 1700000000000', input: { mode: 'fromTimestamp', timestamp: 1700000000000, unit: 'ms' } },
        { id: 'y2038', title: '19 January 2038 03:14:07 UTC to a timestamp', input: { mode: 'toTimestamp', date: '2038-01-19', time: '03:14', seconds: 7 } },
      ],
      cta: 'work', cta2: 'pulse', related: ['time-zone-converter', 'date-calculator', 'day-of-the-year-calculator', 'world-clock'],
    }),
    base({
      id: 'NB004', slug: 'ip-subnet-calculator', fn: 'nbSubnet',
      name: 'IP Subnet Calculator', line: 'IPv4 network, broadcast, host range and subnets from a CIDR prefix',
      title: 'IP Subnet Calculator: IPv4 CIDR, Netmask and Host Range | LIVDAR',
      description: 'Enter an IPv4 address with a CIDR prefix or netmask to get the network, broadcast, first and last host, host count, wildcard mask and a table of subnets.',
      h1: 'IPv4 subnet calculator',
      intro: 'Type an IPv4 address and pick the prefix, or type the address as 192.168.1.10/24 or with its netmask. Pick a longer prefix to split the network into subnets.',
      terms: {
        network: 'The network address', broadcastAddress: 'The broadcast address', host: 'A host address',
        public: 'Public (global) address', private: 'Private (RFC 1918)', shared: 'Shared carrier-grade NAT (RFC 6598)', loopback: 'Loopback (this computer)',
        linkLocal: 'Link-local (RFC 3927)', documentation: 'Documentation only (RFC 5737)', benchmarking: 'Benchmark testing (RFC 2544)',
        multicast: 'Multicast', reserved: 'Reserved for future use', broadcast: 'Limited broadcast', thisNetwork: '"This network" (RFC 791)', ietf: 'IETF protocol assignments',
        A: 'Class A', B: 'Class B', C: 'Class C', D: 'Class D (multicast)', E: 'Class E (reserved)',
      },
      inputs: [
        f('address', 'text', { label: 'IPv4 address', default: '192.168.1.10', maxLength: 40, hint: 'A /prefix or a netmask after the address replaces the prefix below.' }),
        f('prefix', 'select', { label: 'Prefix (netmask)', default: '24', options: PREFIXES.map((p) => ({ value: String(p), label: `/${p} (${MASK(p)})` })) }),
        f('split', 'select', { label: 'Split into subnets of', default: '26', options: PREFIXES.map((p) => ({ value: String(p), label: `/${p} (${group3(2 ** (32 - p))} addresses each)` })) }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Network (CIDR)' },
        stats: [
          { path: 'netmask', format: 'text', label: 'Netmask' },
          { path: 'wildcard', format: 'text', label: 'Wildcard mask' },
          { path: 'broadcast', format: 'text', label: 'Broadcast address' },
          { path: 'firstHost', format: 'text', label: 'First usable host' },
          { path: 'lastHost', format: 'text', label: 'Last usable host' },
          { path: 'usableHosts', format: 'int', label: 'Usable hosts' },
          { path: 'totalAddresses', format: 'int', label: 'Addresses in the network' },
          { path: 'role', format: 'term', label: 'Your address is' },
          { path: 'scope', format: 'term', label: 'Address range' },
          { path: 'ipClass', format: 'term', label: 'Historic class' },
          { path: 'addressBinary', format: 'text', label: 'Address in binary' },
          { path: 'maskBinary', format: 'text', label: 'Netmask in binary' },
          { path: 'subnets', format: 'int', label: 'Subnets after the split' },
        ],
        table: {
          path: 'rows',
          columns: [
            { path: 'subnet', label: 'Subnet', format: 'text' },
            { path: 'first', label: 'First host', format: 'text' },
            { path: 'last', label: 'Last host', format: 'text' },
            { path: 'broadcast', label: 'Broadcast', format: 'text' },
            { path: 'hosts', label: 'Usable hosts', format: 'int' },
          ],
        },
      },
      answer: '192.168.1.10/24 is in the network 192.168.1.0 with netmask 255.255.255.0: 256 addresses, of which 254 are usable hosts, from 192.168.1.1 to 192.168.1.254, and 192.168.1.255 is the broadcast address. A /26 split gives 2^(26 - 24) = 4 subnets of 64 addresses, each with 62 usable hosts.',
      method: [
        'Netmask = the prefix length in ones followed by zeros (/24 = 255.255.255.0); wildcard mask = the netmask inverted.',
        'Network = address AND netmask; broadcast = network OR wildcard. Usable hosts = 2^(32 - prefix) - 2, from network + 1 to broadcast - 1.',
        'A /31 has two usable addresses for point to point links (RFC 3021) and no broadcast; a /32 is a single host.',
        'Splitting into a longer prefix gives 2^(new prefix - prefix) subnets; the table lists them in order, up to 64 rows.',
        'Address ranges follow the IANA special purpose address registry (RFC 6890). Classes A to E come from the first octet and are historic: routing has used CIDR since 1993.',
      ],
      limits: [
        'IPv4 only; IPv6 addresses are not handled.',
        'Leading zeros in an octet are read as decimal (010 is 10), although some systems read them as octal.',
        'Whether hosts can use an address also depends on the router and the network: some reserve addresses for gateways or DHCP.',
      ],
      examples: [
        { id: 'home', title: '192.168.1.10/24 split into /26', input: { address: '192.168.1.10', prefix: '24', split: '26' } },
        { id: 'mask', title: '10.0.0.1 with netmask 255.255.255.252', input: { address: '10.0.0.1 255.255.255.252', prefix: '24', split: '30' } },
        { id: 'office', title: '172.16.5.4/20 split into /22', input: { address: '172.16.5.4/20', prefix: '24', split: '22' } },
      ],
      cta: 'work', cta2: 'pulse', related: ['number-base-converter', 'download-time-calculator', 'data-size-converter'],
    }),
    base({
      id: 'NB005', slug: 'leap-year-checker', fn: 'nbLeapYear',
      name: 'Leap Year Checker', line: 'Is it a leap year, why, and the next and previous ones',
      title: 'Leap Year Checker: Is It a Leap Year? | LIVDAR',
      description: 'Check whether any year from 1 to 9999 is a leap year under the Gregorian rule, with the reason, the days in February and the next and previous leap years.',
      h1: 'Is it a leap year?',
      intro: 'Type a year. The result gives the rule that decides it and lists the next leap years with the weekday of 29 February.',
      terms: {
        ...WEEKDAYS,
        leap: 'Leap year', common: 'Not a leap year (common year)',
        div400: 'Divisible by 400, so a leap year', div100: 'Divisible by 100 but not by 400, so not a leap year',
        div4: 'Divisible by 4 and not by 100, so a leap year', notDiv4: 'Not divisible by 4, so not a leap year',
      },
      inputs: [f('year', 'integer', { label: 'Year', default: 2028, min: 1, max: 9999 })],
      output: {
        headline: { path: 'headline', format: 'term', label: 'Answer' },
        stats: [
          { path: 'reason', format: 'term', label: 'Why' },
          { path: 'febDays', format: 'int', label: 'Days in February' },
          { path: 'daysInYear', format: 'int', label: 'Days in the year' },
          { path: 'feb29', format: 'term', label: '29 February falls on a' },
          { path: 'previous', format: 'text', label: 'Previous leap year' },
          { path: 'next', format: 'text', label: 'Next leap year' },
        ],
        table: {
          path: 'table',
          columns: [
            { path: 'year', label: 'Leap year', format: 'text' },
            { path: 'weekday', label: '29 February is a', format: 'term' },
          ],
        },
      },
      answer: '2028 is a leap year: it is divisible by 4 and is not a century year, so February has 29 days and the year 366. 29 February 2028 is a Tuesday. Century years need more: 2100 is divisible by 100 but not by 400, so it is not a leap year, while 2000 was, because it is divisible by 400.',
      method: [
        'Gregorian rule: a year is a leap year if it is divisible by 4, except years divisible by 100, which are leap years only if they are also divisible by 400.',
        'This gives 97 leap years every 400 years and an average year of 365.2425 days, close to the solar year.',
        'Weekdays are computed for the proleptic Gregorian calendar.',
      ],
      limits: [
        'The Gregorian rule is applied to every year. Before 1582, and in countries that adopted the calendar later, the Julian calendar counted every fourth year as a leap year, including 1700, 1800 and 1900.',
        'Other calendars (Hebrew, Islamic, Chinese, Persian) have their own leap years and are not covered here.',
      ],
      examples: [
        { id: 'y2028', title: 'Is 2028 a leap year?', input: { year: 2028 } },
        { id: 'y2100', title: 'Is 2100 a leap year?', input: { year: 2100 } },
        { id: 'y2000', title: 'Was 2000 a leap year?', input: { year: 2000 } },
      ],
      cta: 'pulse', cta2: 'work', related: ['day-of-the-year-calculator', 'weeks-in-a-year', 'date-calculator', 'age-calculator'],
    }),
    base({
      id: 'NB006', slug: 'character-counter', fn: 'nbCharCount',
      name: 'Character Counter', line: 'Characters, words, sentences, reading time and SMS length',
      title: 'Character Counter: Characters, Words and SMS Length | LIVDAR',
      description: 'Count characters with and without spaces, words, sentences and reading time, and check text against SMS, title tag and meta description lengths.',
      h1: 'Character counter',
      intro: 'Paste or type your text. It is counted in this page only: nothing is saved or sent anywhere.',
      terms: {
        gsm7: 'GSM-7 (160 characters per SMS)', ucs2: 'Unicode UCS-2 (70 characters per SMS)',
        smsGsm: 'One SMS (GSM-7 characters)', smsUcs: 'One SMS (Unicode characters)', titleTag: 'Page title (guideline)', metaDescription: 'Meta description (guideline)',
      },
      inputs: [
        f('text', 'text', { label: 'Text', default: 'Pack light, check your passport and download offline maps before you fly. Safe travels!', maxLength: 5000 }),
        f('wpm', 'integer', { label: 'Reading speed', suffix: 'words per minute', default: 200, min: 50, max: 1000, advanced: true, hint: '200 words per minute is a common convention for adult silent reading.' }),
      ],
      output: {
        headline: { path: 'headline', format: 'int', label: 'Characters' },
        stats: [
          { path: 'noSpaces', format: 'int', label: 'Characters without spaces' },
          { path: 'words', format: 'int', label: 'Words' },
          { path: 'sentences', format: 'int', label: 'Sentences' },
          { path: 'readingTime', format: 'text', label: 'Reading time' },
          { path: 'smsEncoding', format: 'term', label: 'SMS encoding' },
          { path: 'smsSegments', format: 'int', label: 'SMS messages needed' },
          { path: 'utf16', format: 'int', label: 'UTF-16 code units (what many form limits count)' },
          { path: 'utf8', format: 'int', label: 'Size in bytes (UTF-8)' },
        ],
        table: {
          path: 'limits',
          columns: [
            { path: 'field', label: 'Field', format: 'term' },
            { path: 'limit', label: 'Limit', format: 'int' },
            { path: 'used', label: 'Used', format: 'int' },
            { path: 'left', label: 'Left (below 0 is over)', format: 'int' },
          ],
        },
      },
      answer: 'The sample sentence "Pack light, check your passport and download offline maps before you fly. Safe travels!" has 87 characters, 74 without spaces, 14 words and 2 sentences. At 200 words per minute it takes about 4 seconds to read. It uses only GSM-7 characters, so it fits in one SMS of up to 160 characters, but it is 27 characters over a 60 character page title.',
      method: [
        'Characters are counted as a reader sees them (Unicode grapheme clusters): an emoji or a letter with an accent is one character. UTF-16 code units and UTF-8 bytes are shown too, because many forms and databases count those instead.',
        'Words are runs of text between spaces that contain a letter or a digit. Sentences end at . ! ? or an ellipsis followed by a space or the end; text after the last one counts as one more sentence.',
        'Reading time = words / reading speed. 200 words per minute is a common convention; change it under More options.',
        'SMS: if every character is in the GSM-7 alphabet (3GPP TS 23.038), one message holds 160 characters and each part of a longer one 153; characters such as € [ ] { } count twice. Any other character switches the message to UCS-2: 70 characters, or 67 per part, and an emoji counts twice.',
        'The page title (60) and meta description (155) lengths are common guidelines; search engines cut snippets by pixel width, not by a fixed count.',
      ],
      limits: [
        'The box is a single line: line breaks become spaces, so lines and paragraphs are not counted, and spaces at the start and end are ignored.',
        'Words are counted by spaces, so languages written without spaces (Chinese, Japanese, Thai) count a whole phrase as one word.',
        'Abbreviations such as "e.g." followed by a space are counted as sentence ends. Phones and carriers may also change special characters before sending an SMS.',
      ],
      examples: [
        { id: 'sample', title: 'A short travel tip', input: { text: 'Pack light, check your passport and download offline maps before you fly. Safe travels!' } },
        { id: 'sms-euro', title: 'An SMS with a euro sign', input: { text: 'Your room is ready. Balance due at check-in: 45 € [cash or card]. Reply YES to confirm.' } },
        { id: 'emoji', title: 'A message with an emoji', input: { text: 'Landed safely in Lisbon 🎉 see you at dinner!' } },
      ],
      cta: 'work', cta2: 'pulse', related: ['binary-to-text-converter', 'number-to-words-converter', 'data-size-converter'],
    }),
    base({
      id: 'NB007', slug: 'number-to-words-converter', fn: 'nbNumberWords',
      name: 'Number to Words Converter', line: 'Numbers in English words, cheque style and ordinals',
      title: 'Number to Words Converter: Cheque Style and Ordinals | LIVDAR',
      description: 'Write any number up to one quadrillion in English words, in US or British style, with decimals, the cheque wording with cents as /100 and the ordinal.',
      h1: 'Number to words converter',
      intro: 'Type a number with up to 6 decimals. Commas and spaces between digit groups are ignored.',
      terms: { units: 'Hundreds, tens and units', thousand: 'Thousands', million: 'Millions', billion: 'Billions', trillion: 'Trillions', quadrillion: 'Quadrillions' },
      inputs: [
        f('number', 'text', { label: 'Number', default: '1234.45', maxLength: 30 }),
        f('style', 'select', { label: 'Style', default: 'us', options: opts([['us', 'US (one hundred twenty)'], ['uk', 'British (one hundred and twenty)']]) }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'In words' },
        stats: [
          { path: 'cheque', format: 'text', label: 'On a cheque' },
          { path: 'ordinal', format: 'text', label: 'Ordinal' },
          { path: 'digits', format: 'text', label: 'In digits' },
        ],
        table: {
          path: 'groups',
          columns: [
            { path: 'scale', label: 'Group', format: 'term' },
            { path: 'digits', label: 'Digits', format: 'text' },
            { path: 'words', label: 'Words', format: 'text' },
          ],
        },
      },
      answer: '1,234.45 in words is "one thousand two hundred thirty-four point four five". On a cheque it is written "One thousand two hundred thirty-four and 45/100": the cents go as a fraction of 100. British English adds "and" after hundred: "one thousand two hundred and thirty-four". Numbers from 21 to 99 take a hyphen, as in thirty-four.',
      method: [
        'The whole part is split into groups of three digits from the right; each group is written as hundreds, tens and units and followed by its scale word (thousand, million, billion, trillion).',
        'US style writes 120 as "one hundred twenty"; British style adds "and" after hundred and before a last group below 100 ("one thousand and five").',
        'Decimals are read digit by digit after "point". The cheque line rounds to whole cents (half up) and writes them as a fraction of 100, with no other "and", so the "and" marks only the cents.',
        'Short scale: a billion is 1,000,000,000.',
      ],
      limits: [
        'Up to one quadrillion (10^15), with up to 6 decimals. A comma is read as a thousands separator, never as a decimal comma.',
        'English only. Some languages and older British texts use the long scale, where a billion is a million million.',
        'Check your bank\'s rules for writing cheques: some want the currency name or the word "only" added.',
      ],
      examples: [
        { id: 'cheque', title: '1,234.45 for a cheque', input: { number: '1234.45', style: 'us' } },
        { id: 'uk', title: '1,005 in British style', input: { number: '1005', style: 'uk' } },
        { id: 'big', title: '7,800,000,000 in words', input: { number: '7,800,000,000', style: 'us' } },
      ],
      cta: 'work', cta2: 'areas', related: ['percentage-calculator', 'number-base-converter', 'character-counter'],
    }),
    base({
      id: 'NB008', slug: 'hex-color-converter', fn: 'nbHexColor',
      name: 'HEX Color Converter', line: 'HEX, RGB, HSL and CMYK with WCAG contrast',
      title: 'HEX Color Converter: HEX to RGB, HSL, CMYK and Contrast | LIVDAR',
      description: 'Convert a colour between HEX, RGB, HSL, HSB and CMYK and check its WCAG contrast ratio with white and black text, with the AA and AAA results.',
      h1: 'HEX colour converter',
      intro: 'Type a colour as #1E90FF, rgb(30, 144, 255), hsl(210, 100%, 56%), hsb(...) or cmyk(88%, 44%, 0%, 0%).',
      terms: {
        white: 'White', black: 'Black', pass: 'Pass', fail: 'Fail',
        aaNormal: 'AA, normal text', aaLarge: 'AA, large text', aaaNormal: 'AAA, normal text', aaaLarge: 'AAA, large text', nonText: 'Icons and UI parts (AA)',
      },
      inputs: [f('color', 'text', { label: 'Colour', default: '#1E90FF', maxLength: 40, hint: 'Three numbers are read as RGB, four as CMYK.' })],
      output: {
        headline: { path: 'headline', format: 'text', label: 'HEX' },
        stats: [
          { path: 'rgb', format: 'text', label: 'RGB' },
          { path: 'hsl', format: 'text', label: 'HSL' },
          { path: 'hsb', format: 'text', label: 'HSB (HSV)' },
          { path: 'cmyk', format: 'text', label: 'CMYK (no colour profile)' },
          { path: 'contrastWhite', format: 'text', label: 'Contrast with white' },
          { path: 'contrastBlack', format: 'text', label: 'Contrast with black' },
          { path: 'bestText', format: 'term', label: 'More readable text colour on it' },
          { path: 'luminance', format: 'num3', label: 'Relative luminance (0 to 1)' },
        ],
        table: {
          path: 'checks',
          columns: [
            { path: 'check', label: 'WCAG check', format: 'term' },
            { path: 'required', label: 'Minimum ratio', format: 'text' },
            { path: 'white', label: 'With white', format: 'term' },
            { path: 'black', label: 'With black', format: 'term' },
          ],
        },
        figure: {
          label: 'The colour with white and black text', ratio: [2, 1],
          words: {
            sample: 'Normal size text on the colour, with the contrast ratio of each', whiteText: 'White text', blackText: 'Black text', colour: 'Colour',
          },
        },
        // The browser's colour control under the swatch: the colour picked is written into the input.
        picker: { input: 'color', path: 'headline', label: 'Pick a colour' },
      },
      answer: '#1E90FF is rgb(30, 144, 255): hex 1E = 30, 90 = 144 and FF = 255. In HSL it is hsl(210, 100%, 56%) and in CMYK about 88%, 44%, 0%, 0%. Its contrast ratio is 3.23:1 with white and 6.48:1 with black, so black text on it passes WCAG AA for normal text (4.5:1) and white text passes only for large text (3:1).',
      method: [
        'HEX to RGB: each pair of hex digits is one channel from 0 to 255 (#RGB shorthand doubles each digit). HSL, HSB and CMYK follow the standard formulas from RGB.',
        'Relative luminance (WCAG 2.x): each channel c / 255 becomes c / 12.92 if at most 0.04045, else ((c + 0.055) / 1.055)^2.4; L = 0.2126 R + 0.7152 G + 0.0722 B.',
        'Contrast ratio = (L lighter + 0.05) / (L darker + 0.05): with white (L = 1) it is 1.05 / (L + 0.05), with black (L = 0) it is (L + 0.05) / 0.05.',
        'WCAG 2.x minimums: 4.5:1 for normal text and 3:1 for large text (AA), 7:1 and 4.5:1 (AAA), 3:1 for icons and interface parts. Ratios are cut to two decimals, never rounded up.',
      ],
      limits: [
        'CMYK here is a plain formula: printed colour depends on the printer, the paper and the colour profile, so ask your printer for profiled values.',
        'HSL, HSB and CMYK are rounded to whole numbers, so converting them back can move a channel by one step.',
        'Transparency (alpha) is not handled. WCAG 3 is a draft with a different contrast method and is not used here.',
      ],
      examples: [
        { id: 'blue', title: '#1E90FF in RGB, HSL and CMYK', input: { color: '#1E90FF' } },
        { id: 'rgb', title: 'rgb(255, 99, 71) to HEX', input: { color: 'rgb(255, 99, 71)' } },
        { id: 'hsl', title: 'hsl(150, 60%, 35%) to HEX', input: { color: 'hsl(150, 60%, 35%)' } },
      ],
      cta: 'work', cta2: 'pulse', related: ['number-base-converter', 'aspect-ratio-calculator', 'paint-calculator'],
    }),
    base({
      id: 'NB009', slug: 'aspect-ratio-calculator', fn: 'nbAspectRatio',
      name: 'Aspect Ratio Calculator', line: 'Simplify a resolution or find the missing width or height',
      title: 'Aspect Ratio Calculator: Resolution, Width and Height | LIVDAR',
      description: 'Simplify a width and height to an aspect ratio such as 16:9, or find the missing width or height for a ratio, with a table of common screen sizes.',
      h1: 'Aspect ratio calculator',
      intro: 'Pick what to find. Width and height can be pixels or any other unit, as long as both use the same one.',
      terms: {
        landscape: 'Landscape (wider than tall)', portrait: 'Portrait (taller than wide)', square: 'Square',
        same: 'Same ratio', close: 'Within 1%', other: 'Different',
        vga: 'VGA', xga: 'XGA', sxga: 'SXGA', hd: 'HD (720p)', wxga: 'WXGA laptop', hdPlus: 'HD+', fhd: 'Full HD (1080p)', wuxga: 'WUXGA', qhd: 'QHD (1440p)', wqxga: 'WQXGA',
        uwfhd: 'Ultrawide Full HD (sold as 21:9)', uwqhd: 'Ultrawide QHD (sold as 21:9)', uhd4k: '4K UHD', dci4k: 'DCI 4K (cinema)', uhd8k: '8K UHD',
        portrait45: 'Portrait photo post (4:5)', vertical: 'Vertical video (9:16)',
      },
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'simplify', options: opts([['simplify', 'The ratio of a width and height'], ['findHeight', 'The height for a ratio and width'], ['findWidth', 'The width for a ratio and height']]) }),
        f('width', 'number', { label: 'Width', default: 1920, min: 0.0001, max: 100000 }),
        f('height', 'number', { label: 'Height', default: 1080, min: 0.0001, max: 100000 }),
        f('ratio', 'text', { label: 'Aspect ratio (to find a width or height)', default: '16:9', maxLength: 20, hint: 'For example 16:9, 4:3, 21:9 or 2.39:1.' }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Result' },
        stats: [
          { path: 'ratio', format: 'text', label: 'Aspect ratio (lowest terms)' },
          { path: 'decimal', format: 'text', label: 'As a decimal ratio' },
          { path: 'width', format: 'num2', label: 'Width' },
          { path: 'height', format: 'num2', label: 'Height' },
          { path: 'rounded', format: 'text', label: 'Rounded to whole pixels' },
          { path: 'nearest', format: 'text', label: 'Closest common ratio' },
          { path: 'orientation', format: 'term', label: 'Orientation' },
          { path: 'megapixels', format: 'num2', label: 'Megapixels' },
        ],
        table: {
          path: 'screens',
          columns: [
            { path: 'name', label: 'Common size', format: 'term' },
            { path: 'size', label: 'Pixels', format: 'text' },
            { path: 'ratio', label: 'Exact ratio', format: 'text' },
            { path: 'match', label: 'Compared with yours', format: 'term' },
          ],
        },
      },
      answer: '1920 x 1080 simplifies to 16:9: both numbers divide by their greatest common divisor, 120, giving 1920 / 120 = 16 and 1080 / 120 = 9. For a 16:9 frame 1280 pixels wide the height is 1280 x 9 / 16 = 720. Screens sold as 21:9 are not exact: 2560 x 1080 is 64:27 and 3440 x 1440 is 43:18.',
      method: [
        'Ratio = width : height divided by their greatest common divisor (decimals up to 4 places are scaled to whole numbers first).',
        'Missing height = width x ratio height / ratio width; missing width = height x ratio width / ratio height.',
        'The decimal ratio is width / height, written as x:1 (1.78:1 for 16:9). The closest common ratio is shown when yours is within 5% of one but not equal to it.',
        'The table lists standard display and video sizes with their exact ratios and marks those equal to yours or within 1%.',
      ],
      limits: [
        'Video encoders and some screens need whole, often even, pixel sizes: round the result and check what your software accepts.',
        'Marketing names are approximate: "21:9" screens are 64:27 or 43:18, and DCI 4K is 256:135 (about 1.9:1).',
        'Pixels are assumed to be square, as on almost all current screens and cameras.',
      ],
      examples: [
        { id: 'fhd', title: '1920 x 1080 as a ratio', input: { mode: 'simplify', width: 1920, height: 1080 } },
        { id: 'height', title: 'Height of a 16:9 frame 1280 wide', input: { mode: 'findHeight', width: 1280, ratio: '16:9' } },
        { id: 'cinema', title: 'Width of a 2.39:1 frame 800 high', input: { mode: 'findWidth', height: 800, ratio: '2.39:1' } },
      ],
      cta: 'work', cta2: 'pulse', related: ['hex-color-converter', 'cm-to-inches', 'square-footage-calculator'],
    }),
  ];
}

export const ART = {
  'number-base-converter': ['the same number written in different bases', 'a clay abacus beside rows of small round on and off switches and a stack of coloured counting blocks'],
  'binary-to-text-converter': ['letters turning into bytes', 'clay letter tiles without markings sliding into a row of small light bulbs, some lit and some off'],
  'unix-timestamp-converter': ['a running count of seconds since an epoch', 'a clay stopwatch beside a desk calendar with blank pages and a small globe'],
  'ip-subnet-calculator': ['a network split into smaller subnets', 'a clay network router with cables branching to four small boxes, each a different colour'],
  'leap-year-checker': ['the extra day of a leap year', 'a clay desk calendar with one extra page sticking out, a small frog leaping over it'],
  'character-counter': ['counting the characters of a message', 'a clay speech bubble on a smartphone with a small tally counter and a pencil'],
  'number-to-words-converter': ['writing a number out in words on a cheque', 'a blank clay cheque with a fountain pen and a few loose counting blocks'],
  'hex-color-converter': ['colour codes and contrast', 'a clay paint palette with colour swatches, a small eyedropper and a black and a white card'],
  'aspect-ratio-calculator': ['screens of different shapes', 'clay screens in wide, square and tall shapes with a small ruler and a set square'],
};
