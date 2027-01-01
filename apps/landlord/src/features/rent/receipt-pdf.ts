/**
 * The rent receipt: a one-page A5 PDF written by hand so that no library is needed. It uses the built-in
 * fonts, which cover Latin text (WinAnsi). Other characters are shown as "?".
 *
 * The fine lines, repeated text and tiny print make copying harder. They do not prove anything: the code
 * and QR, checked on the public website, do.
 */
import { RECEIPT } from '@rayza/content';
import { qrModules } from './qr';

export interface ReceiptContent {
  number: string;
  amountCents: number;
  tenant: string;
  landlord: string;
  room: string;
  month: string;
  date: string;
  method: string;
  /** Without spaces or dashes. */
  code: string;
  /** The public website, without a path. */
  siteUrl: string;
  /** A deposit receipt shows what it is for instead of a month. */
  deposit?: boolean;
  /** Still owed after this payment. Left out for older payments. */
  balanceCents?: number | null;
}

const WINANSI: Record<string, number> = {
  '‘': 0x91,
  '’': 0x92,
  '“': 0x93,
  '”': 0x94,
  '•': 0x95,
  '–': 0x96,
  '—': 0x97,
};

/** One byte per character, with the characters that end a PDF string escaped. */
function literal(text: string): string {
  let out = '';
  for (const char of text.normalize('NFC')) {
    const code = char.codePointAt(0) ?? 63;
    const byte =
      WINANSI[char] ?? ((code >= 32 && code < 127) || (code >= 160 && code < 256) ? code : 63);
    const value = String.fromCharCode(byte);
    out += value === '(' || value === ')' || value === '\\' ? `\\${value}` : value;
  }
  return out;
}

/** Long values continue on the next line. */
export function wrap(text: string, width = 52): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    for (let part = word; part !== ''; part = part.slice(width)) {
      const piece = part.slice(0, width);
      if (line && line.length + piece.length + 1 > width) {
        lines.push(line);
        line = piece;
      } else {
        line = line ? `${line} ${piece}` : piece;
      }
    }
  }
  if (line) lines.push(line);
  return lines;
}

const thousands = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const receiptMoney = (cents: number) =>
  `R${thousands(Math.floor(cents / 100))}.${String(cents % 100).padStart(2, '0')}`;

const ONES = [
  '',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function words(value: number): string {
  if (value >= 1_000_000)
    return `${words(Math.floor(value / 1_000_000))} million ${words(value % 1_000_000)}`.trim();
  if (value >= 1000)
    return `${words(Math.floor(value / 1000))} thousand ${words(value % 1000)}`.trim();
  if (value >= 100) {
    const rest = value % 100;
    return `${ONES[Math.floor(value / 100)]} hundred${rest ? ` and ${words(rest)}` : ''}`;
  }
  if (value >= 20)
    return `${TENS[Math.floor(value / 10)]}${value % 10 ? `-${ONES[value % 10]}` : ''}`;
  return ONES[value] ?? '';
}

/** The amount written out, so that a changed figure does not match. */
export function amountInWords(cents: number): string {
  const rand = Math.floor(cents / 100);
  const rest = cents % 100;
  const text = `${rand ? words(rand) : 'zero'} rand${rest ? ` and ${words(rest)} cents` : ''}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const codeGroups = (code: string) => code.match(/.{1,4}/g)?.join('-') ?? code;

const WIDTH = 420;
const HEIGHT = 595;
const INK = '0.063 0.082 0.102';
const MUTED = '0.357 0.4 0.439';
const HIVIS = '1 0.761 0.055';
const GREEN = '0.055 0.42 0.306';
const GOLD = '0.71 0.537 0';
const WHITE = '1 1 1';

const n = (value: number) => Number(value.toFixed(2));

/** Positions are measured from the top of the page. */
const at = (y: number) => n(HEIGHT - y);

function text(
  font: 'F1' | 'F2' | 'F3',
  size: number,
  x: number,
  y: number,
  value: string,
  color = INK,
  spacing = 0,
) {
  return `BT ${color} rg /${font} ${size} Tf ${spacing} Tc ${n(x)} ${at(y)} Td (${literal(value)}) Tj ET`;
}

const rect = (x: number, y: number, width: number, height: number, color: string) =>
  `${color} rg ${n(x)} ${at(y + height)} ${n(width)} ${n(height)} re f`;

function path(points: Array<[number, number]>): string {
  return `${points.map(([x, y], i) => `${n(x)} ${at(y)} ${i ? 'l' : 'm'}`).join(' ')} S`;
}

/** Interlaced fine waves. */
function band(middle: number): string {
  const lines = Array.from({ length: 12 }, (_, i) => {
    const points: Array<[number, number]> = [];
    for (let x = 24; x <= 396; x += 3) {
      const phase = i * 0.52;
      points.push([x, middle + 4.5 * Math.sin(x / 9 + phase) * Math.cos(x / 27.9 + phase / 2)]);
    }
    return path(points);
  });
  return `q ${GOLD} RG 0.35 w ${lines.join(' ')} Q`;
}

function rosette(): string {
  const rings = Array.from({ length: 18 }, (_, k) => {
    const points: Array<[number, number]> = [];
    for (let step = 0; step <= 240; step += 1) {
      const angle = (step / 240) * Math.PI * 2;
      const radius = 78 + 16 * Math.sin(12 * angle + k * 0.35);
      points.push([210 + radius * Math.cos(angle), 306 + radius * Math.sin(angle)]);
    }
    return path(points);
  });
  return `q 0.82 0.9 0.87 RG 0.25 w ${rings.join(' ')} Q`;
}

function watermark(value: string): string {
  const cos = n(Math.cos((24 * Math.PI) / 180));
  const sin = n(Math.sin((24 * Math.PI) / 180));
  // Wide enough that two marks never overlap.
  const step = value.length * 4.4 + 24;
  const out: string[] = [];
  for (let row = 0; row < 16; row += 1) {
    for (let column = 0; column < 5; column += 1) {
      const x = -160 + column * step + (row % 2 ? step / 2 : 0);
      const y = 40 + row * 36;
      out.push(`BT /F1 8 Tf ${cos} ${sin} ${-sin} ${cos} ${x} ${y} Tm (${literal(value)}) Tj ET`);
    }
  }
  // Only between the header and the check box.
  return `q 0 ${at(400)} ${WIDTH} ${400 - 90} re W n 0.95 0.95 0.95 rg ${out.join(' ')} Q`;
}

function stamp(): string {
  const cos = n(Math.cos((9 * Math.PI) / 180));
  const sin = n(Math.sin((9 * Math.PI) / 180));
  return [
    `q ${cos} ${sin} ${-sin} ${cos} 338 ${at(126)} cm`,
    `${GREEN} RG 2.5 w -52 -22 104 44 re S 0.7 w -48 -18 96 36 re S`,
    `BT ${GREEN} rg /F2 16 Tf 1 Tc -44.5 -5.5 Td (${literal(RECEIPT.stamp)}) Tj ET Q`,
  ].join(' ');
}

function qr(value: string, x: number, y: number, size: number): string {
  const modules = qrModules(value);
  if (modules === null) return '';
  const cell = size / modules.length;
  const squares: string[] = [];
  modules.forEach((line, row) =>
    line.forEach((dark, column) => {
      if (dark)
        squares.push(
          `${n(x + column * cell)} ${at(y + (row + 1) * cell)} ${n(cell + 0.05)} ${n(cell + 0.05)} re`,
        );
    }),
  );
  return `0 0 0 rg ${squares.join(' ')} f`;
}

export const checkUrl = (siteUrl: string, code: string) => `${siteUrl}/receipt?code=${code}`;

export function receiptPdf(receipt: ReceiptContent): Uint8Array<ArrayBuffer> {
  const money = receiptMoney(receipt.amountCents);
  const micro = `RAYZA RENTALS ${receipt.number} ${money} • `.repeat(9);
  const tiny = (y: number) => `q 16 ${at(y + 2)} 388 8 re W n ${text('F1', 2.6, 16, y, micro)} Q`;

  const content = [
    watermark(`${receipt.number} · ${money}`),
    rosette(),
    band(171),
    rect(0, 0, WIDTH, 70, '0.078 0.098 0.114'),
    rect(0, 70, WIDTH, 4, HIVIS),
    rect(28, 21, 28, 28, HIVIS),
    // The doorway of the logo.
    `0.102 0.078 0 rg 36.5 ${at(43)} m 36.5 ${at(34.5)} l 36.5 ${at(27.2)} 47.5 ${at(27.2)} 47.5 ${at(34.5)} c 47.5 ${at(43)} l h f`,
    `BT ${WHITE} rg 0 Tc /F2 17 Tf 66 ${at(41)} Td (Rayza ) Tj /F1 17 Tf (Rentals) Tj ET`,
    text('F2', 11, 262, 32, RECEIPT.title.toUpperCase(), HIVIS, 1.5),
    text('F3', 11, 262, 49, RECEIPT.number(receipt.number), WHITE),
    tiny(84),
    text('F2', 8.5, 28, 101, RECEIPT.amount, MUTED, 1.2),
    text('F2', money.length > 13 ? 28 : 36, 28, 139, money),
    ...wrap(amountInWords(receipt.amountCents), 52).map((line, i) =>
      text('F1', 10, 28, 155 + i * 11, line),
    ),
    stamp(),
  ];

  const rows = [
    [RECEIPT.tenant, receipt.tenant],
    [RECEIPT.landlord, receipt.landlord],
    [RECEIPT.room, receipt.room],
    receipt.deposit ? [RECEIPT.for, RECEIPT.deposit] : [RECEIPT.month, receipt.month],
    [RECEIPT.date, receipt.date],
    [RECEIPT.method, receipt.method],
    ...(typeof receipt.balanceCents === 'number'
      ? [[RECEIPT.balance, receiptMoney(receipt.balanceCents)]]
      : []),
  ] as Array<[string, string]>;
  const wrapped = rows.map(([label, value]) => [label, wrap(value, 36).slice(0, 2)] as const);
  // Tighter when a value needs a second line, so the rows stay above the check box.
  const twoLines = wrapped.some(([, lines]) => lines.length > 1);
  const gap = rows.length > 6 ? (twoLines ? 10 : 13) : twoLines ? 13 : 18;
  let y = 196;
  for (const [label, lines] of wrapped) {
    content.push(text('F1', 9.5, 28, y, label, MUTED));
    for (const line of lines) {
      content.push(text('F2', 11.5, 130, y, line));
      y += 12;
    }
    content.push(`0.835 0.855 0.871 RG 0.7 w 28 ${at(y - 2)} m 392 ${at(y - 2)} l S`);
    y += gap;
  }

  content.push(
    band(392),
    rect(28, 404, 364, 126, WHITE),
    `${INK} RG 1.2 w 28 ${at(530)} 364 126 re S`,
    qr(checkUrl(receipt.siteUrl, receipt.code), 42, 419, 96),
    text('F2', 12.5, 154, 427, RECEIPT.checkTitle),
    text('F1', 9.5, 154, 445, RECEIPT.checkScan),
    text('F2', 9, 154, 459, `${receipt.siteUrl.replace(/^https?:\/\//, '')}/receipt`),
    text('F2', 7.5, 154, 483, RECEIPT.codeLabel, MUTED, 1),
    text('F3', 15, 154, 501, codeGroups(receipt.code)),
    text('F1', 8.5, 154, 518, RECEIPT.checkMatch),
    text('F1', 9, 28, 547, RECEIPT.footer, MUTED),
    text('F1', 8, 28, 559, RECEIPT.operator, MUTED),
    tiny(568),
  );
  const stream = content.join('\n');

  return pdfDocument([stream], WIDTH, HEIGHT);
}

/** One line of text for a page, measured from the bottom left. */
export const pdfText = (font: 'F1' | 'F2', size: number, x: number, y: number, value: string) =>
  `BT ${INK} rg /${font} ${size} Tf 0 Tc ${x} ${y} Td (${literal(value)}) Tj ET`;

/** A PDF of one or more drawn pages, using the built-in fonts. */
export function pdfDocument(
  pages: string[],
  width: number,
  height: number,
): Uint8Array<ArrayBuffer> {
  const font = (name: string) =>
    `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
  // Objects 1 and 2 are the catalogue and page list, 3 to 5 the fonts, then a pair per page.
  const kids = pages.map((_page, index) => `${6 + index * 2} 0 R`);
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`,
    font('Helvetica'),
    font('Helvetica-Bold'),
    font('Courier-Bold'),
    ...pages.flatMap((stream, index) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Contents ${7 + index * 2} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> >>`,
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    ]),
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const start = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;

  // Every character is a single byte, so string positions are byte offsets.
  return Uint8Array.from(pdf, (char) => char.charCodeAt(0));
}

export function downloadPdf(bytes: Uint8Array<ArrayBuffer>, filename: string): void {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  // Phones need a moment to start the download.
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
