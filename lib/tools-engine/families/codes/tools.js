// Family codes: QR codes and 1D barcodes drawn as SVG in the page from the
// engine's module data. What the reader types stays in the browser. Every
// entry is HOLD until the owner approves it.

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low', batch: 25,
  engineId: 'EVERYDAY', category: 'everyday', family: 'codes', sourceIds: [], sources: [],
  cta: 'work', cta2: 'pulse',
  ...o,
});
const LOCAL = 'The code is made in your browser. Nothing you type is stored or sent anywhere.';

export function TOOLS() {
  return [
    base({
      id: 'CD001', slug: 'qr-code-generator', fn: 'cdQr',
      name: 'QR Code Generator', line: 'Free QR codes for links, text, Wi-Fi, email and phone, as SVG',
      title: 'QR Code Generator: Links, Wi-Fi and Text, Free SVG | LIVDAR',
      description: 'Make a free QR code for a link, text, Wi-Fi login, email or phone number, with the error correction you need, and download it as a sharp SVG. No sign up, no tracking.',
      h1: 'QR code generator',
      intro: 'Choose what the code should hold and type it in. The QR code updates as you type; download the SVG to print it at any size.',
      inputs: [
        f('kind', 'select', { label: 'Content', default: 'url', options: opts([['url', 'Website link'], ['text', 'Plain text'], ['wifi', 'Wi-Fi network'], ['email', 'Email address'], ['phone', 'Phone number']]) }),
        f('text', 'text', { label: 'Link, text, email or phone', default: 'https://livdar.com', maxLength: 1500, showWhen: { field: 'kind', in: ['url', 'text', 'email', 'phone'] } }),
        f('ssid', 'text', { label: 'Wi-Fi network name', default: 'MyWiFi', maxLength: 32, showWhen: { field: 'kind', in: ['wifi'] } }),
        f('password', 'text', { label: 'Wi-Fi password', default: 'change-me-123', maxLength: 63, showWhen: { field: 'kind', in: ['wifi'] } }),
        f('security', 'select', { label: 'Wi-Fi security', default: 'WPA', options: opts([['WPA', 'WPA, WPA2 or WPA3'], ['WEP', 'WEP (old)'], ['nopass', 'No password']]), showWhen: { field: 'kind', in: ['wifi'] } }),
        f('hidden', 'boolean', { label: 'Hidden network', default: false, advanced: true, showWhen: { field: 'kind', in: ['wifi'] } }),
        f('level', 'select', { label: 'Error correction', default: 'M', options: opts([['L', 'L: about 7% can be damaged'], ['M', 'M: about 15%'], ['Q', 'Q: about 25%'], ['H', 'H: about 30%, for print with a logo']]), advanced: true }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'QR code' },
        visual: { path: 'code', label: 'QR code', file: 'qr-code.svg' },
        stats: [
          { path: 'content', format: 'text', label: 'Encoded content' }, { path: 'bytes', format: 'int', label: 'Bytes encoded' },
          { path: 'recover', format: 'int', label: 'Damage it can survive, %' },
        ],
      },
      answer: 'A short link such as https://livdar.com fits in a version 2 QR code of 25 x 25 modules at level M, which survives about 15% damage. Longer content needs a larger version, up to version 40 (177 x 177 modules); print each module at least 0.4 mm wide so phones can read it.',
      method: [
        'Encoding follows ISO/IEC 18004 in byte mode with UTF-8 text, using the open source qrcode-generator library (Kazuhiko Arase, MIT licence): the smallest version that fits, Reed-Solomon error correction at the level chosen and the mask with the lowest penalty.',
        'Wi-Fi codes use the common WIFI:T:...;S:...;P:...;; format that phone cameras read; special characters in the name and password are escaped.',
        'The SVG has a quiet zone of 4 modules, as the standard requires.',
      ],
      limits: [LOCAL, 'The code is static: it holds the content itself, so it never expires, but it cannot be changed or tracked after printing.', 'Test a printed code with two or three phones before you print many copies.', 'QR Code is a registered trademark of DENSO WAVE INCORPORATED.'],
      examples: [
        { id: 'url', title: 'A link', input: { kind: 'url', text: 'https://livdar.com' } },
        { id: 'wifi', title: 'Guest Wi-Fi', input: { kind: 'wifi', ssid: 'Guest', password: 'welcome2027', security: 'WPA' } },
        { id: 'text', title: 'Text at level H', input: { kind: 'text', text: 'Table 12', level: 'H' } },
      ],
      related: ['barcode-generator', 'character-counter', 'password-generator'],
    }),
    base({
      id: 'CD002', slug: 'barcode-generator', fn: 'cdBarcode',
      name: 'Barcode Generator', line: 'EAN-13, UPC-A, EAN-8 and Code 128 barcodes with the check digit',
      title: 'Barcode Generator: EAN-13, UPC-A, Code 128 as SVG | LIVDAR',
      description: 'Create EAN-13, UPC-A, EAN-8 or Code 128 barcodes, with the check digit added or verified, and download a sharp SVG for labels and print.',
      h1: 'Barcode generator',
      intro: 'Choose the barcode type and type the number or text. For EAN and UPC you can leave out the last digit: the check digit is added for you.',
      inputs: [
        f('type', 'select', { label: 'Barcode type', default: 'ean13', options: opts([['ean13', 'EAN-13 (retail, 13 digits)'], ['upca', 'UPC-A (US retail, 12 digits)'], ['ean8', 'EAN-8 (small packs, 8 digits)'], ['code128', 'Code 128 (letters and digits)']]) }),
        f('value', 'text', { label: 'Number or text', default: '400638133393', maxLength: 80 }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Barcode' },
        visual: { path: 'code', label: 'Barcode', file: 'barcode.svg' },
        stats: [{ path: 'check', format: 'int', label: 'Check digit or symbol' }, { path: 'checkNote', format: 'text', label: 'Check' }, { path: 'modules', format: 'int', label: 'Modules wide' }],
      },
      answer: 'For the 12 digits 400638133393 the EAN-13 check digit is 1, so the full barcode is 4006381333931: the digits are weighted 1, 3, 1, 3 from the left (3 for the last data digit), the sum is 89 and 90 minus 89 gives 1.',
      method: [
        'EAN-13, UPC-A and EAN-8 follow the GS1 General Specifications: left and right digit patterns, guard bars and the modulo 10 check digit with weights 3 and 1 from the right.',
        'Code 128 uses code set B (printable ASCII), the start code B, a modulo 103 check symbol and the stop pattern (ISO/IEC 15417).',
        'The SVG includes the quiet zones on both sides.',
      ],
      limits: [LOCAL, 'A barcode only works in shops if its number is registered: real EAN and UPC numbers are issued by GS1 to companies; do not invent one for products you sell.', 'Print at 100% size or larger and test with a scanner.'],
      examples: [
        { id: 'ean', title: 'EAN-13 with the check digit added', input: { type: 'ean13', value: '400638133393' } },
        { id: 'upc', title: 'UPC-A', input: { type: 'upca', value: '036000291452' } },
        { id: 'c128', title: 'Code 128 label', input: { type: 'code128', value: 'BOX-0427' } },
      ],
      related: ['qr-code-generator', 'number-base-converter', 'character-counter'],
    }),
  ];
}

export const ART = {
  'qr-code-generator': ['a phone scanning a printed square code', 'a smartphone camera framing a black and white square pattern on a card'],
  'barcode-generator': ['a parcel label with bars', 'a cardboard box with a striped label and a handheld scanner'],
};
