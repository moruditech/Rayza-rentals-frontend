import type { RentOverview } from '@rayza/api-client';
import { RENT } from '@rayza/content';

/** Quoted, and never read as a formula by a spreadsheet. */
const cell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function rentCsv(overview: RentOverview): string {
  const rand = (cents: number) => (cents / 100).toFixed(2);
  const rows = overview.items.map((item) => [
    item.room,
    item.name,
    overview.month,
    rand(item.expectedCents),
    rand(item.receivedCents),
    rand(item.owedCents),
  ]);
  return [[...RENT.csvHeads], ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
}

export function downloadCsv(text: string, filename: string): void {
  const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
