/**
 * A one-page PDF of plain text, written by hand so that no library is needed. Uses the built-in
 * Helvetica fonts, which cover Latin text (WinAnsi). Other characters are shown as "?".
 */
export interface ReceiptContent {
  title: string;
  rows: ReadonlyArray<readonly [label: string, value: string]>;
  footer: string;
}

const WINANSI: Record<string, number> = { '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97 };

/** One byte per character, with the characters that end a PDF string escaped. */
function literal(text: string): string {
  let out = '';
  for (const char of text.normalize('NFC')) {
    const code = char.codePointAt(0) ?? 63;
    const byte = WINANSI[char] ?? ((code >= 32 && code < 127) || (code >= 160 && code < 256) ? code : 63);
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

export function receiptPdf({ title, rows, footer }: ReceiptContent): Uint8Array<ArrayBuffer> {
  // A5 portrait: 420 x 595 points.
  const text = (font: 'F1' | 'F2', size: number, x: number, y: number, value: string) =>
    `BT /${font} ${size} Tf ${x} ${y} Td (${literal(value)}) Tj ET`;
  const content = [text('F2', 22, 40, 535, title), '40 520 m 380 520 l 1.5 w S'];
  let y = 494;
  for (const [label, value] of rows) {
    content.push(text('F1', 10, 40, y, label));
    for (const line of wrap(value, 38)) {
      content.push(text('F2', 11, 150, y, line));
      y -= 16;
    }
    y -= 10;
  }
  content.push(`40 ${y} m 380 ${y} l 0.5 w S`, text('F1', 9, 40, y - 20, footer));
  const stream = content.join('\n');

  const font = (name: string) =>
    `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 420 595] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    font('Helvetica'),
    font('Helvetica-Bold'),
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, index) => {
    const at = pdf.length;
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const start = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('');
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
