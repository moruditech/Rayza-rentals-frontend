import type { Verification } from '@rayza/api-client';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

/** The next such day after today, as 2027-01-02. */
export function nextDate(day: (typeof DAYS)[number], today: Date): string {
  const wanted = DAYS.indexOf(day) + 1;
  const date = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  const ahead = (wanted - date.getUTCDay() + 7) % 7 || 7;
  date.setUTCDate(date.getUTCDate() + ahead);
  return date.toISOString().slice(0, 10);
}

export function newest(items: Verification[], kind: Verification['kind']) {
  return items
    .filter((item) => item.kind === kind)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}

export function fileProblem(file: File): 'type' | 'size' | null {
  if (!file.type.startsWith('image/') && file.type !== 'application/pdf') return 'type';
  return file.size > MAX_DOCUMENT_BYTES ? 'size' : null;
}

export function longDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-ZA', {
    timeZone: 'Africa/Johannesburg',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
